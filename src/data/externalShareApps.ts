import { ExternalShareKind, MiniProgramEnvType } from '../types/chat';

function svgUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export interface ExternalAppMeta {
  id: string;
  name: string;
  color: string;
  icon: string;
  defaultShareKind: ExternalShareKind;
}

export const EXTERNAL_APPS: ExternalAppMeta[] = [
  {
    id: 'netease',
    name: '网易云音乐',
    color: '#E60026',
    defaultShareKind: 'music',
    icon: svgUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
        <rect width="32" height="32" rx="7" fill="#E60026"/>
        <circle cx="16" cy="17" r="7.5" fill="none" stroke="#FFFFFF" stroke-width="2"/>
        <path d="M16.8 17.5a2.3 2.3 0 1 1-2.6-2.2V9.5c0-1.5 1.1-2.5 2.6-2.5 1.8 0 3.2 1.2 3.2 2.8" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'qqmusic',
    name: 'QQ音乐',
    color: '#31C27C',
    defaultShareKind: 'music',
    icon: svgUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
        <rect width="32" height="32" rx="7" fill="#FFDC00"/>
        <circle cx="13.5" cy="21" r="4.2" fill="#31C27C"/>
        <path d="M17.2 21V9.5l7-1.7v4.2l-5 1.2V21" fill="none" stroke="#31C27C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `),
  },
  {
    id: 'qishui',
    name: '汽水音乐',
    color: '#00D2A0',
    defaultShareKind: 'musicVideo',
    icon: svgUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
        <rect width="32" height="32" rx="7" fill="#111827"/>
        <circle cx="13.5" cy="20.5" r="4" fill="#00E5B0"/>
        <path d="M17 20.5V9.5c2 1.2 4.5 1.8 6 1.5" fill="none" stroke="#38BDF8" stroke-width="2.8" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'bilibili',
    name: '哔哩哔哩',
    color: '#FB7299',
    defaultShareKind: 'video',
    icon: svgUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
        <rect width="32" height="32" rx="7" fill="#FB7299"/>
        <path d="M11 8l3 3m7-3l-3 3" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
        <rect x="6.5" y="11" width="19" height="13" rx="3.2" fill="none" stroke="#FFFFFF" stroke-width="2"/>
        <circle cx="12.5" cy="17" r="1.4" fill="#FFFFFF"/>
        <circle cx="19.5" cy="17" r="1.4" fill="#FFFFFF"/>
      </svg>
    `),
  },
  {
    id: 'xiaohongshu',
    name: '小红书',
    color: '#FF2442',
    defaultShareKind: 'webpage',
    icon: svgUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
        <rect width="32" height="32" rx="7" fill="#FF2442"/>
        <text x="16" y="21" text-anchor="middle" font-size="13" font-weight="800" fill="#FFFFFF" font-family="-apple-system,PingFang SC,sans-serif">红</text>
      </svg>
    `),
  },
  {
    id: 'zhihu',
    name: '知乎',
    color: '#0066FF',
    defaultShareKind: 'webpage',
    icon: svgUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
        <rect width="32" height="32" rx="7" fill="#0066FF"/>
        <text x="16" y="21.5" text-anchor="middle" font-size="15" font-weight="700" fill="#FFFFFF" font-family="-apple-system,PingFang SC,sans-serif">知</text>
      </svg>
    `),
  },
  {
    id: 'douyin',
    name: '抖音',
    color: '#111111',
    defaultShareKind: 'video',
    icon: svgUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
        <rect width="32" height="32" rx="7" fill="#111111"/>
        <path d="M18.5 8v10.8a4.2 4.2 0 1 1-3.2-4.1" fill="none" stroke="#25F4EE" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M19.5 8.8c1.1 2 2.8 3.2 4.8 3.4" fill="none" stroke="#FE2C55" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M19 8.4v10.8a4.2 4.2 0 1 1-3.2-4.1" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'wechat_mp',
    name: '微信公众号',
    color: '#07C160',
    defaultShareKind: 'webpage',
    icon: svgUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
        <rect width="32" height="32" rx="7" fill="#07C160"/>
        <circle cx="13" cy="16" r="5" fill="none" stroke="#FFFFFF" stroke-width="2"/>
        <circle cx="20" cy="16" r="3.5" fill="none" stroke="#FFFFFF" stroke-width="2"/>
      </svg>
    `),
  },
  {
    id: 'meituan',
    name: '美团',
    color: '#FFD100',
    defaultShareKind: 'miniprogram',
    icon: svgUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
        <rect width="32" height="32" rx="7" fill="#FFD100"/>
        <text x="16" y="21" text-anchor="middle" font-size="13" font-weight="800" fill="#111111" font-family="-apple-system,PingFang SC,sans-serif">团</text>
      </svg>
    `),
  },
  {
    id: 'github',
    name: 'GitHub',
    color: '#24292F',
    defaultShareKind: 'webpage',
    icon: svgUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
        <rect width="32" height="32" rx="7" fill="#24292F"/>
        <circle cx="16" cy="15" r="7" fill="#FFFFFF"/>
        <circle cx="13.5" cy="14.5" r="1.2" fill="#24292F"/>
        <circle cx="18.5" cy="14.5" r="1.2" fill="#24292F"/>
      </svg>
    `),
  },
];

