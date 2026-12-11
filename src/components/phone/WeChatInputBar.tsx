import React from 'react';
import { AppearanceSettings } from '../../types/chat';
import { InputEmojiIcon, InputPlusIcon, InputVoiceIcon } from './WeChatIcons';

interface Props {
  appearance: AppearanceSettings;
}

export const WeChatInputBar: React.FC<Props> = ({ appearance }) => {
  if (!appearance.showInputBar) {
    return appearance.showHomeIndicator ? (
      <div
        className="flex items-end justify-center pb-[8px] pt-[6px] shrink-0"
        style={{
          backgroundColor:
            appearance.chatBgType === 'transparent'
              ? 'transparent'
              : appearance.theme === 'dark'
                ? '#111111'
                : '#EDEDED',
        }}
      >
        <div
          className="w-[134px] h-[5px] rounded-full"
          style={{
            backgroundColor: appearance.theme === 'dark' ? 'rgba(255,255,255,0.85)' : '#000000',
          }}
        />
      </div>
    ) : null;
  }

  const isDark = appearance.theme === 'dark';
  const barBg = isDark ? '#1E1E1E' : '#F7F7F7';
  const inputBg = isDark ? '#2C2C2C' : '#FFFFFF';
  const iconColor = isDark ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.85)';
  const textColor = isDark ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.9)';
  const borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  return (
    <div
      className="ios-wechat-font shrink-0 select-none"
      style={{
        backgroundColor: barBg,
        borderTop: `0.5px solid ${borderColor}`,
      }}
    >
      <div className="flex items-center gap-[9px] px-[10px] py-[8px]">
        <InputVoiceIcon color={iconColor} />
        <div
          className="flex-1 min-h-[38px] max-h-[72px] rounded-[6px] px-[10px] py-[8px] flex items-center text-[15.5px] leading-[1.3] overflow-hidden"
          style={{
            backgroundColor: inputBg,
            color: textColor,
          }}
        >
          {appearance.inputDraft ? (
            <span className="truncate">{appearance.inputDraft}</span>
          ) : (
            <span className="opacity-0">.</span>
          )}
        </div>
        <InputEmojiIcon color={iconColor} />
        <InputPlusIcon color={iconColor} />
      </div>

      {/* iOS Home Indicator */}
      {appearance.showHomeIndicator && (
        <div className="flex items-center justify-center pt-[10px] pb-[8px]">
          <div
            className="w-[134px] h-[5px] rounded-full"
            style={{
              backgroundColor: isDark ? 'rgba(255,255,255,0.88)' : '#000000',
            }}
          />
        </div>
      )}
    </div>
  );
};
