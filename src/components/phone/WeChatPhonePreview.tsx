import React, { useEffect, useRef, useState } from 'react';
import { AppearanceSettings, ChatMessage, ChatUser } from '../../types/chat';
import { IOSStatusBar } from './IOSStatusBar';
import { WeChatHeader } from './WeChatHeader';
import { WeChatInputBar } from './WeChatInputBar';
import { MessageItem } from './MessageItem';

export interface PhonePreviewProps {
  messages: ChatMessage[];
  users: ChatUser[];
  selfUserId: string;
  singlePeerId?: string;
  appearance: AppearanceSettings;
  selectedMessageId: string | null;
  visibleCount?: number | null; // null = show all; number = pop-in playback/export
  isExporting?: boolean;
  fullLengthMode?: boolean; // true when capturing full-height long screenshot
  onSelectMessage: (id: string | null) => void;
  onSwapSide: (id: string) => void;
  onMoveMessage: (id: string, dir: -1 | 1) => void;
  onReorderMessage: (fromId: string, toId: string, position: 'before' | 'after') => void;
  onDuplicateMessage: (id: string) => void;
  onDeleteMessage: (id: string) => void;
  captureRef?: React.RefObject<HTMLDivElement | null>;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
}

export const WeChatPhonePreview: React.FC<PhonePreviewProps> = ({
  messages,
  users,
  selfUserId,
  singlePeerId,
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
  const otherUser =
    (singlePeerId ? userMap.get(singlePeerId) : undefined) ||
    users.find((u) => u.id !== selfUserId) ||
    users[0];
  const resolvedTitle =
    appearance.chatMode === 'single'
      ? appearance.chatTitle || otherUser?.name || '微信好友'
      : appearance.chatTitle || '相亲相爱一家人';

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

  const chatBgStyle: React.CSSProperties = (() => {
    if (appearance.chatBgType === 'transparent') {
      return { backgroundColor: 'transparent' };
    }
    if (appearance.chatBgType === 'color') {
      return { backgroundColor: appearance.chatBgColor || (isDark ? '#111111' : '#EDEDED') };
    }
    if (appearance.chatBgType === 'image' && appearance.chatBgImage) {
      return {
        backgroundImage: `url(${appearance.chatBgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: isDark ? '#111111' : '#EDEDED',
      };
    }
    return { backgroundColor: isDark ? '#111111' : '#EDEDED' };
  })();

  return (
    <div className="relative">
      {/* Capture Target: exact iPhone 390 x 844 logical viewport */}
      <div
        ref={captureRef}
        className="ios-wechat-font flex flex-col overflow-hidden relative"
        style={{
          width: '390px',
          height: fullLengthMode ? 'auto' : '844px',
          minHeight: '844px',
          backgroundColor:
            appearance.chatBgType === 'transparent'
              ? 'transparent'
              : isDark
                ? '#111111'
                : '#EDEDED',
        }}
      >
        <IOSStatusBar appearance={appearance} />
        <WeChatHeader appearance={appearance} resolvedTitle={resolvedTitle} />

        {/* Chat Messages Area */}
        <div
          ref={listRef}
          data-chat-scroll-box="true"
          onClick={() => onSelectMessage(null)}
          className={`flex-1 min-h-0 py-[10px] ${
            fullLengthMode ? 'overflow-visible' : 'overflow-y-auto no-scrollbar'
          }`}
          style={chatBgStyle}
        >
          {displayedMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-8 opacity-45 select-none">
              <div className="text-sm">暂无聊天消息</div>
              <div className="text-xs mt-1">在左侧添加消息或使用「文本批量导入」</div>
            </div>
          ) : (
            <div
              ref={innerContentRef}
              data-chat-scroll-inner="true"
              className="flex flex-col gap-[2px]"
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

        <WeChatInputBar appearance={appearance} />
      </div>

      {/* In-app Image Lightbox */}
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
