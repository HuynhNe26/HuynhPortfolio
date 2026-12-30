import type { CustomEffectId } from './custom-effects';

export type SeasonalHolidayId =
  | 'christmas'
  | 'new-year'
  | 'tet'
  | 'valentine'
  | 'womens-day'
  | 'reunification'
  | 'national-day'
  | 'mid-autumn'
  | 'vietnamese-women'
  | 'halloween';

export type SeasonalMode = 'auto' | 'off' | SeasonalHolidayId;

export interface SeasonalScheduleOverride {
  enabled?: boolean;
  startMonth?: number;
  startDay?: number;
  endMonth?: number;
  endDay?: number;
  popupEnabled?: boolean;
  popupTitleVi?: string;
  popupTitleEn?: string;
  popupMessageVi?: string;
  popupMessageEn?: string;
}

export interface SeasonalConfig {
  mode: SeasonalMode;
  enableParticles?: boolean;
  enableBanner?: boolean;
  enablePopup?: boolean;
  enableIntroBadge?: boolean;
  customEffects?: CustomEffectId[];
  schedules?: Record<string, SeasonalScheduleOverride>;
}

export type SeasonalParticleKind =
  | 'snow'
  | 'blossom'
  | 'confetti'
  | 'hearts'
  | 'petals'
  | 'stars'
  | 'lantern-sparks'
  | 'autumn-leaves';

export type SeasonalOrnamentKind =
  | 'christmas-lights'
  | 'tet-lanterns'
  | 'new-year-shimmer'
  | 'mid-autumn-lanterns'
  | 'national-stars'
  | 'floral-corners'
  | 'halloween-corners'
  | 'valentine-corners';

export interface SeasonalHolidayDefinition {
  id: SeasonalHolidayId;
  priority: number;
  isLunar?: boolean;
  icon: string;
  nameVi: string;
  nameEn: string;
  greetingVi: (year: number) => string;
  greetingEn: (year: number) => string;
  subGreetingVi: string;
  subGreetingEn: string;
  popupBadgeVi: string;
  popupBadgeEn: string;
  popupTitleVi: (year: number) => string;
  popupTitleEn: (year: number) => string;
  popupMessageVi: (year: number) => string;
  popupMessageEn: (year: number) => string;
  popupCtaVi: string;
  popupCtaEn: string;
  defaultRange: {
    startMonth: number;
    startDay: number;
    endMonth: number;
    endDay: number;
  };
  particleKind: SeasonalParticleKind;
  ornamentKind: SeasonalOrnamentKind;
  accentLight: string;
  accentDark: string;
  pillBgLight: string;
  pillBorderLight: string;
  pillTextLight: string;
  pillBgDark: string;
  pillBorderDark: string;
  pillTextDark: string;
  particleColorsLight: string[];
  particleColorsDark: string[];
}

// Exact Vietnam Lunar New Year (Mùng 1 Tết) solar dates + Can Chi names (2025-2035)
const TET_DATES: Record<number, { month: number; day: number; canChi: string; zodiacEn: string }> = {
  2025: { month: 1, day: 29, canChi: 'Ất Tỵ', zodiacEn: 'Year of the Snake' },
  2026: { month: 2, day: 17, canChi: 'Bính Ngọ', zodiacEn: 'Year of the Horse' },
  2027: { month: 2, day: 6, canChi: 'Đinh Mùi', zodiacEn: 'Year of the Goat' },
  2028: { month: 1, day: 26, canChi: 'Mậu Thân', zodiacEn: 'Year of the Monkey' },
  2029: { month: 2, day: 13, canChi: 'Kỷ Dậu', zodiacEn: 'Year of the Rooster' },
  2030: { month: 2, day: 3, canChi: 'Canh Tuất', zodiacEn: 'Year of the Dog' },
  2031: { month: 1, day: 23, canChi: 'Tân Hợi', zodiacEn: 'Year of the Pig' },
  2032: { month: 2, day: 11, canChi: 'Nhâm Tý', zodiacEn: 'Year of the Rat' },
  2033: { month: 1, day: 31, canChi: 'Quý Sửu', zodiacEn: 'Year of the Ox' },
  2034: { month: 2, day: 19, canChi: 'Giáp Dần', zodiacEn: 'Year of the Tiger' },
  2035: { month: 2, day: 8, canChi: 'Ất Mão', zodiacEn: 'Year of the Cat' },
};

