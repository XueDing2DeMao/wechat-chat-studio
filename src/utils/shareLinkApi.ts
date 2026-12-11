import { ExternalShareKind } from '../types/chat';
import { parseExternalShareText } from '../data/externalShareApps';

export interface LiveParsedShareResult {
  resolvedBy: 'live' | 'fallback';
  note: string;
  shareKind: ExternalShareKind;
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

/**
 * Calls local Vite middleware `/api/parse-share` to fetch real-time metadata & cover art
 * (NetEase Cloud Music song API, Bilibili video API, OpenGraph / HTML meta tags),
 * and falls back gracefully to local share-text heuristics if offline or statically hosted.
 */
export async function fetchLiveShareMetadata(input: string): Promise<LiveParsedShareResult | null> {
  const trimmed = input.trim();
  if (!trimmed) return null;

  try {
    const res = await fetch('/api/parse-share', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: trimmed }),
    });
    if (res.ok) {
      const data = (await res.json()) as LiveParsedShareResult;
      if (data && data.linkTitle) {
        return {
          ...data,
          note:
            data.note ||
            (data.resolvedBy === 'live'
              ? '已实时抓取链接标题与封面'
              : '已按链接与分享文案智能解析'),
        };
      }
    }
  } catch {
    // Fall back to local static parser when running as static build without middleware
  }

  const local = parseExternalShareText(trimmed);
  if (!local) return null;
  return {
    resolvedBy: 'fallback',
    note: '已通过本地规则解析链接（可在下方微调标题、歌手或封面）',
    ...local,
  };
}