export const ALBUM_COVER_NETEASE = svgUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1E3A8A"/>
        <stop offset="50%" stop-color="#3B82F6"/>
        <stop offset="100%" stop-color="#F59E0B"/>
      </linearGradient>
    </defs>
    <rect width="320" height="320" fill="url(#bg)"/>
    <circle cx="160" cy="160" r="106" fill="#0F172A" opacity="0.88"/>
    <circle cx="160" cy="160" r="96" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
    <circle cx="160" cy="160" r="76" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="2"/>
    <circle cx="160" cy="160" r="46" fill="#E60026"/>
    <circle cx="160" cy="160" r="11" fill="#F8FAFC"/>
  </svg>
`);

export const ALBUM_COVER_QQMUSIC = svgUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
    <defs>
      <linearGradient id="qbg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#065F46"/>
        <stop offset="55%" stop-color="#10B981"/>
        <stop offset="100%" stop-color="#FDE047"/>
      </linearGradient>
    </defs>
    <rect width="320" height="320" fill="url(#qbg)"/>
    <circle cx="235" cy="86" r="36" fill="#FEF08A" opacity="0.85"/>
    <path d="M0 230 Q80 175 160 215 T320 200 L320 320 L0 320 Z" fill="#064E3B" opacity="0.65"/>
    <path d="M0 260 Q110 215 210 255 T320 245 L320 320 L0 320 Z" fill="#022C22" opacity="0.75"/>
  </svg>
`);

export const VIDEO_COVER_BILI = svgUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" width="360" height="225" viewBox="0 0 360 225">
    <defs>
      <linearGradient id="bbg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FB7299"/>
        <stop offset="100%" stop-color="#6366F1"/>
      </linearGradient>
    </defs>
    <rect width="360" height="225" fill="url(#bbg)"/>
    <circle cx="290" cy="54" r="44" fill="rgba(255,255,255,0.16)"/>
    <circle cx="64" cy="180" r="60" fill="rgba(255,255,255,0.12)"/>
    <text x="24" y="198" font-size="22" font-weight="700" fill="#FFFFFF" font-family="-apple-system,PingFang SC,sans-serif">4K 60fps · 露营 Vlog</text>
  </svg>
