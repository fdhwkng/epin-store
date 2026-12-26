export const CURRENCIES = {
  AZN: { code: 'AZN', symbol: '₼', label: 'AZ·₼', rate: 1 },
  USD: { code: 'USD', symbol: '$', label: 'EN·$', rate: 0.59 },
  TRY: { code: 'TRY', symbol: '₺', label: 'TR·₺', rate: 20.5 },
};

export const formatPrice = (aznAmount, currencyCode = 'AZN') => {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.AZN;
  const converted = aznAmount * cur.rate;
  return `${converted.toFixed(2)} ${cur.symbol}`;
};

export const CATEGORIES = [
  { id: 'all', name: 'Bütün məhsullar', count: 16 },
  { id: 'mobile', name: 'Mobil oyunlar', count: 5 },
  { id: 'pc', name: 'PC və Konsol', count: 4 },
  { id: 'subscriptions', name: 'Abunəliklər', count: 4 },
  { id: 'software', name: 'Lisenziyalar & AI', count: 3 },
];

export const PUBLISHER_DIRECTORY = [
  { group: 'Oyun Valyutaları', items: ['PUBG Mobile UC', 'Free Fire Almaz', 'Valorant Points', 'Mobile Legends', 'Point Blank TG', 'Roblox Robux'] },
  { group: 'PC & Hədiyyə Kartları', items: ['Steam Cüzdan Kodu', 'PlayStation PSN', 'Razer Gold PIN', 'Minecraft Java & Bedrock'] },
  { group: 'Abunəlik & Yayım', items: ['YouTube Premium', 'Spotify Premium', 'Netflix UHD', 'Telegram Premium'] },
  { group: 'Lisenziya & AI', items: ['Windows 11 Pro', 'Microsoft Office 365', 'ChatGPT Plus'] },
];

export const HERO_SLIDES = [
  {
    id: 'pubg-mobile-uc',
    badge: 'İndi populyar · 29 paket',
    title: 'PUBG Mobile UC',
    subtitle: 'Player ID ilə 15 saniyəyə avtomatik yükləmə və rəsmi pin kodlar.',
    startPrice: 0.4,
    image: '/images/pubg-cover.jpg',
    accent: 'warm',
  },
  {
    id: 'free-fire-almaz',
    badge: 'Ən çox alınan · Ani ID',
    title: 'Free Fire Almaz',
    subtitle: 'Garena rəsmi almaz paketləri və həftəlik üzvlüklər sərfəli qiymətə.',
    startPrice: 0.75,
    image: '/images/freefire-cover.jpg',
    accent: 'sky',
  },
  {
    id: 'valorant-vp',
    badge: 'Riot Games · E-Pin',
    title: 'Valorant Points (VP)',
    subtitle: 'TR və EU serverləri üçün dərhal aktivləşən rəsmi VP kodları.',
    startPrice: 3.9,
    image: '/images/valorant-cover.jpg',
    accent: 'primary',
  },
  {
    id: 'subscriptions-hub',
    badge: 'Eksklüziv Paketlər',
    title: 'Premium Abunəliklər',
    subtitle: 'YouTube, Spotify, Netflix və Telegram Premium zəmanətli planları.',
    startPrice: 1.6,
    image: '/images/subscriptions-cover.jpg',
    accent: 'primary',
  },
];

