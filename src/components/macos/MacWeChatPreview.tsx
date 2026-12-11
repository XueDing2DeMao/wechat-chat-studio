import React, { useEffect, useRef, useState } from 'react';
import { AppearanceSettings, ChatMessage, ChatUser } from '../../types/chat';
import { MessageItem } from '../phone/MessageItem';
import { MoreDotsIcon, MuteBellIcon } from '../phone/WeChatIcons';
import { MacTrafficLights, MacWeChatIcon } from './MacWeChatIcons';

export interface MacWeChatPreviewProps {
  messages: ChatMessage[];
  users: ChatUser[];
  selfUserId: string;
  singlePeerId?: string;
  groupMemberIds?: string[];
  appearance: AppearanceSettings;
  selectedMessageId: string | null;
  visibleCount?: number | null;
  isExporting?: boolean;
  fullLengthMode?: boolean;
  onSelectMessage: (id: string | null) => void;
  onSwapSide: (id: string) => void;
  onMoveMessage: (id: string, dir: -1 | 1) => void;
  onReorderMessage: (fromId: string, toId: string, position: 'before' | 'after') => void;
  onDuplicateMessage: (id: string) => void;
  onDeleteMessage: (id: string) => void;
  captureRef?: React.RefObject<HTMLDivElement | null>;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
}

function summarizeLastMessage(messages: ChatMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.type === 'system' && m.systemSubType === 'time') continue;
    switch (m.type) {
      case 'text':
        return m.content;
      case 'image':
        return '[图片]';
      case 'voice':
        return '[语音]';
      case 'redPacket':
        return '[微信红包] ' + (m.redPacketWish || '');
      case 'transfer':
        return '[转账] ¥' + (m.transferAmount || '0.00');
      case 'call':
        return m.callType === 'video' ? '[视频通话]' : '[语音通话]';
      case 'file':
        return '[文件] ' + (m.fileName || '');
      case 'location':
        return '[位置] ' + (m.locationTitle || '');
      case 'card':
        return '[个人名片] ' + (m.cardName || '');
      case 'link': {
        const prefix =
          m.shareKind === 'music' || m.shareKind === 'musicVideo'
            ? '[音乐] '
            : m.shareKind === 'miniprogram'
              ? '[小程序] '
              : m.shareKind === 'video'
                ? '[视频] '
                : '[链接] ';
        return prefix + (m.linkTitle || '');
      }
      case 'system':
        return m.content;
    }
  }
  return '暂无消息';
}