`);

export const MINIPROGRAM_COVER_5_4 = svgUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" width="400" height="320" viewBox="0 0 400 320">
    <defs>
      <linearGradient id="mbg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FEF3C7"/>
        <stop offset="100%" stop-color="#FDE68A"/>
      </linearGradient>
    </defs>
    <rect width="400" height="320" fill="url(#mbg)"/>
    <rect x="28" y="28" width="344" height="264" rx="20" fill="#FFFFFF" opacity="0.92"/>
    <circle cx="110" cy="158" r="46" fill="#F97316"/>
    <text x="110" y="170" text-anchor="middle" font-size="36" fill="#FFFFFF">☕</text>
    <text x="180" y="138" font-size="24" font-weight="700" fill="#0F172A" font-family="-apple-system,PingFang SC,sans-serif">周末露营拼单券</text>
    <text x="180" y="174" font-size="16" fill="#64748B" font-family="-apple-system,PingFang SC,sans-serif">满 50 减 18 · 冰美式/可颂</text>
    <rect x="180" y="196" width="116" height="36" rx="18" fill="#07C160"/>
    <text x="238" y="220" text-anchor="middle" font-size="15" font-weight="600" fill="#FFFFFF" font-family="-apple-system,PingFang SC,sans-serif">立即领取</text>
  </svg>
`);

export function getExternalAppById(id?: string): ExternalAppMeta | undefined {
  if (!id) return undefined;
  return EXTERNAL_APPS.find((a) => a.id === id);
}

export interface ExternalSharePreset {
  id: string;
  label: string;
  shareKind: ExternalShareKind;
  shareAppId: string;
  linkSource: string;
  linkTitle: string;
  linkDesc: string;
  linkThumb: string;
  shareUrl: string;
  musicSinger?: string;
  musicAlbum?: string;
  musicDuration?: string;
  miniProgramType?: MiniProgramEnvType;
  miniProgramPath?: string;
}

export const EXTERNAL_SHARE_PRESETS: ExternalSharePreset[] = [
  {
    id: 'preset-netease-card',
    label: '网易云音乐（经典横卡）',
    shareKind: 'music',
    shareAppId: 'netease',
    linkSource: '网易云音乐',
    linkTitle: '晴天',
    linkDesc: '周杰伦',
    musicSinger: '周杰伦',
    musicAlbum: '叶惠美',
    musicDuration: '04:29',
    linkThumb: ALBUM_COVER_NETEASE,
    shareUrl: 'https://y.music.163.com/m/song?id=186016',
  },
  {
    id: 'preset-netease-mv',
    label: '网易云音乐（音乐视频大卡）',
    shareKind: 'musicVideo',
    shareAppId: 'netease',
    linkSource: '网易云音乐',
    linkTitle: '夜曲',
    linkDesc: '周杰伦',
    musicSinger: '周杰伦',
    musicAlbum: '十一月的萧邦',
    musicDuration: '03:46',
    linkThumb: ALBUM_COVER_NETEASE,
    shareUrl: 'https://y.music.163.com/m/song?id=185809',
  },
  {
    id: 'preset-qqmusic',
    label: 'QQ音乐',
    shareKind: 'music',
    shareAppId: 'qqmusic',
    linkSource: 'QQ音乐',
    linkTitle: '稻香',
    linkDesc: '周杰伦',
    musicSinger: '周杰伦',
    musicAlbum: '魔杰座',
    musicDuration: '03:43',
    linkThumb: ALBUM_COVER_QQMUSIC,
    shareUrl: 'https://y.qq.com/n/ryqq/songDetail/003aAYrm3GE0Ac',
  },
  {
    id: 'preset-bili',
    label: '哔哩哔哩（视频）',
    shareKind: 'video',
    shareAppId: 'bilibili',
    linkSource: '哔哩哔哩',
    linkTitle: '【4K 60帧】周末自驾青龙山星空露营全记录，太治愈了！',
    linkDesc: 'UP主：林晚晴的日常 · 播放 12.8万',
    linkThumb: VIDEO_COVER_BILI,
    shareUrl: 'https://www.bilibili.com/video/BV1xx411c7mD',
  },
  {
    id: 'preset-miniprogram',
    label: '小程序卡片（5:4）',
    shareKind: 'miniprogram',
    shareAppId: 'meituan',
    linkSource: '美团外卖',
    linkTitle: '好友邀你一起拼单，满50立减18元！',
    linkDesc: '限时拼单优惠',
    linkThumb: MINIPROGRAM_COVER_5_4,
    shareUrl: 'https://waimai.meituan.com',
    miniProgramType: 'release',
    miniProgramPath: 'pages/group/index?id=8821',
  },
  {
    id: 'preset-xhs',
    label: '小红书（网页）',
    shareKind: 'webpage',
    shareAppId: 'xiaohongshu',
    linkSource: '小红书',
    linkTitle: '周末露营必看攻略：10个超治愈营地推荐⛺️',
    linkDesc: '精选城市周边1小时车程宝藏露营点，附装备清单与避坑指南。',
    linkThumb: ALBUM_COVER_QQMUSIC,
    shareUrl: 'https://www.xiaohongshu.com/explore/65a1b2c3',
  },
  {
    id: 'preset-zhihu',
    label: '知乎（专栏）',
    shareKind: 'webpage',
    shareAppId: 'zhihu',
    linkSource: '知乎',
    linkTitle: '好看的微信头像大全300张 - 知乎专栏',
    linkDesc: '精选高颜值治愈系、动漫风、极简风微信头像合集，附高清原图。',
    linkThumb: '/wechat-assets/imported-avatars/avatar-01.jpg',
    shareUrl: 'https://zhuanlan.zhihu.com/p/653113861',
  },
];