export const PRODUCTS = [
  {
    id: 'pubg-mobile-uc',
    name: 'PUBG Mobile UC',
    publisher: 'PUBG Corporation',
    category: 'mobile',
    deliveryType: 'Ani ID yükləmə',
    deliveryBadge: 'ID ilə 15 san',
    region: 'Global',
    requiresPlayerId: true,
    playerIdLabel: 'PUBG Oyunçu ID (Player ID)',
    playerIdPlaceholder: 'Məs: 5148293041',
    image: '/images/pubg-cover.jpg',
    rating: 4.9,
    reviewsCount: 1420,
    popularRank: 1,
    description:
      'Heç bir şifrə tələb olunmadan yalnız Oyunçu ID-nizi daxil etməklə hesabınıza saniyələr içində UC yüklənir.',
    packages: [
      { id: 'pubg-10', label: '10 UC', bonus: '', price: 0.4, oldPrice: 0.55 },
      { id: 'pubg-60', label: '60 UC', bonus: 'Ən populyar', price: 1.78, oldPrice: 2.1 },
      { id: 'pubg-325', label: '325 UC', bonus: '+25 Bonus', price: 8.67, oldPrice: 9.8 },
      { id: 'pubg-660', label: '660 UC', bonus: '+60 Bonus', price: 17.53, oldPrice: 19.5 },
      { id: 'pubg-1800', label: '1800 UC', bonus: '+300 Bonus', price: 44.9, oldPrice: 49.0 },
      { id: 'pubg-3850', label: '3850 UC', bonus: '+850 Bonus', price: 89.5, oldPrice: 99.0 },
    ],
  },
  {
    id: 'pubg-mobile-pin',
    name: 'PUBG Mobile UC — Pin kod',
    publisher: 'PUBG Corporation',
    category: 'mobile',
    deliveryType: 'E-Pin Kodu',
    deliveryBadge: 'Ani Pin',
    region: 'Global',
    requiresPlayerId: false,
    image: '/images/pubg-cover.jpg',
    rating: 4.9,
    reviewsCount: 530,
    popularRank: 5,
    description:
      'Midasbuy üzərindən istədiyiniz zaman aktivləşdirə biləcəyiniz rəsmi PUBG Mobile UC rəqəmsal pin kodu.',
    packages: [
      { id: 'pin-60', label: '60 UC Pin', bonus: '', price: 1.72, oldPrice: 2.0 },
      { id: 'pin-325', label: '325 UC Pin', bonus: '', price: 8.55, oldPrice: 9.5 },
      { id: 'pin-660', label: '660 UC Pin', bonus: '', price: 17.3, oldPrice: 19.0 },
      { id: 'pin-1800', label: '1800 UC Pin', bonus: 'Stokda', price: 44.2, oldPrice: 48.0 },
    ],
  },
  {
    id: 'free-fire-almaz',
    name: 'Free Fire Almaz',
    publisher: 'Garena',
    category: 'mobile',
    deliveryType: 'Ani ID yükləmə',
    deliveryBadge: 'ID ilə ani',
    region: 'Global',
    requiresPlayerId: true,
    playerIdLabel: 'Free Fire Oyunçu ID',
    playerIdPlaceholder: 'Məs: 2394810294',
    image: '/images/freefire-cover.jpg',
    rating: 4.9,
    reviewsCount: 980,
    popularRank: 2,
    description:
      'Garena Free Fire hesabınıza ID vasitəsilə anında Almaz və ya Həftəlik Üzvlük yükləyin.',
    packages: [
      { id: 'ff-90', label: 'Mini Həftəlik (90 Almaz)', bonus: 'Sərfəli', price: 0.75, oldPrice: 0.95 },
      { id: 'ff-110', label: '110 Almaz', bonus: 'Tez al', price: 1.6, oldPrice: 1.9 },
      { id: 'ff-231', label: '231 Almaz', bonus: '', price: 3.15, oldPrice: 3.7 },
      { id: 'ff-450', label: 'Həftəlik (450 Almaz)', bonus: 'Top seçim', price: 3.01, oldPrice: 3.6 },
      { id: 'ff-583', label: '583 Almaz', bonus: '+53 Bonus', price: 7.4, oldPrice: 8.5 },
      { id: 'ff-1188', label: '1188 Almaz', bonus: '+108 Bonus', price: 14.8, oldPrice: 16.9 },
    ],
  },
  {
    id: 'valorant-vp',
    name: 'Valorant Points (VP)',
    publisher: 'Riot Games',
    category: 'pc',
    deliveryType: 'E-Pin Kodu',
    deliveryBadge: 'Rəsmi E-Pin',
    region: 'TR / EU',
    requiresPlayerId: false,
    image: '/images/valorant-cover.jpg',
    rating: 5.0,
    reviewsCount: 840,
    popularRank: 3,
    description:
      'Ödənişdən dərhal sonra Riot Client daxilində aktivləşdirilən rəsmi Valorant Points kodları.',
    packages: [
      { id: 'vp-475', label: '475 VP (TR)', bonus: '', price: 6.4, oldPrice: 7.2 },
      { id: 'vp-1000', label: '1000 VP (TR)', bonus: 'Ən çox alınan', price: 12.6, oldPrice: 14.0 },
      { id: 'vp-2050', label: '2050 VP (TR)', bonus: '+50 Bonus', price: 24.9, oldPrice: 27.5 },
      { id: 'vp-3650', label: '3650 VP (TR)', bonus: '+150 Bonus', price: 42.5, oldPrice: 46.9 },
      { id: 'vp-5350', label: '5350 VP (TR)', bonus: '+350 Bonus', price: 61.9, oldPrice: 68.0 },
    ],
  },
  {
    id: 'point-blank-tg',
    name: 'Point Blank TG — E-Pin',
    publisher: 'Tam Game',
    category: 'pc',
    deliveryType: 'E-Pin Kodu',
    deliveryBadge: 'Ani Pin',
    region: 'TR',
    requiresPlayerId: false,
    image: '/images/hero-banner.jpg',
    rating: 4.8,
    reviewsCount: 410,
    popularRank: 7,
    description:
      'Point Blank oyunu üçün Tam Game rəsmi TG e-pin kodları. Hesabınıza dərhal əlavə olunur.',
    packages: [
      { id: 'pb-900', label: '900 TG', bonus: 'Tez al', price: 1.65, oldPrice: 1.9 },
      { id: 'pb-1800', label: '1800 TG', bonus: '', price: 3.2, oldPrice: 3.6 },
      { id: 'pb-4500', label: '4500 TG', bonus: '+500 Bonus', price: 7.8, oldPrice: 8.8 },
      { id: 'pb-10400', label: '10400 TG', bonus: 'Pro paket', price: 17.5, oldPrice: 19.5 },
    ],
  },
  {
    id: 'mobile-legends-diamonds',
    name: 'Mobile Legends Almaz',
    publisher: 'Moonton',
    category: 'mobile',
    deliveryType: 'Ani ID yükləmə',
    deliveryBadge: 'ID + Server',
    region: 'Global',
    requiresPlayerId: true,
    playerIdLabel: 'User ID və Zone ID (məs: 12345678 (4012))',
    playerIdPlaceholder: 'Məs: 84729103 (4019)',
    image: '/images/freefire-cover.jpg',
    rating: 4.9,
    reviewsCount: 612,
    popularRank: 8,
    description:
      'Mobile Legends: Bang Bang hesabınıza User ID və Zone ID ilə saniyələr içində almaz göndərişi.',
    packages: [
      { id: 'ml-86', label: '86 Almaz', bonus: '', price: 2.35, oldPrice: 2.8 },
      { id: 'ml-172', label: '172 Almaz', bonus: '', price: 4.6, oldPrice: 5.2 },
      { id: 'ml-257', label: '257 Almaz', bonus: 'Popular', price: 6.85, oldPrice: 7.7 },
      { id: 'ml-706', label: '706 Almaz', bonus: '+66 Bonus', price: 18.4, oldPrice: 20.5 },
    ],
  },
  {
    id: 'tiktok-jeton',
    name: 'TikTok Jeton',
    publisher: 'TikTok',
    category: 'mobile',
    deliveryType: 'Rəsmi Yükləmə',
    deliveryBadge: 'Sərfəli kurs',
    region: 'Global',
    requiresPlayerId: true,
    playerIdLabel: 'TikTok İstifadəçi Adı (@username)',
    playerIdPlaceholder: 'Məs: @pinaz_gaming',
    image: '/images/creator-studio.jpg',
    rating: 4.8,
    reviewsCount: 390,
    popularRank: 9,
    description:
      'Canlı yayımlarda hədiyyə göndərmək üçün rəsmi və komissiyasız TikTok jeton paketləri.',
    packages: [
      { id: 'tt-100', label: '100 Jeton', bonus: '', price: 3.0, oldPrice: 3.5 },
      { id: 'tt-350', label: '350 Jeton', bonus: '', price: 9.8, oldPrice: 11.2 },
      { id: 'tt-700', label: '700 Jeton', bonus: 'Ən çox alınan', price: 18.9, oldPrice: 21.5 },
      { id: 'tt-1400', label: '1400 Jeton', bonus: '', price: 37.2, oldPrice: 41.0 },
    ],
  },
  {
    id: 'steam-wallet',
    name: 'Steam Cüzdan Kodu',
    publisher: 'Valve',
    category: 'pc',
    deliveryType: 'E-Pin Kodu',
    deliveryBadge: 'USD / TL',
    region: 'Global USD',
    requiresPlayerId: false,
    image: '/images/hero-banner.jpg',
    rating: 5.0,
    reviewsCount: 720,
    popularRank: 4,
    description:
      'Steam hesabınızın balansını artırmaq üçün rəsmi USD rəqəmsal hədiyyə kartları.',
    packages: [
      { id: 'st-5', label: '5 USD Cüzdan', bonus: '', price: 9.1, oldPrice: 9.9 },
      { id: 'st-10', label: '10 USD Cüzdan', bonus: 'Populyar', price: 17.8, oldPrice: 19.2 },
      { id: 'st-20', label: '20 USD Cüzdan', bonus: '', price: 35.4, oldPrice: 38.0 },
      { id: 'st-50', label: '50 USD Cüzdan', bonus: '', price: 87.9, oldPrice: 93.0 },
    ],
  },
  {
    id: 'playstation-psn',
    name: 'PlayStation PSN Kartı',
    publisher: 'Sony Interactive',
    category: 'pc',
    deliveryType: 'E-Pin Kodu',
    deliveryBadge: 'TR / US',
    region: 'TR / US',
    requiresPlayerId: false,
    image: '/images/valorant-cover.jpg',
    rating: 4.9,
    reviewsCount: 280,
    popularRank: 11,
    description:
      'PS4 və PS5 mağazasından oyun və PS Plus almaq üçün rəsmi PlayStation Store kodları.',
    packages: [
      { id: 'psn-250', label: '250 TL PSN (TR)', bonus: '', price: 13.5, oldPrice: 15.0 },
      { id: 'psn-500', label: '500 TL PSN (TR)', bonus: 'Populyar', price: 26.2, oldPrice: 28.5 },
      { id: 'psn-1000', label: '1000 TL PSN (TR)', bonus: '', price: 51.8, oldPrice: 56.0 },
      { id: 'psn-25us', label: '25 USD PSN (US)', bonus: '', price: 43.9, oldPrice: 46.5 },
    ],
  },
  {
    id: 'youtube-premium',
    name: 'YouTube Premium',
    publisher: 'Google',
    category: 'subscriptions',
    deliveryType: 'Şəxsi hesab aktivasiya',
    deliveryBadge: 'Reklamsız',
    region: 'Global',
    requiresPlayerId: true,
    playerIdLabel: 'Gmail E-poçt ünvanınız',
    playerIdPlaceholder: 'numune@gmail.com',
    image: '/images/subscriptions-cover.jpg',
    rating: 4.9,
    reviewsCount: 645,
    popularRank: 6,
    description:
      'Reklamsız video, arxa fonda oxutma və YouTube Music daxil rəsmi YouTube Premium abunəliyi.',
    packages: [
      { id: 'yt-1m', label: '1 Aylıq Fərdi', bonus: 'Zəmanətli', price: 6.0, oldPrice: 8.5 },
      { id: 'yt-3m', label: '3 Aylıq Fərdi', bonus: '15% Qənaət', price: 16.5, oldPrice: 22.0 },
      { id: 'yt-6m', label: '6 Aylıq Fərdi', bonus: 'Ən sərfəli', price: 31.0, oldPrice: 42.0 },
      { id: 'yt-12m', label: '12 Aylıq İllik', bonus: 'VIP', price: 58.0, oldPrice: 79.0 },
    ],
  },
  {
    id: 'spotify-premium',
    name: 'Spotify Premium',
    publisher: 'Spotify',
    category: 'subscriptions',
    deliveryType: 'E-Pin / Aktivasiya',
    deliveryBadge: 'Lossless səs',
    region: 'Global',
    requiresPlayerId: true,
    playerIdLabel: 'Spotify E-poçt ünvanı',
    playerIdPlaceholder: 'numune@mail.com',
    image: '/images/subscriptions-cover.jpg',
    rating: 4.9,
    reviewsCount: 518,
    popularRank: 10,
    description:
      'Reklamsız musiqi, offline yükləmə və limitsiz keçid imkanları ilə fərdi Spotify Premium.',
    packages: [
      { id: 'sp-1m', label: '1 Aylıq Individual', bonus: '', price: 6.0, oldPrice: 8.0 },
      { id: 'sp-3m', label: '3 Aylıq Individual', bonus: '', price: 16.9, oldPrice: 21.0 },
      { id: 'sp-6m', label: '6 Aylıq Individual', bonus: 'Popular', price: 31.5, oldPrice: 40.0 },
      { id: 'sp-12m', label: '12 Aylıq Individual', bonus: 'Ən yaxşı dəyər', price: 59.0, oldPrice: 75.0 },
    ],
  },
  {
    id: 'telegram-premium',
    name: 'Telegram Premium',
    publisher: 'Telegram',
    category: 'subscriptions',
    deliveryType: 'Hədiyyə Linki',
    deliveryBadge: 'Şifrəsiz',
    region: 'Global',
    requiresPlayerId: true,
    playerIdLabel: 'Telegram @username',
    playerIdPlaceholder: '@istifadeci',
    image: '/images/subscriptions-cover.jpg',
    rating: 5.0,
    reviewsCount: 492,
    popularRank: 12,
    description:
      'Hesabınıza rəsmi Telegram Hədiyyə sistemi ilə şifrəsiz və dərhal göndərilən Premium abunəlik.',
    packages: [
      { id: 'tg-1m', label: '1 Aylıq (Tez paket)', bonus: '', price: 1.6, oldPrice: 2.2 },
      { id: 'tg-3m', label: '3 Aylıq Rəsmi Gift', bonus: 'Top seçim', price: 19.9, oldPrice: 23.0 },
      { id: 'tg-6m', label: '6 Aylıq Rəsmi Gift', bonus: '', price: 32.5, oldPrice: 38.0 },
      { id: 'tg-12m', label: '12 Aylıq Rəsmi Gift', bonus: '25% Endirim', price: 56.0, oldPrice: 68.0 },
    ],
  },
  {
    id: 'netflix-uhd',
    name: 'Netflix 4K Ultra HD',
    publisher: 'Netflix',
    category: 'subscriptions',
    deliveryType: 'Şəxsi Profil / Kod',
    deliveryBadge: '4K HDR',
    region: 'Global',
    requiresPlayerId: false,
    image: '/images/subscriptions-cover.jpg',
    rating: 4.8,
    reviewsCount: 374,
    popularRank: 13,
    description:
      'PIN kilidli şəxsi profil və ya rəsmi hədiyyə kodu ilə 4K Ultra HD keyfiyyətdə film və seriallar.',
    packages: [
      { id: 'nf-1m-p', label: '1 Aylıq Şəxsi Profil (4K)', bonus: 'Zəmanətli', price: 7.9, oldPrice: 10.5 },
      { id: 'nf-3m-p', label: '3 Aylıq Şəxsi Profil (4K)', bonus: '', price: 21.9, oldPrice: 28.0 },
      { id: 'nf-1m-f', label: '1 Aylıq Tam Hesab (5 Profil)', bonus: 'Ailəlik', price: 24.5, oldPrice: 30.0 },
    ],
  },
  {
    id: 'windows-licenses',
    name: 'Windows 11 / 10 Pro Lisenziya',
    publisher: 'Microsoft',
    category: 'software',
    deliveryType: 'Rəsmi Retail Key',
    deliveryBadge: 'Ömürlük',
    region: 'Global',
    requiresPlayerId: false,
    image: '/images/hero-banner.jpg',
    rating: 5.0,
    reviewsCount: 410,
    popularRank: 14,
    description:
      'Formatdan sonra belə qüvvədə qalan rəsmi Microsoft Retail aktivasiya açarı. Ani e-poçt və ekranda çatdırılma.',
    packages: [
      { id: 'win-10', label: 'Windows 10 Pro Retail Key', bonus: '', price: 2.82, oldPrice: 5.0 },
      { id: 'win-11', label: 'Windows 11 Pro Retail Key', bonus: 'Ən çox satılan', price: 3.9, oldPrice: 6.5 },
      { id: 'win-11-bind', label: 'Microsoft Hesaba Bağlanan Key', bonus: 'Lifetime', price: 11.9, oldPrice: 16.0 },
    ],
  },
  {
    id: 'office-pro-plus',
    name: 'Microsoft Office Pro Plus',
    publisher: 'Microsoft',
    category: 'software',
    deliveryType: 'Rəsmi Lisenziya Açarı',
    deliveryBadge: 'Win / Mac',
    region: 'Global',
    requiresPlayerId: false,
    image: '/images/hero-banner.jpg',
    rating: 4.9,
    reviewsCount: 295,
    popularRank: 15,
    description:
      'Word, Excel, PowerPoint və Outlook tətbiqlərini tam aktivləşdirən orijinal Office lisenziya açarı.',
    packages: [
      { id: 'off-mac', label: 'Microsoft Office Mac Lisenziya', bonus: 'macOS', price: 6.0, oldPrice: 9.0 },
      { id: 'off-2021', label: 'Office 2021 Pro Plus Key', bonus: 'Populyar', price: 14.73, oldPrice: 21.0 },
      { id: 'off-365', label: 'Office 365 (1 İl + 1TB Cloud)', bonus: '5 Cihaz', price: 18.5, oldPrice: 26.0 },
    ],
  },
  {
    id: 'chatgpt-plus',
    name: 'ChatGPT Plus / Süni İntellekt',
    publisher: 'OpenAI',
    category: 'software',
    deliveryType: 'Rəsmi Abunəlik',
    deliveryBadge: 'GPT-5 / Pro',
    region: 'Global',
    requiresPlayerId: true,
    playerIdLabel: 'OpenAI Hesab E-poçtu',
    playerIdPlaceholder: 'numune@gmail.com',
    image: '/images/creator-studio.jpg',
    rating: 4.9,
    reviewsCount: 334,
    popularRank: 16,
    description:
      'Şəxsi hesabınızda aktivləşən rəsmi ChatGPT Plus və AI alətləri abunəliyi. Şifrə paylaşılmadan aktivasiya.',
    packages: [
      { id: 'ai-shared', label: '1 Aylıq Paylaşımlı Pro', bonus: 'Sərfəli', price: 11.5, oldPrice: 15.0 },
      { id: 'ai-personal', label: '1 Aylıq Şəxsi Hesab Aktivasiyası', bonus: 'Tam özəl', price: 36.9, oldPrice: 41.0 },
    ],
  },
];

