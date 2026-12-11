import React from 'react';

/**
 * Exact bubble tail geometry extracted from WeChat.app wedesign.rcc
 * (/gui/svg/chat/message_bubble/chatbubble_right_default.svg & chatbubble_left_default.svg)
 */
export const BubbleTail: React.FC<{ side: 'left' | 'right'; color: string }> = ({
  side,
  color,
}) => {
  if (side === 'right') {
    return (
      <svg
        width="6"
        height="13"
        viewBox="0 0 6 13"
        fill="none"
        className="absolute -right-[5.5px] top-[13px] pointer-events-none select-none"
      >
        <path
          d="M0 0C0 1.4 0.54 2.7 1.47 3.5L4.11 5.8C5.09 6.65 5.09 8.23 4.11 9.08L1.47 11.37C0.54 12.17 0 13.38 0 14.65V0Z"
          transform="translate(0 -1.2)"
          fill={color}
        />
      </svg>
    );
  }
  return (
    <svg
      width="6"
      height="13"
      viewBox="0 0 6 13"
      fill="none"
      className="absolute -left-[5.5px] top-[13px] pointer-events-none select-none"
    >
      <path
        d="M6 0C6 1.4 5.46 2.7 4.53 3.5L1.89 5.8C0.91 6.65 0.91 8.23 1.89 9.08L4.53 11.37C5.46 12.17 6 13.38 6 14.65V0Z"
        transform="translate(0 -1.2)"
        fill={color}
      />
    </svg>
  );
};

/**
 * Exact 3-arc voice wave geometry extracted from WeChat.app
 * (/gui/svg/chat/voice/voice_me_3.svg & voice_friends_3.svg)
 * Supports step-by-step 1->2->3 official frame playback animation!
 */
export const WeChatVoiceWave: React.FC<{
  side: 'left' | 'right';
  color: string;
  playingFrame: 0 | 1 | 2 | 3; // 0 = idle (all 3 shown), 1/2/3 = animating frame
}> = ({ side, color, playingFrame }) => {
  const show1 = true;
  const show2 = playingFrame === 0 || playingFrame >= 2;
  const show3 = playingFrame === 0 || playingFrame === 3;

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 21 21"
      fill="none"
      style={{
        transform: side === 'right' ? 'scaleX(-1)' : undefined,
      }}
      className="shrink-0"
    >
      {show1 && (
        <path
          d="M6.72173 7.74375C7.43428 8.44914 7.875 9.42362 7.875 10.5C7.875 11.5764 7.43428 12.5509 6.72173 13.2563L3.9375 10.5L6.72173 7.74375Z"
          fill={color}
        />
      )}
      {show2 && (
        <path
          d="M12.4688 10.5C12.4688 12.8319 11.5141 14.9431 9.9705 16.4714L8.57789 15.0938C9.76547 13.9181 10.5 12.294 10.5 10.5C10.5 8.70653 9.76588 7.0828 8.57888 5.90723L9.9705 4.52862C11.5141 6.05692 12.4688 8.16809 12.4688 10.5Z"
          fill={color}
        />
      )}
      {show3 && (
        <path
          d="M17.0625 10.5C17.0625 14.0874 15.5938 17.3353 13.2193 19.6865L11.8267 18.3089C13.8452 16.3103 15.0938 13.5495 15.0938 10.5C15.0938 7.4505 13.8452 4.68967 11.8267 2.69112L13.2193 1.31349C15.5938 3.6647 17.0625 6.91256 17.0625 10.5Z"
          fill={color}
        />
      )}
    </svg>
  );
};

export const BackChevronIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="11" height="19" viewBox="0 0 11 19" fill="none">
    <path
      d="M9.5 1.5L1.8 9.2C1.63 9.37 1.63 9.63 1.8 9.8L9.5 17.5"
      stroke={color}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const MoreDotsIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <circle cx="5.5" cy="12" r="1.65" fill={color} />
    <circle cx="12" cy="12" r="1.65" fill={color} />
    <circle cx="18.5" cy="12" r="1.65" fill={color} />
  </svg>
);

export const MuteBellIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="shrink-0 opacity-55">
    <path
      d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line x1="3" y1="3" x2="21" y2="21" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const InputVoiceIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="14" r="12.2" stroke={color} strokeWidth="1.5" />
    <path
      d="M10.8 11.4C11.5 12.1 11.9 13 11.9 14C11.9 15 11.5 15.9 10.8 16.6L8.3 14L10.8 11.4Z"
      fill={color}
    />
    <path
      d="M13.4 9.7C14.6 10.8 15.3 12.3 15.3 14C15.3 15.7 14.6 17.2 13.4 18.3"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M16.1 7.6C17.9 9.2 19 11.5 19 14C19 16.5 17.9 18.8 16.1 20.4"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export const InputEmojiIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="14" r="12.2" stroke={color} strokeWidth="1.5" />
    <circle cx="10" cy="11.5" r="1.4" fill={color} />
    <circle cx="18" cy="11.5" r="1.4" fill={color} />
    <path
      d="M9.4 16.2C10.3 18.6 12 19.6 14 19.6C16 19.6 17.7 18.6 18.6 16.2H9.4Z"
      stroke={color}
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

