import React, { useState } from 'react';
import { ChatMessage } from '../../types/chat';
import { getExternalAppById } from '../../data/externalShareApps';
import { BubbleTail } from './WeChatIcons';

interface Props {
  message: ChatMessage;
  isSelf: boolean;
  isDark: boolean;
  isExporting: boolean;
}

/**
 * 1:1 renderer for WeChat Open Platform iOS/macOS external share cards:
 * - WXWebpageObject (webpage)
 * - WXMusicObject (music classic card, e.g. 网易云音乐 / QQ音乐)
 * - WXMusicVideoObject (musicVideo immersive album card, OpenSDK 1.8.9+)
 * - WXVideoObject (video link card with play overlay)
 * - WXMiniProgramObject (miniprogram 5:4 HD card with official mini_program.svg badge)
 */
export const ExternalShareCard: React.FC<Props> = ({
  message,
  isSelf,
  isDark,
  isExporting,
}) => {
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);

  const kind = message.shareKind || 'webpage';
  const cardBg = isDark ? '#2C2C2C' : '#FFFFFF';
  const fgPrimary = isDark ? 'rgba(255,255,255,0.92)' : 'rgba(0,0,0,0.9)';
  const fgMuted = isDark ? 'rgba(255,255,255,0.48)' : 'rgba(0,0,0,0.48)';
  const divider = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';

  const appMeta = getExternalAppById(message.shareAppId);
  const appIcon = message.shareAppIcon || appMeta?.icon;
  const sourceLabel = message.linkSource || appMeta?.name || '';

  // 1. WXMiniProgramObject (5:4 aspect ratio HD preview card + official purple mini_program.svg)
  if (kind === 'miniprogram') {
    const envBadge =
      message.miniProgramType === 'test'
        ? '开发版'
        : message.miniProgramType === 'preview'
          ? '体验版'
          : '';

    return (
      <div
        className="relative rounded-[5px] w-[240px] select-none"
        style={{
          backgroundColor: cardBg,
          boxShadow: isDark ? undefined : '0 0 0 0.5px rgba(0,0,0,0.04)',
        }}
      >
        <BubbleTail side={isSelf ? 'right' : 'left'} color={cardBg} />

        {/* Mini Program Header */}
        <div className="px-[11px] pt-[10px] pb-[7px]">
          <div className="flex items-center gap-[6px] mb-[6px]">
            {appIcon ? (
              <img
                src={appIcon}
                alt={sourceLabel}
                className="w-[18px] h-[18px] rounded-full object-cover shrink-0"
                draggable={false}
              />
            ) : (
              <img
                src="/wechat-assets/share/mini_program.svg"
                alt="小程序"
                className="w-[16px] h-[16px] shrink-0"
                draggable={false}
              />
            )}
            <span className="text-[12px] truncate" style={{ color: fgMuted }}>
              {sourceLabel || '微信小程序'}
            </span>
          </div>

          <div
            className="text-[15px] leading-[1.35] line-clamp-2 mb-[8px]"
            style={{ color: fgPrimary }}
          >
            {message.linkTitle || '小程序卡片标题'}
          </div>

          {/* Official 5:4 HD preview image (per WXMiniProgramObject.hdImageData spec) */}
          <div
            className="w-full aspect-[5/4] rounded-[3px] overflow-hidden"
            style={{ backgroundColor: isDark ? '#1F1F1F' : '#F3F4F6' }}
          >
            <img
              src={message.linkThumb || '/wechat-assets/share/weapp_thumb_default.png'}
              alt="小程序封面"
              className="w-full h-full object-cover block"
              draggable={false}
            />
          </div>
        </div>

        {/* Official Mini Program Footer */}
        <div
          className="px-[11px] py-[5px] flex items-center justify-between text-[11px]"
          style={{
            borderTop: `0.5px solid ${divider}`,
            color: fgMuted,
          }}
        >
          <div className="flex items-center gap-[4px]">
            <img
              src="/wechat-assets/share/mini_program.svg"
              alt="小程序"
              className="w-[13px] h-[13px] shrink-0"
              draggable={false}
            />
            <span>小程序</span>
          </div>
          {envBadge && (
            <span className="px-[5px] py-[0.5px] rounded text-[10px] bg-amber-500/15 text-amber-600 font-medium">
              {envBadge}
            </span>
          )}
        </div>
      </div>
    );
  }

  // 2. WXMusicVideoObject (WeChat 8.0+ immersive album cover music video card)
  if (kind === 'musicVideo') {
    const singer = message.musicSinger || message.linkDesc || '未知歌手';
    return (
      <div
        className="relative rounded-[6px] w-[238px] select-none"
        style={{
          backgroundColor: cardBg,
          boxShadow: isDark ? undefined : '0 0 0 0.5px rgba(0,0,0,0.06)',
        }}
      >
        <BubbleTail side={isSelf ? 'right' : 'left'} color={cardBg} />

        {/* Large Square-ish Album Cover with Overlaid Info + Play Button */}
        <div className="relative w-full h-[214px] rounded-t-[6px] overflow-hidden bg-slate-900">
          <img
            src={
              message.linkThumb ||
              (isDark
                ? '/wechat-assets/share/music_placeholder_dark.svg'
                : '/wechat-assets/share/music_placeholder_light.svg')
            }
            alt="专辑封面"
            className="w-full h-full object-cover block"
            draggable={false}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(0,0,0,0.04) 35%, rgba(0,0,0,0.72) 100%)',
            }}
          />

          {/* Top-left Music Video subtle badge */}
          {message.musicDuration && (
            <div className="absolute top-[8px] right-[8px] px-[6px] py-[2px] rounded-full bg-black/45 text-white/90 text-[10px] backdrop-blur-xs">
              {message.musicDuration}
            </div>
          )}

          {/* Bottom Song Info + Official Ting Play/Pause Button */}
          <div className="absolute inset-x-0 bottom-0 p-[11px] flex items-end justify-between gap-[8px]">
            <div className="min-w-0 flex-1 text-white">
              <div className="text-[15.5px] font-semibold leading-[1.3] truncate drop-shadow-xs">
                {message.linkTitle || '未命名歌曲'}
              </div>
              <div className="text-[12px] text-white/80 truncate mt-[2px]">
                {singer}
                {message.musicAlbum ? ` · ${message.musicAlbum}` : ''}
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                if (isExporting) return;
                e.stopPropagation();
                setIsPlayingMusic((v) => !v);
              }}
              className="w-[34px] h-[34px] rounded-full bg-white/25 backdrop-blur-sm border border-white/35 flex items-center justify-center shrink-0 hover:bg-white/35 transition"
              title={isPlayingMusic ? '暂停试听状态' : '切换播放状态'}
            >
              <img
                src={
                  isPlayingMusic
                    ? '/wechat-assets/share/audio_pause.svg'
                    : '/wechat-assets/share/audio_play.svg'
                }
                alt={isPlayingMusic ? '暂停' : '播放'}
                className="w-[18px] h-[18px]"
                draggable={false}
              />
            </button>
          </div>
        </div>

        {/* Source Footer */}
        <div
          className="px-[11px] py-[5.5px] flex items-center gap-[5px] text-[11px] rounded-b-[6px]"
          style={{
            backgroundColor: cardBg,
            color: fgMuted,
          }}
        >
          {appIcon && (
            <img
              src={appIcon}
              alt={sourceLabel}
              className="w-[14px] h-[14px] rounded-[3px] object-cover shrink-0"
              draggable={false}
            />
          )}
          <span className="truncate">{sourceLabel || '音乐'}</span>
          <span className="ml-auto text-[10px] opacity-70">音乐视频</span>
        </div>
      </div>
    );
  }

  // 3. WXMusicObject / Classic Music Horizontal Card (e.g. 网易云音乐 / QQ音乐 classic WeChat share)
  if (kind === 'music') {
    const singer = message.musicSinger || message.linkDesc || '未知歌手';
    return (
      <div
        className="relative rounded-[5px] w-[242px] select-none"
        style={{
          backgroundColor: cardBg,
          boxShadow: isDark ? undefined : '0 0 0 0.5px rgba(0,0,0,0.05)',
        }}
      >
        <BubbleTail side={isSelf ? 'right' : 'left'} color={cardBg} />

        <div className="p-[11px] flex items-center gap-[10px]">
          {/* Album Thumb with Centered Play/Pause Overlay */}
          <div
            onClick={(e) => {
              if (isExporting) return;
              e.stopPropagation();
              setIsPlayingMusic((v) => !v);
            }}
            className="relative w-[52px] h-[52px] rounded-[4px] overflow-hidden shrink-0 cursor-pointer bg-slate-200"
          >
            <img
              src={
                message.linkThumb ||
                (isDark
                  ? '/wechat-assets/share/music_placeholder_dark.svg'
                  : '/wechat-assets/share/music_placeholder_light.svg')
              }
              alt="封面"
              className="w-full h-full object-cover block"
              draggable={false}
            />
            <div className="absolute inset-0 bg-black/28 flex items-center justify-center">
              <div className="w-[24px] h-[24px] rounded-full bg-black/45 border border-white/65 flex items-center justify-center">
                <img
                  src={
                    isPlayingMusic
                      ? '/wechat-assets/share/audio_pause.svg'
                      : '/wechat-assets/share/audio_play.svg'
                  }
                  alt={isPlayingMusic ? '暂停' : '播放'}
                  className="w-[13px] h-[13px]"
                  draggable={false}
                />
              </div>
            </div>
          </div>

          {/* Song Title + Singer */}
          <div className="min-w-0 flex-1">
            <div
              className="text-[15px] font-normal leading-[1.32] line-clamp-2"
              style={{ color: fgPrimary }}
            >
              {message.linkTitle || '晴天'}
            </div>
            <div className="text-[12px] truncate mt-[3px]" style={{ color: fgMuted }}>
              {singer}
              {message.musicAlbum ? ` · ${message.musicAlbum}` : ''}
            </div>
          </div>
        </div>

        {/* Source App Footer */}
        <div
          className="px-[11px] py-[4.5px] flex items-center justify-between text-[11px]"
          style={{
            borderTop: `0.5px solid ${divider}`,
            color: fgMuted,
          }}
        >
          <div className="flex items-center gap-[5px] min-w-0">
            {appIcon && (
              <img
                src={appIcon}
                alt={sourceLabel}
                className="w-[13px] h-[13px] rounded-[3px] object-cover shrink-0"
                draggable={false}
              />
            )}
            <span className="truncate">{sourceLabel || '网易云音乐'}</span>
          </div>
          {isPlayingMusic && (
            <span className="text-[10px] text-[#07C160] font-medium shrink-0">播放中</span>
          )}
        </div>
      </div>
    );
  }

  // 4. WXVideoObject (External Video Link Card, e.g. 哔哩哔哩 / 抖音)
  if (kind === 'video') {
    return (
      <div
        className="relative rounded-[5px] w-[240px] select-none"
        style={{
          backgroundColor: cardBg,
          boxShadow: isDark ? undefined : '0 0 0 0.5px rgba(0,0,0,0.05)',
        }}
      >
        <BubbleTail side={isSelf ? 'right' : 'left'} color={cardBg} />

        <div className="p-[11px]">
          <div
            className="text-[15px] leading-[1.35] line-clamp-2"
            style={{ color: fgPrimary }}
          >
            {message.linkTitle || '外部视频分享'}
          </div>
          <div className="flex items-start gap-[9px] mt-[7px]">
            <div
              className="flex-1 text-[12px] leading-[1.38] line-clamp-3"
              style={{ color: fgMuted }}
            >
              {message.linkDesc || '点击打开查看高清视频内容'}
            </div>
            <div className="relative w-[50px] h-[50px] rounded-[3px] overflow-hidden shrink-0 bg-slate-800">
              {message.linkThumb && (
                <img
                  src={message.linkThumb}
                  alt="视频缩略图"
                  className="w-full h-full object-cover block"
                  draggable={false}
                />
              )}
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <div className="w-[22px] h-[22px] rounded-full bg-black/45 border border-white/70 flex items-center justify-center">
                  <img
                    src="/wechat-assets/share/audio_play.svg"
                    alt="播放"
                    className="w-[12px] h-[12px]"
                    draggable={false}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {sourceLabel && (
          <div
            className="px-[11px] py-[4.5px] flex items-center gap-[5px] text-[11px]"
            style={{
              borderTop: `0.5px solid ${divider}`,
              color: fgMuted,
            }}
          >
            {appIcon && (
              <img
                src={appIcon}
                alt={sourceLabel}
                className="w-[13px] h-[13px] rounded-[3px] object-cover shrink-0"
                draggable={false}
              />
            )}
            <span className="truncate">{sourceLabel}</span>
          </div>
        )}
      </div>
    );
  }

  // 5. WXWebpageObject (Standard External Webpage Share Card, e.g. 知乎 / 小红书 / 公众号文章)
  return (
    <div
      className="relative rounded-[5px] w-[240px] select-none"
      style={{
        backgroundColor: cardBg,
        boxShadow: isDark ? undefined : '0 0 0 0.5px rgba(0,0,0,0.04)',
      }}
    >
      <BubbleTail side={isSelf ? 'right' : 'left'} color={cardBg} />
      <div className="p-[11px]">
        <div
          className="text-[15px] leading-[1.35] line-clamp-2"
          style={{ color: fgPrimary }}
        >
          {message.linkTitle || '周末露营必看攻略：10个超治愈营地推荐'}
        </div>
        <div className="flex items-start gap-[9px] mt-[6px]">
          <div
            className="flex-1 text-[12px] leading-[1.38] line-clamp-3"
            style={{ color: fgMuted }}
          >
            {message.linkDesc || '精选城市周边 1 小时车程宝藏露营点，附装备清单与避坑指南。'}
          </div>
          {message.linkThumb ? (
            <img
              src={message.linkThumb}
              alt="缩略图"
              className="w-[46px] h-[46px] rounded-[3px] object-cover shrink-0"
              draggable={false}
            />
          ) : (
            <div
              className="w-[46px] h-[46px] rounded-[3px] flex items-center justify-center shrink-0"
              style={{ backgroundColor: isDark ? '#3A3A3A' : '#EDEDED' }}
            >
              <img
                src="/wechat-assets/share/link_default.svg"
                alt="链接"
                className="w-[26px] h-[26px]"
                draggable={false}
              />
            </div>
          )}
        </div>
      </div>
      {sourceLabel && (
        <div
          className="px-[11px] py-[4.5px] flex items-center gap-[5px] text-[11px]"
          style={{
            borderTop: `0.5px solid ${divider}`,
            color: fgMuted,
          }}
        >
          {appIcon && (
            <img
              src={appIcon}
              alt={sourceLabel}
              className="w-[13px] h-[13px] rounded-[3px] object-cover shrink-0"
              draggable={false}
            />
          )}
          <span className="truncate">{sourceLabel}</span>
        </div>
      )}
    </div>
  );
};