export interface ParsedExternalShare {
  shareKind: ExternalShareKind;
  shareAppId: string;
  linkSource: string;
  linkTitle: string;
  linkDesc: string;
  musicSinger?: string;
  shareUrl: string;
  linkThumb?: string;
}

/**
 * Smart parser for pasted external app share links & share copy text:
 * - 网易云音乐: 分享周杰伦的单曲《晴天》https://y.music.163.com/m/song?id=186016
 * - QQ音乐: https://y.qq.com/...
 * - 汽水音乐: https://qishui.douyin.com/...
 * - 哔哩哔哩: https://www.bilibili.com/video/... or https://b23.tv/...
 * - 小红书: https://www.xiaohongshu.com/... or http://xhslink.com/...
 * - 知乎: https://zhuanlan.zhihu.com/... or https://www.zhihu.com/...
 * - 抖音: https://v.douyin.com/...
 * - 微信公众号: https://mp.weixin.qq.com/...
 * - GitHub: https://github.com/...
 */
export function parseExternalShareText(raw: string): ParsedExternalShare | null {
  const input = raw.trim();
  if (!input) return null;

  const urlMatch = input.match(/https?:\/\/[^\s"'<>）)】]+/i);
  const url = urlMatch ? urlMatch[0] : '';
  const lower = (url || input).toLowerCase();

  // Extract song & singer from common music share copy (e.g. "分享周杰伦的单曲《晴天》")
  const songMatch = input.match(/《([^》]+)》/);
  const singerMatch = input.match(/分享(.+?)的单曲|演唱[：:]\s*([^\s/]+)/);

  if (lower.includes('music.163.com') || input.includes('网易云音乐')) {
    const title = songMatch?.[1] || '晴天';
    const singer = singerMatch?.[1] || singerMatch?.[2] || '周杰伦';
    return {
      shareKind: 'music',
      shareAppId: 'netease',
      linkSource: '网易云音乐',
      linkTitle: title,
      linkDesc: singer,
      musicSinger: singer,
      shareUrl: url || 'https://music.163.com',
      linkThumb: ALBUM_COVER_NETEASE,
    };
  }

  if (lower.includes('y.qq.com') || lower.includes('qqmusic') || input.includes('QQ音乐')) {
    const title = songMatch?.[1] || '稻香';
    const singer = singerMatch?.[1] || singerMatch?.[2] || '周杰伦';
    return {
      shareKind: 'music',
      shareAppId: 'qqmusic',
      linkSource: 'QQ音乐',
      linkTitle: title,
      linkDesc: singer,
      musicSinger: singer,
      shareUrl: url || 'https://y.qq.com',
      linkThumb: ALBUM_COVER_QQMUSIC,
    };
  }

  if (lower.includes('qishui.douyin.com') || input.includes('汽水音乐')) {
    const title = songMatch?.[1] || '晚风告白';
    const singer = singerMatch?.[1] || singerMatch?.[2] || '汽水精选';
    return {
      shareKind: 'musicVideo',
      shareAppId: 'qishui',
      linkSource: '汽水音乐',
      linkTitle: title,
      linkDesc: singer,
      musicSinger: singer,
      shareUrl: url || 'https://qishui.douyin.com',
      linkThumb: ALBUM_COVER_NETEASE,
    };
  }

  if (lower.includes('bilibili.com') || lower.includes('b23.tv') || input.includes('哔哩哔哩')) {
    const cleanedTitle = input.replace(url, '').replace(/【|】/g, '').trim();
    return {
      shareKind: 'video',
      shareAppId: 'bilibili',
      linkSource: '哔哩哔哩',
      linkTitle: cleanedTitle || '哔哩哔哩精选视频分享',
      linkDesc: '点击观看高清视频 · 哔哩哔哩',
      shareUrl: url || 'https://www.bilibili.com',
      linkThumb: VIDEO_COVER_BILI,
    };
  }

  if (lower.includes('xiaohongshu.com') || lower.includes('xhslink.com') || input.includes('小红书')) {
    const cleanedTitle = input.replace(url, '').trim();
    return {
      shareKind: 'webpage',
      shareAppId: 'xiaohongshu',
      linkSource: '小红书',
      linkTitle: cleanedTitle || '小红书精选笔记分享',
      linkDesc: '打开小红书查看完整图文笔记与评论',
      shareUrl: url || 'https://www.xiaohongshu.com',
    };
  }

  if (lower.includes('zhihu.com') || input.includes('知乎')) {
    const cleanedTitle = input.replace(url, '').trim();
    return {
      shareKind: 'webpage',
      shareAppId: 'zhihu',
      linkSource: '知乎',
      linkTitle: cleanedTitle || '知乎专栏文章分享',
      linkDesc: '有问题，就会有答案 · 点击阅读全文',
      shareUrl: url || 'https://www.zhihu.com',
    };
  }

  if (lower.includes('douyin.com') || input.includes('抖音')) {
    const cleanedTitle = input.replace(url, '').trim();
    return {
      shareKind: 'video',
      shareAppId: 'douyin',
      linkSource: '抖音',
      linkTitle: cleanedTitle || '抖音短视频分享',
      linkDesc: '记录美好生活 · 点击观看视频',
      shareUrl: url || 'https://www.douyin.com',
      linkThumb: VIDEO_COVER_BILI,
    };
  }

  if (lower.includes('mp.weixin.qq.com')) {
    const cleanedTitle = input.replace(url, '').trim();
    return {
      shareKind: 'webpage',
      shareAppId: 'wechat_mp',
      linkSource: '微信公众号',
      linkTitle: cleanedTitle || '微信公众号文章分享',
      linkDesc: '点击阅读公众号原创长文',
      shareUrl: url,
    };
  }

  if (lower.includes('github.com')) {
    const repoMatch = url.match(/github\.com\/([^/\s]+\/[^/\s?#]+)/i);
    return {
      shareKind: 'webpage',
      shareAppId: 'github',
      linkSource: 'GitHub',
      linkTitle: repoMatch ? repoMatch[1] : 'GitHub 开源项目',
      linkDesc: url,
      shareUrl: url,
    };
  }

  if (url) {
    let host = '外部链接';
    try {
      host = new URL(url).hostname.replace(/^www\./, '');
    } catch {
      // ignore
    }
    const cleanedTitle = input.replace(url, '').trim();
    return {
      shareKind: 'webpage',
      shareAppId: 'custom',
      linkSource: host,
      linkTitle: cleanedTitle || host,
      linkDesc: url,
      shareUrl: url,
    };
  }

  return null;
}
