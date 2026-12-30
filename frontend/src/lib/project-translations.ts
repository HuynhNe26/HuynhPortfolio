import type { Language } from '@/context/language-context';
import type { Project, ProjectChapter, ProjectFeature, ProjectListItem, ProjectLocalization } from '@/lib/types';

const realWorldSlugs = new Set([
  'weddingday-luke-khoi',
  'huytran-biensodaugia',
  'wedding-hien-huy',
  'fashion-nail-morley',
  'vk-digital-hub',
  'examplatform-ai',
  'multi-event-digital-invitation',
]);

export function isRealWorldProject(slug: string, projectType?: 'real' | 'academic'): boolean {
  return projectType ? projectType === 'real' : realWorldSlugs.has(slug);
}

export function isSelfPortfolioProject(slug?: string): boolean {
  return slug === 'nh-huynh-portfolio';
}

export function isPublicLiveUrl(url?: string, slug?: string): boolean {
  if (isSelfPortfolioProject(slug)) return false;
  if (!url) return false;
  if (/^\/(?![/\\])/.test(url)) return true;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'huynhportfolio.com') return false;
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password &&
      !['localhost', '127.0.0.1', '[::1]'].includes(host);
  } catch {
    return false;
  }
}

export function getCaseStudyReportUrl(value?: string): string | null {
  const url = value?.trim();
  if (!url || url.includes('/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/')) return null;
  return isPublicLiveUrl(url) ? url : null;
}

