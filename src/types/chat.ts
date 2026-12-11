export type MessageType =
  | 'text'
  | 'image'
  | 'voice'
  | 'redPacket'
  | 'transfer'
  | 'system'
  | 'call'
  | 'file'
  | 'location'
  | 'card'
  | 'link';

export type RedPacketStatus = 'unopened' | 'opened' | 'expired';
export type TransferStatus = 'pending' | 'received' | 'refunded';
export type CallType = 'voice' | 'video';
export type CallStatus = 'connected' | 'canceled' | 'rejected' | 'no_answer' | 'busy';
export type FileKind = 'pdf' | 'word' | 'excel' | 'ppt' | 'zip' | 'txt' | 'unknown';
export type SystemSubType = 'time' | 'plain' | 'recall' | 'pat' | 'hongbao' | 'deleted';
export type ExternalShareKind = 'webpage' | 'music' | 'musicVideo' | 'video' | 'miniprogram';
export type MiniProgramEnvType = 'release' | 'test' | 'preview';

export interface ChatUser {
  id: string;
  name: string;
  avatar: string;
  wechatId?: string;
}

export interface QuoteData {
  senderName: string;
  content: string;
}

export interface ChatMessage {
  id: string;
  type: MessageType;
  senderId: string;
  /** Main text / caption / system text */
  content: string;
  /** Optional rejected red exclamation mark */
  rejected?: boolean;
  /** Optional message quote reply */
  quote?: QuoteData;
  /** Optional message translation box below bubble */
  translation?: string;

  // Image
  imageUrl?: string;

  // Voice
  voiceDuration?: number;
  voiceUnread?: boolean;
  voiceTranscript?: string;

  // Red Packet
  redPacketWish?: string;
  redPacketStatus?: RedPacketStatus;
  redPacketFooter?: string;

  // Transfer
  transferAmount?: string;
  transferNote?: string;
  transferStatus?: TransferStatus;

  // System
  systemSubType?: SystemSubType;

  // Audio/Video Call
  callType?: CallType;
  callStatus?: CallStatus;
  callDuration?: string;

  // File
  fileName?: string;
  fileSize?: string;
  fileKind?: FileKind;
  fileExpired?: boolean;

  // Location
  locationTitle?: string;
  locationAddress?: string;

  // Contact Card
  cardName?: string;
  cardWechatId?: string;
  cardAvatar?: string;
  cardType?: 'personal' | 'official';

  // External Share (WXWebpageObject / WXMusicObject / WXMusicVideoObject / WXVideoObject / WXMiniProgramObject)
  shareKind?: ExternalShareKind;
  shareUrl?: string;
  shareAppId?: string;
  shareAppIcon?: string;
  linkTitle?: string;
  linkDesc?: string;
  linkSource?: string;
  linkThumb?: string;
  musicSinger?: string;
  musicAlbum?: string;
  musicDuration?: string;
  miniProgramType?: MiniProgramEnvType;
  miniProgramPath?: string;
}

export type ThemeMode = 'light' | 'dark';
export type ChatMode = 'single' | 'group';
export type PlatformMode = 'ios' | 'macos';
export type NetworkType = '5G' | '4G' | 'Wi-Fi';
export type ChatBgType = 'default' | 'color' | 'image' | 'transparent';

export interface AppearanceSettings {
  platform: PlatformMode;
  theme: ThemeMode;
  chatMode: ChatMode;
  chatTitle: string;
  groupMemberCount: number;
  showOtherNickname: boolean;
  showSelfNickname: boolean;
  showStatusBar: boolean;
  showDynamicIsland: boolean;
  statusTime: string;
  followSystemTime: boolean;
  signalLevel: 1 | 2 | 3 | 4;
  networkType: NetworkType;
  batteryLevel: number;
  batteryCharging: boolean;
  showBatteryPercent: boolean;
  unreadBackCount: string;
  isMuted: boolean;
  isTyping: boolean;
  showInputBar: boolean;
  inputDraft: string;
  chatBgType: ChatBgType;
  chatBgColor: string;
  chatBgImage: string;
  fontSizeScale: number;
  showHomeIndicator: boolean;
  // macOS WeChat 4.x specific options
  macShowSidebar: boolean;
  macShowSessionList: boolean;
  macPinnedWindow: boolean;
}

export interface CustomAvatarItem {
  id: string;
  label: string;
  url: string;
}

export interface ChatProjectData {
  version: number;
  users: ChatUser[];
  selfUserId: string;
  /** Selected 1-on-1 chat partner in single chat mode */
  singlePeerId?: string;
  /** Member user IDs belonging to the current group chat */
  groupMemberIds?: string[];
  messages: ChatMessage[];
  appearance: AppearanceSettings;
  customAvatars?: CustomAvatarItem[];
}

export type ExportAnimationMode = 'pop' | 'scroll';

export interface ExportSettings {
  animationMode: ExportAnimationMode;
  popIntervalMs: number;
  scrollSpeedPxPerSec: number;
  playSound: boolean;
  pixelRatio: 2 | 3;
  gifFps: 8 | 12 | 15;
}
