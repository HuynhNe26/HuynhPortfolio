import type { ProjectInput } from '../src/models.js';

export const weddingProject: ProjectInput = {
  title: 'Thiệp Cưới Số Thu Hiền & Đình Huy — Nền Tảng Thiệp Mời Tương Tác Đa Ngôn Ngữ & Quản Trị CMS',
  slug: 'wedding-hien-huy',
  summary: 'Nền tảng thiệp cưới điện tử cao cấp và hệ quản trị vận hành song phương Nhà Gái / Nhà Trai chạy thực tế trên Netlify Full-Stack. Tích hợp phong bì cánh bạch quả dập nổi 3D kèm hiệu ứng tháo nơ lụa Organza, thư viện 285 ca khúc đồng bộ điệp khúc đúng mốc 6.00s, đa ngôn ngữ (Việt/Anh/Trung), Netlify Edge tự động sinh OG preview trên Zalo/Messenger, tạo thiệp QR định danh khách mời trên PostgreSQL (Neon) và đồng bộ RSVP tự động qua Make.com.',
  category: 'Nền tảng Sự kiện Thực tế & CMS',
  role: 'Lập trình viên Full-Stack',
  timeline: '09/2026 – 11/2026',
  status: 'Completed',
  year: 2026,
  technologies: [
    'React 19',
    'Vite 6',
    'PostgreSQL (Neon)',
    'Node.js 20',
    'Netlify Edge & Serverless',
    'Framer Motion',
    'WebGL',
    'Web Audio API',
    'Make.com Webhook',
    'Bcrypt Auth',
  ],
  themeColor: '#A86B8C',
  themeBg: '#FDF6F9',
  coverUrl: '/projects/wedding-hien-huy-hero.png',
  liveUrl: 'https://weddinghienhuy.netlify.app',
  sourceUrl: '',
  reportUrl: 'https://docs.google.com/document/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit?usp=sharing',
  featured: true,
  published: true,
  order: 3,
  storytellingStyle: 'cinematic-scroll',
  problem: 'Thiệp cưới giấy và mẫu thiệp online tĩnh truyền thống khó cá nhân hóa riêng cho hai họ Nhà Gái – Nhà Trai, dễ lỗi hiển thị tiếng Việt/Hoa khi chia sẻ qua Zalo, Messenger và thiếu công cụ thống kê xác nhận tham dự (RSVP) chính xác cho gia đình.',
  approach: 'Xây dựng nền tảng Full-Stack trên một kiến trúc hợp nhất: giao diện React 19 + Vite 6 mô phỏng phong bì cánh bạch quả dập nổi và tháo nơ lụa Organza đồng bộ 285 ca khúc ở mốc 6.00s; kết hợp Netlify Edge Functions tạo thẻ OG động theo từng khách mời, Serverless Functions lưu trữ trên Neon PostgreSQL và đẩy RSVP tự động qua Make.com kèm cronjob gửi bù mỗi 15 phút.',
  outcome: 'Vận hành mượt mà cho khách mời đa quốc gia (Việt, Anh, Trung) của cả hai bên gia đình, tối ưu tài nguyên WebP & Byte-Range audio tải tức thì trên trình duyệt nhúng Zalo/Messenger và tự động hóa 100% quy trình tạo link QR – thu thập xác nhận tham dự.',
  gallery: [
    {
      url: '/projects/wedding-hien-huy-hero.png',
      caption: 'Thiệp Mời Chính Save The Date Dập Nổi Hoa Hồng Cổ Điển (Thu Hiền & Đình Huy)',
      alt: 'Thu Hien & Dinh Huy Embossed Couture Wedding Invitation Hero',
      description: 'Giao diện thiệp mời phong cách Dusty-Mauve Couture chạm nổi hoa hồng 4 góc kết hợp đính đá ngọc trai và nghệ thuật chữ viết tay sang trọng.',
    },
    {
      url: '/projects/wedding-hien-huy-envelope.png',
      caption: 'Phong Bì Cánh Bạch Quả 3D & Con Dấu Sáp HH Niêm Phong',
      alt: '3D Sculpted Ginkgo-Petal Envelope and HH Wax Seal',
      description: 'Trải nghiệm mở thiệp xúc giác với phong bì vân nổi 3D, dấu sáp chữ lồng HH và hiệu ứng sao băng lấp lánh đồng bộ nhạc nền.',
    },
  ],
  features: [
    {
      id: 'feat-wedding-01',
      title: 'Phong Bì Sáp Niêm Phong 3D, Nơ Lụa Organza & 285 Nhạc Cưới Điệp Khúc 6.00s',
      description: 'Mô phỏng tháo nơ lụa và mở phong bì dập nổi mượt mà 60FPS, phát nhạc Byte-Range khớp cao trào đúng mốc 6.00s khi mở thiệp.',
      category: 'Interactive Motion & Audio',
      screenshotUrl: '/projects/wedding-hien-huy-envelope.png',
      screenshotAlt: '3D Wax-Sealed Wedding Envelope',
    },
    {
      id: 'feat-wedding-02',
      title: 'Phân Luồng Nhà Gái / Nhà Trai, Đa Ngôn Ngữ (VI/EN/ZH) & Edge OG Meta',
      description: 'Tự động đảo thứ tự tên, lịch trình Lễ Vu Quy (17/01/2027) & Lễ Thành Hôn tại White Palace (24/01/2027) kèm thẻ xem trước cá nhân hóa trên Zalo, Messenger.',
      category: 'Edge Computing & i18n',
      screenshotUrl: '/projects/wedding-hien-huy-hero.png',
      screenshotAlt: 'Side-Aware Trilingual Wedding Hero',
    },
    {
      id: 'feat-wedding-03',
      title: 'Cổng CMS Song Phương, Thiệp QR Định Danh & Đồng Bộ RSVP (Neon + Make.com)',
      description: 'Quản trị bảo mật Bcrypt với Live Scroll-Sync Preview, tạo thiệp QR xác thực khách mời trên Neon PostgreSQL và tự động đẩy RSVP qua Make.com kèm cronjob gửi bù mỗi 15 phút.',
      category: 'Full-Stack CMS & Automation',
      screenshotUrl: '/projects/wedding-hien-huy-hero.png',
      screenshotAlt: 'Dual-Side CMS and RSVP Pipeline',
    },
  ],
  chapters: [
    {
      id: 'chapter-01',
      number: '01',
      title: 'Trải Nghiệm Thiệp Cưới Số Couture & Âm Nhạc Đồng Bộ Cao Trào',
      content: 'Khác biệt với thiệp điện tử mẫu có sẵn, nền tảng tái hiện cảm giác mở phong bì cánh bạch quả 3D có dấu sáp chữ lồng HH và dải nơ lụa Organza mềm mại, khớp chính xác cao trào của 285 bản nhạc cưới tại giây thứ 6.00.',
      screenshots: [
        {
          url: '/projects/wedding-hien-huy-envelope.png',
          caption: 'Phong Bì Cánh Bạch Quả 3D & Dấu Sáp HH',
          alt: '3D Wedding Envelope',
        },
      ],
    },
    {
      id: 'chapter-02',
      number: '02',
      title: 'Kiến Trúc Đa Tuyến Nhà Gái / Nhà Trai, Đa Ngôn Ngữ & Edge OG Preview',
      content: 'Hệ thống phục vụ đồng thời hai nghi lễ độc lập (Lễ Vu Quy 17/01/2027 và Tiệc Cưới Nhà Trai tại White Palace 24/01/2027) bằng 3 ngôn ngữ Việt – Anh – Trung, sử dụng Netlify Edge Function sinh thẻ Open Graph động theo từng tên khách mời.',
      screenshots: [
        {
          url: '/projects/wedding-hien-huy-hero.png',
          caption: 'Giao Diện Chính Thiệp Cưới Dập Nổi Hoa Hồng',
          alt: 'Wedding Hero Card',
        },
      ],
    },
    {
      id: 'chapter-03',
      number: '03',
      title: 'Cổng Quản Trị CMS Live Preview, Thiệp QR & Luồng RSVP Bền Vững',
      content: 'Cổng quản trị bảo mật bằng mã PIN băm Bcrypt tích hợp khung xem trước đồng bộ cuộn trực tiếp, lưu trữ danh sách thiệp mời trên Neon PostgreSQL và đảm bảo không thất lạc xác nhận tham dự nhờ Make.com Webhook cùng Scheduled Function gửi bù định kỳ.',
      screenshots: [
        {
          url: '/projects/wedding-hien-huy-hero.png',
          caption: 'Hệ Thống Quản Trị CMS & Tự Động Hóa RSVP',
          alt: 'Wedding CMS & RSVP',
        },
      ],
    },
  ],
  translations: {
    zh: {
      title: 'Thu Hiền & Đình Huy — 高定交互式数字婚礼请柬、双端 CMS 与智能回执系统',
      summary:
        '专为婚礼打造的全栈数字请柬与双端管理平台。融合 3D 浮雕银杏花瓣信封与欧根纱丝带拆解动效、285 首副歌卡点（6.00s）音轨流式播放、女方/男方双路线与三语（越/英/中）自适应、Netlify Edge 动态社交分享预览（Zalo/Messenger），以及基于 Neon PostgreSQL 与 Make.com 的二维码请柬验证与自动回执（RSVP）中枢。',
      role: '全栈开发工程师',
      category: '商业定制平台与管理中枢',
      features: [
        {
          title: '3D 浮雕火漆信封、欧根纱解系动效与 285 首卡点音轨',
          description: '逼真还原丝带解开与浮雕玫瑰卡片展开体验，支持 Byte-Range 流式加载并在 6.00s 精准同步音乐高潮。',
        },
        {
          title: '女方/男方双端定制、三语切换与 Edge 动态 OG 预览',
          description: '自动区分归宁宴（17.01.2027）与 White Palace 婚宴（24.01.2027），通过 Edge Function 生成专属宾客社交卡片。',
        },
        {
          title: '双端 CMS 实时预览门户、二维码请柬与 Make.com 自动回执',
          description: '集成 Bcrypt 鉴权、实时滚动同步预览、Neon 数据库宾客核验以及 Make.com 自动回执同步与 15 分钟定时补偿。',
        },
      ],
    },
    en: {
      title: 'Thu Hien & Dinh Huy Digital Wedding — Couture Interactive Invitation, Dual-Side CMS & RSVP Platform',
      summary:
        'A production full-stack digital wedding invitation and dual-side CMS platform deployed on Netlify. Features a 3D blind-embossed ginkgo-petal envelope with realistic silk organza bow untying, a 285-track audio library climax-synced to the 6.00s reveal, Bride/Groom route personalization in 3 languages (VI/EN/ZH), Netlify Edge dynamic Open Graph previews for Zalo/Messenger, QR guest verification on PostgreSQL (Neon), and automated Make.com RSVP sync with scheduled retries.',
      role: 'Full-Stack Developer',
      category: 'Commercial Event Platform & CMS',
      features: [
        {
          title: '3D Wax-Sealed Envelope, Silk Organza Bow & 285 Climax-Synced Tracks',
          description: 'Tactile organza ribbon untying and embossed rose folio reveal with Byte-Range audio synced to the 6.00s climax.',
        },
        {
          title: 'Dual Bride/Groom Portals, Trilingual UX (VI/EN/ZH) & Edge OG Previews',
          description: 'Tailors schedules, venues (White Palace), and personalized UTF-8 guest link previews dynamically at the edge.',
        },
        {
          title: 'Live Scroll-Sync CMS Studio, QR Invitations & Make.com RSVP Pipeline',
          description: 'Bcrypt-secured admin studio backed by Neon PostgreSQL with automated Make.com webhook dispatch and 15-min cron retry.',
        },
      ],
    },
  },
};