// Exact Vietnam Mid-Autumn Festival (Rằm tháng 8 Âm lịch) solar dates (2025-2035)
const MID_AUTUMN_DATES: Record<number, { month: number; day: number }> = {
  2025: { month: 10, day: 6 },
  2026: { month: 9, day: 25 },
  2027: { month: 9, day: 15 },
  2028: { month: 10, day: 3 },
  2029: { month: 9, day: 22 },
  2030: { month: 9, day: 12 },
  2031: { month: 10, day: 1 },
  2032: { month: 9, day: 19 },
  2033: { month: 9, day: 8 },
  2034: { month: 9, day: 27 },
  2035: { month: 9, day: 16 },
};

function addUtcDays(year: number, month: number, day: number, delta: number) {
  const dt = new Date(Date.UTC(year, month - 1, day + delta));
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

export function getLunarHolidayDefaultRange(
  id: 'tet' | 'mid-autumn',
  year: number
): { startMonth: number; startDay: number; endMonth: number; endDay: number } {
  if (id === 'tet') {
    const entry = TET_DATES[year] ?? { month: 2, day: 6 };
    const start = addUtcDays(year, entry.month, entry.day, -12);
    const end = addUtcDays(year, entry.month, entry.day, 8);
    return {
      startMonth: start.month,
      startDay: start.day,
      endMonth: end.month,
      endDay: end.day,
    };
  }
  const entry = MID_AUTUMN_DATES[year] ?? { month: 9, day: 20 };
  const start = addUtcDays(year, entry.month, entry.day, -6);
  const end = addUtcDays(year, entry.month, entry.day, 1);
  return {
    startMonth: start.month,
    startDay: start.day,
    endMonth: end.month,
    endDay: end.day,
  };
}

export const SEASONAL_HOLIDAYS: SeasonalHolidayDefinition[] = [
  {
    id: 'christmas',
    priority: 100,
    icon: '🎄',
    nameVi: 'Giáng Sinh (Noel)',
    nameEn: 'Christmas',
    greetingVi: (year) => `Giáng Sinh An Lành ${year}`,
    greetingEn: (year) => `Merry Christmas ${year}`,
    subGreetingVi: 'Chúc bạn mùa Noel ấm áp & bình an',
    subGreetingEn: 'Wishing you warmth, joy & peace',
    popupBadgeVi: 'Lời chúc Giáng Sinh',
    popupBadgeEn: 'Christmas Greetings',
    popupTitleVi: (year) => `Chúc Mừng Giáng Sinh An Lành ${year}!`,
    popupTitleEn: (year) => `Merry Christmas ${year}!`,
    popupMessageVi: (year) =>
      `Cảm ơn bạn đã ghé thăm Portfolio của Nguyễn Hoàng Huynh. Chúc bạn cùng gia đình một mùa Giáng Sinh ${year} thật ấm áp, an lành, tràn đầy niềm vui và thật nhiều khoảnh khắc đáng nhớ bên những người thương yêu!`,
    popupMessageEn: (year) =>
      `Thank you for visiting Nguyen Hoang Huynh's Portfolio. Wishing you and your loved ones a warm, peaceful, and joyful Christmas ${year} filled with cherished moments!`,
    popupCtaVi: 'Cảm ơn & Khám phá',
    popupCtaEn: 'Thank you & Explore',
    defaultRange: { startMonth: 12, startDay: 12, endMonth: 12, endDay: 26 },
    particleKind: 'snow',
    ornamentKind: 'christmas-lights',
    accentLight: '#DC2626',
    accentDark: '#F87171',
    pillBgLight: 'rgba(255, 255, 255, 0.92)',
    pillBorderLight: 'rgba(220, 38, 38, 0.25)',
    pillTextLight: '#991B1B',
    pillBgDark: 'rgba(15, 23, 42, 0.88)',
    pillBorderDark: 'rgba(248, 113, 113, 0.35)',
    pillTextDark: '#FECACA',
    particleColorsLight: ['#38BDF8', '#93C5FD', '#CBD5E1', '#60A5FA'],
    particleColorsDark: ['#FFFFFF', '#E0F2FE', '#BAE6FD', '#F8FAFC'],
  },
  {
    id: 'new-year',
    priority: 95,
    icon: '🎆',
    nameVi: 'Năm Mới Dương Lịch',
    nameEn: "New Year's Day",
    greetingVi: (year) => `Chúc Mừng Năm Mới ${year}`,
    greetingEn: (year) => `Happy New Year ${year}`,
    subGreetingVi: 'Khởi đầu rực rỡ & thành công vượt bậc',
    subGreetingEn: 'Wishing you a brilliant year ahead',
    popupBadgeVi: 'Chào Năm Mới',
    popupBadgeEn: 'Happy New Year',
    popupTitleVi: (year) => `Chúc Mừng Năm Mới ${year} — Khởi Đầu Rực Rỡ!`,
    popupTitleEn: (year) => `Happy New Year ${year} — Wishing You Success!`,
    popupMessageVi: (year) =>
      `Bước sang năm mới ${year}, Nguyễn Hoàng Huynh xin gửi đến bạn lời chúc sức khỏe dồi dào, công việc bứt phá, mọi dự định đều thành công tốt đẹp và thật nhiều cơ hội tuyệt vời phía trước!`,
    popupMessageEn: (year) =>
      `Welcome to ${year}! Wishing you good health, inspiring breakthroughs, fulfilling projects, and exciting new opportunities throughout the year ahead.`,
    popupCtaVi: 'Chào năm mới',
    popupCtaEn: 'Explore Portfolio',
    defaultRange: { startMonth: 12, startDay: 27, endMonth: 1, endDay: 5 },
    particleKind: 'confetti',
    ornamentKind: 'new-year-shimmer',
    accentLight: '#D97706',
    accentDark: '#FBBF24',
    pillBgLight: 'rgba(255, 251, 235, 0.94)',
    pillBorderLight: 'rgba(217, 119, 6, 0.3)',
    pillTextLight: '#92400E',
    pillBgDark: 'rgba(15, 23, 42, 0.88)',
    pillBorderDark: 'rgba(251, 191, 36, 0.38)',
    pillTextDark: '#FDE68A',
    particleColorsLight: ['#F59E0B', '#3B82F6', '#EC4899', '#10B981', '#8B5CF6'],
    particleColorsDark: ['#FDE047', '#38BDF8', '#F472B6', '#34D399', '#C084FC'],
  },
  {
    id: 'tet',
    priority: 110,
    isLunar: true,
    icon: '🧧',
    nameVi: 'Tết Nguyên Đán',
    nameEn: 'Lunar New Year (Tết)',
    greetingVi: (year) => {
      const info = TET_DATES[year];
      return info ? `Chúc Mừng Năm Mới ${info.canChi} ${year}` : `Chúc Mừng Năm Mới ${year}`;
    },
    greetingEn: (year) => {
      const info = TET_DATES[year];
      return info ? `Happy Lunar New Year ${year} · ${info.zodiacEn}` : `Happy Lunar New Year ${year}`;
    },
    subGreetingVi: 'An Khang Thịnh Vượng · Vạn Sự Như Ý',
    subGreetingEn: 'Prosperity, Health & Happiness',
    popupBadgeVi: 'Chúc Tết Nguyên Đán',
    popupBadgeEn: 'Lunar New Year Wishes',
    popupTitleVi: (year) => {
      const info = TET_DATES[year];
      return info
        ? `Chúc Mừng Năm Mới Xuân ${info.canChi} ${year}!`
        : `Chúc Mừng Năm Mới Xuân ${year}!`;
    },
    popupTitleEn: (year) => {
      const info = TET_DATES[year];
      return info
        ? `Happy Lunar New Year ${year} — ${info.zodiacEn}!`
        : `Happy Lunar New Year ${year}!`;
    },
    popupMessageVi: (year) => {
      const info = TET_DATES[year];
      const springName = info ? `Xuân ${info.canChi} ${year}` : `Xuân ${year}`;
      return `Nhân dịp đầu ${springName}, Nguyễn Hoàng Huynh kính chúc bạn và gia đình một năm mới An Khang Thịnh Vượng, Vạn Sự Như Ý, Sức Khỏe Dồi Dào, Tài Lộc Đủ Đầy và gặt hái thật nhiều thành công rực rỡ!`;
    },
    popupMessageEn: (year) =>
      `Warmest wishes for Lunar New Year ${year}! May the new spring bring you and your family abundant health, prosperity, good fortune, and remarkable success in every endeavor.`,
    popupCtaVi: 'Nhận lời chúc & Khám phá',
    popupCtaEn: 'Explore Portfolio',
    defaultRange: { startMonth: 1, startDay: 25, endMonth: 2, endDay: 14 },
    particleKind: 'blossom',
    ornamentKind: 'tet-lanterns',
    accentLight: '#DC2626',
    accentDark: '#FBBF24',
    pillBgLight: 'rgba(254, 242, 242, 0.95)',
    pillBorderLight: 'rgba(220, 38, 38, 0.32)',
    pillTextLight: '#991B1B',
    pillBgDark: 'rgba(42, 12, 16, 0.9)',
    pillBorderDark: 'rgba(251, 191, 36, 0.42)',
    pillTextDark: '#FDE68A',
    particleColorsLight: ['#FB7185', '#F43F5E', '#FACC15', '#FDE047', '#FDA4AF'],
    particleColorsDark: ['#FDA4AF', '#FB7185', '#FDE047', '#FBBF24', '#FCA5A5'],
  },
  {
    id: 'valentine',
    priority: 70,
    icon: '💝',
    nameVi: 'Lễ Tình Nhân (14/2)',
    nameEn: "Valentine's Day",
    greetingVi: () => "Happy Valentine's Day 14/2",
    greetingEn: () => "Happy Valentine's Day",
    subGreetingVi: 'Ngọt ngào yêu thương & trọn vẹn niềm vui',
    subGreetingEn: 'Spread love & warmth today',
    popupBadgeVi: 'Lễ Tình Nhân 14/2',
    popupBadgeEn: "Valentine's Day",
    popupTitleVi: () => "Chúc Mừng Ngày Lễ Tình Nhân 14/2 Ngọt Ngào!",
    popupTitleEn: () => "Happy Valentine's Day!",
    popupMessageVi: () =>
      'Chúc bạn một ngày 14/2 thật ấm áp, ngọt ngào và luôn ngập tràn yêu thương bên những người trân quý. Cảm ơn bạn đã ghé thăm không gian sản phẩm của Nguyễn Hoàng Huynh!',
    popupMessageEn: () =>
      "Wishing you a heartfelt Valentine's Day filled with warmth, happiness, and meaningful connections. Thank you for stopping by my portfolio!",
    popupCtaVi: 'Tiếp tục khám phá',
    popupCtaEn: 'Continue Exploring',
    defaultRange: { startMonth: 2, startDay: 12, endMonth: 2, endDay: 15 },
    particleKind: 'hearts',
    ornamentKind: 'valentine-corners',
    accentLight: '#E11D48',
    accentDark: '#FB7185',
    pillBgLight: 'rgba(255, 241, 242, 0.94)',
    pillBorderLight: 'rgba(225, 29, 72, 0.28)',
    pillTextLight: '#9F1239',
    pillBgDark: 'rgba(35, 13, 25, 0.88)',
    pillBorderDark: 'rgba(251, 113, 133, 0.38)',
    pillTextDark: '#FECDD3',
    particleColorsLight: ['#F43F5E', '#FB7185', '#FDA4AF', '#EC4899'],
    particleColorsDark: ['#FB7185', '#F472B6', '#FDA4AF', '#FBCFE8'],
  },
  {
    id: 'womens-day',
    priority: 75,
    icon: '🌸',
    nameVi: 'Quốc tế Phụ nữ (8/3)',
    nameEn: "International Women's Day",
    greetingVi: () => 'Chúc Mừng Ngày Quốc Tế Phụ Nữ 8/3',
    greetingEn: () => "Happy International Women's Day",
    subGreetingVi: 'Rạng rỡ, hạnh phúc & luôn tỏa sáng',
    subGreetingEn: 'Celebrating strength, grace & inspiration',
    popupBadgeVi: 'Quốc tế Phụ nữ 8/3',
    popupBadgeEn: "Women's Day · Mar 8",
    popupTitleVi: () => 'Chúc Mừng Ngày Quốc Tế Phụ Nữ 8/3!',
    popupTitleEn: () => "Happy International Women's Day!",
    popupMessageVi: () =>
      'Nhân ngày 8/3, xin gửi lời chúc trân trọng nhất đến một nửa tuyệt vời của thế giới — chúc bạn luôn rạng rỡ, mạnh khỏe, tự tin, hạnh phúc và thành công trên mọi hành trình!',
    popupMessageEn: () =>
      "Celebrating strength, creativity, and inspiration this International Women's Day. Wishing you joy, confidence, and continued success in everything you pursue!",
    popupCtaVi: 'Cảm ơn & Khám phá',
    popupCtaEn: 'Explore Portfolio',
    defaultRange: { startMonth: 3, startDay: 7, endMonth: 3, endDay: 9 },
    particleKind: 'petals',
    ornamentKind: 'floral-corners',
    accentLight: '#DB2777',
    accentDark: '#F472B6',
    pillBgLight: 'rgba(253, 242, 248, 0.94)',
    pillBorderLight: 'rgba(219, 39, 119, 0.28)',
    pillTextLight: '#9D174D',
    pillBgDark: 'rgba(35, 13, 28, 0.88)',
    pillBorderDark: 'rgba(244, 114, 182, 0.36)',
    pillTextDark: '#FBCFE8',
    particleColorsLight: ['#F472B6', '#F9A8D4', '#C084FC', '#FDA4AF'],
    particleColorsDark: ['#F9A8D4', '#F472B6', '#D8B4FE', '#FBCFE8'],
  },
  {
    id: 'reunification',
    priority: 85,
    icon: '🇻🇳',
    nameVi: 'Đại lễ 30/4 – 1/5',
    nameEn: 'Reunification & Labor Day',
    greetingVi: () => 'Chào Mừng Đại Lễ 30/4 – 1/5',
    greetingEn: () => 'Happy 30/4 & International Labor Day',
    subGreetingVi: 'Chúc kỳ nghỉ lễ vui vẻ & tràn đầy năng lượng',
    subGreetingEn: 'Wishing you a joyful holiday break',
    popupBadgeVi: 'Đại lễ 30/4 – 1/5',
    popupBadgeEn: 'Vietnam Holiday · 30/4 – 1/5',
    popupTitleVi: () => 'Chào Mừng Đại Lễ 30/4 & Quốc Tế Lao Động 1/5!',
    popupTitleEn: () => 'Happy Reunification & International Labor Day!',
    popupMessageVi: () =>
      'Chúc bạn có một kỳ nghỉ lễ 30/4 – 1/5 thật vui vẻ, bình an bên gia đình và bạn bè, nạp đầy năng lượng tích cực cho những chặng đường và dự án sắp tới!',
    popupMessageEn: () =>
      'Wishing you a relaxing and joyful April 30 – May 1 holiday break with family and friends, recharged for exciting projects ahead!',
    popupCtaVi: 'Khám phá Portfolio',
    popupCtaEn: 'Explore Portfolio',
    defaultRange: { startMonth: 4, startDay: 28, endMonth: 5, endDay: 2 },
    particleKind: 'stars',
    ornamentKind: 'national-stars',
    accentLight: '#DC2626',
    accentDark: '#FBBF24',
    pillBgLight: 'rgba(254, 242, 242, 0.94)',
    pillBorderLight: 'rgba(220, 38, 38, 0.28)',
    pillTextLight: '#991B1B',
    pillBgDark: 'rgba(38, 12, 14, 0.88)',
    pillBorderDark: 'rgba(251, 191, 36, 0.4)',
    pillTextDark: '#FDE68A',
    particleColorsLight: ['#EAB308', '#F59E0B', '#EF4444'],
    particleColorsDark: ['#FDE047', '#FBBF24', '#F87171'],
  },
  {
    id: 'national-day',
    priority: 90,
    icon: '🇻🇳',
    nameVi: 'Quốc Khánh Việt Nam (2/9)',
    nameEn: 'Vietnam National Day (2/9)',
    greetingVi: () => 'Chúc Mừng Quốc Khánh Việt Nam 2/9',
    greetingEn: () => 'Happy Vietnam National Day 2/9',
    subGreetingVi: 'Tự hào Việt Nam · Chúc kỳ nghỉ lễ bình an',
    subGreetingEn: 'Celebrating Vietnam National Day',
    popupBadgeVi: 'Quốc Khánh 2/9',
    popupBadgeEn: 'Vietnam National Day',
    popupTitleVi: () => 'Chúc Mừng Ngày Quốc Khánh Việt Nam 2/9!',
    popupTitleEn: () => 'Happy Vietnam National Day — September 2!',
    popupMessageVi: () =>
      'Hòa chung không khí tự hào Ngày Quốc Khánh 2/9, xin chúc bạn và gia đình kỳ nghỉ lễ thật ấm áp, bình an, ngập tràn niềm vui và thật nhiều sức khỏe!',
    popupMessageEn: () =>
      'Warm wishes on Vietnam National Day! Wishing you and your loved ones a peaceful, proud, and joyful holiday celebration.',
    popupCtaVi: 'Khám phá Portfolio',
    popupCtaEn: 'Explore Portfolio',
    defaultRange: { startMonth: 8, startDay: 31, endMonth: 9, endDay: 3 },
    particleKind: 'stars',
    ornamentKind: 'national-stars',
    accentLight: '#DC2626',
    accentDark: '#FBBF24',
    pillBgLight: 'rgba(254, 242, 242, 0.94)',
    pillBorderLight: 'rgba(220, 38, 38, 0.3)',
    pillTextLight: '#991B1B',
    pillBgDark: 'rgba(38, 12, 14, 0.88)',
    pillBorderDark: 'rgba(251, 191, 36, 0.42)',
    pillTextDark: '#FDE68A',
    particleColorsLight: ['#EAB308', '#F59E0B', '#DC2626'],
    particleColorsDark: ['#FDE047', '#FBBF24', '#F87171'],
  },
  {
    id: 'mid-autumn',
    priority: 88,
    isLunar: true,
    icon: '🏮',
    nameVi: 'Tết Trung Thu',
    nameEn: 'Mid-Autumn Festival',
    greetingVi: (year) => `Chúc Tết Trung Thu ${year} Đoàn Viên`,
    greetingEn: (year) => `Happy Mid-Autumn Festival ${year}`,
    subGreetingVi: 'Trăng tròn sum vầy & ngập tràn ấm áp',
    subGreetingEn: 'Wishing you reunion & bright moonlight',
    popupBadgeVi: 'Tết Trung Thu',
    popupBadgeEn: 'Mid-Autumn Festival',
    popupTitleVi: (year) => `Chúc Tết Trung Thu ${year} Trọn Vẹn & Đoàn Viên!`,
    popupTitleEn: (year) => `Happy Mid-Autumn Festival ${year}!`,
    popupMessageVi: () =>
      'Dưới ánh trăng rằm tháng Tám, Nguyễn Hoàng Huynh xin chúc bạn cùng gia đình một mùa Trung Thu sum vầy, ấm áp, bình an và thật nhiều kỷ niệm ngọt ngào bên tách trà & bánh trung thu!',
    popupMessageEn: () =>
      'Under the bright harvest moon, wishing you and your family a heartwarming Mid-Autumn Festival filled with reunion, peace, and happiness.',
    popupCtaVi: 'Cảm ơn & Khám phá',
    popupCtaEn: 'Explore Portfolio',
    defaultRange: { startMonth: 9, startDay: 19, endMonth: 9, endDay: 26 },
    particleKind: 'lantern-sparks',
    ornamentKind: 'mid-autumn-lanterns',
    accentLight: '#D97706',
    accentDark: '#FBBF24',
    pillBgLight: 'rgba(255, 251, 235, 0.94)',
    pillBorderLight: 'rgba(217, 119, 6, 0.32)',
    pillTextLight: '#92400E',
    pillBgDark: 'rgba(30, 20, 10, 0.9)',
    pillBorderDark: 'rgba(251, 191, 36, 0.4)',
    pillTextDark: '#FDE68A',
    particleColorsLight: ['#F59E0B', '#D97706', '#FBBF24', '#FB923C'],
    particleColorsDark: ['#FDE047', '#FBBF24', '#FDBA74', '#FEF08A'],
  },
  {
    id: 'vietnamese-women',
    priority: 75,
    icon: '💐',
    nameVi: 'Ngày Phụ nữ Việt Nam (20/10)',
    nameEn: "Vietnamese Women's Day (20/10)",
    greetingVi: () => 'Chúc Mừng Ngày Phụ Nữ Việt Nam 20/10',
    greetingEn: () => "Happy Vietnamese Women's Day 20/10",
    subGreetingVi: 'Chúc phái đẹp luôn tươi trẻ & hạnh phúc',
    subGreetingEn: 'Wishing joy, beauty & success',
    popupBadgeVi: 'Phụ nữ Việt Nam 20/10',
    popupBadgeEn: "Vietnamese Women's Day",
    popupTitleVi: () => 'Chúc Mừng Ngày Phụ Nữ Việt Nam 20/10!',
    popupTitleEn: () => "Happy Vietnamese Women's Day — October 20!",
    popupMessageVi: () =>
      'Nhân ngày Phụ nữ Việt Nam 20/10, xin gửi những đóa hoa tươi thắm và lời chúc tốt đẹp nhất — chúc bạn luôn dịu dàng, tỏa sáng, khỏe mạnh và gặt hái thật nhiều niềm vui trong cuộc sống!',
    popupMessageEn: () =>
      "Sending warm appreciation and heartfelt wishes on Vietnamese Women's Day — may your days always be filled with grace, joy, and fulfillment!",
    popupCtaVi: 'Cảm ơn & Khám phá',
    popupCtaEn: 'Explore Portfolio',
    defaultRange: { startMonth: 10, startDay: 19, endMonth: 10, endDay: 21 },
    particleKind: 'petals',
    ornamentKind: 'floral-corners',
    accentLight: '#DB2777',
    accentDark: '#F472B6',
    pillBgLight: 'rgba(253, 242, 248, 0.94)',
    pillBorderLight: 'rgba(219, 39, 119, 0.28)',
    pillTextLight: '#9D174D',
    pillBgDark: 'rgba(35, 13, 28, 0.88)',
    pillBorderDark: 'rgba(244, 114, 182, 0.36)',
    pillTextDark: '#FBCFE8',
    particleColorsLight: ['#F472B6', '#FB7185', '#F9A8D4', '#E879F9'],
    particleColorsDark: ['#F9A8D4', '#FDA4AF', '#F472B6', '#F0ABFC'],
  },
  {
    id: 'halloween',
    priority: 80,
    icon: '🎃',
    nameVi: 'Lễ hội Halloween',
    nameEn: 'Halloween',
    greetingVi: () => 'Happy Halloween!',
    greetingEn: () => 'Happy Halloween!',
    subGreetingVi: 'Mùa thu huyền bí & thật nhiều niềm vui',
    subGreetingEn: 'Spooky vibes & autumn magic',
    popupBadgeVi: 'Lễ hội Halloween',
    popupBadgeEn: 'Halloween Night',
    popupTitleVi: () => 'Happy Halloween — Đêm Thu Thú Vị & Tràn Đầy Bất Ngờ!',
    popupTitleEn: () => 'Happy Halloween — Spooky Fun & Autumn Magic!',
    popupMessageVi: () =>
      'Chúc bạn một mùa Halloween thật vui vẻ, sáng tạo và tràn đầy những trải nghiệm thú vị! Hãy bấm vào quả bí ngô ở góc dưới màn hình để xem điều bất ngờ nhé.',
    popupMessageEn: () =>
      'Wishing you a creative, fun-filled Halloween night! Try clicking the glowing pumpkin in the bottom-right corner for a little seasonal surprise.',
    popupCtaVi: 'Khám phá ngay',
    popupCtaEn: 'Explore Now',
    defaultRange: { startMonth: 10, startDay: 27, endMonth: 11, endDay: 1 },
    particleKind: 'autumn-leaves',
    ornamentKind: 'halloween-corners',
    accentLight: '#EA580C',
    accentDark: '#FB923C',
    pillBgLight: 'rgba(255, 247, 237, 0.94)',
    pillBorderLight: 'rgba(234, 88, 12, 0.3)',
    pillTextLight: '#9A3412',
    pillBgDark: 'rgba(28, 16, 36, 0.9)',
    pillBorderDark: 'rgba(251, 146, 60, 0.42)',
    pillTextDark: '#FED7AA',
    particleColorsLight: ['#EA580C', '#F97316', '#9333EA', '#D97706'],
    particleColorsDark: ['#FB923C', '#F97316', '#C084FC', '#FBBF24'],
  },
];

export const DEFAULT_SEASONAL_CONFIG: SeasonalConfig = {
  mode: 'auto',
  enableParticles: true,
  enableBanner: true,
  enablePopup: true,
  enableIntroBadge: true,
  customEffects: [],
};

export interface ResolvedSeasonalPopupContent {
  holiday: SeasonalHolidayDefinition;
  displayYear: number;
  badgeVi: string;
  badgeEn: string;
  dateBadgeVi: string;
  dateBadgeEn: string;
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
  ctaLabelVi: string;
  ctaLabelEn: string;
}

export function buildSeasonalPopupContent(
  holiday: SeasonalHolidayDefinition,
  displayYear: number,
  override?: SeasonalScheduleOverride,
  range?: { startMonth: number; startDay: number; endMonth: number; endDay: number }
): ResolvedSeasonalPopupContent {
  const effectiveRange = range ?? getEffectiveHolidayRange(holiday, displayYear, override);
  const rangeStr = formatRangeVi(effectiveRange);
  return {
    holiday,
    displayYear,
    badgeVi: holiday.popupBadgeVi,
    badgeEn: holiday.popupBadgeEn,
    dateBadgeVi: rangeStr,
    dateBadgeEn: rangeStr,
    titleVi: override?.popupTitleVi?.trim() || holiday.popupTitleVi(displayYear),
    titleEn: override?.popupTitleEn?.trim() || holiday.popupTitleEn(displayYear),
    descVi: override?.popupMessageVi?.trim() || holiday.popupMessageVi(displayYear),
    descEn: override?.popupMessageEn?.trim() || holiday.popupMessageEn(displayYear),
    ctaLabelVi: holiday.popupCtaVi,
    ctaLabelEn: holiday.popupCtaEn,
  };
}

export function resolveActiveSeasonalPopup(
  config?: SeasonalConfig | null,
  now = new Date()
): ResolvedSeasonalPopupContent | null {
  const effective: SeasonalConfig = {
    ...DEFAULT_SEASONAL_CONFIG,
    ...(config || {}),
  };
  if (effective.mode === 'off' || effective.enablePopup === false) {
    return null;
  }
  const active = resolveActiveHoliday(effective, now);
  if (!active) return null;
  const override = effective.schedules?.[active.holiday.id];
  if (override?.popupEnabled === false) {
    return null;
  }
  const vn = getVietnamDateParts(now);
  const lookupYear = active.holiday.id === 'tet' && vn.month === 12 ? vn.year + 1 : vn.year;
  const range = getEffectiveHolidayRange(active.holiday, lookupYear, override);
  return buildSeasonalPopupContent(active.holiday, active.displayYear, override, range);
}

export function getVietnamDateParts(now = new Date()): { year: number; month: number; day: number } {
  const formatted = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const [year, month, day] = formatted.split('-').map(Number);
  return { year, month, day };
}

export function getEffectiveHolidayRange(
  holiday: SeasonalHolidayDefinition,
  year: number,
  override?: SeasonalScheduleOverride
): { startMonth: number; startDay: number; endMonth: number; endDay: number } {
  const base =
    holiday.id === 'tet' || holiday.id === 'mid-autumn'
      ? getLunarHolidayDefaultRange(holiday.id, year)
      : holiday.defaultRange;

  return {
    startMonth: override?.startMonth ?? base.startMonth,
    startDay: override?.startDay ?? base.startDay,
    endMonth: override?.endMonth ?? base.endMonth,
    endDay: override?.endDay ?? base.endDay,
  };
}

function isMonthDayInRange(
  month: number,
  day: number,
  range: { startMonth: number; startDay: number; endMonth: number; endDay: number }
): boolean {
  const current = month * 100 + day;
  const start = range.startMonth * 100 + range.startDay;
  const end = range.endMonth * 100 + range.endDay;
  if (start <= end) {
    return current >= start && current <= end;
  }
  // Cross-year range (e.g., Dec 27 -> Jan 5)
  return current >= start || current <= end;
}

export function getDisplayYearForHoliday(
  holidayId: SeasonalHolidayId,
  vnParts: { year: number; month: number; day: number }
): number {
  // For New Year's Day during Dec 27-31, greet the upcoming year (e.g. 2027)
  if (holidayId === 'new-year' && vnParts.month === 12) {
    return vnParts.year + 1;
  }
  // For Tết previewed in Nov/Dec, greet the upcoming Lunar New Year
  if (holidayId === 'tet' && vnParts.month >= 11) {
    return vnParts.year + 1;
  }
  return vnParts.year;
}

export function resolveActiveHoliday(
  config?: SeasonalConfig | null,
  now = new Date()
): { holiday: SeasonalHolidayDefinition; displayYear: number } | null {
  const effective: SeasonalConfig = {
    ...DEFAULT_SEASONAL_CONFIG,
    ...(config || {}),
  };

  if (effective.mode === 'off') {
    return null;
  }

  const vn = getVietnamDateParts(now);

  if (effective.mode !== 'auto') {
    const forced = SEASONAL_HOLIDAYS.find((h) => h.id === effective.mode);
    if (!forced) return null;
    return {
      holiday: forced,
      displayYear: getDisplayYearForHoliday(forced.id, vn),
    };
  }

  const sorted = [...SEASONAL_HOLIDAYS].sort((a, b) => b.priority - a.priority);
  for (const holiday of sorted) {
    const override = effective.schedules?.[holiday.id];
    if (override?.enabled === false) continue;

    // For Lunar New Year around late December / January, check current year (or next year if Dec)
    const lookupYear = holiday.id === 'tet' && vn.month === 12 ? vn.year + 1 : vn.year;
    const range = getEffectiveHolidayRange(holiday, lookupYear, override);

    if (isMonthDayInRange(vn.month, vn.day, range)) {
      return {
        holiday,
        displayYear: getDisplayYearForHoliday(holiday.id, vn),
      };
    }
  }

  return null;
}

export function formatRangeVi(range: {
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
}): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(range.startDay)}/${pad(range.startMonth)} – ${pad(range.endDay)}/${pad(range.endMonth)}`;
}