export const QUICK_BUY_ITEMS = [
  { rank: 1, badge: '60 UC', brand: 'PUBG Mobile', title: '60 UC', categoryLabel: 'PUBG Mobile UC', productId: 'pubg-mobile-uc', packageId: 'pubg-60', price: 1.78, filter: 'pubg' },
  { rank: 2, badge: '325 UC', brand: 'PUBG Mobile', title: '325 UC', categoryLabel: 'PUBG Mobile UC', productId: 'pubg-mobile-uc', packageId: 'pubg-325', price: 8.67, filter: 'pubg' },
  { rank: 3, badge: '110 Almaz', brand: 'Free Fire', title: '110 Almaz', categoryLabel: 'Free Fire Almaz', productId: 'free-fire-almaz', packageId: 'ff-110', price: 1.6, filter: 'freefire' },
  { rank: 4, badge: '10 UC', brand: 'PUBG Mobile', title: '10 UC', categoryLabel: 'PUBG Mobile UC', productId: 'pubg-mobile-uc', packageId: 'pubg-10', price: 0.4, filter: 'pubg' },
  { rank: 5, badge: '660 UC', brand: 'PUBG Mobile', title: '660 UC', categoryLabel: 'PUBG Mobile UC', productId: 'pubg-mobile-uc', packageId: 'pubg-660', price: 17.53, filter: 'pubg' },
  { rank: 6, badge: '450 Almaz', brand: 'Free Fire', title: 'Həftəlik 450', categoryLabel: 'Free Fire Almaz', productId: 'free-fire-almaz', packageId: 'ff-450', price: 3.01, filter: 'freefire' },
  { rank: 7, badge: '90 Almaz', brand: 'Free Fire', title: 'Mini Həftəlik', categoryLabel: 'Free Fire Almaz', productId: 'free-fire-almaz', packageId: 'ff-90', price: 0.75, filter: 'freefire' },
  { rank: 8, badge: '900 TG', brand: 'Point Blank', title: '900 TG', categoryLabel: 'Point Blank TG', productId: 'point-blank-tg', packageId: 'pb-900', price: 1.65, filter: 'pointblank' },
];

