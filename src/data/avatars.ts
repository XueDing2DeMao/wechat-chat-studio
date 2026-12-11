function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export interface AvatarPreset {
  id: string;
  label: string;
  url: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  {
    id: 'av-1',
    label: '青禾',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34D399"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#g1)"/>
        <circle cx="60" cy="46" r="22" fill="#ECFDF5"/>
        <path d="M24 114c4-24 20-36 36-36s32 12 36 36" fill="#ECFDF5"/>
        <circle cx="52" cy="44" r="3" fill="#065F46"/><circle cx="68" cy="44" r="3" fill="#065F46"/>
        <path d="M53 54c4 4 10 4 14 0" stroke="#065F46" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      </svg>
    `),
  },
  {
    id: 'av-2',
    label: '橘猫',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDE68A"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#g2)"/>
        <polygon points="28,52 34,20 56,38" fill="#FFFBEB"/>
        <polygon points="92,52 86,20 64,38" fill="#FFFBEB"/>
        <ellipse cx="60" cy="66" rx="34" ry="30" fill="#FFFBEB"/>
        <circle cx="47" cy="62" r="4" fill="#78350F"/><circle cx="73" cy="62" r="4" fill="#78350F"/>
        <ellipse cx="60" cy="70" rx="4" ry="3" fill="#F97316"/>
        <path d="M52 76c4 4 8 0 8-3 0 3 4 7 8 3" stroke="#78350F" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      </svg>
    `),
  },
  {
    id: 'av-3',
    label: '海风',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#60A5FA"/><stop offset="100%" stop-color="#2563EB"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#g3)"/>
        <circle cx="60" cy="48" r="23" fill="#EFF6FF"/>
        <path d="M37 42c6-14 40-14 46 0" fill="#1E3A8A"/>
        <path d="M22 115c5-25 22-37 38-37s33 12 38 37" fill="#DBEAFE"/>
        <circle cx="52" cy="49" r="2.8" fill="#1E3A8A"/><circle cx="68" cy="49" r="2.8" fill="#1E3A8A"/>
        <path d="M55 58c3 3 7 3 10 0" stroke="#1E3A8A" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      </svg>
    `),
  },
  {
    id: 'av-4',
    label: '樱桃',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="g4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F9A8D4"/><stop offset="100%" stop-color="#EC4899"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#g4)"/>
        <circle cx="60" cy="52" r="24" fill="#FFF1F2"/>
        <path d="M34 50c0-20 12-30 26-30s26 10 26 30c-8-10-16-14-26-14s-18 4-26 14z" fill="#831843"/>
        <path d="M24 115c6-24 20-35 36-35s30 11 36 35" fill="#FCE7F3"/>
        <circle cx="51" cy="54" r="2.8" fill="#831843"/><circle cx="69" cy="54" r="2.8" fill="#831843"/>
        <circle cx="44" cy="60" r="3.5" fill="#FBCFE8"/><circle cx="76" cy="60" r="3.5" fill="#FBCFE8"/>
      </svg>
    `),
  },
  {
    id: 'av-5',
    label: '暮云',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="g5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#A78BFA"/><stop offset="100%" stop-color="#6D28D9"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#g5)"/>
        <circle cx="60" cy="48" r="22" fill="#F5F3FF"/>
        <rect x="43" y="42" width="14" height="10" rx="4" stroke="#4C1D95" stroke-width="2.5" fill="none"/>
        <rect x="63" y="42" width="14" height="10" rx="4" stroke="#4C1D95" stroke-width="2.5" fill="none"/>
        <line x1="57" y1="47" x2="63" y2="47" stroke="#4C1D95" stroke-width="2.5"/>
        <path d="M23 115c5-25 21-37 37-37s32 12 37 37" fill="#EDE9FE"/>
      </svg>
    `),
  },
  {
    id: 'av-6',
    label: '山茶',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="g6" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FCA5A5"/><stop offset="100%" stop-color="#DC2626"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#g6)"/>
        <circle cx="60" cy="60" r="32" fill="#FEF2F2" opacity="0.22"/>
        <circle cx="60" cy="60" r="20" fill="#FEF2F2"/>
        <path d="M60 46c8 6 8 22 0 28-8-6-8-22 0-28z" fill="#EF4444" opacity="0.8"/>
        <path d="M46 60c6-8 22-8 28 0-6 8-22 8-28 0z" fill="#EF4444" opacity="0.8"/>
      </svg>
    `),
  },
  {
    id: 'av-7',
    label: '极夜',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="g7" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0F172A"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#g7)"/>
        <circle cx="76" cy="36" r="14" fill="#FDE047"/>
        <circle cx="82" cy="33" r="12" fill="#1E293B"/>
        <path d="M0 95 L38 56 L68 86 L92 64 L120 95 L120 120 L0 120 Z" fill="#475569"/>
      </svg>
    `),
  },
  {
    id: 'av-8',
    label: '抹茶',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="g8" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#86EFAC"/><stop offset="100%" stop-color="#16A34A"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#g8)"/>
        <rect x="28" y="34" width="64" height="52" rx="16" fill="#F0FDF4"/>
        <circle cx="48" cy="56" r="4.5" fill="#14532D"/><circle cx="72" cy="56" r="4.5" fill="#14532D"/>
        <path d="M51 69c5 5 13 5 18 0" stroke="#14532D" stroke-width="3" stroke-linecap="round" fill="none"/>
      </svg>
    `),
  },
];

