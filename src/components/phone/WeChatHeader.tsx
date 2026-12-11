import React from 'react';
import { AppearanceSettings } from '../../types/chat';
import { BackChevronIcon, MoreDotsIcon, MuteBellIcon } from './WeChatIcons';

interface Props {
  appearance: AppearanceSettings;
  resolvedTitle: string;
}

export const WeChatHeader: React.FC<Props> = ({ appearance, resolvedTitle }) => {
  const isDark = appearance.theme === 'dark';
  const bg = isDark ? '#111111' : '#EDEDED';
  const fg = isDark ? 'rgba(255,255,255,0.92)' : 'rgba(0,0,0,0.9)';
  const borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  const displayTitle = appearance.isTyping
    ? '对方正在输入...'
    : appearance.chatMode === 'group'
      ? `${resolvedTitle || '微信群聊'}(${Math.max(2, appearance.groupMemberCount)})`
      : resolvedTitle || '微信好友';

  return (
    <div
      className="ios-wechat-font relative flex items-center justify-between px-[12px] h-[44px] shrink-0 select-none"
      style={{
        backgroundColor: bg,
        borderBottom: `0.5px solid ${borderColor}`,
        color: fg,
      }}
    >
      {/* Left Back + Unread Badge */}
      <div className="flex items-center gap-[5px] min-w-[68px]">
        <BackChevronIcon color={fg} />
        {appearance.unreadBackCount.trim() !== '' && (
          <span
            className="inline-flex items-center justify-center h-[21px] min-w-[21px] px-[6px] rounded-full text-[13px] font-medium leading-none"
            style={{
              backgroundColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.1)',
              color: fg,
            }}
          >
            {appearance.unreadBackCount.trim()}
          </span>
        )}
      </div>

      {/* Center Title */}
      <div className="flex items-center justify-center gap-[4px] max-w-[220px] truncate">
        <span className="text-[16.5px] font-medium tracking-[-0.01em] truncate">
          {displayTitle}
        </span>
        {appearance.isMuted && <MuteBellIcon color={fg} />}
      </div>

      {/* Right Ellipsis */}
      <div className="flex items-center justify-end min-w-[68px] pr-[2px]">
        <MoreDotsIcon color={fg} />
      </div>
    </div>
  );
};