export const SOCIAL_SERVICES = [
  { id: 'tt-views', platform: 'TikTok', name: 'TikTok Video İzlənmə', ratePer1k: 0.16, min: 500, max: 1000000, guarantee: '30 gün bərpa', speed: 'Dəqiqələr içində' },
  { id: 'tt-likes', platform: 'TikTok', name: 'TikTok Bəyənmə (Like)', ratePer1k: 1.92, min: 100, max: 200000, guarantee: '30 gün bərpa', speed: '5-10 dəqiqə' },
  { id: 'tt-followers', platform: 'TikTok', name: 'TikTok Takipçi', ratePer1k: 10.1, min: 100, max: 100000, guarantee: '30 gün bərpa', speed: '15 dəqiqə' },
  { id: 'ig-followers', platform: 'Instagram', name: 'Instagram İzləyici (Real Görünüş)', ratePer1k: 11.98, min: 100, max: 250000, guarantee: '30 gün zəmanət', speed: 'Ani start' },
  { id: 'ig-likes', platform: 'Instagram', name: 'Instagram Bəyəni (Like)', ratePer1k: 1.45, min: 100, max: 500000, guarantee: '30 gün zəmanət', speed: 'Ani start' },
  { id: 'yt-views', platform: 'YouTube', name: 'YouTube Video İzlənmə', ratePer1k: 2.08, min: 500, max: 1000000, guarantee: 'Ömürlük stabil', speed: '1 saat içində' },
  { id: 'yt-likes', platform: 'YouTube', name: 'YouTube Bəyəni (Like)', ratePer1k: 5.0, min: 100, max: 100000, guarantee: '30 gün bərpa', speed: '15 dəqiqə' },
  { id: 'yt-subs', platform: 'YouTube', name: 'YouTube Kanal Abunəsi', ratePer1k: 76.82, min: 100, max: 25000, guarantee: '30 gün zəmanət', speed: 'Təbii axın' },
  { id: 'tg-members', platform: 'Telegram', name: 'Telegram Kanal Üzvü', ratePer1k: 3.4, min: 100, max: 200000, guarantee: '30 gün bərpa', speed: 'Ani start' },
];

