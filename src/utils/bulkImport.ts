import { ChatMessage, ChatUser } from '../types/chat';
import { ALBUM_COVER_NETEASE, MINIPROGRAM_COVER_5_4, parseExternalShareText } from '../data/externalShareApps';

export interface BulkImportResult {
  messages: ChatMessage[];
  warnings: string[];
}

function uid(): string {
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Supports Twitter/Tweet-style fast script syntax:
 * 时间：昨天 20:15
 * 系统："对方" 拍了拍你
 * 我：你好呀[微笑]
 * 对方：[语音] 8 | 马上就到
 * 林晚晴：[红包] 恭喜发财
 * 我：[转账] 520.00 | 生日快乐
 * 对方：[撤回]
 * 我：[通话] 视频 05:20
 */
export function parseBulkScript(
  script: string,
  users: ChatUser[],
  selfUserId: string
): BulkImportResult {
  const lines = script
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const otherUser = users.find((u) => u.id !== selfUserId) || users[0];
  const messages: ChatMessage[] = [];
  const warnings: string[] = [];

  lines.forEach((line, index) => {
    const sepMatch = line.match(/^([^：:]+)[：:]\s*(.*)$/);
    if (!sepMatch) {
      // Bare line treated as system time or plain note
      messages.push({
        id: uid(),
        type: 'system',
        senderId: selfUserId,
        systemSubType: /^\d{1,2}:\d{2}|昨天|今天|星期|年|月/.test(line) ? 'time' : 'plain',
        content: line,
      });
      return;
    }

    const prefix = sepMatch[1].trim();
    const body = sepMatch[2].trim();

    if (prefix === '时间' || prefix.toLowerCase() === 'time') {
      messages.push({
        id: uid(),
        type: 'system',
        senderId: selfUserId,
        systemSubType: 'time',
        content: body || '刚刚',
      });
      return;
    }

    if (prefix === '系统' || prefix.toLowerCase() === 'sys') {
      messages.push({
        id: uid(),
        type: 'system',
        senderId: selfUserId,
        systemSubType: body.includes('拍了拍')
          ? 'pat'
          : body.includes('红包')
            ? 'hongbao'
            : body.includes('撤回')
              ? 'recall'
              : 'plain',
        content: body,
      });
      return;
    }

    // Resolve speaker
    let senderId = otherUser?.id || selfUserId;
    if (prefix === '我' || prefix === '自己' || prefix.toLowerCase() === 'me') {
      senderId = selfUserId;
    } else if (prefix === '对方' || prefix === '他' || prefix === '她' || prefix.toLowerCase() === 'other') {
      senderId = otherUser?.id || selfUserId;
    } else {
      const matched = users.find((u) => u.name === prefix || u.name.includes(prefix));
      if (matched) {
        senderId = matched.id;
      } else {
        warnings.push(`第 ${index + 1} 行未找到角色「${prefix}」，已默认归属为「${otherUser?.name || '对方'}」`);
      }
    }

    // Special syntax inside body
    if (body.startsWith('[语音]') || body.startsWith('【语音】')) {
      const rest = body.slice(4).trim();
      const [durStr, transcript] = rest.split('|').map((s) => s.trim());
      const duration = Math.max(1, Math.min(60, parseInt(durStr, 10) || 5));
      messages.push({
        id: uid(),
        type: 'voice',
        senderId,
        content: '',
        voiceDuration: duration,
        voiceUnread: senderId !== selfUserId,
        voiceTranscript: transcript || undefined,
      });
      return;
    }

    if (body.startsWith('[红包]') || body.startsWith('【红包】')) {
      const rest = body.slice(4).trim();
      const [wish, statusText] = rest.split('|').map((s) => s.trim());
      messages.push({
        id: uid(),
        type: 'redPacket',
        senderId,
        content: '',
        redPacketWish: wish || '恭喜发财，大吉大利',
        redPacketStatus:
          statusText === '已领取' ? 'opened' : statusText === '已过期' ? 'expired' : 'unopened',
        redPacketFooter: '微信红包',
      });
      return;
    }

    if (body.startsWith('[转账]') || body.startsWith('【转账】')) {
      const rest = body.slice(4).trim();
      const [amountRaw, note, statusText] = rest.split('|').map((s) => s.trim());
      const num = parseFloat((amountRaw || '88').replace(/[^\d.]/g, '')) || 88;
      messages.push({
        id: uid(),
        type: 'transfer',
        senderId,
        content: '',
        transferAmount: num.toFixed(2),
        transferNote: note || '',
        transferStatus:
          statusText === '已收款' ? 'received' : statusText === '已退还' ? 'refunded' : 'pending',
      });
      return;
    }

    if (body.startsWith('[撤回]') || body.startsWith('【撤回】')) {
      const speakerName = senderId === selfUserId ? '你' : `"${users.find((u) => u.id === senderId)?.name || '对方'}"`;
      messages.push({
        id: uid(),
        type: 'system',
        senderId,
        systemSubType: 'recall',
        content: `${speakerName}撤回了一条消息`,
      });
      return;
    }

    if (body.startsWith('[音乐]') || body.startsWith('【音乐】')) {
      const rest = body.slice(4).trim();
      const [title, singer, source] = rest.split('|').map((s) => s.trim());
      const srcName = source || '网易云音乐';
      const appId = srcName.includes('QQ')
        ? 'qqmusic'
        : srcName.includes('汽水')
          ? 'qishui'
          : 'netease';
      messages.push({
        id: uid(),
        type: 'link',
        senderId,
        content: '',
        shareKind: 'music',
        shareAppId: appId,
        linkSource: srcName,
        linkTitle: title || '晴天',
        musicSinger: singer || '周杰伦',
        linkDesc: singer || '周杰伦',
        linkThumb: ALBUM_COVER_NETEASE,
      });
      return;
    }

    if (body.startsWith('[小程序]') || body.startsWith('【小程序】')) {
      const rest = body.slice(5).trim();
      const [title, source] = rest.split('|').map((s) => s.trim());
      messages.push({
        id: uid(),
        type: 'link',
        senderId,
        content: '',
        shareKind: 'miniprogram',
        shareAppId: 'meituan',
        linkSource: source || '微信小程序',
        linkTitle: title || '小程序卡片分享',
        linkThumb: MINIPROGRAM_COVER_5_4,
        miniProgramType: 'release',
      });
      return;
    }

    if (body.startsWith('[链接]') || body.startsWith('【链接】')) {
      const rest = body.slice(4).trim();
      const parsed = parseExternalShareText(rest);
      if (parsed) {
        messages.push({
          id: uid(),
          type: 'link',
          senderId,
          content: '',
          ...parsed,
        });
      } else {
        const [title, desc, source] = rest.split('|').map((s) => s.trim());
        messages.push({
          id: uid(),
          type: 'link',
          senderId,
          content: '',
          shareKind: 'webpage',
          linkTitle: title || '网页链接分享',
          linkDesc: desc || '',
          linkSource: source || '外部链接',
        });
      }
      return;
    }

    if (body.startsWith('[通话]') || body.startsWith('【通话】')) {
      const rest = body.slice(4).trim();
      const isVideo = rest.includes('视频');
      const durationMatch = rest.match(/\d{1,2}:\d{2}/);
      messages.push({
        id: uid(),
        type: 'call',
        senderId,
        content: '',
        callType: isVideo ? 'video' : 'voice',
        callStatus: rest.includes('取消')
          ? 'canceled'
          : rest.includes('拒绝')
            ? 'rejected'
            : rest.includes('忙线')
              ? 'busy'
              : rest.includes('无应答')
                ? 'no_answer'
                : 'connected',
        callDuration: durationMatch ? durationMatch[0] : '03:18',
      });
      return;
    }

    messages.push({
      id: uid(),
      type: 'text',
      senderId,
      content: body,
    });
  });

  return { messages, warnings };
}

export const SAMPLE_BULK_SCRIPT = `时间：昨天 22:08
对方：在吗？问你个事儿
我：在的，怎么啦[疑问]
对方：[语音] 5 | 明天早上能顺路帮我带杯冰美式吗
我：[红包] 拿去点外卖吧，明天我起不来[捂脸]
对方：[转账] 35.00 | 顺便帮我带个可颂 | 已收款
系统："对方" 拍了拍你
我：行吧，看在可颂的面子上[旺柴]`;
