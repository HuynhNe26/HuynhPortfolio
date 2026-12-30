export interface PopupAnnouncementItem {
  id: string;
  enabled?: boolean;
  mediaType?: 'video' | 'image' | 'seasonal';
  seasonalHolidayId?: string;
  seasonalYear?: number;
  badgeVi: string;
  badgeEn: string;
  dateBadgeVi?: string;
  dateBadgeEn?: string;
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
  videoUrl?: string;
  imageUrl?: string;
  imageUrlVi?: string;
  imageUrlEn?: string;
  ctaLabelVi?: string;
  ctaLabelEn?: string;
  ctaHref?: string;
}

export interface PopupSettings {
  popupEnabled: boolean;
  popupDelaySeconds: number;
  popupAutoAdvanceSeconds: number;
  popupVideoUrl: string;
  popupItems: PopupAnnouncementItem[];
}

export const PRESET_POPUP_VIDEOS = [
  { label: 'COLORBOX Showreel (60s)', url: '/videos/colorbox-preview.mp4' },
  { label: 'TicketConcert Preview (59s)', url: '/videos/ticket-concert-preview.mp4' },
];

export interface MonthlyPopupBannerPreset {
  month: number;
  code: string;
  labelVi: string;
  labelEn: string;
  themeVi: string;
  urlVi: string;
  urlEn: string;
  bgUrl: string;
  dateBadgeVi: string;
  dateBadgeEn: string;
}