export const REVIEWS = [
  {
    id: 'r1',
    author: 'Elvin Məmmədov',
    product: 'PUBG Mobile 660 UC',
    rating: 5,
    date: 'Bu gün · 14:12',
    comment: 'ID-ni yazdım, BirBank ilə ödədim və heç 20 saniyə keçməmiş UC hesaba oturdu. Əla xidmətdir.',
  },
  {
    id: 'r2',
    author: 'Nigar Əliyeva',
    product: 'Spotify Premium (6 Ay)',
    rating: 5,
    date: 'Dünən · 21:40',
    comment: 'Artıq 3-cü dəfədir buradan alıram. Heç bir kəsinti olmur, dəstək komandası da dərhal cavab verir.',
  },
  {
    id: 'r3',
    author: 'Tural Həsənov',
    product: 'Valorant 2050 VP',
    rating: 5,
    date: '2 gün əvvəl',
    comment: 'Kod ödənişdən dərhal sonra ekranda açıldı və ilk cəhddə aktiv oldu. Qiymətlər bazarın ən yaxşısıdır.',
  },
  {
    id: 'r4',
    author: 'Kamran Quliyev',
    product: 'Windows 11 Pro Retail Key',
    rating: 5,
    date: '3 gün əvvəl',
    comment: 'Yeni noutbuk üçün lisenziya aldım, orijinal açar saniyədə aktivləşdi. Çox razı qaldım.',
  },
];