export const InputPlusIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="14" r="12.2" stroke={color} strokeWidth="1.5" />
    <path d="M14 8.5V19.5M8.5 14H19.5" stroke={color} strokeWidth="1.55" strokeLinecap="round" />
  </svg>
);

export const RedExclamationIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="shrink-0">
    <circle cx="10" cy="10" r="9.5" fill="#FA5151" />
    <rect x="9.1" y="4.8" width="1.8" height="6.8" rx="0.9" fill="#FFFFFF" />
    <circle cx="10" cy="14.4" r="1.1" fill="#FFFFFF" />
  </svg>
);

export const TransferIcon: React.FC<{ status: 'pending' | 'received' | 'refunded' }> = ({
  status,
}) => {
  if (status === 'received') {
    return (
      <svg width="38" height="38" viewBox="0 0 40 40" fill="none" className="shrink-0">
        <circle cx="20" cy="20" r="17.5" stroke="#FFFFFF" strokeWidth="2.2" />
        <path
          d="M12.5 20.5L17.6 25.4L27.8 15"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (status === 'refunded') {
    return (
      <svg width="38" height="38" viewBox="0 0 40 40" fill="none" className="shrink-0">
        <circle cx="20" cy="20" r="17.5" stroke="#FFFFFF" strokeWidth="2.2" />
        <path
          d="M25.5 24.5C24.4 20.4 20.8 18 15.5 18H13.5M13.5 18L17.5 14M13.5 18L17.5 22"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="38" height="38" viewBox="0 0 40 40" fill="none" className="shrink-0">
      <circle cx="20" cy="20" r="17.5" stroke="#FFFFFF" strokeWidth="2.2" />
      <path
        d="M13 17H27L23 13M27 23H13L17 27"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const RedPacketIcon: React.FC<{ opened: boolean }> = ({ opened }) => (
  <svg width="36" height="40" viewBox="0 0 36 42" fill="none" className="shrink-0">
    <rect
      x="2"
      y="2"
      width="32"
      height="38"
      rx="4"
      fill={opened ? '#F5A664' : '#E35344'}
    />
    <path
      d="M2 13C8.5 18.2 27.5 18.2 34 13V6C34 3.79 32.21 2 30 2H6C3.79 2 2 3.79 2 6V13Z"
      fill={opened ? '#F3B47C' : '#EA5F4E'}
    />
    <path
      d="M2 13C8.5 18.2 27.5 18.2 34 13"
      stroke={opened ? '#FCE1C3' : '#F4C674'}
      strokeWidth="1.2"
      opacity="0.85"
    />
    <circle cx="18" cy="17.5" r="5" fill={opened ? '#FCE1C3' : '#F6C978'} />
    <text
      x="18"
      y="20.4"
      textAnchor="middle"
      fontSize="7.5"
      fontWeight="700"
      fill={opened ? '#E38B43' : '#D94335'}
    >
      ¥
    </text>
  </svg>
);

export const CallTypeIcon: React.FC<{
  type: 'voice' | 'video';
  side: 'left' | 'right';
  color: string;
}> = ({ type, side, color }) => {
  if (type === 'video') {
    return (
      <svg
        width="20"
        height="18"
        viewBox="0 0 22 18"
        fill="none"
        style={{ transform: side === 'right' ? 'scaleX(-1)' : undefined }}
        className="shrink-0"
      >
        <rect x="1.5" y="3" width="13.2" height="12" rx="2.4" stroke={color} strokeWidth="1.6" />
        <path
          d="M15 7.4L20 4.5V13.5L15 10.6"
          stroke={color}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" className="shrink-0">
      <path
        d="M5.4 3.4C6.1 2.8 7.2 2.9 7.7 3.7L9.1 5.9C9.5 6.5 9.4 7.3 8.8 7.8L7.7 8.7C8.4 10.2 9.8 11.6 11.3 12.3L12.2 11.2C12.7 10.6 13.5 10.5 14.1 10.9L16.3 12.3C17.1 12.8 17.2 13.9 16.6 14.6L15.7 15.6C14.9 16.5 13.6 16.9 12.4 16.5C8.5 15.2 4.8 11.5 3.5 7.6C3.1 6.4 3.5 5.1 4.4 4.3L5.4 3.4Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
};