export const MONTHLY_POPUP_BANNERS: MonthlyPopupBannerPreset[] = [
  { month: 1, code: '01', labelVi: 'Tháng 01/2027', labelEn: 'January 2027', themeVi: 'Xanh Cobalt & Vàng', urlVi: '/images/monthly/coming-soon-01-vi.jpg', urlEn: '/images/monthly/coming-soon-01-en.jpg', bgUrl: '/images/monthly/bg-01.jpg', dateBadgeVi: '📅 Dự kiến ra mắt: Tháng 01/2027', dateBadgeEn: '📅 Expected Launch: January 2027' },
  { month: 2, code: '02', labelVi: 'Tháng 02/2027', labelEn: 'February 2027', themeVi: 'Hồng Ruby Huyền bí', urlVi: '/images/monthly/coming-soon-02-vi.jpg', urlEn: '/images/monthly/coming-soon-02-en.jpg', bgUrl: '/images/monthly/bg-02.jpg', dateBadgeVi: '📅 Dự kiến ra mắt: Tháng 02/2027', dateBadgeEn: '📅 Expected Launch: February 2027' },
  { month: 3, code: '03', labelVi: 'Tháng 03/2027', labelEn: 'March 2027', themeVi: 'Ngọc Lục Bảo Xuân', urlVi: '/images/monthly/coming-soon-03-vi.jpg', urlEn: '/images/monthly/coming-soon-03-en.jpg', bgUrl: '/images/monthly/bg-03.jpg', dateBadgeVi: '📅 Dự kiến ra mắt: Tháng 03/2027', dateBadgeEn: '📅 Expected Launch: March 2027' },
  { month: 4, code: '04', labelVi: 'Tháng 04/2027', labelEn: 'April 2027', themeVi: 'Tím Indigo Công nghệ', urlVi: '/images/monthly/coming-soon-04-vi.jpg', urlEn: '/images/monthly/coming-soon-04-en.jpg', bgUrl: '/images/monthly/bg-04.jpg', dateBadgeVi: '📅 Dự kiến ra mắt: Tháng 04/2027', dateBadgeEn: '📅 Expected Launch: April 2027' },
  { month: 5, code: '05', labelVi: 'Tháng 05/2027', labelEn: 'May 2027', themeVi: 'Sapphire & Hổ Phách', urlVi: '/images/monthly/coming-soon-05-vi.jpg', urlEn: '/images/monthly/coming-soon-05-en.jpg', bgUrl: '/images/monthly/bg-05.jpg', dateBadgeVi: '📅 Dự kiến ra mắt: Tháng 05/2027', dateBadgeEn: '📅 Expected Launch: May 2027' },
  { month: 6, code: '06', labelVi: 'Tháng 06/2027', labelEn: 'June 2027', themeVi: 'Đại dương Xanh Ngọc', urlVi: '/images/monthly/coming-soon-06-vi.jpg', urlEn: '/images/monthly/coming-soon-06-en.jpg', bgUrl: '/images/monthly/bg-06.jpg', dateBadgeVi: '📅 Dự kiến ra mắt: Tháng 06/2027', dateBadgeEn: '📅 Expected Launch: June 2027' },
  { month: 7, code: '07', labelVi: 'Tháng 07/2027', labelEn: 'July 2027', themeVi: 'Vàng Đồng Rực rỡ', urlVi: '/images/monthly/coming-soon-07-vi.jpg', urlEn: '/images/monthly/coming-soon-07-en.jpg', bgUrl: '/images/monthly/bg-07.jpg', dateBadgeVi: '📅 Dự kiến ra mắt: Tháng 07/2027', dateBadgeEn: '📅 Expected Launch: July 2027' },
  { month: 8, code: '08', labelVi: 'Tháng 08/2027', labelEn: 'August 2027', themeVi: 'Hoàng hôn San Hô', urlVi: '/images/monthly/coming-soon-08-vi.jpg', urlEn: '/images/monthly/coming-soon-08-en.jpg', bgUrl: '/images/monthly/bg-08.jpg', dateBadgeVi: '📅 Dự kiến ra mắt: Tháng 08/2027', dateBadgeEn: '📅 Expected Launch: August 2027' },
  { month: 9, code: '09', labelVi: 'Tháng 09/2027', labelEn: 'September 2027', themeVi: 'Trăng Thu Vàng Kim', urlVi: '/images/monthly/coming-soon-09-vi.jpg', urlEn: '/images/monthly/coming-soon-09-en.jpg', bgUrl: '/images/monthly/bg-09.jpg', dateBadgeVi: '📅 Dự kiến ra mắt: Tháng 09/2027', dateBadgeEn: '📅 Expected Launch: September 2027' },
  { month: 10, code: '10', labelVi: 'Tháng 10/2027', labelEn: 'October 2027', themeVi: 'Thạch Anh Tím & Đồng', urlVi: '/images/monthly/coming-soon-10-vi.jpg', urlEn: '/images/monthly/coming-soon-10-en.jpg', bgUrl: '/images/monthly/bg-10.jpg', dateBadgeVi: '📅 Dự kiến ra mắt: Tháng 10/2027', dateBadgeEn: '📅 Expected Launch: October 2027' },
  { month: 11, code: '11', labelVi: 'Tháng 11/2027', labelEn: 'November 2027', themeVi: 'Bạch Kim Tối giản', urlVi: '/images/monthly/coming-soon-11-vi.jpg', urlEn: '/images/monthly/coming-soon-11-en.jpg', bgUrl: '/images/monthly/bg-11.jpg', dateBadgeVi: '📅 Dự kiến ra mắt: Tháng 11/2027', dateBadgeEn: '📅 Expected Launch: November 2027' },
  { month: 12, code: '12', labelVi: 'Tháng 12/2027', labelEn: 'December 2027', themeVi: 'Băng Tuyết & Vàng Lễ hội', urlVi: '/images/monthly/coming-soon-12-vi.jpg', urlEn: '/images/monthly/coming-soon-12-en.jpg', bgUrl: '/images/monthly/bg-12.jpg', dateBadgeVi: '📅 Dự kiến ra mắt: Tháng 12/2027', dateBadgeEn: '📅 Expected Launch: December 2027' },
];

export const PRESET_POPUP_IMAGES = [
  { label: 'Wedding Day — Luke & Khôi (Hero)', url: '/projects/weddingday-demo-hero.png' },
  { label: 'Wedding Day — Luke & Khôi (Showcase)', url: '/projects/weddingday-demo-showcase.png' },
  { label: 'Thiệp mời điện tử (Home)', url: '/images/reference-invitation-home.png' },
  { label: 'ExamPlatform Mystery (VI)', url: '/images/mystery-examplatform-teaser-vi.jpg' },
  { label: 'ExamPlatform Mystery (EN)', url: '/images/mystery-examplatform-teaser-en.jpg' },
  { label: 'Sắp ra mắt Tháng 02/2027 (Gốc)', url: '/images/coming-soon-feb-2027-vi.jpg?v=2' },
];

