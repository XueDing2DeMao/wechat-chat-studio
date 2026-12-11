import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  CreditCard,
  FileText,
  Gift,
  Image as ImageIcon,
  Link2,
  Loader2,
  MapPin,
  MessageSquare,
  Mic,
  PhoneCall,
  Plus,
  Quote,
  RotateCcw,
  Save,
  Send,
  Smile,
  Sparkles,
  Upload,
  UserSquare2,
  Volume2,
} from 'lucide-react';
import {
  CallStatus,
  CallType,
  ChatMessage,
  ChatUser,
  ExternalShareKind,
  FileKind,
  MessageType,
  MiniProgramEnvType,
  RedPacketStatus,
  SystemSubType,
  TransferStatus,
} from '../../types/chat';
import { WECHAT_EMOJIS } from '../../utils/emojiParser';
import { AVATAR_PRESETS, DEMO_PHOTO_DATA_URL } from '../../data/avatars';
import {
  ALBUM_COVER_NETEASE,
  EXTERNAL_APPS,
  EXTERNAL_SHARE_PRESETS,
  ExternalSharePreset,
} from '../../data/externalShareApps';
import { fetchLiveShareMetadata } from '../../utils/shareLinkApi';

interface Props {
  users: ChatUser[];
  selfUserId: string;
  activeSenderId: string;
  selectedMessage: ChatMessage | null;
  onChangeActiveSender: (id: string) => void;
  onAddMessage: (msg: Omit<ChatMessage, 'id'>, insertMode?: 'end' | 'above' | 'below') => void;
  onUpdateMessage: (id: string, patch: Partial<ChatMessage>) => void;
  onClearSelection: () => void;
}

