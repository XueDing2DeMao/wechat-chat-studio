import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Copy,
  GripVertical,
  Trash2,
} from 'lucide-react';
import { AppearanceSettings, ChatMessage, ChatUser, FileKind } from '../../types/chat';
import { parseWeChatRichText } from '../../utils/emojiParser';
import {
  BubbleTail,
  CallTypeIcon,
  RedExclamationIcon,
  RedPacketIcon,
  TransferIcon,
  WeChatVoiceWave,
} from './WeChatIcons';
import { ExternalShareCard } from './ExternalShareCard';

interface Props {
  message: ChatMessage;
  sender: ChatUser;
  isSelf: boolean;
  appearance: AppearanceSettings;
  platform?: 'ios' | 'macos';
  isSelected: boolean;
  isExporting: boolean;
  animateIn?: boolean;
  isDragging?: boolean;
  dropIndicator?: 'before' | 'after' | null;
  onSelect: () => void;
  onSwapSide: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onPreviewImage: (url: string) => void;
  onDragStartItem?: (e: React.DragEvent) => void;
  onDragOverItem?: (e: React.DragEvent) => void;
  onDropItem?: (e: React.DragEvent) => void;
  onDragEndItem?: () => void;
}

const FILE_ICON_MAP: Record<FileKind, { light: string; dark: string }> = {
  pdf: { light: '/wechat-assets/icons/file_pdf.svg', dark: '/wechat-assets/icons/file_pdf_dark.svg' },
  word: { light: '/wechat-assets/icons/file_word.svg', dark: '/wechat-assets/icons/file_word_dark.svg' },
  excel: { light: '/wechat-assets/icons/file_excel.svg', dark: '/wechat-assets/icons/file_excel_dark.svg' },
  ppt: { light: '/wechat-assets/icons/file_ppt.svg', dark: '/wechat-assets/icons/file_ppt_dark.svg' },
  zip: { light: '/wechat-assets/icons/file_zip.svg', dark: '/wechat-assets/icons/file_zip_dark.svg' },
  txt: { light: '/wechat-assets/icons/file_txt.svg', dark: '/wechat-assets/icons/file_txt_dark.svg' },
  unknown: { light: '/wechat-assets/icons/file_unknown.svg', dark: '/wechat-assets/icons/file_unknown_dark.svg' },
};

function renderRichText(text: string, linkColor: string) {
  const tokens = parseWeChatRichText(text);
  return tokens.map((tok, idx) => {
    if (tok.kind === 'emoji') {
      return (
        <img
          key={idx}
          src={tok.file}
          alt={tok.code}
          className="inline-block w-[21px] h-[21px] align-[-4.5px] mx-[0.5px] select-none"
          draggable={false}
        />
      );
    }
    if (tok.kind === 'link') {
      return (
        <span key={idx} style={{ color: linkColor }}>
          {tok.value}
        </span>
      );
    }
    return <React.Fragment key={idx}>{tok.value}</React.Fragment>;
  });
}

function getCallText(msg: ChatMessage, isSelf: boolean): string {
  switch (msg.callStatus) {
    case 'connected':
      return `通话时长 ${msg.callDuration || '01:28'}`;
    case 'canceled':
      return isSelf ? '已取消' : '对方已取消';
    case 'rejected':
      return isSelf ? '对方已拒绝' : '已拒绝';
    case 'no_answer':
      return isSelf ? '对方无应答' : '未接听';
    case 'busy':
      return '忙线未接听';
    default:
      return `通话时长 ${msg.callDuration || '01:28'}`;
  }
}