export const PROJECT_TRANSLATIONS: Record<string, Partial<Record<Language, ProjectLocalization>>> = {
  'ticket-concert-agentic-rag': {
    vi: {
      title: 'Hệ thống hỗ trợ đặt vé hòa nhạc dựa trên Agentic RAG',
      summary:
        'Nền tảng phân phối vé concert quy mô lớn tích hợp Trợ lý AI Agentic RAG (LangGraph + Gemini 2.5 Flash + pgvector), bộ công cụ thiết kế sân khấu Canvas (React-Konva), bản đồ chọn chỗ thời gian thực (Socket.IO), thanh toán MoMo/VNPay và máy quét mã QR soát vé tại cổng.',
      role: 'Lập trình viên Full-Stack',
      category: 'Ứng dụng AI & Full-Stack',
      features: [
        {
          title: 'Trợ lý AI Agentic RAG Đa Công Cụ (LangGraph & Gemini 2.5 Flash)',
          description: 'Tích hợp Gemini 2.5 Flash kết hợp LangGraph và pgvector, tự động kích hoạt 7 công cụ truy vấn dữ liệu vé thực tế.',
        },
        {
          title: 'Bộ Công Cụ Admin Vẽ Sơ Đồ Sân Khấu Canvas (React-Konva)',
          description: 'Thiết kế sơ đồ mặt bằng trực quan trên Canvas, vẽ phân khu đa giác/chữ nhật và cấu hình giá vé lưu JSONB.',
        },
        {
          title: 'Sơ Đồ Chọn Chỗ Tương Tác & Đồng Bộ Realtime (Socket.IO)',
          description: 'Đồng bộ số lượng vé hai chiều theo phòng sự kiện qua Socket.IO, ngăn chặn hoàn toàn xung đột đặt trùng vé.',
        },
      ],
    },
    en: {
      title: 'Ticket Concert Support System Based on Agentic RAG',
      summary:
        'A comprehensive concert ticketing and event management ecosystem featuring a multi-tool Agentic RAG AI Assistant (LangGraph + Gemini 2.5 Flash + pgvector), interactive Canvas stage designer (React-Konva), real-time seat sync via Socket.IO, dual MoMo & VNPay payment gateways, and gate check-in QR scanner.',
      role: 'Full-Stack Developer',
      category: 'AI & Full-Stack Application',
      features: [
        {
          title: 'Multi-Tool Agentic RAG Assistant (LangGraph & Gemini 2.5 Flash)',
          description: 'Combines pgvector semantic search with 7 live PostgreSQL tools for grounded event, ticket, and order resolution.',
        },
        {
          title: 'Admin Canvas Stage Layout Designer (React-Konva)',
          description: 'Custom HTML5 Canvas editor allowing organizers to draw polygon/rect seating zones and configure pricing in JSONB.',
        },
        {
          title: 'Interactive Seating Map & Real-Time Sync (Socket.IO)',
          description: 'Bi-directional room broadcasts synchronize ticket inventory in real time and prevent concurrent booking collisions.',
        },
      ],
    },
  },
  'colorbox-event-lighting': {
    vi: {
      title: 'COLORBOX — Nền Tảng Trực Quan & Quản Trị Hệ Thống Ánh Sáng Sân Khấu Sự Kiện',
      summary:
        'Nền tảng trực quan và trung tâm điều hành sản xuất ánh sáng sân khấu sự kiện chuyên nghiệp cho COLORBOX. Tích hợp hiệu ứng sân khấu điện ảnh Volumetric Lighting Beams, vòng tròn tương tác Four-Piece Circle HUD, hồ sơ kỹ thuật đại nhạc hội, đặt lịch khảo sát qua Resend API và quản trị Real-Time qua Socket.IO.',
      role: 'Lập trình viên Full-Stack Chính',
      category: 'Full-Stack & Điều hành Sản xuất Realtime',
      features: [
        {
          title: 'Sân Khấu Volumetric Light Beams & Chuyển Động Điện Ảnh',
          description: 'Ứng dụng hình học CSS, Framer Motion và GSAP mô phỏng chùm sáng sân khấu hội tụ mượt mà 60FPS.',
        },
        {
          title: 'Vòng Tròn Tương Tác Four-Piece Circle HUD Theo Tọa Độ Góc',
          description: 'Bộ điều hướng 4 phân vùng tính toán bằng lượng giác Math.atan2 giúp khám phá hồ sơ đại nhạc hội trực quan.',
        },
        {
          title: 'Hồ Sơ Rider Kỹ Thuật & Trung Tâm Quản Trị Booking Realtime',
          description: 'Số hóa thông số kỹ thuật sự kiện 50.000 khán giả, tự động hóa đặt lịch qua Resend API và cảnh báo Socket.IO.',
        },
      ],
    },
    en: {
      title: 'COLORBOX — Professional Event Stage Lighting & Real-Time Production Platform',
      summary:
        'Visual showcase and real-time production operations platform for COLORBOX stage lighting. Features cinematic Volumetric Lighting Beams, trigonometric Four-Piece Circle HUD navigation, stadium festival technical dossiers, automated survey booking via Resend API, and a Socket.IO + Web Audio API live admin center.',
      role: 'Lead Full-Stack Developer',
      category: 'Full-Stack & Real-Time Production',
      features: [
        {
          title: 'Cinematic Volumetric Light Beams & 60FPS Stage Motion',
          description: 'Combines geometric CSS optics with Framer Motion and GSAP to simulate concert-grade beam arrays and dimmers.',
        },
        {
          title: 'Trigonometric Four-Piece Circle HUD Navigation',
          description: 'Interactive 4-quadrant radial controller powered by Math.atan2 for exploring stadium festival lighting riders.',
        },
        {
          title: 'Festival Technical Dossiers & Real-Time Booking Console',
          description: 'Digitizes lighting specs for 50,000-attendee concerts with Resend email dispatch and Socket.IO audio alerts.',
        },
      ],
    },
  },
  'fashion-nail-morley': {
    vi: {
      title: 'Fashion Nail Morley — Hệ Thống Đặt Lịch & Quản Trị Salon Nail Cao Cấp (Morley Galleria, WA)',
      summary:
        'Nền tảng thương mại và quản trị vận hành toàn diện cho salon nail tại Morley Galleria, Tây Úc (Perth). Tích hợp danh mục 29 dịch vụ chuẩn y tế (BIAB, Gel-X, Acrylic, Spa), quy trình đặt lịch 6 bước theo múi giờ Perth (AWST), Trợ lý AI Fashion Nails Concierge tư vấn 24/7 và Executive Admin Suite quản lý lịch hẹn realtime qua WebSocket & điều phối voucher tự động qua Cronjob.',
      role: 'Lập trình viên Full-Stack',
      category: 'Nền tảng Đặt lịch Thương mại & Quản trị',
      features: [
        {
          title: 'Menu 29 Liệu Trình Làm Móng & Bảng Giá AUD Minh Bạch',
          description: 'Phân loại khoa học theo 6 nhóm BIAB, Gel-X, Acrylic và Spa kèm thời lượng và chi phí rõ ràng.',
        },
        {
          title: 'Quy Trình Đặt Lịch 6 Bước Chuẩn Múi Giờ Perth (AWST UTC+8)',
          description: 'Kiểm tra khung giờ khả dụng trong 14 ngày tới và gửi xác nhận tự động không lệch múi giờ.',
        },
        {
          title: 'Trợ Lý AI Concierge 24/7 & Quản Trị Lịch Hẹn WebSocket',
          description: 'Tư vấn dịch vụ tự động 24/7 kết hợp bảng điều khiển quản trị đồng bộ lịch hẹn thời gian thực.',
        },
      ],
    },
    en: {
      title: 'Fashion Nail Morley — Luxury Salon Booking & Executive Admin Suite (Morley Galleria, WA)',
      summary:
        'An end-to-end commercial booking and administrative management platform for a premier beauty salon at Morley Galleria, Western Australia (Perth). Features a 29-treatment medical-grade menu (BIAB, Gel-X, Acrylic, Spa), a 6-step booking wizard synchronized with Perth time (AWST UTC+8), 24/7 AI Concierge consultation, and an Executive Admin Suite with real-time WebSocket appointment feeds and automated Node-cron voucher scheduling.',
      role: 'Full-Stack Developer',
      category: 'Commercial Booking & Admin Platform',
      features: [
        {
          title: '29-Treatment Service Menu & Transparent AUD Pricing',
          description: 'Structured across 6 categories (BIAB, Gel-X, Acrylic, Spa) with clear durations and upfront pricing.',
        },
        {
          title: '6-Step Booking Wizard Synced to Perth Time (AWST UTC+8)',
          description: 'Guides clients from treatment selection to 14-day slot validation and instant email confirmation.',
        },
        {
          title: '24/7 AI Salon Concierge & Real-Time WebSocket Admin',
          description: 'Answers client service inquiries around the clock while streaming live bookings to salon staff.',
        },
      ],
    },
  },
  'examplatform-ai': {
    vi: {
      title: 'ExamPlatform AI — Nền Tảng Thi Thử Thích Ứng & Khai Phóng Tư Duy Chuẩn GDPT 2018',
      summary:
        'Hệ thống khảo thí thích ứng và rèn luyện tư duy thế hệ mới chuẩn GDPT 2018 (Tiểu học đến Đại học 18 ngành), tích hợp Camera AI giám sát liêm chính thời gian thực, Gia sư Socratic 3 tầng dẫn dắt tư duy, Ma trận đề Hamilton-Hare không trùng lặp và Cổng phụ huynh minh bạch đồng hành.',
      role: 'Lập trình viên Full-Stack',
      category: 'EdTech & Khảo thí AI Thích ứng',
      features: [
        {
          title: 'Ma Trận Đề Thích Ứng Chuẩn GDPT 2018 (Hamilton-Hare)',
          description: 'Phân bổ chuẩn xác tỉ lệ Nhận biết – Thông hiểu – Vận dụng, đảm bảo đề thi không trùng lặp.',
        },
        {
          title: '4 Khối Cấp Học Toàn Diện (Tiểu Học Đến Đại Học 18 Ngành)',
          description: 'Tích hợp cơ chế đánh dấu kiến thức chưa học và phân tích lỗ hổng năng lực trực quan bằng SVG 60FPS.',
        },
        {
          title: 'Gia Sư AI Socratic 3 Tầng & LangGraph Workflows',
          description: 'Dẫn dắt tư duy qua 3 cấp độ gợi mở phương pháp thay vì giải hộ, kết hợp báo cáo phụ huynh tự động.',
        },
      ],
    },
    en: {
      title: 'ExamPlatform AI — Adaptive Examination & Socratic AI Tutoring Platform (GDPT 2018)',
      summary:
        'Next-generation adaptive assessment and cognitive development platform covering Grades 1–12 and 18 University disciplines. Features real-time OpenCV AI proctoring, LangGraph 3-tier Socratic tutoring, Hamilton-Hare non-repeating exam matrices, 60FPS Pure SVG radar charts, and BullMQ automated parent reporting.',
      role: 'Full-Stack Developer',
      category: 'EdTech & Adaptive AI Assessment',
      features: [
        {
          title: 'Adaptive Exam Matrix Engine (Hamilton-Hare Algorithm)',
          description: 'Balances cognitive difficulty tiers across 30/45-minute exams with zero question repetition.',
        },
        {
          title: '4 Educational Tiers (Grades 1–12 & 18 University Majors)',
          description: 'Includes unlearned-topic filtering and 60FPS SVG skill radar diagnostics for targeted study.',
        },
        {
          title: '3-Tier Socratic AI Tutor & LangGraph Workflows',
          description: 'Guides students step-by-step through conceptual hints and formulas rather than spoiling answers.',
        },
      ],
    },
  },
  'vk-digital-hub': {
    vi: {
      title: 'VK Digital Hub — Trang đích cơ quan tiếp thị số',
      summary: 'Trang đích chuyển đổi cao cho agency tiếp thị số với quy trình thu thập khách hàng tiềm năng tự động hóa bằng Make API.',
      role: 'Lập trình viên Full-Stack',
      category: 'Trang đích Tiếp thị Số & Tự động hóa',
      features: [
        {
          title: 'Giao diện Trang đích Tối ưu Tỷ lệ Chuyển đổi',
          description: 'Trình bày mạch lạc hệ sinh thái dịch vụ, chỉ số tăng trưởng ROI và uy tín thương hiệu cho agency.',
        },
        {
          title: 'Ma trận Gói Dịch vụ Tăng trưởng Trực quan',
          description: 'Phân tách minh bạch các gói SEO, quảng cáo đa kênh, sản xuất nội dung và chiến lược thương hiệu.',
        },
        {
          title: 'Tự động hóa Thu thập Lead qua Make.com Webhook',
          description: 'Tiếp nhận thông tin khách hàng tiềm năng tức thời, đồng bộ tự động vào CRM và gửi email phản hồi.',
        },
      ],
    },
    en: {
      title: 'VK Digital Hub — Digital Marketing Landing Page',
      summary: 'A high-converting digital marketing agency landing page with automated lead capture workflows powered by Make API.',
      role: 'Full-Stack Developer',
      category: 'Digital Marketing & Lead Automation',
      features: [
        {
          title: 'High-Conversion Digital Marketing Front Door',
          description: 'Conversion-optimized agency landing page presenting service offerings, ROI metrics, and social proof.',
        },
        {
          title: 'Interactive Growth Service Matrix',
          description: 'Transparent tier breakdown covering SEO optimization, PPC campaigns, content, and brand strategy.',
        },
        {
          title: 'Make.com Webhook Lead Automation Engine',
          description: 'Zero-latency webhook ingestion dispatching prospective leads instantly into CRM and email workflows.',
        },
      ],
    },
  },
  'nh-huynh-portfolio': {
    vi: {
      title: 'NH HUYNH — Portfolio Kỹ thuật & Nền tảng Quản trị Nội dung Full-Stack',
      summary: 'Nền tảng portfolio kỹ thuật Full-Stack của Nguyễn Hoàng Huynh, kết hợp giao diện Sáng/Tối hiện đại, hiệu ứng thẻ 3D Tilt tương tác, giao diện song ngữ Việt/Anh và hệ quản trị CMS bảo mật.',
      role: 'Lập trình viên Full-Stack & UI/UX',
      category: 'Full-Stack Portfolio & Hệ quản trị CMS',
      features: [
        {
          title: 'Giao diện Sáng / Tối Hiện đại & Tối ưu Hiệu năng',
          description: 'Thiết kế chuẩn tương phản cao cho cả Light/Dark mode, vận hành mượt mà trên màn hình Retina.',
        },
        {
          title: 'Thẻ Dự án 3D Tilt & Hào quang Ambient Theo Con trỏ',
          description: 'Hiệu ứng nghiêng 3D tự nhiên kết hợp ánh sáng nền phản hồi mượt theo chuyển động chuột.',
        },
        {
          title: 'Song ngữ Việt – Anh & CMS Quản trị Bảo mật',
          description: 'Chuyển đổi 2 ngôn ngữ tức thời kèm hiệu ứng chữ sắc nét và cổng quản trị dữ liệu PostgreSQL Neon.',
        },
      ],
    },
    en: {
      title: 'NH HUYNH — Full-Stack Developer Portfolio & Secure CMS Platform',
      summary: 'Full-stack technical portfolio of Nguyen Hoang Huynh featuring refined Light/Dark themes, interactive 3D tilt project cards, bilingual localization (VI/EN), and a secure CMS admin portal.',
      role: 'Full-Stack Developer & UI/UX Architect',
      category: 'Full-Stack Portfolio & CMS Platform',
      features: [
        {
          title: 'Refined Light/Dark Themes & Retina Performance',
          description: 'Engineered for high-contrast readability and zero-jank compositing across macOS and mobile displays.',
        },
        {
          title: 'Interactive 3D Tilt Cards & Cursor Ambient Backlight',
          description: 'Hardware-accelerated 3D perspective cards with smooth cursor-tracked specular highlights.',
        },
        {
          title: 'Bilingual i18n (VI/EN) & Secure Neon Postgres CMS',
          description: 'Seamless language switching paired with an authenticated administrative content portal.',
        },
      ],
    },
  },
  'rent-house-smart-management': {
    vi: {
      title: 'Hệ thống quản lý nhà trọ thông minh & AI OCR cục bộ — Nhà Trọ Thanh Tâm',
      summary:
        'Hệ thống quản trị nhà trọ toàn diện với Microservice AI OCR nhận diện chỉ số điện nước từ ảnh chụp thực tế, quy trình duyệt Human-in-the-loop, tự động lập hóa đơn đa kênh (SMS OTP & Email Resend), ký hợp đồng điện tử bất biến bảo mật mã băm SHA-256 trên Neon PostgreSQL và ứng dụng di động Android APK (Capacitor).',
      role: 'Lập trình viên Full-Stack & Kiến trúc sư AI Microservices',
      category: 'PropTech & AI OCR Microservices',
      features: [
        {
          title: 'AI OCR Đọc Công Tơ Cục Bộ & Kiểm Định Độ Nét OpenCV',
          description: 'Tự động phát hiện ảnh mờ bằng phương sai Laplacian và đối chiếu ảnh gốc Human-in-the-loop chuẩn xác.',
        },
        {
          title: 'Tính Hóa Đơn Bậc Thang & Gửi Đa Kênh (SMS OTP & Email)',
          description: 'Cơ chế Snapshot Pricing khóa đơn giá lịch sử, tự động tổng hợp tiền phòng và gửi thông báo tức thì.',
        },
        {
          title: 'Hợp Đồng Điện Tử Bất Biến Bảo Mật Mã Băm SHA-256',
          description: 'Ký tay trực tiếp trên màn hình cảm ứng, xuất PDF kèm chữ ký băm SHA-256 và trigger chống sửa đổi.',
        },
      ],
    },
    en: {
      title: 'Smart Rental House Management & Local AI OCR — Nhà Trọ Thanh Tâm',
      summary:
        'End-to-end rental boarding house management system featuring local AI OCR microservices for automated utility meter reading from actual photos, human-in-the-loop audit verification, automated multi-channel billing (SMS OTP & Resend Email), and SHA-256 tamper-proof electronic contract signing on PostgreSQL Neon.',
      role: 'Full-Stack Developer & AI Microservices Architect',
      category: 'PropTech & Local AI Microservices',
      features: [
        {
          title: 'Local AI OCR & Laplacian Blur Detector',
          description: 'Automated utility meter reading microservice with image sharpness validation and human-in-the-loop review.',
        },
        {
          title: 'Automated Multi-Channel Billing (SMS & Email)',
          description: 'Calculates rent and tiered utilities using immutable Snapshot Pricing with instant SMS & Resend dispatch.',
        },
        {
          title: 'Immutable Electronic Contracts (SHA-256)',
          description: 'Touchscreen lease signing, PDFKit generation with SHA-256 integrity hashes, and PostgreSQL immutability triggers.',
        },
      ],
    },
  },
  'huytran-biensodaugia': {
    vi: {
      title: 'Huy Trần — Showroom 3D & Nền Tảng Biển Số Đấu Giá TP.HCM',
      summary:
        'Nền tảng showroom 3D và tra cứu kho biển số đấu giá ô tô – xe máy TP.HCM (đầu 51 & đầu 50) vận hành trên Cloudflare Workers, Durable Objects WebSocket và PostgreSQL (Neon). Gắn biển số trực tiếp trên 9 siêu xe 3D & 5 xe máy xoay 360°, lọc 5 số cuối – phong thủy, chat & gọi thoại trực tuyến kèm Trợ lý 24/7, cổng Đối tác ký gửi và Admin CMS mã hóa ECDH + AES-GCM.',
      role: 'Lập trình viên Full-Stack',
      category: 'Showroom 3D & Nền tảng Tra cứu Thực tế',
      timeline: '12/2026 – Hiện tại',
      features: [
        {
          title: 'Showroom 3D Xoay 360° Với 9 Siêu Xe & 5 Xe Máy (Three.js + HDR)',
          description: 'Gắn trực tiếp biển số lên Porsche, Maybach, Audi, BMW, Ferrari, Rolls-Royce, McLaren, Maserati, Bugatti và 5 mẫu xe máy.',
        },
        {
          title: 'Kho Biển Số TP.HCM, Lọc Phong Thủy & Chat Tư Vấn Realtime 24/7',
          description: 'Tra cứu 5 số cuối, lọc Ngũ quý/Tứ quý/Thần tài/Lộc phát/Số tiến, lưu Yêu thích, nhắn tin & gọi thoại trực tiếp qua Durable Objects.',
        },
        {
          title: 'Cloudflare Workers Edge, Mã Hóa ECDH/AES-GCM & Quản Trị CMS',
          description: 'Vận hành trên Cloudflare Workers + Neon PostgreSQL + Cloudinary + Resend, bảo mật ECDH/AES-GCM, cổng Đối tác ký gửi và xuất Excel.',
        },
      ],
    },
    en: {
      title: 'Huy Tran — 3D Luxury Showroom & HCMC Auction License Plate Platform',
      summary:
        'An actively developed 3D showroom and curated auction license plate discovery platform for Ho Chi Minh City (51 car & 50 bike prefixes) powered by Cloudflare Workers, Durable Objects WebSockets, and Neon PostgreSQL. Features 360° plate rendering across 9 luxury 3D cars & 5 bikes, pattern filtering, login-free live chat & web voice calling, partner consignment desk, and ECDH + AES-GCM encrypted Admin CMS.',
      role: 'Full-Stack Developer',
      category: '3D Showroom & Real-World Platform',
      timeline: '12/2026 – Present',
      features: [
        {
          title: '360° 3D Showroom With 9 Supercars & 5 Motorcycles (Three.js + HDR)',
          description: 'Mounts plates live onto Porsche, Maybach, Audi, BMW, Ferrari, Rolls-Royce, McLaren, Maserati, Bugatti, and 5 bikes.',
        },
        {
          title: 'Smart HCMC Plate Search, Favorites & 24/7 Realtime Consultation',
          description: 'Filters by last 5 digits, lucky patterns, and budget with login-free chat, web calling, and Durable Objects WebSocket updates.',
        },
        {
          title: 'Cloudflare Workers Edge, ECDH/AES-GCM Security & Partner CMS',
          description: 'Runs on Cloudflare Workers + Neon PostgreSQL + Cloudinary + Resend with ECDH/AES-GCM encryption, partner desk, and Excel export.',
        },
      ],
    },
  },
  'weddingday-luke-khoi': {
    vi: {
      title: 'Wedding Day (Luke & Khôi) — Nền Tảng Website Thiệp Cưới Song Ngữ & Hệ Quản Trị CMS Đa Trang',
      summary:
        'Nền tảng website thiệp cưới song ngữ (Việt / Anh) tại Marina Bay Resort & Spa với tranh màu nước Ireland × Việt Nam, hiệu ứng vẽ nét calligraphy mở màn và cuộn zoom thiệp điện ảnh. Tích hợp đầy đủ 7 trang khách mời (Đếm ngược, Google Calendar, Dress Code, Chuyện Tình, Ảnh cưới & Film, Di Chuyển & Đặt phòng Google Maps, Hỏi Đáp, Xác nhận RSVP theo token) cùng hệ quản trị Admin CMS 16 mô-đun tùy biến giao diện trực tiếp.',
      role: 'Lập trình viên Full-Stack',
      category: 'Nền tảng Thiệp cưới & CMS Thực tế',
      features: [
        {
          title: 'Tranh Màu Nước Tương Tác, Scroll-Zoom & Song Ngữ Việt – Anh',
          description: 'Hiệu ứng vẽ nét calligraphy SVG mở màn, cuộn thu phóng khung thiệp điện ảnh, nhạc nền và chuyển đổi song ngữ VI/EN.',
        },
        {
          title: 'Hệ Sinh Thái 7 Trang Khách Mời & RSVP Cá Nhân Hóa Theo Token',
          description: 'Tích hợp Google Calendar, Dress Code, Google Maps đặt phòng khách sạn và RSVP ghi nhận xe đưa đón, lưu trú, dị ứng thực phẩm.',
        },
        {
          title: 'Hệ Quản Trị Admin CMS 16 Mô-Đun & Live Theme Studio',
          description: 'Chỉnh sửa Rich Text (Tiptap), tùy biến màu sắc – phông chữ – bố cục trực tiếp, quản lý thiệp cá nhân hóa, Cloudinary và sao lưu.',
        },
      ],
    },
    en: {
      title: 'Wedding Day (Luke & Khoi) — Bilingual Destination Wedding Website & Multi-Page CMS Platform',
      summary:
        'A production bilingual (VI/EN) destination wedding platform for Marina Bay Resort & Spa featuring bespoke Ireland × Vietnam watercolor art, SVG calligraphy reveal, and cinematic scroll-zoom framing. Includes 7 dedicated guest pages (Countdown, Google Calendar, Dress Code swatches, Love Story, Gallery & Wedding Film, Travel Maps & hotel requests, Q&A, and token-personalized RSVP) backed by a 16-module Admin CMS with Live Theme Studio.',
      role: 'Full-Stack Developer',
      category: 'Destination Wedding & CMS Platform',
      features: [
        {
          title: 'Interactive Watercolor Art, Scroll-Zoom Card & Full VI/EN Bilingual UX',
          description: 'SVG calligraphy reveal, scroll-zoom framed invitation flanked by coastal photos, ambient music player, and instant language switching.',
        },
        {
          title: '7-Page Guest Portal & Token-Personalized RSVP Workflow',
          description: 'Countdown, Google Calendar sync, Dress Code swatches, embedded Travel Maps & hotel booking requests, and detailed RSVP tracking.',
        },
        {
          title: '16-Module Admin CMS, Live Theme Studio & Backup Pipeline',
          description: 'Tiptap rich-text editor, live color/font/layout presets (Editorial/Masonry/Alternating), guest token management, Cloudinary, and backups.',
        },
      ],
    },
  },
  'wedding-hien-huy': {
    vi: {
      title: 'Thiệp Cưới Số Thu Hiền & Đình Huy — Nền Tảng Thiệp Mời Tương Tác Đa Ngôn Ngữ & Quản Trị CMS',
      summary:
        'Nền tảng thiệp cưới điện tử cao cấp và hệ quản trị vận hành song phương Nhà Gái / Nhà Trai chạy thực tế trên Netlify Full-Stack. Tích hợp phong bì cánh bạch quả dập nổi 3D kèm hiệu ứng tháo nơ lụa Organza, thư viện 285 ca khúc đồng bộ điệp khúc đúng mốc 6.00s, đa ngôn ngữ (Việt/Anh/Trung), Netlify Edge tự động sinh OG preview trên Zalo/Messenger, tạo thiệp QR định danh khách mời trên PostgreSQL (Neon) và đồng bộ RSVP tự động qua Make.com.',
      role: 'Lập trình viên Full-Stack',
      category: 'Nền tảng Sự kiện Thực tế & CMS',
      features: [
        {
          title: 'Phong Bì Sáp Niêm Phong 3D, Nơ Lụa Organza & 285 Nhạc Cưới Điệp Khúc 6.00s',
          description: 'Mô phỏng tháo nơ lụa và mở phong bì dập nổi mượt mà 60FPS, phát nhạc Byte-Range khớp cao trào khi mở thiệp.',
        },
        {
          title: 'Phân Luồng Nhà Gái / Nhà Trai, Đa Ngôn Ngữ (VI/EN/ZH) & Edge OG Meta',
          description: 'Tùy biến lịch trình Lễ Vu Quy & Lễ Thành Hôn (White Palace), cá nhân hóa tên khách mời khi chia sẻ qua Zalo, Facebook.',
        },
        {
          title: 'Cổng CMS Song Phương, Thiệp QR Định Danh & Đồng Bộ RSVP (Neon + Make.com)',
          description: 'Quản trị trực quan với Live Scroll-Sync Preview, lưu trữ trên Neon PostgreSQL và tự động gửi bù RSVP mỗi 15 phút.',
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

export function getLocalizedRole(role: string | undefined, lang: Language): string {
  if (!role) {
    if (lang === 'vi') return 'Lập trình viên Full-Stack';
    return 'Full-Stack Developer';
  }

  if (lang === 'vi') {
    if (/full-stack/i.test(role) && /ui\/ux/i.test(role)) return 'Lập trình viên Full-Stack & UI/UX';
    if (/lead/i.test(role) && /full-stack/i.test(role)) return 'Lập trình viên Full-Stack Chính';
    if (/full-stack/i.test(role)) return 'Lập trình viên Full-Stack';
    if (/frontend/i.test(role)) return 'Lập trình viên Frontend';
    if (/backend/i.test(role)) return 'Lập trình viên Backend';
    return role;
  }

  return role;
}

export function getLocalizedStatus(status: string | undefined, lang: Language): string {
  const isOngoing = status === 'Ongoing';
  if (lang === 'vi') return isOngoing ? 'Đang phát triển' : 'Hoàn thành';
  return isOngoing ? 'Ongoing' : 'Completed';
}

export function getLocalizedTimeline(timeline: string | undefined, lang: Language): string {
  if (!timeline) return '';

  if (lang === 'vi') {
    let result = timeline;
    result = result
      .replace(/January/gi, 'Tháng 1')
      .replace(/February/gi, 'Tháng 2')
      .replace(/March/gi, 'Tháng 3')
      .replace(/April/gi, 'Tháng 4')
      .replace(/May/gi, 'Tháng 5')
      .replace(/June/gi, 'Tháng 6')
      .replace(/July/gi, 'Tháng 7')
      .replace(/August/gi, 'Tháng 8')
      .replace(/September/gi, 'Tháng 9')
      .replace(/October/gi, 'Tháng 10')
      .replace(/November/gi, 'Tháng 11')
      .replace(/December/gi, 'Tháng 12')
      .replace(/Present/gi, 'Hiện tại');
    return result;
  }

  return timeline;
}

function projectTranslation(project: ProjectListItem, lang: Language): ProjectLocalization | undefined {
  if (!project.translations) return PROJECT_TRANSLATIONS[project.slug]?.[lang];
  if (lang !== 'vi') return project.translations[lang];
}

export function getEditableProjectTranslation(project: Project, lang: 'en'): ProjectLocalization {
  return projectTranslation(project, lang) ?? {};
}

export function getLocalizedProject(project: ProjectListItem, lang: Language): {
  title: string;
  summary: string;
  role: string;
  category: string;
  status: string;
  timeline: string;
  features: ProjectFeature[];
} {
  const loc = projectTranslation(project, lang);
  const role = project.translations ? project.role : getLocalizedRole(project.role, lang);
  const timeline = project.translations ? project.timeline : getLocalizedTimeline(project.timeline, lang);
  const source = project.features ?? [];
  const translated = loc?.features ?? [];
  const rows = source.length ? source : translated;
  const features = rows.map((item, index) => {
    const match = item.id && translated.some(row => row.id)
      ? translated.find(row => row.id === item.id) : translated[index];
    return {
      id: item.id || project.slug + '-feature-' + index,
      title: match?.title || item.title,
      description: match?.description || item.description,
      category: match?.category || item.category,
      screenshotUrl: item.screenshotUrl || match?.screenshotUrl,
      screenshotAlt: match?.screenshotAlt || item.screenshotAlt,
      screenshotCaption: match?.screenshotCaption || item.screenshotCaption,
    };
  });

  return {
    title: loc?.title || project.title,
    summary: loc?.summary || project.summary,
    role: loc?.role || role,
    category: loc?.category || project.category,
    status: project.comingSoon
      ? (lang === 'vi' ? 'Sắp ra mắt' : 'Coming Soon')
      : getLocalizedStatus(project.status, lang),
    timeline: loc?.timeline || timeline || String(project.year),
    features,
  };
}

export function getLocalizedProjectNarrative(project: Project, lang: Language): {
  problem: string;
  approach: string;
  outcome: string;
  chapters: ProjectChapter[];
} {
  const translation = lang === 'vi' ? undefined : project.translations?.[lang];
  const chapterTranslations = translation?.chapters;
  const chapters = (project.chapters ?? []).map((chapter) => {
    if (!chapterTranslations || !Object.hasOwn(chapterTranslations, chapter.id)) return chapter;
    const translatedChapter = chapterTranslations[chapter.id];

    return {
      ...chapter,
      title: translatedChapter.title || chapter.title,
      content: translatedChapter.content || chapter.content,
      technicalNotes: translatedChapter.technicalNotes || chapter.technicalNotes,
      screenshots: chapter.screenshots?.map((screenshot, index) => {
        const translatedScreenshot = translatedChapter.screenshots?.[index];
        return {
          ...screenshot,
          caption: translatedScreenshot?.caption || screenshot.caption,
          alt: translatedScreenshot?.alt || screenshot.alt,
          description: translatedScreenshot?.description || screenshot.description,
        };
      }),
    };
  });

  return {
    problem: translation?.problem || project.problem,
    approach: translation?.approach || project.approach,
    outcome: translation?.outcome || project.outcome,
    chapters,
  };
}