export const MacWeChatPreview: React.FC<MacWeChatPreviewProps> = ({
  messages,
  users,
  selfUserId,
  singlePeerId,
  groupMemberIds,
  appearance,
  selectedMessageId,
  visibleCount = null,
  isExporting = false,
  fullLengthMode = false,
  onSelectMessage,
  onSwapSide,
  onMoveMessage,
  onReorderMessage,
  onDuplicateMessage,
  onDeleteMessage,
  captureRef,
  scrollContainerRef,
}) => {
  const internalScrollRef = useRef<HTMLDivElement | null>(null);
  const innerContentRef = useRef<HTMLDivElement | null>(null);
  const listRef = scrollContainerRef || internalScrollRef;
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ id: string; pos: 'before' | 'after' } | null>(null);

  const userMap = new Map(users.map((u) => [u.id, u]));
  const selfUser = userMap.get(selfUserId) || users[0];
  const otherUser =
    (singlePeerId ? userMap.get(singlePeerId) : undefined) ||
    users.find((u) => u.id !== selfUserId) ||
    users[0];
  const resolvedTitle =
    appearance.chatMode === 'single'
      ? appearance.chatTitle || otherUser?.name || '微信好友'
      : appearance.chatTitle || '相亲相爱一家人';

  const displayTitle = appearance.isTyping
    ? '对方正在输入...'
    : appearance.chatMode === 'group'
      ? `${resolvedTitle}(${Math.max(2, appearance.groupMemberCount)})`
      : resolvedTitle;

  const displayedMessages =
    visibleCount !== null ? messages.slice(0, visibleCount) : messages;
  const lastMsgId = displayedMessages[displayedMessages.length - 1]?.id;

  const scrollToBottom = (behavior: ScrollBehavior = 'auto') => {
    const el = listRef.current;
    if (!el || fullLengthMode) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  };

  // Auto-scroll to latest message whenever message count, latest message, or playback step changes
  useEffect(() => {
    if (fullLengthMode) return;
    scrollToBottom('auto');
    const raf = requestAnimationFrame(() => scrollToBottom('auto'));
    return () => cancelAnimationFrame(raf);
  }, [displayedMessages.length, lastMsgId, visibleCount, fullLengthMode]);

  // Keep scrolled to bottom when images finish loading and expand message height
  useEffect(() => {
    const inner = innerContentRef.current;
    const box = listRef.current;
    if (!inner || !box || fullLengthMode || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (isExporting) return;
      const distFromBottom = box.scrollHeight - box.scrollTop - box.clientHeight;
      if (distFromBottom < 280 || visibleCount !== null) {
        box.scrollTop = box.scrollHeight;
      }
    });
    ro.observe(inner);
    return () => ro.disconnect();
  }, [fullLengthMode, isExporting, visibleCount, listRef]);

  const isDark = appearance.theme === 'dark';

  // Exact macOS WeChat 4.x palette
  const railBg = isDark ? '#1E1E1E' : '#EAEAEA';
  const sessionBg = isDark ? '#191919' : '#F7F7F7';
  const sessionActiveBg = isDark ? '#2D2D2D' : '#DEDEDE';
  const chatBgDefault = isDark ? '#141414' : '#F3F3F3';
  const borderCol = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';
  const fgPrimary = isDark ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.88)';
  const fgMuted = isDark ? 'rgba(255,255,255,0.42)' : 'rgba(0,0,0,0.42)';
  const iconMuted = isDark ? 'rgba(255,255,255,0.58)' : 'rgba(0,0,0,0.56)';

  const showRail = appearance.macShowSidebar;
  const showSessions = appearance.macShowSidebar && appearance.macShowSessionList;
  const windowWidth = showRail ? (showSessions ? 860 : 624) : 580;

  const chatAreaBgStyle: React.CSSProperties = (() => {
    if (appearance.chatBgType === 'transparent') {
      return { backgroundColor: 'transparent' };
    }
    if (appearance.chatBgType === 'color') {
      return { backgroundColor: appearance.chatBgColor || chatBgDefault };
    }
    if (appearance.chatBgType === 'image' && appearance.chatBgImage) {
      return {
        backgroundImage: `url(${appearance.chatBgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: chatBgDefault,
      };
    }
    return { backgroundColor: chatBgDefault };
  })();

  const extraUsers = users.filter((u) => u.id !== selfUserId && u.id !== otherUser?.id);

  // Parse total unread badge from appearance.unreadBackCount and distribute cleanly
  // across non-muted companion sessions so the left rail red badge 1:1 matches the session list!
  const rawUnreadStr = appearance.unreadBackCount.trim();
  const parsedUnread = parseInt(rawUnreadStr.replace(/\D/g, ''), 10);
  const totalUnread = Number.isFinite(parsedUnread) && parsedUnread > 0 ? parsedUnread : 0;

  const baseCompanions = [
    ...extraUsers.slice(0, 1).map((u) => ({
      id: u.id,
      name: u.name,
      avatar: u.avatar,
      preview: '收到，明早群里同步一下进度',
      time: '19:42',
      muted: false,
    })),
    {
      id: 'sys-filehelper',
      name: '文件传输助手',
      avatar: '/wechat-assets/avatars/file_helper.png',
      preview: '[文件] 2026产品规划方案.pdf',
      time: '18:05',
      muted: false,
    },
    {
      id: 'sys-official-accounts',
      name: '公众号',
      avatar: '/wechat-assets/avatars/official_accounts.png',
      preview: '科技早报：今日 AI 开源社区热点速览',
      time: '16:20',
      muted: true,
    },
    {
      id: 'sys-service-user',
      name: '服务号',
      avatar: '/wechat-assets/avatars/service_user.png',
      preview: '顺丰速运：您的快件已派送成功',
      time: '14:12',
      muted: true,
    },
    {
      id: 'sys-notify',
      name: '服务通知',
      avatar: '/wechat-assets/avatars/notify_message.png',
      preview: '微信支付凭证：消费 ¥35.00',
      time: '昨天',
      muted: false,
    },
    {
      id: 'sys-team',
      name: '微信团队',
      avatar: '/wechat-assets/avatars/wechat_team.png',
      preview: '登录操作通知',
      time: '星期三',
      muted: false,
    },
  ].slice(0, 6);

  // Distribute totalUnread across non-muted sessions (excluding 文件传输助手)
  // so sum(unreadCount) === totalUnread identically!
  const unreadEligibleIds = baseCompanions
    .filter((s) => !s.muted && s.id !== 'sys-filehelper')
    .map((s) => s.id);
  const unreadBySession = new Map<string, number>();
  if (totalUnread > 0 && unreadEligibleIds.length > 0) {
    let remaining = totalUnread;
    unreadEligibleIds.forEach((sid, idx) => {
      if (remaining <= 0) return;
      if (idx === unreadEligibleIds.length - 1) {
        unreadBySession.set(sid, remaining);
        remaining = 0;
      } else {
        const share = Math.min(remaining, Math.max(1, Math.ceil(remaining / (unreadEligibleIds.length - idx))));
        unreadBySession.set(sid, share);
        remaining -= share;
      }
    });
  }

  const companionSessions = baseCompanions.map((s) => ({
    ...s,
    unreadCount: unreadBySession.get(s.id) || 0,
  }));

  const lastPreview = summarizeLastMessage(displayedMessages);
  const groupAvatarMembers = (
    groupMemberIds?.length
      ? groupMemberIds.map((id) => userMap.get(id)).filter((u): u is ChatUser => Boolean(u))
      : users
  ).slice(0, 4);

  return (
    <div className="relative">
      {/* Capture Target: 1:1 macOS WeChat 4.x Window */}
      <div
        ref={captureRef}
        className="ios-wechat-font flex rounded-[12px] overflow-hidden relative select-none"
        style={{
          width: `${windowWidth}px`,
          height: fullLengthMode ? 'auto' : '640px',
          minHeight: '640px',
          backgroundColor: chatBgDefault,
          boxShadow: isDark
            ? '0 22px 60px rgba(0,0,0,0.6), 0 0 0 0.5px rgba(255,255,255,0.14)'
            : '0 22px 60px rgba(15,23,42,0.22), 0 0 0 0.5px rgba(0,0,0,0.12)',
        }}
      >
        {/* 1. Left Narrow Icon Rail (WeChat 4.x macOS) */}
        {showRail && (
          <div
            className="w-[60px] shrink-0 flex flex-col items-center justify-between pt-[16px] pb-[16px]"
            style={{
              backgroundColor: railBg,
              borderRight: `0.5px solid ${borderCol}`,
            }}
          >
            <div className="flex flex-col items-center w-full">
              {/* macOS Traffic Lights */}
              <div className="mb-[20px]">
                <MacTrafficLights />
              </div>

              {/* Self Avatar */}
              <img
                src={selfUser.avatar}
                alt={selfUser.name}
                className="w-[34px] h-[34px] rounded-[5px] object-cover mb-[22px] shadow-xs"
                draggable={false}
              />

              {/* Primary Rail Icons */}
              <div className="flex flex-col items-center gap-[18px]">
                <div className="relative flex items-center justify-center w-[34px] h-[34px] rounded-[7px]">
                  <MacWeChatIcon name="wechatFilled" size={22} color="#07C160" />
                  {totalUnread > 0 && (
                    <span className="absolute -top-[3px] -right-[5px] min-w-[16px] h-[16px] px-[4px] rounded-full bg-[#FA5151] text-white text-[10px] font-semibold flex items-center justify-center leading-none">
                      {totalUnread > 99 ? '99+' : totalUnread}
                    </span>
                  )}
                </div>
                <MacWeChatIcon name="contacts" size={21} color={iconMuted} />
                <MacWeChatIcon name="favorites" size={21} color={iconMuted} />
                <MacWeChatIcon name="moments" size={21} color={iconMuted} />
                <MacWeChatIcon name="miniProgram" size={21} color={iconMuted} />
              </div>
            </div>

            {/* Bottom Utility Icons */}
            <div className="flex flex-col items-center gap-[18px]">
              <MacWeChatIcon name="mobile" size={20} color={iconMuted} />
              <MacWeChatIcon name="menu" size={20} color={iconMuted} />
            </div>
          </div>
        )}

        {/* 2. Middle Session List Column */}
        {showSessions && (
          <div
            className="w-[236px] shrink-0 flex flex-col"
            style={{
              backgroundColor: sessionBg,
              borderRight: `0.5px solid ${borderCol}`,
            }}
          >
            {/* Search Header */}
            <div
              className="h-[52px] px-[12px] flex items-center gap-[8px] shrink-0"
              style={{ borderBottom: `0.5px solid ${borderCol}` }}
            >
              <div
                className="flex-1 h-[26px] rounded-[5px] px-[8px] flex items-center gap-[5px] text-[12px]"
                style={{
                  backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                  color: fgMuted,
                }}
              >
                <MacWeChatIcon name="search" size={13} color={fgMuted} />
                <span>搜索</span>
              </div>
              <div
                className="w-[26px] h-[26px] rounded-[5px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                }}
              >
                <MacWeChatIcon name="plus" size={14} color={iconMuted} />
              </div>
            </div>

            {/* Session Rows */}
            <div className="flex-1 overflow-hidden">
              {/* Active Conversation Row (open & read — never has unread badge) */}
              <div
                className="flex items-center gap-[10px] px-[12px] py-[11px]"
                style={{ backgroundColor: sessionActiveBg }}
              >
                {appearance.chatMode === 'group' && groupAvatarMembers.length >= 2 ? (
                  <div
                    className="w-[38px] h-[38px] rounded-[5px] p-[2px] grid grid-cols-2 gap-[1.5px] shrink-0 overflow-hidden"
                    style={{ backgroundColor: isDark ? '#3A3A3A' : '#DDDEE0' }}
                  >
                    {groupAvatarMembers.map((u) => (
                      <img
                        key={u.id}
                        src={u.avatar}
                        alt={u.name}
                        className="w-full h-full object-cover rounded-[1px]"
                        draggable={false}
                      />
                    ))}
                  </div>
                ) : (
                  <img
                    src={otherUser.avatar}
                    alt={resolvedTitle}
                    className="w-[38px] h-[38px] rounded-[5px] object-cover shrink-0"
                    draggable={false}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className="text-[13.5px] font-medium truncate"
                      style={{ color: fgPrimary }}
                    >
                      {resolvedTitle}
                    </span>
                    <span className="text-[11px] shrink-0" style={{ color: fgMuted }}>
                      {appearance.statusTime || '20:18'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1 mt-[3px]">
                    <span className="text-[12px] truncate" style={{ color: fgMuted }}>
                      {lastPreview}
                    </span>
                    {appearance.isMuted && <MuteBellIcon color={fgMuted} />}
                  </div>
                </div>
              </div>

              {/* Companion Sessions (with 1:1 synced unread badges) */}
              {companionSessions.map((sess) => (
                <div
                  key={sess.id}
                  className="flex items-center gap-[10px] px-[12px] py-[11px]"
                >
                  <div className="relative shrink-0">
                    <img
                      src={sess.avatar}
                      alt={sess.name}
                      className="w-[38px] h-[38px] rounded-[5px] object-cover opacity-95 block"
                      draggable={false}
                    />
                    {sess.unreadCount > 0 && (
                      <span className="absolute -top-[5px] -right-[5px] min-w-[16px] h-[16px] px-[4px] rounded-full bg-[#FA5151] text-white text-[10px] font-semibold flex items-center justify-center leading-none shadow-xs">
                        {sess.unreadCount > 99 ? '99+' : sess.unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="text-[13.5px] truncate"
                        style={{ color: fgPrimary }}
                      >
                        {sess.name}
                      </span>
                      <span className="text-[11px] shrink-0" style={{ color: fgMuted }}>
                        {sess.time}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1 mt-[3px]">
                      <span className="text-[12px] truncate" style={{ color: fgMuted }}>
                        {sess.preview}
                      </span>
                      {sess.muted && <MuteBellIcon color={fgMuted} />}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Right Main Chat Pane */}
        <div
          className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden"
          style={{ backgroundColor: chatBgDefault }}
        >
          {/* Chat Header */}
          <div
            className="h-[52px] px-[18px] flex items-center justify-between shrink-0"
            style={{
              backgroundColor: chatBgDefault,
              borderBottom: `0.5px solid ${borderCol}`,
            }}
          >
            <div className="flex items-center gap-[12px] min-w-0">
              {!showRail && <MacTrafficLights />}
              <div className="flex items-center gap-[6px] min-w-0">
                <span
                  className="text-[15.5px] font-medium truncate"
                  style={{ color: fgPrimary }}
                >
                  {displayTitle}
                </span>
                {appearance.isMuted && <MuteBellIcon color={fgMuted} />}
              </div>
            </div>

            <div className="flex items-center gap-[14px] shrink-0">
              <MacWeChatIcon
                name="pushpin"
                size={17}
                color={appearance.macPinnedWindow ? '#07C160' : iconMuted}
              />
              <MoreDotsIcon color={iconMuted} />
            </div>
          </div>

          {/* Messages Viewport */}
          <div
            ref={listRef}
            data-chat-scroll-box="true"
            onClick={() => onSelectMessage(null)}
            className={`flex-1 min-h-0 px-[8px] py-[12px] ${
              fullLengthMode ? 'overflow-visible' : 'overflow-y-auto thin-scrollbar'
            }`}
            style={chatAreaBgStyle}
          >
            {displayedMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-8 opacity-45">
                <div className="text-sm" style={{ color: fgPrimary }}>
                  暂无聊天消息
                </div>
                <div className="text-xs mt-1" style={{ color: fgMuted }}>
                  在左侧添加消息或使用「文本批量导入」
                </div>
              </div>
            ) : (
              <div
                ref={innerContentRef}
                data-chat-scroll-inner="true"
                className="flex flex-col gap-[3px]"
              >
                {displayedMessages.map((msg, idx) => {
                  const sender = userMap.get(msg.senderId) || otherUser || users[0];
                  const isLastPopIn =
                    !isExporting && visibleCount !== null && idx === displayedMessages.length - 1;
                  return (
                    <MessageItem
                      key={msg.id}
                      message={msg}
                      sender={sender}
                      isSelf={msg.senderId === selfUserId}
                      appearance={appearance}
                      platform="macos"
                      isSelected={selectedMessageId === msg.id}
                      isExporting={isExporting}
                      animateIn={isLastPopIn}
                      isDragging={draggingId === msg.id}
                      dropIndicator={dropTarget?.id === msg.id ? dropTarget.pos : null}
                      onSelect={() => onSelectMessage(msg.id)}
                      onSwapSide={() => onSwapSide(msg.id)}
                      onMoveUp={() => onMoveMessage(msg.id, -1)}
                      onMoveDown={() => onMoveMessage(msg.id, 1)}
                      onDuplicate={() => onDuplicateMessage(msg.id)}
                      onDelete={() => onDeleteMessage(msg.id)}
                      onPreviewImage={(url) => setLightboxUrl(url)}
                      onDragStartItem={(e) => {
                        setDraggingId(msg.id);
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('text/plain', msg.id);
                      }}
                      onDragOverItem={(e) => {
                        if (!draggingId || draggingId === msg.id) return;
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        const rect = e.currentTarget.getBoundingClientRect();
                        const pos = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                        setDropTarget((prev) =>
                          prev?.id === msg.id && prev.pos === pos ? prev : { id: msg.id, pos }
                        );
                      }}
                      onDropItem={(e) => {
                        e.preventDefault();
                        const fromId = draggingId || e.dataTransfer.getData('text/plain');
                        if (fromId && fromId !== msg.id) {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const pos = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                          onReorderMessage(fromId, msg.id, pos);
                        }
                        setDraggingId(null);
                        setDropTarget(null);
                      }}
                      onDragEndItem={() => {
                        setDraggingId(null);
                        setDropTarget(null);
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* macOS WeChat 4.x Composer Area */}
          {appearance.showInputBar && (
            <div
              className="h-[144px] shrink-0 flex flex-col px-[18px] pt-[10px] pb-[12px]"
              style={{
                backgroundColor: chatBgDefault,
                borderTop: `0.5px solid ${borderCol}`,
              }}
            >
              {/* Toolbar */}
              <div className="flex items-center justify-between mb-[8px]">
                <div className="flex items-center gap-[16px]">
                  <MacWeChatIcon name="sticker" size={19} color={iconMuted} />
                  <MacWeChatIcon name="folder" size={19} color={iconMuted} />
                  <MacWeChatIcon name="scissor" size={19} color={iconMuted} />
                  <MacWeChatIcon name="wechatRegular" size={19} color={iconMuted} />
                </div>
                <div className="flex items-center gap-[15px]">
                  <MacWeChatIcon name="phone" size={19} color={iconMuted} />
                  <MacWeChatIcon name="video" size={19} color={iconMuted} />
                </div>
              </div>

              {/* Draft Input Box */}
              <div
                className="flex-1 text-[14px] leading-[1.45] overflow-hidden whitespace-pre-wrap break-words"
                style={{ color: fgPrimary }}
              >
                {appearance.inputDraft ? (
                  appearance.inputDraft
                ) : (
                  <span style={{ color: fgMuted, opacity: 0.45 }} />
                )}
              </div>

              {/* Send Button */}
              <div className="flex items-center justify-end">
                <div
                  className="px-[20px] py-[5px] rounded-[5px] text-[13px] font-medium"
                  style={{
                    backgroundColor: appearance.inputDraft.trim()
                      ? '#07C160'
                      : isDark
                        ? 'rgba(255,255,255,0.08)'
                        : 'rgba(0,0,0,0.06)',
                    color: appearance.inputDraft.trim()
                      ? '#FFFFFF'
                      : isDark
                        ? 'rgba(255,255,255,0.35)'
                        : 'rgba(0,0,0,0.3)',
                  }}
                >
                  发送(S)
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox */}
      {lightboxUrl && !isExporting && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6 backdrop-blur-sm cursor-zoom-out"
          onClick={() => setLightboxUrl(null)}
        >
          <img
            src={lightboxUrl}
            alt="预览大图"
            className="max-w-[90vw] max-h-[85vh] rounded-lg shadow-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
