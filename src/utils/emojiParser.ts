import wechatEmojisRaw from '../data/wechatEmojis.json';

export interface WeChatEmoji {
  code: string;
  en: string;
  file: string;
}

export const WECHAT_EMOJIS: WeChatEmoji[] = wechatEmojisRaw as WeChatEmoji[];

const emojiMap = new Map<string, WeChatEmoji>();
for (const e of WECHAT_EMOJIS) {
  emojiMap.set(e.code, e);
  if (e.en) emojiMap.set(e.en, e);
}

export type RichTextToken =
  | { kind: 'text'; value: string }
  | { kind: 'emoji'; code: string; file: string }
  | { kind: 'link'; value: string };

const TOKEN_REGEX =
  /(\[[^\[\]]{1,12}\]|https?:\/\/[^\s\u4e00-\u9fa5]+|www\.[^\s\u4e00-\u9fa5]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|(?<!\d)1[3-9]\d{9}(?!\d))/g;

export function parseWeChatRichText(text: string): RichTextToken[] {
  if (!text) return [];
  const tokens: RichTextToken[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(TOKEN_REGEX)) {
    const idx = match.index ?? 0;
    const raw = match[0];

    if (idx > lastIndex) {
      tokens.push({ kind: 'text', value: text.slice(lastIndex, idx) });
    }

    if (raw.startsWith('[') && raw.endsWith(']')) {
      const emoji = emojiMap.get(raw);
      if (emoji) {
        tokens.push({ kind: 'emoji', code: emoji.code, file: emoji.file });
      } else {
        tokens.push({ kind: 'text', value: raw });
      }
    } else {
      tokens.push({ kind: 'link', value: raw });
    }

    lastIndex = idx + raw.length;
  }

  if (lastIndex < text.length) {
    tokens.push({ kind: 'text', value: text.slice(lastIndex) });
  }

  return tokens;
}