export const RANDOM_NAMES = [
  '林晚晴',
  '陈墨轩',
  '苏念安',
  '阿泽不熬夜',
  '周小柚',
  '陆知行',
  '早安打工人',
  '沈星河',
  '可乐加冰',
  '许知意',
  '顾南风',
  '程野',
  '猫宁',
  '白茶清欢',
  '江屿',
];

export const DEMO_PHOTO_DATA_URL = svgToDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" width="360" height="240" viewBox="0 0 360 240">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#38BDF8"/>
        <stop offset="55%" stop-color="#BAE6FD"/>
        <stop offset="100%" stop-color="#FEF3C7"/>
      </linearGradient>
    </defs>
    <rect width="360" height="240" fill="url(#sky)"/>
    <circle cx="286" cy="58" r="24" fill="#FEF08A"/>
    <path d="M0 175 Q90 125 180 165 T360 155 L360 240 L0 240 Z" fill="#10B981"/>
    <path d="M0 198 Q120 155 240 190 T360 182 L360 240 L0 240 Z" fill="#059669"/>
    <rect x="20" y="20" width="96" height="28" rx="14" fill="rgba(255,255,255,0.82)"/>
    <text x="68" y="39" text-anchor="middle" font-family="-apple-system,PingFang SC,sans-serif" font-size="13" fill="#0F172A" font-weight="600">周末露营 ⛺</text>
  </svg>
`);

export interface OfficialAccountPreset {
  id: string;
  name: string;
  wechatId: string;
  avatar: string;
}

export const OFFICIAL_ACCOUNT_PRESETS: OfficialAccountPreset[] = [
  {
    id: 'official-filehelper',
    name: '文件传输助手',
    wechatId: 'filehelper',
    avatar: '/wechat-assets/avatars/file_helper.png',
  },
  {
    id: 'official-wechat-team',
    name: '微信团队',
    wechatId: 'weixin',
    avatar: '/wechat-assets/avatars/wechat_team.png',
  },
  {
    id: 'official-accounts',
    name: '公众号',
    wechatId: 'official_accounts',
    avatar: '/wechat-assets/avatars/official_accounts.png',
  },
  {
    id: 'official-service-user',
    name: '服务号',
    wechatId: 'service_accounts',
    avatar: '/wechat-assets/avatars/service_user.png',
  },
  {
    id: 'official-notify',
    name: '服务通知',
    wechatId: 'notifymessage',
    avatar: '/wechat-assets/avatars/notify_message.png',
  },
  {
    id: 'official-pay',
    name: '微信收款助手',
    wechatId: 'wxpay_helper',
    avatar: '/wechat-assets/avatars/pay_helper.png',
  },
  {
    id: 'official-kefu',
    name: '微信客服',
    wechatId: 'wechat_kefu',
    avatar: '/wechat-assets/avatars/customer_service.png',
  },
  {
    id: 'official-news',
    name: '腾讯新闻',
    wechatId: 'newsapp',
    avatar: '/wechat-assets/avatars/newsapp.png',
  },
];

export interface ImportedAvatarSeed {
  id: string;
  label: string;
  url: string;
}

/** 10 avatars imported from https://zhuanlan.zhihu.com/p/653113861 */
export const IMPORTED_ZHIHU_AVATARS: ImportedAvatarSeed[] = Array.from(
  { length: 10 },
  (_, i) => {
    const num = String(i + 1).padStart(2, '0');
    return {
      id: `zhihu-av-${num}`,
      label: `精选头像 ${num}`,
      url: `/wechat-assets/imported-avatars/avatar-${num}.jpg`,
    };
  }
);

export function pickRandomAvatar(): string {
  return IMPORTED_ZHIHU_AVATARS[Math.floor(Math.random() * IMPORTED_ZHIHU_AVATARS.length)].url;
}

export function pickRandomName(): string {
  return RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
}
