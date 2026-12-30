export interface PopupAnnouncementItem {
  id: string;
  enabled?: boolean;
  mediaType?: 'video' | 'image';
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

export const WEDDING_DAY_DEMO_POPUP_ITEM: PopupAnnouncementItem = {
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
};

export const DEFAULT_POPUP_ITEMS: PopupAnnouncementItem[] = [
  WEDDING_DAY_DEMO_POPUP_ITEM,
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