const MSG_TYPES: { type: MessageType; label: string; icon: React.ReactNode }[] = [
  { type: 'text', label: '文字', icon: <MessageSquare className="w-3.5 h-3.5" /> },
  { type: 'image', label: '图片', icon: <ImageIcon className="w-3.5 h-3.5" /> },
  { type: 'voice', label: '语音', icon: <Mic className="w-3.5 h-3.5" /> },
  { type: 'redPacket', label: '红包', icon: <Gift className="w-3.5 h-3.5" /> },
  { type: 'transfer', label: '转账', icon: <CreditCard className="w-3.5 h-3.5" /> },
  { type: 'system', label: '系统', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { type: 'call', label: '通话', icon: <PhoneCall className="w-3.5 h-3.5" /> },
  { type: 'file', label: '文件', icon: <FileText className="w-3.5 h-3.5" /> },
  { type: 'location', label: '位置', icon: <MapPin className="w-3.5 h-3.5" /> },
  { type: 'card', label: '名片', icon: <UserSquare2 className="w-3.5 h-3.5" /> },
  { type: 'link', label: '外部分享', icon: <Link2 className="w-3.5 h-3.5" /> },
];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const MessageComposer: React.FC<Props> = ({
  users,
  selfUserId,
  activeSenderId,
  selectedMessage,
  onChangeActiveSender,
  onAddMessage,
  onUpdateMessage,
  onClearSelection,
}) => {
  const [msgType, setMsgType] = useState<MessageType>('text');
  const [content, setContent] = useState('');
  const [rejected, setRejected] = useState(false);
  const [quoteSender, setQuoteSender] = useState('');
  const [quoteContent, setQuoteContent] = useState('');
  const [showQuoteFields, setShowQuoteFields] = useState(false);
  const [translation, setTranslation] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Specific type states
  const [imageUrl, setImageUrl] = useState(DEMO_PHOTO_DATA_URL);
  const [voiceDuration, setVoiceDuration] = useState(6);
  const [voiceUnread, setVoiceUnread] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [redPacketWish, setRedPacketWish] = useState('恭喜发财，大吉大利');
  const [redPacketStatus, setRedPacketStatus] = useState<RedPacketStatus>('unopened');
  const [redPacketFooter, setRedPacketFooter] = useState('微信红包');
  const [transferAmount, setTransferAmount] = useState('88.00');
  const [transferNote, setTransferNote] = useState('请收款');
  const [transferStatus, setTransferStatus] = useState<TransferStatus>('pending');
  const [systemSubType, setSystemSubType] = useState<SystemSubType>('time');
  const [callType, setCallType] = useState<CallType>('voice');
  const [callStatus, setCallStatus] = useState<CallStatus>('connected');
  const [callDuration, setCallDuration] = useState('05:20');
  const [fileName, setFileName] = useState('2026产品规划方案.pdf');
  const [fileSize, setFileSize] = useState('3.6 MB');
  const [fileKind, setFileKind] = useState<FileKind>('pdf');
  const [fileExpired, setFileExpired] = useState(false);
  const [locationTitle, setLocationTitle] = useState('青龙山星空露营基地');
  const [locationAddress, setLocationAddress] = useState('滨湖大道88号森林公园南门');
  const [cardName, setCardName] = useState('陈墨轩');
  const [cardWechatId, setCardWechatId] = useState('moxuan_dev');
  const [cardType, setCardType] = useState<'personal' | 'official'>('personal');
  const [cardAvatar, setCardAvatar] = useState(AVATAR_PRESETS[2].url);
  const [shareKind, setShareKind] = useState<ExternalShareKind>('music');
  const [shareAppId, setShareAppId] = useState<string>('netease');
  const [shareUrl, setShareUrl] = useState('https://y.music.163.com/m/song?id=186016');
  const [sharePasteInput, setSharePasteInput] = useState('');
  const [isParsingShare, setIsParsingShare] = useState(false);
  const [parseStatusNote, setParseStatusNote] = useState<{
    kind: 'live' | 'fallback' | 'error';
    text: string;
  } | null>(null);
  const [linkTitle, setLinkTitle] = useState('晴天');
  const [linkDesc, setLinkDesc] = useState('周杰伦');
  const [linkSource, setLinkSource] = useState('网易云音乐');
  const [linkThumb, setLinkThumb] = useState(ALBUM_COVER_NETEASE);
  const [musicSinger, setMusicSinger] = useState('周杰伦');
  const [musicAlbum, setMusicAlbum] = useState('叶惠美');
  const [musicDuration, setMusicDuration] = useState('04:29');
  const [miniProgramType, setMiniProgramType] = useState<MiniProgramEnvType>('release');
  const [miniProgramPath, setMiniProgramPath] = useState('pages/index/index');

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Sync form when a message is selected for editing
  useEffect(() => {
    if (!selectedMessage) return;
    setMsgType(selectedMessage.type);
    setContent(selectedMessage.content || '');
    setRejected(Boolean(selectedMessage.rejected));
    setQuoteSender(selectedMessage.quote?.senderName || '');
    setQuoteContent(selectedMessage.quote?.content || '');
    setShowQuoteFields(Boolean(selectedMessage.quote));
    setTranslation(selectedMessage.translation || '');

    if (selectedMessage.imageUrl !== undefined) setImageUrl(selectedMessage.imageUrl);
    if (selectedMessage.voiceDuration !== undefined) setVoiceDuration(selectedMessage.voiceDuration);
    setVoiceUnread(Boolean(selectedMessage.voiceUnread));
    setVoiceTranscript(selectedMessage.voiceTranscript || '');
    if (selectedMessage.redPacketWish !== undefined) setRedPacketWish(selectedMessage.redPacketWish);
    if (selectedMessage.redPacketStatus) setRedPacketStatus(selectedMessage.redPacketStatus);
    if (selectedMessage.redPacketFooter !== undefined) setRedPacketFooter(selectedMessage.redPacketFooter);
    if (selectedMessage.transferAmount !== undefined) setTransferAmount(selectedMessage.transferAmount);
    if (selectedMessage.transferNote !== undefined) setTransferNote(selectedMessage.transferNote);
    if (selectedMessage.transferStatus) setTransferStatus(selectedMessage.transferStatus);
    if (selectedMessage.systemSubType) setSystemSubType(selectedMessage.systemSubType);
    if (selectedMessage.callType) setCallType(selectedMessage.callType);
    if (selectedMessage.callStatus) setCallStatus(selectedMessage.callStatus);
    if (selectedMessage.callDuration !== undefined) setCallDuration(selectedMessage.callDuration);
    if (selectedMessage.fileName !== undefined) setFileName(selectedMessage.fileName);
    if (selectedMessage.fileSize !== undefined) setFileSize(selectedMessage.fileSize);
    if (selectedMessage.fileKind) setFileKind(selectedMessage.fileKind);
    setFileExpired(Boolean(selectedMessage.fileExpired));
    if (selectedMessage.locationTitle !== undefined) setLocationTitle(selectedMessage.locationTitle);
    if (selectedMessage.locationAddress !== undefined) setLocationAddress(selectedMessage.locationAddress);
    if (selectedMessage.cardName !== undefined) setCardName(selectedMessage.cardName);
    if (selectedMessage.cardWechatId !== undefined) setCardWechatId(selectedMessage.cardWechatId);
    if (selectedMessage.cardType) setCardType(selectedMessage.cardType);
    if (selectedMessage.cardAvatar) setCardAvatar(selectedMessage.cardAvatar);
    if (selectedMessage.shareKind) setShareKind(selectedMessage.shareKind);
    else if (selectedMessage.type === 'link') setShareKind('webpage');
    if (selectedMessage.shareAppId !== undefined) setShareAppId(selectedMessage.shareAppId);
    if (selectedMessage.shareUrl !== undefined) setShareUrl(selectedMessage.shareUrl);
    if (selectedMessage.linkTitle !== undefined) setLinkTitle(selectedMessage.linkTitle);
    if (selectedMessage.linkDesc !== undefined) setLinkDesc(selectedMessage.linkDesc);
    if (selectedMessage.linkSource !== undefined) setLinkSource(selectedMessage.linkSource);
    if (selectedMessage.linkThumb !== undefined) setLinkThumb(selectedMessage.linkThumb);
    if (selectedMessage.musicSinger !== undefined) setMusicSinger(selectedMessage.musicSinger);
    if (selectedMessage.musicAlbum !== undefined) setMusicAlbum(selectedMessage.musicAlbum);
    if (selectedMessage.musicDuration !== undefined) setMusicDuration(selectedMessage.musicDuration);
    if (selectedMessage.miniProgramType) setMiniProgramType(selectedMessage.miniProgramType);
    if (selectedMessage.miniProgramPath !== undefined) setMiniProgramPath(selectedMessage.miniProgramPath);
  }, [selectedMessage]);

  const buildPayload = (senderId: string): Omit<ChatMessage, 'id'> => {
    const base: Omit<ChatMessage, 'id'> = {
      type: msgType,
      senderId,
      content,
      rejected: msgType !== 'system' ? rejected : false,
      quote:
        showQuoteFields && (quoteSender.trim() || quoteContent.trim())
          ? { senderName: quoteSender.trim(), content: quoteContent.trim() }
          : undefined,
      translation: msgType === 'text' && translation.trim() ? translation.trim() : undefined,
    };

    switch (msgType) {
      case 'image':
        return { ...base, imageUrl };
      case 'voice':
        return {
          ...base,
          voiceDuration,
          voiceUnread,
          voiceTranscript: voiceTranscript.trim() || undefined,
        };
      case 'redPacket':
        return {
          ...base,
          redPacketWish: redPacketWish || '恭喜发财，大吉大利',
          redPacketStatus,
          redPacketFooter: redPacketFooter || '微信红包',
        };
      case 'transfer':
        return {
          ...base,
          transferAmount: transferAmount || '88.00',
          transferNote,
          transferStatus,
        };
      case 'system':
        return {
          ...base,
          systemSubType,
          content: content || (systemSubType === 'time' ? '20:20' : '你撤回了一条消息'),
        };
      case 'call':
        return { ...base, callType, callStatus, callDuration };
      case 'file':
        return { ...base, fileName, fileSize, fileKind, fileExpired };
      case 'location':
        return { ...base, locationTitle, locationAddress };
      case 'card':
        return { ...base, cardName, cardWechatId, cardType, cardAvatar };
      case 'link':
        return {
          ...base,
          shareKind,
          shareAppId,
          shareUrl,
          linkTitle,
          linkDesc,
          linkSource,
          linkThumb,
          musicSinger: shareKind === 'music' || shareKind === 'musicVideo' ? musicSinger : undefined,
          musicAlbum: shareKind === 'music' || shareKind === 'musicVideo' ? musicAlbum : undefined,
          musicDuration: shareKind === 'music' || shareKind === 'musicVideo' ? musicDuration : undefined,
          miniProgramType: shareKind === 'miniprogram' ? miniProgramType : undefined,
          miniProgramPath: shareKind === 'miniprogram' ? miniProgramPath : undefined,
        };
      default:
        return base;
    }
  };

  const handleSubmit = (insertMode: 'end' | 'above' | 'below' = 'end') => {
    if (msgType === 'text' && !content.trim()) return;
    if (selectedMessage && insertMode === 'end') {
      onUpdateMessage(selectedMessage.id, buildPayload(selectedMessage.senderId));
      return;
    }
    onAddMessage(buildPayload(activeSenderId), insertMode);
    if (msgType === 'text') {
      setContent('');
      setTranslation('');
      setShowQuoteFields(false);
      setQuoteSender('');
      setQuoteContent('');
    }
  };

  const insertEmojiAtCursor = (code: string) => {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => prev + code);
      return;
    }
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const next = content.slice(0, start) + code + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + code.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const applySharePreset = (preset: ExternalSharePreset) => {
    setShareKind(preset.shareKind);
    setShareAppId(preset.shareAppId);
    setLinkSource(preset.linkSource);
    setLinkTitle(preset.linkTitle);
    setLinkDesc(preset.linkDesc);
    setLinkThumb(preset.linkThumb);
    setShareUrl(preset.shareUrl);
    if (preset.musicSinger !== undefined) setMusicSinger(preset.musicSinger);
    if (preset.musicAlbum !== undefined) setMusicAlbum(preset.musicAlbum);
    if (preset.musicDuration !== undefined) setMusicDuration(preset.musicDuration);
    if (preset.miniProgramType) setMiniProgramType(preset.miniProgramType);
    if (preset.miniProgramPath !== undefined) setMiniProgramPath(preset.miniProgramPath);
  };

  const handleSmartParseShare = async (autoSend = false, overrideInput?: string) => {
    const raw = (overrideInput ?? sharePasteInput).trim();
    if (!raw || isParsingShare) return;
    setIsParsingShare(true);
    setParseStatusNote(null);
    try {
      const parsed = await fetchLiveShareMetadata(raw);
      if (!parsed) {
        setParseStatusNote({ kind: 'error', text: '未能识别该内容，请粘贴包含 http/https 的分享链接' });
        return;
      }

      setShareKind(parsed.shareKind);
      setShareAppId(parsed.shareAppId);
      setLinkSource(parsed.linkSource);
      setLinkTitle(parsed.linkTitle);
      setLinkDesc(parsed.linkDesc);
      setShareUrl(parsed.shareUrl);
      if (parsed.musicSinger) setMusicSinger(parsed.musicSinger);
      if (parsed.musicAlbum !== undefined) setMusicAlbum(parsed.musicAlbum);
      if (parsed.musicDuration !== undefined) setMusicDuration(parsed.musicDuration);
      if (parsed.linkThumb) setLinkThumb(parsed.linkThumb);

      setParseStatusNote({ kind: parsed.resolvedBy, text: parsed.note });

      if (autoSend) {
        onAddMessage(
          {
            type: 'link',
            senderId: activeSenderId,
            content: '',
            shareKind: parsed.shareKind,
            shareAppId: parsed.shareAppId,
            shareUrl: parsed.shareUrl,
            linkTitle: parsed.linkTitle,
            linkDesc: parsed.linkDesc,
            linkSource: parsed.linkSource,
            linkThumb: parsed.linkThumb,
            musicSinger:
              parsed.shareKind === 'music' || parsed.shareKind === 'musicVideo'
                ? parsed.musicSinger
                : undefined,
            musicAlbum:
              parsed.shareKind === 'music' || parsed.shareKind === 'musicVideo'
                ? parsed.musicAlbum
                : undefined,
            musicDuration:
              parsed.shareKind === 'music' || parsed.shareKind === 'musicVideo'
                ? parsed.musicDuration
                : undefined,
          },
          'end'
        );
        if (overrideInput !== undefined) {
          setContent('');
        } else {
          setSharePasteInput('');
        }
      }
    } finally {
      setIsParsingShare(false);
    }
  };

  const hasDetectedUrlInText = msgType === 'text' && /https?:\/\/[^\s]+/i.test(content);

  const applySystemPreset = (sub: SystemSubType, text: string) => {
    setSystemSubType(sub);
    setContent(text);
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Editing Banner */}
      {selectedMessage && (
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
          <span className="font-medium">正在编辑选中消息</span>
          <button
            type="button"
            onClick={() => {
              onClearSelection();
              setContent('');
              setMsgType('text');
              setRejected(false);
              setShowQuoteFields(false);
              setTranslation('');
            }}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-emerald-200 hover:bg-emerald-100 transition text-emerald-800"
          >
            <RotateCcw className="w-3 h-3" />
            切回新增模式
          </button>
        </div>
      )}

      {/* Speaker Selector */}
      {msgType !== 'system' && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-600">发送角色</label>
            <span className="text-[11px] text-slate-400">按 Tab 快捷切换角色</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {users.map((u) => {
              const currentId = selectedMessage ? selectedMessage.senderId : activeSenderId;
              const active = u.id === currentId;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    if (selectedMessage) {
                      onUpdateMessage(selectedMessage.id, { senderId: u.id });
                    } else {
                      onChangeActiveSender(u.id);
                    }
                  }}
                  className={`flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full text-xs border transition ${
                    active
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img src={u.avatar} alt={u.name} className="w-5 h-5 rounded-full object-cover" />
                  <span className="max-w-[78px] truncate">{u.name}</span>
                  {u.id === selfUserId && (
                    <span
                      className={`text-[10px] px-1 rounded ${
                        active ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      我
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Message Type Grid */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">消息类型</label>
        <div className="grid grid-cols-4 gap-1.5">
          {MSG_TYPES.map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => setMsgType(item.type)}
              className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-medium border transition ${
                msgType === item.type
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic Fields */}
      <div className="bg-slate-50/90 border border-slate-200/80 rounded-xl p-3 space-y-3">
        {msgType === 'text' && (
          <>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-slate-600">文本内容（自动识别链接/手机号/微信表情）</span>
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs border transition ${
                    showEmojiPicker
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Smile className="w-3.5 h-3.5" />
                  官方表情 ({WECHAT_EMOJIS.length})
                </button>
              </div>
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    handleSubmit('end');
                  }
                }}
                rows={3}
                placeholder="输入聊天内容或直接粘贴分享链接，Cmd/Ctrl + Enter 发送..."
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 resize-none"
              />
              {hasDetectedUrlInText && !selectedMessage && (
                <div className="mt-1.5 flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900">
                  <span className="truncate">检测到外部链接，可直接生成真实分享卡片</span>
                  <button
                    type="button"
                    disabled={isParsingShare}
                    onClick={() => handleSmartParseShare(true, content)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium shrink-0 transition"
                  >
                    {isParsingShare ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Send className="w-3 h-3" />
                    )}
                    解析并发送卡片
                  </button>
                </div>
              )}
            </div>

            {showEmojiPicker && (
              <div className="bg-white border border-slate-200 rounded-lg p-2 max-h-[168px] overflow-y-auto thin-scrollbar">
                <div className="grid grid-cols-8 gap-1">
                  {WECHAT_EMOJIS.map((em) => (
                    <button
                      key={em.code}
                      type="button"
                      title={em.code}
                      onClick={() => insertEmojiAtCursor(em.code)}
                      className="p-1 rounded hover:bg-slate-100 flex items-center justify-center transition"
                    >
                      <img src={em.file} alt={em.code} className="w-6 h-6 object-contain" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowQuoteFields((v) => !v)}
                className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs border transition ${
                  showQuoteFields
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Quote className="w-3.5 h-3.5" />
                {showQuoteFields ? '已启用引用回复' : '添加引用回复'}
              </button>
              <label className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs border bg-white border-slate-200 text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rejected}
                  onChange={(e) => setRejected(e.target.checked)}
                  className="accent-red-500"
                />
                发送失败(红叹号)
              </label>
            </div>

            {showQuoteFields && (
              <div className="grid grid-cols-3 gap-2 pt-1">
                <input
                  type="text"
                  value={quoteSender}
                  onChange={(e) => setQuoteSender(e.target.value)}
                  placeholder="被引用人"
                  className="col-span-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="text"
                  value={quoteContent}
                  onChange={(e) => setQuoteContent(e.target.value)}
                  placeholder="被引用的消息摘要"
                  className="col-span-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}

            <div>
              <input
                type="text"
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
                placeholder="可选：微信翻译结果（留空则不显示翻译框）"
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
          </>
        )}

        {msgType === 'image' && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <label className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white border border-dashed border-slate-300 hover:border-emerald-500 cursor-pointer text-xs font-medium text-slate-700 transition">
                <Upload className="w-3.5 h-3.5" />
                上传本地图片
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) setImageUrl(await fileToDataUrl(file));
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => setImageUrl(DEMO_PHOTO_DATA_URL)}
                className="py-2 px-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-600 hover:bg-slate-100"
              >
                演示风景图
              </button>
            </div>
            {imageUrl && (
              <div className="flex justify-center bg-white rounded-lg p-2 border border-slate-200">
                <img src={imageUrl} alt="预览" className="max-h-[120px] rounded object-contain" />
              </div>
            )}
          </div>
        )}

        {msgType === 'voice' && (
          <div className="space-y-2.5">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                <span className="inline-flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5" />
                  语音时长
                </span>
                <span className="font-semibold text-emerald-700">{voiceDuration}&Prime;</span>
              </div>
              <input
                type="range"
                min={1}
                max={60}
                value={voiceDuration}
                onChange={(e) => setVoiceDuration(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={voiceUnread}
                onChange={(e) => setVoiceUnread(e.target.checked)}
                className="accent-red-500"
              />
              对方语音显示未读小红点
            </label>
            <input
              type="text"
              value={voiceTranscript}
              onChange={(e) => setVoiceTranscript(e.target.value)}
              placeholder="可选：语音转文字内容（留空则不显示）"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}

        {msgType === 'redPacket' && (
          <div className="space-y-2.5">
            <input
              type="text"
              value={redPacketWish}
              onChange={(e) => setRedPacketWish(e.target.value)}
              placeholder="红包祝福语"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm focus:outline-none focus:border-emerald-500"
            />
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['unopened', '未领取'],
                  ['opened', '已被领完'],
                  ['expired', '已过期'],
                ] as const
              ).map(([st, label]) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setRedPacketStatus(st)}
                  className={`py-1.5 rounded-lg text-xs border transition ${
                    redPacketStatus === st
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={redPacketFooter}
              onChange={(e) => setRedPacketFooter(e.target.value)}
              placeholder="底部角标文字（如：微信红包 / 群红包）"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            />
          </div>
        )}

        {msgType === 'transfer' && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">金额 (¥)</label>
                <input
                  type="text"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  placeholder="520.00"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">转账说明</label>
                <input
                  type="text"
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  placeholder="请收款"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['pending', '待收款'],
                  ['received', '已收款'],
                  ['refunded', '已退还'],
                ] as const
              ).map(([st, label]) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setTransferStatus(st)}
                  className={`py-1.5 rounded-lg text-xs border transition ${
                    transferStatus === st
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {msgType === 'system' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applySystemPreset('time', '昨天 20:15')}
                className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] hover:bg-slate-100"
              >
                时间戳
              </button>
              <button
                type="button"
                onClick={() => applySystemPreset('pat', '"林晚晴" 拍了拍我的肩膀')}
                className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] hover:bg-slate-100"
              >
                拍一拍
              </button>
              <button
                type="button"
                onClick={() => applySystemPreset('recall', '你撤回了一条消息')}
                className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] hover:bg-slate-100"
              >
                撤回消息
              </button>
              <button
                type="button"
                onClick={() => applySystemPreset('hongbao', '林晚晴领取了你的红包')}
                className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] hover:bg-slate-100"
              >
                领取红包
              </button>
              <button
                type="button"
                onClick={() =>
                  applySystemPreset(
                    'deleted',
                    '林晚晴开启了朋友验证，你还不是他（她）朋友。请先发送朋友验证请求，对方验证通过后，才能聊天。'
                  )
                }
                className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] hover:bg-slate-100"
              >
                拉黑/删除提示
              </button>
            </div>
            <input
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="输入系统提示或时间内容"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm"
            />
          </div>
        )}

        {msgType === 'call' && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-1.5">
              {(['voice', 'video'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCallType(t)}
                  className={`py-1.5 rounded-lg text-xs border ${
                    callType === t
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {t === 'voice' ? '语音通话' : '视频通话'}
                </button>
              ))}
            </div>
            <select
              value={callStatus}
              onChange={(e) => setCallStatus(e.target.value as CallStatus)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="connected">已接通（显示通话时长）</option>
              <option value="canceled">已取消</option>
              <option value="rejected">已拒绝</option>
              <option value="no_answer">无应答 / 未接听</option>
              <option value="busy">忙线未接听</option>
            </select>
            {callStatus === 'connected' && (
              <input
                type="text"
                value={callDuration}
                onChange={(e) => setCallDuration(e.target.value)}
                placeholder="通话时长，如 12:34"
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              />
            )}
          </div>
        )}

        {msgType === 'file' && (
          <div className="space-y-2">
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="文件名（如 方案.pdf）"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={fileSize}
                onChange={(e) => setFileSize(e.target.value)}
                placeholder="大小（如 2.4 MB）"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              />
              <select
                value={fileKind}
                onChange={(e) => setFileKind(e.target.value as FileKind)}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
              >
                <option value="pdf">PDF</option>
                <option value="word">Word</option>
                <option value="excel">Excel</option>
                <option value="ppt">PPT</option>
                <option value="zip">ZIP</option>
                <option value="txt">TXT</option>
                <option value="unknown">其他</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={fileExpired}
                onChange={(e) => setFileExpired(e.target.checked)}
                className="accent-emerald-600"
              />
              标记为「文件已过期」
            </label>
          </div>
        )}

        {msgType === 'location' && (
          <div className="space-y-2">
            <input
              type="text"
              value={locationTitle}
              onChange={(e) => setLocationTitle(e.target.value)}
              placeholder="地点名称"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              value={locationAddress}
              onChange={(e) => setLocationAddress(e.target.value)}
              placeholder="详细地址"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            />
          </div>
        )}

        {msgType === 'card' && (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              {(['personal', 'official'] as const).map((ct) => (
                <button
                  key={ct}
                  type="button"
                  onClick={() => setCardType(ct)}
                  className={`py-1 rounded-lg text-xs border ${
                    cardType === ct
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {ct === 'personal' ? '个人名片' : '公众号名片'}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              placeholder="名片昵称"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              value={cardWechatId}
              onChange={(e) => setCardWechatId(e.target.value)}
              placeholder="微信号 / 简介（可选）"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            />
          </div>
        )}

        {msgType === 'link' && (
          <div className="space-y-2.5">
            {/* Smart paste external share link / text */}
            <div className="space-y-1.5">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={sharePasteInput}
                  onChange={(e) => setSharePasteInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSmartParseShare(false);
                    }
                  }}
                  placeholder="粘贴网易云/QQ音乐/B站/小红书/知乎/网页链接..."
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  disabled={isParsingShare || !sharePasteInput.trim()}
                  onClick={() => handleSmartParseShare(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-45 text-white text-[11px] font-medium shrink-0 transition"
                >
                  {isParsingShare ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                  实时解析
                </button>
              </div>
              {!selectedMessage && sharePasteInput.trim() && (
                <button
                  type="button"
                  disabled={isParsingShare}
                  onClick={() => handleSmartParseShare(true)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[11px] font-medium transition"
                >
                  {isParsingShare ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Send className="w-3 h-3" />
                  )}
                  实时解析链接并直接发送到聊天
                </button>
              )}
              {parseStatusNote && (
                <div
                  className={`px-2 py-1 rounded-md text-[11px] ${
                    parseStatusNote.kind === 'live'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : parseStatusNote.kind === 'error'
                        ? 'bg-red-50 text-red-600 border border-red-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {parseStatusNote.text}
                </div>
              )}
            </div>

            {/* 1-Click External App Presets */}
            <div>
              <div className="text-[11px] text-slate-500 mb-1">一键外部 App 分享模板</div>
              <div className="flex flex-wrap gap-1">
                {EXTERNAL_SHARE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applySharePreset(p)}
                    className="px-2 py-1 rounded-md bg-white border border-slate-200 hover:border-emerald-400 hover:text-emerald-700 text-[11px] text-slate-600 transition"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Official WeChat OpenSDK mediaObject Type */}
            <div>
              <div className="text-[11px] text-slate-500 mb-1">微信开放平台分享形态（OpenSDK）</div>
              <div className="grid grid-cols-5 gap-1">
                {(
                  [
                    ['music', '音乐横卡'],
                    ['musicVideo', '音乐视频'],
                    ['webpage', '网页链接'],
                    ['video', '外部视频'],
                    ['miniprogram', '小程序'],
                  ] as [ExternalShareKind, string][]
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setShareKind(k)}
                    className={`py-1.5 rounded-lg border text-[11px] font-medium transition ${
                      shareKind === k
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Source App Selector */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">来源 App 图标</label>
                <select
                  value={shareAppId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setShareAppId(id);
                    const found = EXTERNAL_APPS.find((a) => a.id === id);
                    if (found) setLinkSource(found.name);
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                >
                  {EXTERNAL_APPS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                  <option value="custom">无图标 / 自定义</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  {shareKind === 'miniprogram' ? '小程序名称' : '底部来源名称'}
                </label>
                <input
                  type="text"
                  value={linkSource}
                  onChange={(e) => setLinkSource(e.target.value)}
                  placeholder="如：网易云音乐"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            {/* Title */}
            <input
              type="text"
              value={linkTitle}
              onChange={(e) => setLinkTitle(e.target.value)}
              placeholder={
                shareKind === 'music' || shareKind === 'musicVideo'
                  ? '歌曲名称（WXMediaMessage.title）'
                  : '分享标题（WXMediaMessage.title）'
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
            />

            {/* Music-specific fields (WXMusicVideoObject) */}
            {(shareKind === 'music' || shareKind === 'musicVideo') && (
              <div className="grid grid-cols-3 gap-1.5">
                <input
                  type="text"
                  value={musicSinger}
                  onChange={(e) => setMusicSinger(e.target.value)}
                  placeholder="歌手名"
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={musicAlbum}
                  onChange={(e) => setMusicAlbum(e.target.value)}
                  placeholder="专辑名（选填）"
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={musicDuration}
                  onChange={(e) => setMusicDuration(e.target.value)}
                  placeholder="时长 04:29"
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                />
              </div>
            )}

            {/* Webpage / Video Description */}
            {(shareKind === 'webpage' || shareKind === 'video') && (
              <textarea
                value={linkDesc}
                onChange={(e) => setLinkDesc(e.target.value)}
                rows={2}
                placeholder="摘要描述（WXMediaMessage.description）"
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs resize-none"
              />
            )}

            {/* MiniProgram env type */}
            {shareKind === 'miniprogram' && (
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['release', '正式版'],
                    ['test', '开发版'],
                    ['preview', '体验版'],
                  ] as [MiniProgramEnvType, string][]
                ).map(([env, label]) => (
                  <button
                    key={env}
                    type="button"
                    onClick={() => setMiniProgramType(env)}
                    className={`py-1 rounded-lg border text-[11px] ${
                      miniProgramType === env
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            {/* Cover / Thumbnail Upload */}
            <div className="flex items-center gap-2">
              {linkThumb && (
                <img
                  src={linkThumb}
                  alt="封面预览"
                  className="w-10 h-10 rounded-md object-cover border border-slate-200 shrink-0"
                />
              )}
              <label className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-white border border-dashed border-slate-300 hover:border-emerald-500 cursor-pointer text-xs text-slate-600 transition">
                <Upload className="w-3.5 h-3.5" />
                {shareKind === 'miniprogram'
                  ? '上传 5:4 高清预览图'
                  : shareKind === 'music' || shareKind === 'musicVideo'
                    ? '上传专辑封面图'
                    : '上传缩略图'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setLinkThumb(await fileToDataUrl(f));
                    e.target.value = '';
                  }}
                />
              </label>
              {linkThumb && (
                <button
                  type="button"
                  onClick={() => setLinkThumb('')}
                  className="px-2 py-2 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-500 hover:text-red-500"
                >
                  清除
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Submit Actions */}
      {selectedMessage ? (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => handleSubmit('end')}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium shadow-sm transition"
          >
            <Save className="w-4 h-4" />
            保存当前修改
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleSubmit('above')}
              className="flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-xs text-slate-700 transition"
            >
              <ArrowUpToLine className="w-3.5 h-3.5" />
              在上方插入新消息
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('below')}
              className="flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-xs text-slate-700 transition"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              在下方插入新消息
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => handleSubmit('end')}
          className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          添加到聊天记录
        </button>
      )}
    </div>
  );
};