export const FAQS = [
  {
    q: 'Aldığım e-pin və ya UC nə qədər müddətə çatdırılır?',
    a: 'Sistemimiz tam avtomatlaşdırılıb. E-pin kodları ödəniş təsdiqlənən kimi həm ekranda, həm də "Sifarişlərim" bölməsində görünür. ID ilə yüklənən oyun valyutaları adətən 10–30 saniyə ərzində hesabınıza köçürülür.',
  },
  {
    q: 'PUBG Mobile və Free Fire üçün hesab şifrəsi tələb olunur?',
    a: 'Xeyr! Rəsmi partnyor API vasitəsilə yükləmə etdiyimiz üçün sizdən yalnız Oyunçu ID (Player ID) tələb olunur. Heç vaxt hesab şifrənizi paylaşmağa ehtiyac yoxdur.',
  },
  {
    q: 'Hansı ödəniş üsulları ilə ödəniş edə bilərəm?',
    a: 'Azərbaycan banklarının bütün Visa/Mastercard kartları (3D Secure ilə), BirBank, m10 və ya saytdaxili PinAz balansınızla 7/24 ödəniş edə bilərsiniz.',
  },
  {
    q: 'Endirim promokodu necə istifadə olunur?',
    a: 'Məhsulları səbətə əlavə etdikdən sonra səbət bölməsində promokod xanasına məsələn PINAZ10 kodunu yazaraq 10% əlavə endirim qazana bilərsiniz.',
  },
];

