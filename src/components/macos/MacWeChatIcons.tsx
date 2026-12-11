import React from 'react';
import rawIcons from '../../data/macWeChatIcons.json';

interface IconDef {
  viewBox: string;
  paths: { d: string; fillRule: string }[];
}

const ICONS = rawIcons as Record<string, IconDef>;

export type MacIconName =
  | 'wechatFilled'
  | 'wechatRegular'
  | 'contacts'
  | 'favorites'
  | 'moments'
  | 'miniProgram'
  | 'mobile'
  | 'menu'
  | 'search'
  | 'plus'
  | 'sticker'
  | 'folder'
  | 'scissor'
  | 'video'
  | 'pushpin'
  | 'phone';

/**
 * Official macOS WeChat 4.x WeDesign SVG icons extracted directly from WeChat.app wedesign.rcc
 */
export const MacWeChatIcon: React.FC<{
  name: MacIconName;
  size?: number;
  color?: string;
  className?: string;
}> = ({ name, size = 20, color = 'currentColor', className }) => {
  const def = ICONS[name];
  if (!def) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox={def.viewBox}
      fill="none"
      className={className}
    >
      {def.paths.map((p, idx) => (
        <path
          key={idx}
          d={p.d}
          fill={color}
          fillRule={p.fillRule === 'evenodd' ? 'evenodd' : 'nonzero'}
          clipRule={p.fillRule === 'evenodd' ? 'evenodd' : undefined}
        />
      ))}
    </svg>
  );
};

export const MacTrafficLights: React.FC<{ inactive?: boolean }> = ({ inactive = false }) => (
  <div className="flex items-center gap-[8px] select-none shrink-0">
    <span
      className="w-[12px] h-[12px] rounded-full inline-block"
      style={{
        backgroundColor: inactive ? '#D1D1D6' : '#FF5F56',
        boxShadow: inactive ? undefined : 'inset 0 0 0 0.5px rgba(0,0,0,0.14)',
      }}
    />
    <span
      className="w-[12px] h-[12px] rounded-full inline-block"
      style={{
        backgroundColor: inactive ? '#D1D1D6' : '#FFBD2E',
        boxShadow: inactive ? undefined : 'inset 0 0 0 0.5px rgba(0,0,0,0.14)',
      }}
    />
    <span
      className="w-[12px] h-[12px] rounded-full inline-block"
      style={{
        backgroundColor: inactive ? '#D1D1D6' : '#27C93F',
        boxShadow: inactive ? undefined : 'inset 0 0 0 0.5px rgba(0,0,0,0.14)',
      }}
    />
  </div>
);
