import React, { useEffect, useId, useState } from 'react';
import { AppearanceSettings } from '../../types/chat';

interface Props {
  appearance: AppearanceSettings;
}

export const IOSStatusBar: React.FC<Props> = ({ appearance }) => {
  const batteryClipId = useId();
  const [liveTime, setLiveTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });

  useEffect(() => {
    if (!appearance.followSystemTime) return;
    const update = () => {
      const now = new Date();
      setLiveTime(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      );
    };
    update();
    const timer = setInterval(update, 10000);
    return () => clearInterval(timer);
  }, [appearance.followSystemTime]);

  if (!appearance.showStatusBar) return null;

  const isDark = appearance.theme === 'dark';
  const fg = isDark ? '#FFFFFF' : '#000000';
  const bg = isDark ? '#111111' : '#EDEDED';
  const timeText = appearance.followSystemTime ? liveTime : appearance.statusTime || '20:18';
  const battery = Math.max(0, Math.min(100, appearance.batteryLevel));

  const batteryFill = appearance.batteryCharging
    ? '#34C759'
    : battery <= 20
      ? '#FF3B30'
      : fg;

  return (
    <div
      className="ios-wechat-font relative flex items-center justify-between px-[26px] pt-[12px] pb-[6px] select-none shrink-0"
      style={{
        backgroundColor: bg,
        color: fg,
        height: appearance.showDynamicIsland ? '52px' : '44px',
      }}
    >
      {/* Left: Time */}
      <div className="w-[74px] flex items-center justify-start">
        <span className="text-[15.5px] font-semibold tracking-[-0.02em] leading-none">
          {timeText}
        </span>
      </div>

      {/* Center: Dynamic Island */}
      {appearance.showDynamicIsland && (
        <div
          className="absolute left-1/2 -translate-x-1/2 top-[11px] w-[114px] h-[32px] rounded-full bg-black flex items-center justify-end pr-[10px]"
          style={{
            boxShadow: isDark ? '0 0 0 0.5px rgba(255,255,255,0.08)' : undefined,
          }}
        >
          <div className="w-[10px] h-[10px] rounded-full bg-[#12192E] border border-[#1E293B]" />
        </div>
      )}

      {/* Right: Signal + Network + Battery */}
      <div className="flex items-center gap-[5px]">
        {/* Cellular signal bars */}
        <svg width="17" height="12" viewBox="0 0 17 12" fill="none">
          {[0, 1, 2, 3].map((i) => {
            const h = 4 + i * 2.5;
            const active = i < appearance.signalLevel;
            return (
              <rect
                key={i}
                x={i * 4.2}
                y={12 - h}
                width="3"
                height={h}
                rx="1"
                fill={fg}
                fillOpacity={active ? 1 : 0.25}
              />
            );
          })}
        </svg>

        {/* Network */}
        {appearance.networkType === 'Wi-Fi' ? (
          <svg width="15.5" height="12" viewBox="0 0 16 12" fill="none">
            <path
              d="M8 10.8C8.65 10.8 9.2 10.25 9.2 9.6C9.2 8.95 8.65 8.4 8 8.4C7.35 8.4 6.8 8.95 6.8 9.6C6.8 10.25 7.35 10.8 8 10.8Z"
              fill={fg}
            />
            <path
              d="M4.8 7.5C5.65 6.65 6.75 6.2 8 6.2C9.25 6.2 10.35 6.65 11.2 7.5"
              stroke={fg}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M2.2 4.8C3.75 3.25 5.75 2.4 8 2.4C10.25 2.4 12.25 3.25 13.8 4.8"
              stroke={fg}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <span className="text-[12px] font-semibold tracking-tight leading-none">
            {appearance.networkType}
          </span>
        )}

        {/* Authentic iOS 17/18 Battery SVG */}
        <div className="flex items-center ml-[1px]">
          {appearance.showBatteryPercent ? (
            <svg width="28" height="13.5" viewBox="0 0 28 13.5" fill="none" className="block shrink-0">
              <defs>
                <clipPath id={`${batteryClipId}-body`}>
                  <rect x="0" y="0.25" width="24.5" height="13" rx="3.8" />
                </clipPath>
                <clipPath id={`${batteryClipId}-fill`}>
                  <rect
                    x="0"
                    y="0.25"
                    width={Math.max(0, Math.min(24.5, (24.5 * battery) / 100))}
                    height="13"
                  />
                </clipPath>
              </defs>

              {/* Translucent capsule track */}
              <rect
                x="0"
                y="0.25"
                width="24.5"
                height="13"
                rx="3.8"
                fill={isDark ? 'rgba(255,255,255,0.34)' : 'rgba(0,0,0,0.34)'}
              />

              {/* Edge-to-edge battery level fill clipped to capsule */}
              <g clipPath={`url(#${batteryClipId}-body)`}>
                <rect
                  x="0"
                  y="0.25"
                  width={Math.max(0, Math.min(24.5, (24.5 * battery) / 100))}
                  height="13"
                  fill={batteryFill}
                />

                {/* Digits over unfilled track (cap-height centered for numerals 0-9) */}
                <text
                  x="12.25"
                  y={battery >= 100 ? '9.75' : '10.05'}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={battery >= 100 ? '8.4' : '9.4'}
                  fontWeight="700"
                  fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif"
                >
                  {battery}
                </text>

                {/* Digits over filled area (auto-contrasts in Dark Mode white fill!) */}
                <g clipPath={`url(#${batteryClipId}-fill)`}>
                  <text
                    x="12.25"
                    y={battery >= 100 ? '9.75' : '10.05'}
                    textAnchor="middle"
                    fill={
                      appearance.batteryCharging || battery <= 20
                        ? '#FFFFFF'
                        : isDark
                          ? '#000000'
                          : '#FFFFFF'
                    }
                    fontSize={battery >= 100 ? '8.4' : '9.4'}
                    fontWeight="700"
                    fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif"
                  >
                    {battery}
                  </text>
                </g>
              </g>

              {/* Battery terminal nub */}
              <path
                d="M26 4.75C26.9 5 27.4 5.8 27.4 6.75C27.4 7.7 26.9 8.5 26 8.75V4.75Z"
                fill={isDark ? 'rgba(255,255,255,0.42)' : 'rgba(0,0,0,0.36)'}
              />
            </svg>
          ) : (
            <svg width="28" height="13.5" viewBox="0 0 28 13.5" fill="none" className="block shrink-0">
              <rect
                x="0.6"
                y="0.85"
                width="23.3"
                height="11.8"
                rx="3.3"
                stroke={isDark ? 'rgba(255,255,255,0.42)' : 'rgba(0,0,0,0.36)'}
                strokeWidth="1.1"
              />
              <rect
                x="2.2"
                y="2.45"
                width={Math.max(0, Math.min(20.1, (20.1 * battery) / 100))}
                height="8.6"
                rx="1.8"
                fill={batteryFill}
              />
              <path
                d="M25.6 4.75C26.5 5 27 5.8 27 6.75C27 7.7 26.5 8.5 25.6 8.75V4.75Z"
                fill={isDark ? 'rgba(255,255,255,0.42)' : 'rgba(0,0,0,0.36)'}
              />
            </svg>
          )}

          {appearance.batteryCharging && (
            <svg width="8" height="12" viewBox="0 0 8 12" fill="none" className="ml-[1px] shrink-0">
              <path d="M4.8 0.5L0.8 6.5H3.8L3.2 11.5L7.2 5.5H4.2L4.8 0.5Z" fill="#34C759" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};