export function applyLiveCatalog(data) {
  if (!Array.isArray(data?.products) || !Array.isArray(data?.services)) return;
  PRODUCTS.splice(0, PRODUCTS.length, ...data.products);
  SOCIAL_SERVICES.splice(0,SOCIAL_SERVICES.length,...data.services);
  for (const category of CATEGORIES) category.count = PRODUCTS.filter(p=>category.id==='all'||p.category===category.id).length;
  const quick = QUICK_BUY_ITEMS.flatMap(i => {
    const p=PRODUCTS.find(p=>p.id===i.productId), k=p?.packages.find(k=>k.id===i.packageId);
    return k && (k.stock==null||k.stock>0) ? [{...i,title:k.label,price:k.price}] : [];
  });
  QUICK_BUY_ITEMS.splice(0,QUICK_BUY_ITEMS.length,...quick);
  const hero=HERO_SLIDES.filter(h=>h.id==='subscriptions-hub'||PRODUCTS.some(p=>p.id===h.id)).map(h=>{
    const p=PRODUCTS.find(p=>p.id===h.id);
    return p?{...h,title:p.name,image:p.image,startPrice:Math.min(...p.packages.map(k=>k.price))}:h;
  });
  HERO_SLIDES.splice(0,HERO_SLIDES.length,...hero);
}