export const MessageItem: React.FC<Props> = ({
  message,
  sender,
  isSelf,
  appearance,
  platform = 'ios',
  isSelected,
  isExporting,
  animateIn = false,
  isDragging = false,
  dropIndicator = null,
  onSelect,
  onSwapSide,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  onPreviewImage,
  onDragStartItem,
  onDragOverItem,
  onDropItem,
  onDragEndItem,
}) => {
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [voiceFrame, setVoiceFrame] = useState<0 | 1 | 2 | 3>(0);
  const [toolbarBelow, setToolbarBelow] = useState(false);
  const rowRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (!isSelected || isExporting || !rowRef.current) {
      setToolbarBelow(false);
      return;
    }
    const rowEl = rowRef.current;
    const scrollBox = rowEl.closest('[data-chat-scroll-box="true"]');
    if (!scrollBox) {
      setToolbarBelow(false);
      return;
    }
    const rowRect = rowEl.getBoundingClientRect();
    const boxRect = scrollBox.getBoundingClientRect();
    setToolbarBelow(rowRect.top - boxRect.top < 36);
  }, [isSelected, isExporting, message.id]);

  useEffect(() => {
    if (!voicePlaying) {
      setVoiceFrame(0);
      return;
    }
    let step = 1;
    setVoiceFrame(1);
    const interval = setInterval(() => {
      step = (step % 3) + 1;
      setVoiceFrame(step as 1 | 2 | 3);
    }, 320);
    const stopTimer = setTimeout(() => {
      setVoicePlaying(false);
    }, Math.min((message.voiceDuration || 4) * 1000, 6000));

    return () => {
      clearInterval(interval);
      clearTimeout(stopTimer);
    };
  }, [voicePlaying, message.voiceDuration]);

  const isDark = appearance.theme === 'dark';
  const isMac = platform === 'macos';
  const hasBgImage = appearance.chatBgType === 'image' && Boolean(appearance.chatBgImage);

  // Authentic iOS & macOS WeChat 4.x colors (macOS 4.x light self bubble uses exact #9DF29F from wedesign.rcc)
  const selfBubbleBg = isDark ? '#3EB575' : isMac ? '#9DF29F' : '#95EC69';
  const otherBubbleBg = isDark ? '#2C2C2C' : '#FFFFFF';
  const bubbleBg = isSelf ? selfBubbleBg : otherBubbleBg;
  const bubbleTextColor = isSelf
    ? 'rgba(0,0,0,0.9)'
    : isDark
      ? 'rgba(255,255,255,0.9)'
      : 'rgba(0,0,0,0.9)';
  const linkColor = isSelf ? '#2B5B84' : isDark ? '#7D90A9' : '#576B95';
  const baseFontPx = (isMac ? 14 : 16) * (appearance.fontSizeScale || 1);
  const maxBubbleW = isMac ? '340px' : '248px';

  const showQuickToolbar = !isExporting && isSelected;

  const dragProps = isExporting
    ? {}
    : {
        draggable: true,
        onDragStart: onDragStartItem,
        onDragOver: onDragOverItem,
        onDrop: onDropItem,
        onDragEnd: onDragEndItem,
      };

  const dropIndicatorEl =
    !isExporting && dropIndicator ? (
      <div
        className={`pointer-events-none absolute left-3 right-3 h-[2.5px] rounded-full bg-emerald-500 z-40 shadow-xs ${
          dropIndicator === 'before' ? 'top-0' : 'bottom-0'
        }`}
      />
    ) : null;

  const quickBar = showQuickToolbar ? (
    <div
      className={`absolute right-[12px] z-30 flex items-center gap-[2px] rounded-full bg-slate-900/90 text-white px-[6px] py-[3px] shadow-lg backdrop-blur-sm ${
        toolbarBelow ? '-bottom-[28px]' : '-top-[28px]'
      }`}
      onClick={(e) => e.stopPropagation()}
    >
      <span
        title="按住气泡可拖拽调整顺序"
        className="px-[2px] text-white/60 flex items-center cursor-grab"
      >
        <GripVertical className="w-3 h-3" />
      </span>
      {message.type !== 'system' && (
        <button
          type="button"
          onClick={onSwapSide}
          title="切换发送方（我/对方）"
          className="p-[3px] hover:bg-white/15 rounded-full transition"
        >
          <ArrowLeftRight className="w-3 h-3" />
        </button>
      )}
      <button
        type="button"
        onClick={onMoveUp}
        title="上移"
        className="p-[3px] hover:bg-white/15 rounded-full transition"
      >
        <ArrowUp className="w-3 h-3" />
      </button>
      <button
        type="button"
        onClick={onMoveDown}
        title="下移"
        className="p-[3px] hover:bg-white/15 rounded-full transition"
      >
        <ArrowDown className="w-3 h-3" />
      </button>
      <button
        type="button"
        onClick={onDuplicate}
        title="复制一条"
        className="p-[3px] hover:bg-white/15 rounded-full transition"
      >
        <Copy className="w-3 h-3" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        title="删除"
        className="p-[3px] hover:bg-red-500/80 rounded-full transition"
      >
        <Trash2 className="w-3 h-3" />
      </button>
    </div>
  ) : null;

  // 1. System messages (time, pat, recall, hongbao claimed, deleted)
  if (message.type === 'system') {
    const isTime = message.systemSubType === 'time';
    const isDeleted = message.systemSubType === 'deleted';
    const isHongbao = message.systemSubType === 'hongbao';

    return (
      <div
        ref={rowRef}
        {...dragProps}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        className={`relative flex justify-center px-[24px] py-[7px] transition-all ${
          isExporting ? '' : 'cursor-grab active:cursor-grabbing'
        } ${isDragging ? 'opacity-40' : ''} ${
          animateIn ? 'wechat-msg-pop' : ''
        } ${
          !isExporting && isSelected
            ? 'ring-2 ring-emerald-500/70 rounded-lg bg-emerald-500/5'
            : !isExporting
              ? 'hover:bg-black/[0.03] rounded-lg'
              : ''
        }`}
      >
        {dropIndicatorEl}
        {quickBar}
        <div
          className={`inline-flex items-center gap-[4px] text-center leading-[1.4] max-w-[300px] ${
            hasBgImage ? 'px-[8px] py-[2px] rounded-[4px]' : ''
          }`}
          style={{
            fontSize: isTime ? '12px' : '12.5px',
            color: hasBgImage
              ? 'rgba(255,255,255,0.92)'
              : isDark
                ? 'rgba(255,255,255,0.42)'
                : 'rgba(0,0,0,0.42)',
            backgroundColor: hasBgImage ? 'rgba(0,0,0,0.22)' : 'transparent',
          }}
        >
          {isHongbao && (
            <img
              src="/wechat-assets/icons/system_hongbao.png"
              alt="红包"
              className="w-[14px] h-[14px] inline-block shrink-0"
            />
          )}
          <span>
            {isDeleted ? (
              <>
                {message.content || '对方开启了朋友验证，你还不是他（她）朋友。请先发送朋友验证请求，对方验证通过后，才能聊天。'}
                <span style={{ color: isDark ? '#7D90A9' : '#576B95' }}>发送朋友验证</span>
              </>
            ) : isHongbao ? (
              <>
                {(message.content || '对方领取了你的红包').replace(/红包$/, '')}
                <span style={{ color: '#FA9D3B' }}>红包</span>
              </>
            ) : (
              message.content
            )}
          </span>
        </div>
      </div>
    );
  }

  const showNickname =
    (isSelf && appearance.showSelfNickname) ||
    (!isSelf && (appearance.chatMode === 'group' || appearance.showOtherNickname));

  // Render bubble core by message type
  const renderContent = () => {
    switch (message.type) {
      case 'text':
        return (
          <div
            className={`relative rounded-[5px] break-words whitespace-pre-wrap ${
              isMac ? 'px-[11px] py-[7.5px]' : 'px-[11.5px] py-[9px]'
            }`}
            style={{
              backgroundColor: bubbleBg,
              color: bubbleTextColor,
              fontSize: `${baseFontPx}px`,
              lineHeight: 1.44,
              maxWidth: maxBubbleW,
            }}
          >
            <BubbleTail side={isSelf ? 'right' : 'left'} color={bubbleBg} />
            {renderRichText(message.content, linkColor)}
          </div>
        );

      case 'image':
        return (
          <div
            className="relative rounded-[6px] overflow-hidden cursor-zoom-in"
            style={{
              maxWidth: '170px',
              backgroundColor: isDark ? '#222' : '#E5E5E5',
              boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06)',
            }}
            onClick={(e) => {
              if (!isExporting && message.imageUrl) {
                e.stopPropagation();
                onPreviewImage(message.imageUrl);
              }
            }}
          >
            {message.imageUrl ? (
              <img
                src={message.imageUrl}
                alt="图片消息"
                className="block max-w-[170px] max-h-[240px] object-cover"
                draggable={false}
              />
            ) : (
              <div className="w-[140px] h-[100px] flex items-center justify-center text-xs text-slate-400">
                暂无图片
              </div>
            )}
          </div>
        );

      case 'voice': {
        const dur = Math.max(1, Math.min(60, message.voiceDuration || 5));
        const widthPx = Math.min(220, Math.max(76, 62 + dur * 4.5));
        return (
          <div className="flex flex-col gap-[5px]" style={{ alignItems: isSelf ? 'flex-end' : 'flex-start' }}>
            <div className={`flex items-center gap-[8px] ${isSelf ? 'flex-row-reverse' : 'flex-row'}`}>
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setVoicePlaying((p) => !p);
                  onSelect();
                }}
                className={`relative rounded-[5px] px-[12px] h-[40px] flex items-center gap-[7px] cursor-pointer select-none ${
                  isSelf ? 'flex-row-reverse' : 'flex-row'
                }`}
                style={{
                  backgroundColor: bubbleBg,
                  color: bubbleTextColor,
                  width: `${widthPx}px`,
                }}
              >
                <BubbleTail side={isSelf ? 'right' : 'left'} color={bubbleBg} />
                <WeChatVoiceWave
                  side={isSelf ? 'right' : 'left'}
                  color={bubbleTextColor}
                  playingFrame={voiceFrame}
                />
                <span className="text-[14.5px] font-normal leading-none">{dur}&Prime;</span>
              </div>
              {!isSelf && message.voiceUnread && (
                <span className="w-[7px] h-[7px] rounded-full bg-[#FA5151] shrink-0" />
              )}
            </div>
            {message.voiceTranscript && (
              <div
                className="rounded-[5px] px-[10px] py-[7px] text-[14.5px] leading-[1.4] max-w-[240px]"
                style={{
                  backgroundColor: isDark ? '#2C2C2C' : '#FFFFFF',
                  color: isDark ? 'rgba(255,255,255,0.88)' : 'rgba(0,0,0,0.85)',
                }}
              >
                {message.voiceTranscript}
              </div>
            )}
          </div>
        );
      }

      case 'redPacket': {
        const opened = message.redPacketStatus !== 'unopened';
        const topBg = opened
          ? isDark
            ? '#9A6938'
            : '#FCE1C3'
          : '#FA9D3B';
        const statusHint =
          message.redPacketStatus === 'opened'
            ? '已被领完'
            : message.redPacketStatus === 'expired'
              ? '已过期'
              : '';
        return (
          <div
            className="relative rounded-[5px] w-[232px] overflow-visible select-none"
            style={{ backgroundColor: topBg }}
          >
            <BubbleTail side={isSelf ? 'right' : 'left'} color={topBg} />
            <div className="flex items-center gap-[10px] px-[12px] py-[11px]">
              <RedPacketIcon opened={opened} />
              <div className="min-w-0 flex-1 text-white">
                <div className="text-[15.5px] font-medium leading-[1.3] truncate">
                  {message.redPacketWish || '恭喜发财，大吉大利'}
                </div>
                {statusHint && (
                  <div className="text-[12px] opacity-90 mt-[2px]">{statusHint}</div>
                )}
              </div>
            </div>
            <div
              className="px-[12px] py-[4px] text-[11px] rounded-b-[5px]"
              style={{
                backgroundColor: isDark
                  ? opened
                    ? 'rgba(0,0,0,0.18)'
                    : 'rgba(0,0,0,0.12)'
                  : 'rgba(255,255,255,0.92)',
                color: isDark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.45)',
              }}
            >
              {message.redPacketFooter || '微信红包'}
            </div>
          </div>
        );
      }

      case 'transfer': {
        const status = message.transferStatus || 'pending';
        const done = status !== 'pending';
        const topBg = done
          ? isDark
            ? '#9A6938'
            : '#FCE1C3'
          : '#FA9D3B';
        const subText =
          status === 'received'
            ? isSelf
              ? '已被接收'
              : '已收款'
            : status === 'refunded'
              ? '已退还'
              : message.transferNote || (isSelf ? '请收款' : '你发起了一笔转账');
        return (
          <div
            className="relative rounded-[5px] w-[232px] overflow-visible select-none"
            style={{ backgroundColor: topBg }}
          >
            <BubbleTail side={isSelf ? 'right' : 'left'} color={topBg} />
            <div className="flex items-center gap-[10px] px-[12px] py-[12px]">
              <TransferIcon status={status} />
              <div className="min-w-0 flex-1 text-white">
                <div className="text-[16px] font-semibold leading-[1.2] tracking-[-0.01em]">
                  ¥{message.transferAmount || '88.00'}
                </div>
                <div className="text-[12px] opacity-90 mt-[3px] truncate">{subText}</div>
              </div>
            </div>
            <div
              className="px-[12px] py-[4px] text-[11px] rounded-b-[5px]"
              style={{
                backgroundColor: isDark
                  ? done
                    ? 'rgba(0,0,0,0.18)'
                    : 'rgba(0,0,0,0.12)'
                  : 'rgba(255,255,255,0.92)',
                color: isDark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.45)',
              }}
            >
              微信转账
            </div>
          </div>
        );
      }

      case 'call':
        return (
          <div
            className={`relative rounded-[5px] px-[12px] py-[9.5px] flex items-center gap-[7px] ${
              isSelf ? 'flex-row-reverse' : 'flex-row'
            }`}
            style={{
              backgroundColor: bubbleBg,
              color: bubbleTextColor,
              fontSize: '15.5px',
            }}
          >
            <BubbleTail side={isSelf ? 'right' : 'left'} color={bubbleBg} />
            <CallTypeIcon
              type={message.callType || 'voice'}
              side={isSelf ? 'right' : 'left'}
              color={bubbleTextColor}
            />
            <span>{getCallText(message, isSelf)}</span>
          </div>
        );

      case 'file': {
        const cardBg = isDark ? '#2C2C2C' : '#FFFFFF';
        const kind = message.fileKind || 'pdf';
        const iconSrc = isDark ? FILE_ICON_MAP[kind].dark : FILE_ICON_MAP[kind].light;
        return (
          <div
            className="relative rounded-[5px] w-[236px] select-none"
            style={{
              backgroundColor: cardBg,
              boxShadow: isDark ? undefined : '0 0 0 0.5px rgba(0,0,0,0.04)',
            }}
          >
            <BubbleTail side={isSelf ? 'right' : 'left'} color={cardBg} />
            <div className="flex items-start justify-between gap-[10px] p-[12px]">
              <div className="min-w-0 flex-1">
                <div
                  className="text-[15px] leading-[1.35] line-clamp-2 break-all"
                  style={{ color: isDark ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.9)' }}
                >
                  {message.fileName || '项目方案_最终版.pdf'}
                </div>
                <div
                  className="text-[12px] mt-[5px]"
                  style={{ color: isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)' }}
                >
                  {message.fileSize || '2.4 MB'}
                  {message.fileExpired ? ' · 文件已过期或已被清理' : ''}
                </div>
              </div>
              <img src={iconSrc} alt={kind} className="w-[40px] h-[44px] shrink-0 object-contain" />
            </div>
          </div>
        );
      }

      case 'location': {
        const cardBg = isDark ? '#2C2C2C' : '#FFFFFF';
        return (
          <div
            className="relative rounded-[5px] w-[236px] overflow-visible select-none"
            style={{
              backgroundColor: cardBg,
              boxShadow: isDark ? undefined : '0 0 0 0.5px rgba(0,0,0,0.05)',
            }}
          >
            <BubbleTail side={isSelf ? 'right' : 'left'} color={cardBg} />
            <div className="px-[11px] pt-[9px] pb-[8px]">
              <div
                className="text-[15px] font-normal truncate"
                style={{ color: isDark ? 'rgba(255,255,255,0.92)' : 'rgba(0,0,0,0.9)' }}
              >
                {message.locationTitle || '星光广场'}
              </div>
              <div
                className="text-[11.5px] truncate mt-[2px]"
                style={{ color: isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)' }}
              >
                {message.locationAddress || '滨湖大道88号'}
              </div>
            </div>
            <div className="relative h-[96px] w-full overflow-hidden rounded-b-[5px]">
              <img
                src="/wechat-assets/icons/location_thumb.png"
                alt="地图"
                className="w-full h-full object-cover"
                draggable={false}
              />
              <img
                src="/wechat-assets/icons/location_pin.svg"
                alt="定位"
                className="w-[24px] h-[30px] absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[72%] drop-shadow"
                draggable={false}
              />
            </div>
          </div>
        );
      }

      case 'card': {
        const cardBg = isDark ? '#2C2C2C' : '#FFFFFF';
        const divider = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';
        return (
          <div
            className="relative rounded-[5px] w-[232px] select-none"
            style={{
              backgroundColor: cardBg,
              boxShadow: isDark ? undefined : '0 0 0 0.5px rgba(0,0,0,0.04)',
            }}
          >
            <BubbleTail side={isSelf ? 'right' : 'left'} color={cardBg} />
            <div className="flex items-center gap-[10px] p-[12px]">
              <img
                src={message.cardAvatar || sender.avatar}
                alt="名片头像"
                className="w-[42px] h-[42px] rounded-[4px] object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div
                  className="text-[15.5px] truncate"
                  style={{ color: isDark ? 'rgba(255,255,255,0.92)' : 'rgba(0,0,0,0.9)' }}
                >
                  {message.cardName || '微信好友'}
                </div>
                {message.cardWechatId && (
                  <div
                    className="text-[12px] truncate mt-[2px]"
                    style={{ color: isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)' }}
                  >
                    {message.cardWechatId}
                  </div>
                )}
              </div>
            </div>
            <div
              className="px-[12px] py-[5px] text-[11px]"
              style={{
                borderTop: `0.5px solid ${divider}`,
                color: isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)',
              }}
            >
              {message.cardType === 'official' ? '公众号名片' : '个人名片'}
            </div>
          </div>
        );
      }

      case 'link':
        return (
          <ExternalShareCard
            message={message}
            isSelf={isSelf}
            isDark={isDark}
            isExporting={isExporting}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div
      ref={rowRef}
      {...dragProps}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      className={`relative px-[12px] py-[6.5px] transition-colors ${
        isExporting ? '' : 'cursor-grab active:cursor-grabbing'
      } ${isDragging ? 'opacity-40' : ''} ${
        animateIn ? 'wechat-msg-pop' : ''
      } ${
        !isExporting && isSelected
          ? 'ring-2 ring-emerald-500/70 rounded-lg bg-emerald-500/5'
          : !isExporting
            ? 'hover:bg-black/[0.025] rounded-lg'
            : ''
      }`}
    >
      {dropIndicatorEl}
      {quickBar}
      <div className={`flex items-start gap-[10px] ${isSelf ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        <img
          src={sender.avatar}
          alt={sender.name}
          className={`${
            isMac ? 'w-[34px] h-[34px] rounded-[4px]' : 'w-[40px] h-[40px] rounded-[5px]'
          } object-cover shrink-0 select-none`}
          draggable={false}
        />

        {/* Bubble column */}
        <div
          className="flex flex-col min-w-0"
          style={{ alignItems: isSelf ? 'flex-end' : 'flex-start' }}
        >
          {showNickname && (
            <div
              className="text-[11.5px] mb-[3px] px-[2px] leading-none"
              style={{
                color: hasBgImage
                  ? 'rgba(255,255,255,0.85)'
                  : isDark
                    ? 'rgba(255,255,255,0.45)'
                    : 'rgba(0,0,0,0.45)',
              }}
            >
              {sender.name}
            </div>
          )}

          <div className={`flex items-center gap-[6px] ${isSelf ? 'flex-row' : 'flex-row-reverse'}`}>
            {message.rejected && <RedExclamationIcon />}
            {renderContent()}
          </div>

          {/* Quote Box */}
          {message.quote && (message.quote.senderName || message.quote.content) && (
            <div
              className="mt-[4px] px-[8px] py-[4.5px] rounded-[4px] text-[12px] leading-[1.35] max-w-[244px] break-words"
              style={{
                backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
                color: isDark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.52)',
              }}
            >
              {message.quote.senderName ? `${message.quote.senderName}: ` : ''}
              {message.quote.content}
            </div>
          )}

          {/* Translation Box */}
          {message.translation && (
            <div
              className="mt-[4px] px-[10px] py-[7px] rounded-[5px] max-w-[248px] text-[14.5px] leading-[1.4]"
              style={{
                backgroundColor: isDark ? '#2C2C2C' : '#FFFFFF',
                color: isDark ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.88)',
              }}
            >
              <div>{message.translation}</div>
              <div
                className="flex items-center gap-[4px] mt-[5px] pt-[4px] text-[10.5px]"
                style={{
                  borderTop: `0.5px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)'}`,
                  color: isDark ? 'rgba(255,255,255,0.42)' : 'rgba(0,0,0,0.42)',
                }}
              >
                <span className="inline-block w-[11px] h-[11px] rounded-full bg-[#07C160] text-white text-[8px] leading-[11px] text-center">
                  ✓
                </span>
                <span>由微信翻译</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
