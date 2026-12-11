export interface ResolvedShareData {
  resolvedBy: 'live' | 'fallback';
  note?: string;
  shareKind: 'webpage' | 'music' | 'musicVideo' | 'video' | 'miniprogram';
  shareAppId: string;
  linkSource: string;
  linkTitle: string;
  linkDesc: string;
  shareUrl: string;
  linkThumb?: string;
  musicSinger?: string;
  musicAlbum?: string;
  musicDuration?: string;
}

interface MinimalReq {
  url?: string;
  method?: string;
  [Symbol.asyncIterator](): AsyncIterator<Uint8Array | string>;
}

interface MinimalRes {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(body?: string): void;
}

const UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1';

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim();
}

function formatMs(ms?: number): string | undefined {
  if (!ms || !Number.isFinite(ms) || ms <= 0) return undefined;
  const totalSec = Math.round(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

async function fetchImageAsDataUrl(imageUrl: string, referer?: string): Promise<string | undefined> {
  if (!imageUrl) return undefined;
  try {
    let normalized = imageUrl.trim();
    if (normalized.startsWith('//')) normalized = `https:${normalized}`;
    if (!/^https?:\/\//i.test(normalized)) return undefined;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(normalized, {
      signal: controller.signal,
      headers: {
        'User-Agent': UA,
        ...(referer ? { Referer: referer } : {}),
      },
    });
    clearTimeout(timer);
    if (!res.ok) return undefined;
    const ct = res.headers.get('content-type') || 'image/jpeg';
    if (!ct.startsWith('image/')) return undefined;
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.length === 0 || bytes.length > 4 * 1024 * 1024) return undefined;
    return `data:${ct.split(';')[0]};base64,${bytesToBase64(bytes)}`;
  } catch {
    return undefined;
  }
}

function extractMeta(html: string, attr: string, name: string): string | undefined {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const r1 = new RegExp(
    `<meta[^>]+${attr}=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
    'i'
  );
  const r2 = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+${attr}=["']${escaped}["']`,
    'i'
  );
  const m = html.match(r1) || html.match(r2);
  return m?.[1] ? decodeHtmlEntities(m[1]) : undefined;
}

function detectAppFromUrl(url: string): {
  appId: string;
  source: string;
  kind: ResolvedShareData['shareKind'];
} {
  const lower = url.toLowerCase();
  if (lower.includes('music.163.com') || lower.includes('163cn.tv')) {
    return { appId: 'netease', source: '网易云音乐', kind: 'music' };
  }
  if (lower.includes('y.qq.com') || lower.includes('qqmusic')) {
    return { appId: 'qqmusic', source: 'QQ音乐', kind: 'music' };
  }
  if (lower.includes('qishui.douyin.com')) {
    return { appId: 'qishui', source: '汽水音乐', kind: 'musicVideo' };
  }
  if (lower.includes('bilibili.com') || lower.includes('b23.tv')) {
    return { appId: 'bilibili', source: '哔哩哔哩', kind: 'video' };
  }
  if (lower.includes('xiaohongshu.com') || lower.includes('xhslink.com')) {
    return { appId: 'xiaohongshu', source: '小红书', kind: 'webpage' };
  }
  if (lower.includes('zhihu.com')) {
    return { appId: 'zhihu', source: '知乎', kind: 'webpage' };
  }
  if (lower.includes('douyin.com')) {
    return { appId: 'douyin', source: '抖音', kind: 'video' };
  }
  if (lower.includes('mp.weixin.qq.com')) {
    return { appId: 'wechat_mp', source: '微信公众号', kind: 'webpage' };
  }
  if (lower.includes('github.com')) {
    return { appId: 'github', source: 'GitHub', kind: 'webpage' };
  }
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    return { appId: 'custom', source: host, kind: 'webpage' };
  } catch {
    return { appId: 'custom', source: '外部链接', kind: 'webpage' };
  }
}

