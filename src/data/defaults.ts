import { AppearanceSettings, ChatMessage, ChatProjectData, ChatUser, ExportSettings } from '../types/chat';
import { DEMO_PHOTO_DATA_URL, IMPORTED_ZHIHU_AVATARS } from './avatars';

export const DEFAULT_USERS: ChatUser[] = [
  {
    id: 'user-me',
    name: '我',
    avatar: IMPORTED_ZHIHU_AVATARS[0].url,
    wechatId: 'wxid_me_2026',
  },
  {
    id: 'user-other',
    name: '林晚晴',
    avatar: IMPORTED_ZHIHU_AVATARS[1].url,
    wechatId: 'linwanqing_99',
  },
  {
    id: 'user-3',
    name: '陈墨轩',
    avatar: IMPORTED_ZHIHU_AVATARS[2].url,
    wechatId: 'moxuan_dev',
  },
];

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  platform: 'ios',
  theme: 'light',
  chatMode: 'single',
  chatTitle: '林晚晴',
  groupMemberCount: DEFAULT_USERS.length,
  showOtherNickname: false,
  showSelfNickname: false,
  showStatusBar: true,
  showDynamicIsland: true,
  statusTime: '20:18',
  followSystemTime: false,
  signalLevel: 4,
  networkType: '5G',
  batteryLevel: 86,
  batteryCharging: false,
  showBatteryPercent: true,
  unreadBackCount: '12',
  isMuted: false,
  isTyping: false,
  showInputBar: true,
  inputDraft: '',
  chatBgType: 'default',
  chatBgColor: '#EDEDED',
  chatBgImage: '',
  fontSizeScale: 1,
  showHomeIndicator: true,
  macShowSidebar: true,
  macShowSessionList: true,
  macPinnedWindow: false,
};

export const DEFAULT_MESSAGES: ChatMessage[] = [
  {
    id: 'm-1',
    type: 'system',
    senderId: 'user-me',
    systemSubType: 'time',
    content: '20:14',
  },
  {
    id: 'm-2',
    type: 'text',
    senderId: 'user-other',
    content: '明天周末去不去露营呀？天气预报说大晴天[呲牙]',
  },
  {
    id: 'm-3',
    type: 'text',
    senderId: 'user-me',
    content: '这周加班太累了，我想在家躺平两天[捂脸]',
  },
  {
    id: 'm-4',
    type: 'redPacket',
    senderId: 'user-other',
    content: '',
    redPacketWish: '承包你明天的冰美式和小蛋糕',
    redPacketStatus: 'unopened',
    redPacketFooter: '微信红包',
  },
  {
    id: 'm-5',
    type: 'voice',
    senderId: 'user-me',
    content: '',
    voiceDuration: 6,
    voiceUnread: false,
    voiceTranscript: '什么话！我立刻收拾装备，明天八点准时楼下集合！',
  },
  {
    id: 'm-6',
    type: 'system',
    senderId: 'user-other',
    systemSubType: 'pat',
    content: '"林晚晴" 拍了拍我的肩膀',
  },
  {
    id: 'm-7',
    type: 'image',
    senderId: 'user-other',
    content: '',
    imageUrl: DEMO_PHOTO_DATA_URL,
  },
  {
    id: 'm-8',
    type: 'text',
    senderId: 'user-me',
    content: '绝了，这风景也太出片了吧[机智] 位置发我一下',
    quote: {
      senderName: '林晚晴',
      content: '[图片]',
    },
  },
  {
    id: 'm-9',
    type: 'location',
    senderId: 'user-other',
    content: '',
    locationTitle: '青龙山星空露营基地',
    locationAddress: '滨湖大道88号森林公园南门东侧300米',
  },
  {
    id: 'm-10',
    type: 'transfer',
    senderId: 'user-me',
    content: '',
    transferAmount: '200.00',
    transferNote: 'AA 营地费和烤肉',
    transferStatus: 'received',
  },
];

export const DEFAULT_PROJECT: ChatProjectData = {
  version: 2,
  users: DEFAULT_USERS,
  selfUserId: 'user-me',
  singlePeerId: 'user-other',
  groupMemberIds: DEFAULT_USERS.map((u) => u.id),
  messages: DEFAULT_MESSAGES,
  appearance: DEFAULT_APPEARANCE,
  customAvatars: IMPORTED_ZHIHU_AVATARS,
};

export const DEFAULT_EXPORT_SETTINGS: ExportSettings = {
  animationMode: 'pop',
  popIntervalMs: 1000,
  scrollSpeedPxPerSec: 180,
  playSound: true,
  pixelRatio: 2,
  gifFps: 12,
};

export const STORAGE_KEY = 'wechat-chat-studio:v1';

export function loadProjectFromStorage(): ChatProjectData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROJECT;
    const parsed = JSON.parse(raw) as Partial<ChatProjectData>;
    if (!parsed.users?.length || !Array.isArray(parsed.messages)) {
      return DEFAULT_PROJECT;
    }

    const prevVersion = parsed.version ?? 1;
    let users = parsed.users;
    let customAvatars = Array.isArray(parsed.customAvatars) ? parsed.customAvatars : [];

    // One-time v2 migration: seed the 10 Zhihu imported avatars and replace old SVG placeholder avatars
    if (prevVersion < 2) {
      const existingUrls = new Set(customAvatars.map((a) => a.url));
      const seeded = IMPORTED_ZHIHU_AVATARS.filter((a) => !existingUrls.has(a.url));
      customAvatars = [...seeded, ...customAvatars];
      users = users.map((u, idx) =>
        u.avatar.startsWith('data:image/svg+xml')
          ? {
              ...u,
              avatar: IMPORTED_ZHIHU_AVATARS[idx % IMPORTED_ZHIHU_AVATARS.length].url,
            }
          : u
      );
    }

    const resolvedSelf = parsed.selfUserId || users[0].id;
    const validIds = new Set(users.map((u) => u.id));
    const fallbackPeer = users.find((u) => u.id !== resolvedSelf)?.id || resolvedSelf;
    const singlePeerId =
      parsed.singlePeerId && validIds.has(parsed.singlePeerId) && parsed.singlePeerId !== resolvedSelf
        ? parsed.singlePeerId
        : fallbackPeer;
    const rawGroupIds = Array.isArray(parsed.groupMemberIds)
      ? parsed.groupMemberIds.filter((id) => validIds.has(id))
      : users.map((u) => u.id);
    const groupMemberIds = Array.from(new Set([resolvedSelf, ...rawGroupIds]));

    return {
      version: 2,
      users,
      selfUserId: resolvedSelf,
      singlePeerId,
      groupMemberIds,
      messages: parsed.messages,
      appearance: {
        ...DEFAULT_APPEARANCE,
        ...(parsed.appearance || {}),
        groupMemberCount: groupMemberIds.length,
      },
      customAvatars,
    };
  } catch {
    return DEFAULT_PROJECT;
  }
}

export function saveProjectToStorage(data: ChatProjectData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors (e.g. very large embedded images)
  }
}