export const DEFAULT_POPUP_ITEMS: PopupAnnouncementItem[] = [
  {
    id: 'weddingday-demo-launch',
    enabled: true,
    mediaType: 'image',
    badgeVi: '🚀 Dự án thực tế mới ra mắt',
    badgeEn: '🚀 New Real-World Project Live',
    dateBadgeVi: '📅 Ra mắt: 25/12/2026',
    dateBadgeEn: '📅 Launched: Dec 25, 2026',
    titleVi: 'Dự án thực tế mới: Website Thiệp Cưới Song Ngữ & CMS — Luke & Khôi',
    titleEn: 'New Real-World Project: Bilingual Destination Wedding & CMS — Luke & Khoi',
    descVi:
      'Chính thức ra mắt dự án thực tế mới — Website thiệp cưới song ngữ Việt – Anh phong cách tranh màu nước Ireland × Việt Nam tích hợp hệ quản trị CMS 16 mô-đun: tùy biến giao diện trực tiếp, thiệp cá nhân hóa theo khách mời, xác nhận RSVP (đặt phòng, xe đưa đón, dị ứng thực phẩm), bản đồ Google Maps và đồng hồ đếm ngược. Trải nghiệm trực tiếp ngay!',
    descEn:
      'Just launched — a bespoke bilingual (VI/EN) watercolor destination wedding platform powered by a 16-module CMS: live theme & layout studio, personalized guest token RSVP (hotel requests, shuttle rides, dietary needs), embedded Google Maps, countdown & Google Calendar sync. Explore the live website now!',
    imageUrl: '/projects/weddingday-demo-showcase.png',
    ctaLabelVi: 'Trải nghiệm thực tế ↗',
    ctaLabelEn: 'View Live Demo ↗',
    ctaHref: 'https://weddingday-demo.netlify.app/',
  },
  {
    id: 'reference-invitation-showcase',
    enabled: true,
    mediaType: 'image',
    badgeVi: '🚀 Thông báo dự án mới',
    badgeEn: '🚀 New Project Announcement',
    dateBadgeVi: '📅 Ra mắt chính thức: 25/12/2026',
    dateBadgeEn: '📅 Official Launch: Dec 25, 2026',
    titleVi: 'Dự án mới: Hệ thống Thiệp Mời Điện Tử Đa Sự Kiện',
    titleEn: 'New Project: Multi-Event Digital Invitation Platform',
    descVi:
      'Chính thức ra mắt ngày 25/12/2026 — Hệ thống thiệp mời điện tử cá nhân hóa tên từng khách mời với hiệu ứng mở phong bì dấu sáp, đồng hồ đếm ngược, bản đồ & mã QR xác nhận tham dự, kèm trang quản trị tạo thiệp hàng loạt và xuất báo cáo Excel.',
    descEn:
      'Officially launching on December 25, 2026 — A multi-event digital invitation system featuring personalized guest links, interactive wax-sealed envelopes, countdown timers, Google Maps & RSVP QR codes, bulk QR card export, and Excel attendance reports.',
    imageUrl: '/images/reference-invitation-home.png',
    ctaLabelVi: 'Liên hệ ngay',
    ctaLabelEn: 'Contact Now',
    ctaHref: '/#contact',
  },
  {
    id: 'colorbox-interface-preview',
    enabled: true,
    mediaType: 'video',
    badgeVi: '🎬 Giao diện dự kiến · COLORBOX',
    badgeEn: '🎬 Expected Interface · COLORBOX',
    dateBadgeVi: '📅 Dự kiến ra mắt: 10/01/2027',
    dateBadgeEn: '📅 Expected Launch: Jan 10, 2027',
    titleVi: 'Giao diện COLORBOX dự kiến — Ra mắt 10/01/2027!',
    titleEn: 'Expected COLORBOX Interface — Launching Jan 10, 2027!',
    descVi:
      'Xem trước video giao diện dự kiến của nền tảng ánh sáng sân khấu COLORBOX với phong cách thị giác điện ảnh, hiệu ứng chuyển động mượt mà và trải nghiệm trình diễn dự án trực quan hơn. Dự kiến ra mắt vào ngày 10/01/2027!',
    descEn:
      'Watch a preview of the expected COLORBOX Stage Lighting interface — crafted with cinematic visual direction, fluid motion, and a sharper event showcase experience. Expected launch: January 10, 2027!',
    videoUrl: '/videos/colorbox-preview.mp4',
    ctaLabelVi: 'Liên hệ ngay',
    ctaLabelEn: 'Contact Now',
    ctaHref: '/#contact',
  },
  {
    id: 'ticket-concert-interface-preview',
    enabled: true,
    mediaType: 'video',
    badgeVi: '🎬 Giao diện dự kiến · TicketConcert',
    badgeEn: '🎬 Expected Interface · TicketConcert',
    dateBadgeVi: '📅 Dự kiến ra mắt: 10/01/2027',
    dateBadgeEn: '📅 Expected Launch: Jan 10, 2027',
    titleVi: 'Giao diện TicketConcert dự kiến — Ra mắt 10/01/2027!',
    titleEn: 'Expected TicketConcert Interface — Launching Jan 10, 2027!',
    descVi:
      'Xem trước video giao diện dự kiến của nền tảng đặt vé TicketConcert với trải nghiệm khám phá sự kiện hiện đại, sơ đồ chọn chỗ trực quan và trợ lý AI hỗ trợ nhanh hơn. Dự kiến ra mắt vào ngày 10/01/2027!',
    descEn:
      'Watch a preview of the expected TicketConcert ticketing interface featuring modern concert discovery, streamlined seat selection, and faster AI ticket assistance. Expected launch: January 10, 2027!',
    videoUrl: '/videos/ticket-concert-preview.mp4',
    ctaLabelVi: 'Liên hệ ngay',
    ctaLabelEn: 'Contact Now',
    ctaHref: '/#contact',
  },
  {
    id: 'mystery-examplatform-redesign',
    enabled: true,
    mediaType: 'image',
    badgeVi: '🔮 Hé lộ bất ngờ · ExamPlatform',
    badgeEn: '🔮 Mystery Reveal · ExamPlatform',
    dateBadgeVi: '📅 Ra mắt giao diện mới: 10/01/2027',
    dateBadgeEn: '📅 New Interface Launch: Jan 10, 2027',
    titleVi: 'ExamPlatform sắp có giao diện mới!',
    titleEn: 'ExamPlatform Is Getting a Brand-New Interface!',
    descVi:
      'ExamPlatform đang được làm mới toàn diện về giao diện lẫn trải nghiệm học tập — khảo thí thông minh. Một diện mạo hoàn toàn khác sẽ chính thức được hé lộ vào ngày 10/01/2027 — cùng đón chờ nhé!',
    descEn:
      'ExamPlatform is undergoing a complete visual and UX makeover for adaptive learning and smart proctored exams. A brand-new look will be officially revealed on January 10, 2027 — stay tuned!',
    imageUrlVi: '/images/mystery-examplatform-teaser-vi.jpg',
    imageUrlEn: '/images/mystery-examplatform-teaser-en.jpg',
    ctaLabelVi: 'Liên hệ ngay',
    ctaLabelEn: 'Contact Now',
    ctaHref: '/#contact',
  },
  {
    id: 'upcoming-projects-feb-2027',
    enabled: true,
    mediaType: 'image',
    badgeVi: '🚀 Dự án mới đang triển khai',
    badgeEn: '🚀 New Projects In Progress',
    dateBadgeVi: '📅 Dự kiến ra mắt: Tháng 02/2027',
    dateBadgeEn: '📅 Expected Launch: February 2027',
    titleVi: 'Các dự án thực tế mới đang được triển khai — Sắp ra mắt!',
    titleEn: 'New Real-World Projects In Development — Coming Soon!',
    descVi:
      'Nhiều dự án thực tế mới đang được gấp rút thiết kế và phát triển với chất lượng hoàn thiện cao. Cùng đón chờ những sản phẩm thực tế chính thức trình làng vào tháng 02/2027 nhé!',
    descEn:
      'Several brand-new real-world projects are actively being crafted and engineered. Stay tuned for their official launch in February 2027!',
    imageUrlVi: '/images/coming-soon-feb-2027-vi.jpg?v=2',
    imageUrlEn: '/images/coming-soon-feb-2027.jpg?v=2',
    ctaLabelVi: 'Liên hệ ngay',
    ctaLabelEn: 'Contact Now',
    ctaHref: '/#contact',
  },
];