async function resolveNetEaseSong(songId: string, finalUrl: string): Promise<ResolvedShareData | null> {
  try {
    const apiUrl = `https://music.163.com/api/song/detail/?id=${songId}&ids=%5B${songId}%5D`;
    const res = await fetch(apiUrl, {
      headers: {
        'User-Agent': UA,
        Referer: 'https://music.163.com/',
      },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      songs?: Array<{
        name?: string;
        duration?: number;
        artists?: Array<{ name?: string }>;
        album?: { name?: string; picUrl?: string; blurPicUrl?: string };
      }>;
    };
    const song = json.songs?.[0];
    if (!song?.name) return null;

    const singer =
      song.artists
        ?.map((a) => a.name)
        .filter(Boolean)
        .join(' / ') || '网易云音乐';
    const album = song.album?.name || '';
    const coverRaw = song.album?.picUrl || song.album?.blurPicUrl || '';
    const coverSized = coverRaw ? `${coverRaw}?param=400y400` : '';
    const thumbData = coverSized
      ? await fetchImageAsDataUrl(coverSized, 'https://music.163.com/')
      : undefined;

    return {
      resolvedBy: 'live',
      note: '已实时解析网易云音乐歌曲信息与高清专辑封面',
      shareKind: 'music',
      shareAppId: 'netease',
      linkSource: '网易云音乐',
      linkTitle: song.name,
      linkDesc: singer,
      musicSinger: singer,
      musicAlbum: album,
      musicDuration: formatMs(song.duration),
      shareUrl: finalUrl,
      linkThumb: thumbData,
    };
  } catch {
    return null;
  }
}

async function resolveBilibiliVideo(bvid: string, finalUrl: string): Promise<ResolvedShareData | null> {
  try {
    const res = await fetch(
      `https://api.bilibili.com/x/web-interface/view?bvid=${encodeURIComponent(bvid)}`,
      {
        headers: {
          'User-Agent': UA,
          Referer: 'https://www.bilibili.com/',
        },
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      code?: number;
      data?: {
        title?: string;
        desc?: string;
        pic?: string;
        owner?: { name?: string };
        stat?: { view?: number };
      };
    };
    if (json.code !== 0 || !json.data?.title) return null;
    const d = json.data;
    const views =
      d.stat?.view !== undefined
        ? d.stat.view >= 10000
          ? `${(d.stat.view / 10000).toFixed(1)}万播放`
          : `${d.stat.view}播放`
        : '';
    const descParts = [d.owner?.name ? `UP主：${d.owner.name}` : '', views, d.desc]
      .filter(Boolean)
      .join(' · ');
    const thumbData = d.pic
      ? await fetchImageAsDataUrl(d.pic, 'https://www.bilibili.com/')
      : undefined;

    return {
      resolvedBy: 'live',
      note: '已实时解析哔哩哔哩视频标题、UP主与封面',
      shareKind: 'video',
      shareAppId: 'bilibili',
      linkSource: '哔哩哔哩',
      linkTitle: d.title || '哔哩哔哩精选视频',
      linkDesc: descParts || '哔哩哔哩精选视频',
      shareUrl: finalUrl,
      linkThumb: thumbData,
    };
  } catch {
    return null;
  }
}

export async function resolveExternalShareUrl(rawInput: string): Promise<ResolvedShareData> {
  const input = rawInput.trim();
  const urlMatch = input.match(/https?:\/\/[^\s"'<>）)】]+/i);
  if (!urlMatch) {
    throw new Error('未检测到有效的 http/https 链接');
  }
  const initialUrl = urlMatch[0];

  // Follow redirects first (handles short links like 163cn.tv, b23.tv, xhslink.com, v.douyin.com)
  let finalUrl = initialUrl;
  let html = '';
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(initialUrl, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': UA,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
      },
    });
    clearTimeout(timer);
    finalUrl = res.url || initialUrl;
    const ct = res.headers.get('content-type') || '';
    if (res.ok && (ct.includes('text/html') || ct.includes('application/xhtml'))) {
      html = (await res.text()).slice(0, 250_000);
    }
  } catch {
    // Continue to platform-specific APIs or fallback
  }

  // 1. NetEase Cloud Music song link
  if (finalUrl.includes('music.163.com')) {
    const idMatch = finalUrl.match(/[?&]id=(\d+)/) || finalUrl.match(/\/song\/(\d+)/);
    if (idMatch?.[1]) {
      const resolved = await resolveNetEaseSong(idMatch[1], finalUrl);
      if (resolved) return resolved;
    }
  }

  // 2. Bilibili video link (BV...)
  if (finalUrl.includes('bilibili.com')) {
    const bvMatch = finalUrl.match(/(BV[0-9A-Za-z]{10})/);
    if (bvMatch?.[1]) {
      const resolved = await resolveBilibiliVideo(bvMatch[1], finalUrl);
      if (resolved) return resolved;
    }
  }

  const detected = detectAppFromUrl(finalUrl);

  // 3. Generic OpenGraph / HTML Meta parser
  if (html) {
    const ogTitle =
      extractMeta(html, 'property', 'og:title') ||
      extractMeta(html, 'name', 'twitter:title') ||
      decodeHtmlEntities(html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] || '');
    const ogDesc =
      extractMeta(html, 'property', 'og:description') ||
      extractMeta(html, 'name', 'description') ||
      extractMeta(html, 'name', 'twitter:description') ||
      '';
    const ogImage =
      extractMeta(html, 'property', 'og:image') ||
      extractMeta(html, 'name', 'twitter:image') ||
      '';
    const ogSite = extractMeta(html, 'property', 'og:site_name');

    const blockedTitle = /安全验证|验证中心|登录知乎|403 Forbidden|Just a moment/i.test(ogTitle);

    if (ogTitle && !blockedTitle) {
      let resolvedThumb: string | undefined;
      if (ogImage) {
        try {
          const absImg = new URL(ogImage, finalUrl).toString();
          resolvedThumb = await fetchImageAsDataUrl(absImg, finalUrl);
        } catch {
          resolvedThumb = undefined;
        }
      }

      let musicSinger: string | undefined;
      let cleanTitle = ogTitle;
      if (detected.kind === 'music' || detected.kind === 'musicVideo') {
        const dashSplit = ogTitle.split(/\s*[-–—]\s*/);
        if (dashSplit.length >= 2) {
          cleanTitle = dashSplit[0].trim();
          musicSinger = dashSplit[1].replace(/单曲|网易云音乐|QQ音乐/g, '').trim();
        }
      }

      return {
        resolvedBy: 'live',
        note: `已实时抓取网页标题与封面信息（${detected.source}）`,
        shareKind: detected.kind,
        shareAppId: detected.appId,
        linkSource: detected.appId === 'custom' && ogSite ? ogSite : detected.source,
        linkTitle: cleanTitle,
        linkDesc: ogDesc || finalUrl,
        musicSinger,
        shareUrl: finalUrl,
        linkThumb: resolvedThumb,
      };
    }
  }

  // 4. Graceful fallback
  const cleanedText = input.replace(initialUrl, '').trim();
  const songMatch = input.match(/《([^》]+)》/);
  const singerMatch = input.match(/分享(.+?)的单曲|演唱[：:]\s*([^\s/]+)/);

  return {
    resolvedBy: 'fallback',
    note: '目标站点限制直接抓取，已按链接与分享文案智能解析（可手动微调）',
    shareKind: detected.kind,
    shareAppId: detected.appId,
    linkSource: detected.source,
    linkTitle: songMatch?.[1] || cleanedText || detected.source,
    linkDesc: singerMatch?.[1] || singerMatch?.[2] || finalUrl,
    musicSinger:
      detected.kind === 'music' || detected.kind === 'musicVideo'
        ? singerMatch?.[1] || singerMatch?.[2] || '未知歌手'
        : undefined,
    shareUrl: finalUrl,
  };
}

export function createShareParserMiddleware() {
  return async (req: MinimalReq, res: MinimalRes, next: () => void) => {
    if (req.url !== '/api/parse-share' || req.method !== 'POST') {
      next();
      return;
    }
    try {
      const decoder = new TextDecoder();
      let rawBody = '';
      for await (const chunk of req) {
        rawBody += typeof chunk === 'string' ? chunk : decoder.decode(chunk, { stream: true });
      }
      rawBody += decoder.decode();
      const body = JSON.parse(rawBody || '{}') as { input?: string };
      if (!body.input?.trim()) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: '请提供要解析的分享链接或文案' }));
        return;
      }

      const data = await resolveExternalShareUrl(body.input);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(data));
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : '链接解析失败',
        })
      );
    }
  };
}
