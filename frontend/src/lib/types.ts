export interface EducationItem {
  institution: string;
  major: string;
  degree: string;
  period: string;
  gpa: string;
  note?: string;
  verificationUrl?: string;
  imageUrl?: string;
  pdfUrl?: string;
}

export interface CertificateItem {
  name: string;
  issuer: string;
  score: string;
  issueDate: string;
  verificationUrl?: string;
  imageUrl?: string;
  pdfUrl?: string;
}

export interface CategorizedSkills {
  frontend: string[];
  backend: string[];
  databases: string[];
  apis: string[];
  tools: string[];
}

export interface Profile {
  name: string;
  translations?: { en?: Partial<ProfileCopy> };
  title: string;
  headline: string;
  introduction: string;
  biography: string;
  dateOfBirth: string;
  hometown: string;
  email: string;
  phone: string;
  location: string;
  availability: string;
  skills: string[];
  hiddenSkills?: string[];
  skillsCategorized: CategorizedSkills;
  education: EducationItem[];
  certificates: CertificateItem[];
  avatarUrl?: string;
  resumeUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
}

export type ProfileCopy = Required<Pick<Profile,
  'name' | 'title' | 'headline' | 'introduction' | 'biography' |
  'dateOfBirth' | 'hometown' | 'location' | 'availability' | 'resumeUrl'
>>;

export interface ScreenshotItem {
  url: string;
  caption: string;
  description?: string;
  alt: string;
}

export interface ProjectChapter {
  id: string;
  number: string;
  title: string;
  content: string;
  screenshots?: ScreenshotItem[];
  technicalNotes?: string[];
}

export interface ProjectFeature {
  id: string;
  title: string;
  description: string;
  category?: string;
  screenshotUrl?: string;
  screenshotAlt?: string;
  screenshotCaption?: string;
}

export interface ProjectChapterLocalization {
  title?: string;
  content?: string;
  technicalNotes?: string[];
  screenshots?: Array<Partial<Pick<ScreenshotItem, 'caption' | 'alt' | 'description'>>>;
}

export interface ProjectLocalization {
  title?: string;
  tagline?: string;
  summary?: string;
  role?: string;
  category?: string;
  timeline?: string;
  problem?: string;
  approach?: string;
  outcome?: string;
  features?: Array<Omit<ProjectFeature, 'id'> & { id?: string }>;
  gallery?: Array<{ url: string; caption: string; description?: string; alt?: string }>;
  chapters?: Record<string, ProjectChapterLocalization>;
}

export interface Project {
  _id: string;
  title: string;
  tagline?: string;
  slug: string;
  summary: string;
  category: string;
  projectType?: 'real' | 'academic';
  role: string;
  teamSize?: number;
  timeline: string;
  status: 'Completed' | 'Ongoing';
  year: number;
  technologies: string[];
  themeColor: string;
  themeBg: string;
  coverUrl: string;
  liveUrl: string;
  sourceUrl: string;
  reportUrl?: string;
  featured: boolean;
  published: boolean;
  underConstruction?: boolean;
  comingSoon?: boolean;
  detailEnabled?: boolean;
  order?: number;
  problem: string;
  approach: string;
  outcome: string;
  gallery?: ScreenshotItem[];
  features?: ProjectFeature[];
  chapters?: ProjectChapter[];
  translations?: { en?: ProjectLocalization };
  storytellingStyle?: StorytellingModeId | 'agentic-radar' | 'luxury-editorial' | 'edtech-terminal' | 'growth-pipeline' | 'apple-keynote' | string;
  createdAt: string;
  updatedAt: string;
}

type ProjectListTranslation = Pick<
  ProjectLocalization,
  'title' | 'summary' | 'category' | 'role' | 'timeline' | 'features'
>;

export type ProjectListItem = Omit<
  Project,
  'chapters' | 'gallery' | 'problem' | 'approach' | 'outcome' | 'translations'
> & {
  translations?: { en?: ProjectListTranslation };
};

export type StorytellingModeId =
  | 'sticky-split'
  | 'cinematic-scroll'
  | 'timeline-based'
  | '3d-exploded'
  | 'bento-grid'
  | 'horizontal-scroll'
  | 'interactive-hotspot'
  | 'before-after'
  | 'data-flow'
  | 'device-morphing';

export interface StorytellingModeDefinition {
  id: StorytellingModeId;
  index: number;
  icon: string;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  bestForVi: string;
  bestForEn: string;
  badgeTag: string;
}

export const STORYTELLING_MODES_CATALOG: StorytellingModeDefinition[] = [
  {
    id: 'sticky-split',
    index: 1,
    icon: '📱',
    titleVi: 'Sticky Split-Screen Storytelling',
    titleEn: 'Sticky Split-Screen Storytelling',
    descriptionVi: 'Màn hình chia hai phần: một bên kể câu chuyện, bên còn lại giữ cố định hình ảnh sản phẩm. Khi cuộn qua từng chức năng, hình ảnh tự thay đổi.',
    descriptionEn: 'Split-screen layout: narrative card on one side, sticky product device stage on the other. Scrolling smoothly updates visual context.',
    bestForVi: 'Giới thiệu chức năng của từng dự án',
    bestForEn: 'Introducing detailed features of individual projects',
    badgeTag: 'SPLIT-SCREEN DUAL STAGE',
  },
  {
    id: 'cinematic-scroll',
    index: 2,
    icon: '🎬',
    titleVi: 'Cinematic Scrollytelling',
    titleEn: 'Cinematic Scrollytelling',
    descriptionVi: 'Kể chuyện bằng hiệu ứng điện ảnh, chuyển cảnh, zoom, chiều sâu 3D và animation điều khiển theo thanh cuộn.',
    descriptionEn: 'Storytelling through cinematic camera transitions, smooth Ken Burns zoom, 3D atmospheric depth and scroll-bound animations.',
    bestForVi: 'Mở đầu dự án, giới thiệu tầm nhìn và sản phẩm cuối',
    bestForEn: 'Project inception, brand vision & finalized hero experience',
    badgeTag: 'CINEMATIC SCOPE // 3D DEPTH',
  },
  {
    id: 'timeline-based',
    index: 3,
    icon: '⏳',
    titleVi: 'Timeline-Based Storytelling',
    titleEn: 'Timeline-Based Storytelling',
    descriptionVi: 'Kể chuyện theo mốc thời gian, từ nghiên cứu, thiết kế cơ sở dữ liệu, phát triển backend/frontend đến kiểm thử, triển khai.',
    descriptionEn: 'Chronological milestone journey: from research and schema design through backend/frontend sprints to QA and cloud deployment.',
    bestForVi: 'Thể hiện quá trình phát triển và vai trò của developer',
    bestForEn: 'Demonstrating engineering lifecycle and developer ownership',
    badgeTag: 'DEV TIMELINE // SDLC SPRINTS',
  },
  {
    id: '3d-exploded',
    index: 4,
    icon: '🧊',
    titleVi: '3D Exploded-View Storytelling',
    titleEn: '3D Exploded-View Storytelling',
    descriptionVi: 'Các thành phần hệ thống được tách thành nhiều lớp 3D, ví dụ Frontend → API → Backend → Database, sau đó kết nối lại.',
    descriptionEn: 'Multi-layered 3D isometric separation: peeling apart Frontend UI, Gateway APIs, Backend Services, and Database layers.',
    bestForVi: 'Giải thích kiến trúc hệ thống, microservices và AI',
    bestForEn: 'Explaining distributed architecture, microservices and AI pipelines',
    badgeTag: '3D ISOMETRIC // SYSTEM STACK',
  },
  {
    id: 'bento-grid',
    index: 5,
    icon: '🍱',
    titleVi: 'Bento Grid Storytelling',
    titleEn: 'Bento Grid Storytelling',
    descriptionVi: 'Chia các tính năng thành những ô có kích thước khác nhau, kết hợp ảnh, mô tả, chỉ số và video demo.',
    descriptionEn: 'Modular bento partitions combining high-density metrics, interactive video demos, and capability highlights.',
    bestForVi: 'Tóm tắt nhiều tính năng sau phần kể chuyện chính',
    bestForEn: 'Synthesizing feature highlights following the primary narrative',
    badgeTag: 'BENTO MATRIX // MODULAR HIGHLIGHTS',
  },
  {
    id: 'horizontal-scroll',
    index: 6,
    icon: '↔️',
    titleVi: 'Horizontal Scroll Storytelling',
    titleEn: 'Horizontal Scroll Storytelling',
    descriptionVi: 'Khi cuộn xuống, các màn hình giao diện lần lượt trượt ngang như đang lật những chương trong một cuốn sách.',
    descriptionEn: 'Horizontal card conveyor where vertical scrolling translates to lateral canvas transitions across UI suites.',
    bestForVi: 'Trình diễn các màn hình Login, Dashboard, Admin, Analytics',
    bestForEn: 'Showcasing Login, Dashboard, Admin, and Analytics suites',
    badgeTag: 'LATERAL CAROUSEL // CHAPTER FLIP',
  },
  {
    id: 'interactive-hotspot',
    index: 7,
    icon: '🎯',
    titleVi: 'Interactive Hotspot Storytelling',
    titleEn: 'Interactive Hotspot Storytelling',
    descriptionVi: 'Đánh dấu các vị trí ngay trên ảnh giao diện. Khi người xem nhấn hoặc di chuột, một bảng nhỏ xuất hiện giải thích chức năng và cách hoạt động.',
    descriptionEn: 'Live coordinate hotspot pins placed directly on screenshot UI with contextual interactive callouts.',
    bestForVi: 'Giúp nhà tuyển dụng hiểu chi tiết các chức năng',
    bestForEn: 'Guiding recruiters and tech leads through precision feature locations',
    badgeTag: 'RADAR HOTSPOTS // UI CALLOUTS',
  },
  {
    id: 'before-after',
    index: 8,
    icon: '⚖️',
    titleVi: 'Before–After Transformation',
    titleEn: 'Before–After Transformation',
    descriptionVi: 'So sánh tình trạng ban đầu và giải pháp sau khi phát triển, qua hai hình ảnh hoặc thanh trượt đối chiếu.',
    descriptionEn: 'Side-by-side interactive curtain comparison revealing baseline latency/friction versus engineered solution.',
    bestForVi: 'Giải thích vấn đề và giá trị mà dự án mang lại',
    bestForEn: 'Proving problem resolution and measurable business impact',
    badgeTag: 'DUAL CURTAIN // TRANSFORMATION LIFT',
  },
  {
    id: 'data-flow',
    index: 9,
    icon: '⚡',
    titleVi: 'Data-Flow Storytelling',
    titleEn: 'Data-Flow Storytelling',
    descriptionVi: 'Những đường kết nối chuyển động giúp minh họa dữ liệu đi từ người dùng đến API, hệ thống AI, cơ sở dữ liệu và quay về giao diện.',
    descriptionEn: 'Animated circuit conduits tracing telemetry and packet lifecycles from client triggers to AI inference and DB writes.',
    bestForVi: 'Chứng minh kiến thức backend, AI, security và system design',
    bestForEn: 'Proving backend mastery, AI orchestration and system resilience',
    badgeTag: 'LIVE TELEMETRY // DATA PIPELINE',
  },
  {
    id: 'device-morphing',
    index: 10,
    icon: '💻',
    titleVi: 'Device-Morphing Storytelling',
    titleEn: 'Device-Morphing Storytelling',
    descriptionVi: 'Hình ảnh giao diện chuyển từ desktop sang tablet, rồi smartphone trong lúc cuộn để thể hiện responsive design.',
    descriptionEn: 'Dynamic viewport morphing from 4K desktop monitor to tablet slate to smartphone viewport on scroll.',
    bestForVi: 'Trình diễn giao diện thích ứng trên nhiều thiết bị',
    bestForEn: 'Proving seamless adaptive UI/UX and multi-formfactor ergonomics',
    badgeTag: 'DEVICE MORPHING // MULTI-SCREEN',
  },
];

export interface Message {
  _id: string;
  name: string;
  email: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  delivery: 'saved' | 'pending' | 'sent' | 'failed';
  createdAt: string;
}

export const defaultProfile: Profile = {
  name: 'Nguyễn Hoàng Huynh',
  title: 'Lập trình viên Web Full-Stack',
  headline: 'Đam mê Công nghệ, Tư duy Đúng Quy trình & Trách nhiệm Cao với Sản phẩm',
  introduction:
    'Tốt nghiệp ngành Công nghệ Thông tin tại Học viện Hàng không Việt Nam. Dù chưa có kinh nghiệm làm việc thực tế tại doanh nghiệp, tôi mang theo niềm đam mê lớn với ngành IT, tinh thần luôn sẵn sàng học hỏi, chủ động trau dồi kỹ năng và cam kết xây dựng từng sản phẩm chỉn chu, đúng quy trình với tinh thần trách nhiệm cao nhất.',
  biography:
    'Tôi đã tốt nghiệp ngành Công nghệ Thông tin tại Học viện Hàng không Việt Nam (GPA 3.1/4.0). Định hướng phát triển của tôi là không ngừng học hỏi, chủ động tìm tòi những công nghệ và cách làm mới mẻ, đồng thời luôn giữ tinh thần cầu thị và trách nhiệm cao nhất với từng đầu việc được giao.\n\nDù chưa có nhiều năm kinh nghiệm làm việc thực tế tại doanh nghiệp, tôi bù đắp bằng sự tập trung, thái độ luôn lắng nghe thấu đáo và nỗ lực tìm ra những giải pháp tối ưu, thiết thực nhất cho khách hàng cũng như đội ngũ. Với mỗi sản phẩm xây dựng, tôi luôn ưu tiên quy trình rõ ràng, mã nguồn sạch sẽ và trải nghiệm sử dụng mượt mà.',
  dateOfBirth: '26/08/2005',
  hometown: 'Đồng Nai, Việt Nam',
  email: 'nguyenhoanghuynh.vn@gmail.com',
  phone: '+84 937 569 205',
  location: 'Đồng Nai & TP. Hồ Chí Minh, Việt Nam',
  availability: '',
  skills: [
    'React.js',
    'Next.js',
    'TypeScript',
    'Node.js',
    'MongoDB',
    'PostgreSQL (Neon)',
    'Tailwind CSS',
    'LangChain.js',
    'Gemini API',
    'Resend API',
  ],
  skillsCategorized: {
    frontend: ['React.js', 'Next.js', 'Vite', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML5 / CSS3'],
    backend: ['Node.js', 'Express.js', 'REST APIs', 'WebSocket', 'Authentication (JWT / Session)'],
    databases: ['MongoDB Atlas', 'PostgreSQL (Neon)'],
    apis: ['Resend API', 'Cloudinary', 'MoMo API', 'Gemini API', 'LangChain.js', 'Make Automation'],
    tools: ['Git', 'GitHub', 'Vercel', 'Netlify', 'Render', 'Postman'],
  },
  education: [
    {
      institution: 'Học viện Hàng không Việt Nam',
      major: 'Công nghệ Thông tin',
      degree: 'Đã tốt nghiệp — Cử nhân Công nghệ Thông tin',
      period: '2023 – 2026 (Đã tốt nghiệp)',
      gpa: '3.1 / 4.0',
      note: 'Đã tốt nghiệp ngành Công nghệ Thông tin • Rèn luyện nền tảng vững chắc về quy trình phát triển phần mềm, thiết kế cơ sở dữ liệu, kiến trúc Web Full-Stack và phát triển sản phẩm thực tế.',
      verificationUrl: 'https://dichvusinhvien.vau.edu.vn/d205bdff-89c4-4a95-b28b-26f017839116',
    },
  ],
  certificates: [
    {
      name: 'TOEIC Listening & Reading',
      issuer: 'ETS',
      score: '550',
      issueDate: 'October 2025',
      verificationUrl: '/certificates/toeic-550.pdf',
      imageUrl: '/certificates/toeic-550-thumb.jpg',
      pdfUrl: '/certificates/toeic-550.pdf',
    },
  ],
  avatarUrl: '/avatar.jpg',
  resumeUrl: '/cv/Nguyen-Hoang-Huynh-CV.pdf',
  githubUrl: 'https://github.com/HuynhNe26',
  linkedinUrl: '',
};

export const defaultProjects: Project[] = [
  {
    _id: 'default-01',
    title: 'Ticket Concert Support System Based on Agentic RAG',
    slug: 'ticket-concert-agentic-rag',
    summary: 'An intelligent concert ticketing and real-time customer support platform leveraging Agentic RAG for contextual inquiry resolution and seamless payment workflows.',
    category: 'AI & Full-Stack Application',
    role: 'Full-Stack Developer',
    teamSize: 3,
    timeline: 'August 2025 – April 2026',
    status: 'Ongoing',
    year: 2026,
    technologies: [
      'React.js',
      'Node.js',
      'Express.js',
      'PostgreSQL (Neon)',
      'pgvector',
      'LangChain.js',
      'LangGraph',
      'Gemini 2.5 Flash',
      'Socket.IO',
      'MoMo API',
      'VNPay',
      'React-Konva',
      'HTML5-QRCode',
      'Recharts',
      'Cloudinary',
      'JWT',
    ],
    themeColor: '#7C3AED',
    themeBg: '#F5F3FF',
    coverUrl: '/projects/ticket-concert-hero.png',
    liveUrl: 'https://www.ticketconcert.online',
    sourceUrl: '',
    featured: true,
    published: true,
    order: 1,
    storytellingStyle: 'data-flow', // 9. Data-Flow Storytelling
    problem: 'Concert attendees frequently face delays obtaining event information, seating confirmation, and payment resolution during high-traffic ticket sales.',
    approach: 'Engineered an agentic retrieval-augmented generation (RAG) system with LangChain.js and Gemini API integrated with Node.js and real-time WebSocket communication.',
    outcome: 'Delivered an automated support workflow handling multi-turn ticketing inquiries with MoMo API payment verification and reliable transactional email notifications.',
    gallery: [
      {
        url: '/projects/ticket-concert-home-discovery.png',
        caption: 'Cổng Khám Phá Concert & Bảng Xếp Hạng Xu Hướng',
        alt: 'Ticket Concert Discovery Interface',
        description: 'Trang chủ khám phá sự kiện âm nhạc với banner hero chuyển động, bảng xếp hạng concert xu hướng (Em Xinh Say Hi, Anh Trai Say Hi) và phân loại danh mục đa dạng.',
      },
      {
        url: '/projects/ticket-concert-ai-chat-live.png',
        caption: 'Trợ Lý AI Agentic RAG Thông Minh (LangGraph + Gemini 2.5 Flash)',
        alt: 'Ticket Concert Agentic RAG Live Chatbot',
        description: 'Chatbot AI thông minh truy xuất dữ liệu vector từ pgvector và database PostgreSQL thời gian thực, tư vấn hạng vé, kiểm tra lịch diễn và đề xuất theo ngân sách.',
      },
      {
        url: '/projects/ticket-concert-stage-booking.png',
        caption: 'Sơ Đồ Sân Khấu & Chọn Khu Vực Vé Thời Gian Thực',
        alt: 'Interactive Konva Seating Map & Booking',
        description: 'Bản đồ sân khấu tương tác đa phân khu (VIP, Standing, GA, CAT) kết hợp cơ chế Socket.IO cập nhật số lượng vé theo thời gian thực và ngăn chặn đặt trùng vé.',
      },
      {
        url: '/projects/ticket-concert-event-detail.png',
        caption: 'Chi Tiết Sự Kiện & Bảng Giá Các Phân Khu Vé',
        alt: 'Concert Event Detail & Lineup',
        description: 'Thông tin sự kiện chi tiết: nghệ sĩ biểu diễn, thời gian, địa điểm tổ chức, bảng giá từng khu vực và nút đặt vé tức thời.',
      },
      {
        url: '/projects/ticket-concert-admin-stage-designer.png',
        caption: 'Bộ Công Cụ Admin Vẽ & Thiết Kế Sơ Đồ Sân Khấu Trực Quan',
        alt: 'Admin Canvas Stage Layout Designer',
        description: 'Công cụ đồ họa canvas xây dựng trên React-Konva cho phép ban tổ chức tự do vẽ các phân khu đa giác (Polygon) hoặc hình chữ nhật (Rect), thiết lập giá vé và sức chứa.',
      },
      {
        url: '/projects/ticket-concert-admin-dashboard.png',
        caption: 'Dashboard Quản Trị & Cảnh Báo Cháy Vé Thời Gian Thực',
        alt: 'Admin Dashboard with Socket.IO Real-Time Alerts',
        description: 'Bảng điều khiển quản trị viên theo dõi người dùng, doanh số bán vé, sự kiện đang mở và nhận cảnh báo sắp hết vé/cháy vé tự động qua Socket.IO.',
      },
      {
        url: '/projects/ticket-concert-admin-reports.png',
        caption: 'Báo Cáo Thống Kê Doanh Thu & Tốc Độ Bán Vé (Recharts)',
        alt: 'Admin Financial & Sales Analytics',
        description: 'Biểu đồ trực quan hóa dữ liệu kinh doanh, tỷ lệ lấp đầy chỗ ngồi theo từng phân khu và phân tích xu hướng doanh thu sự kiện.',
      },
      {
        url: '/projects/ticket-concert-admin-qr-checkin.png',
        caption: 'Máy Quét Mã QR Soát Vé Tại Cổng Sự Kiện (Check-in Scanner)',
        alt: 'Gate QR Ticket Scanner Check-in',
        description: 'Hệ thống quét mã QR thời gian thực tại cổng soát vé, kiểm tra tính hợp lệ của vé điện tử và ngăn chặn tuyệt đối tình trạng vé giả hoặc check-in trùng lặp.',
      },
      {
        url: '/projects/ticket-concert-admin-events.png',
        caption: 'Quản Lý Danh Sách & Lịch Trình Sự Kiện Concert',
        alt: 'Admin Event Management Table',
        description: 'Bảng điều khiển quản lý toàn bộ 110+ sự kiện âm nhạc, bật/tắt trạng thái mở bán vé, chỉnh sửa nghệ sĩ, địa điểm và sơ đồ mặt bằng.',
      },
      {
        url: '/projects/ticket-concert-admin-orders.png',
        caption: 'Quản Lý Đơn Hàng & Đối Soát Giao Dịch Thanh Toán',
        alt: 'Admin Order & Payment Reconciliation',
        description: 'Theo dõi chi tiết từng giao dịch mua vé, phương thức thanh toán (MoMo, VNPay), trạng thái thanh toán và danh sách vé đã cấp.',
      },
      {
        url: '/projects/ticket-concert-search-catalog.png',
        caption: 'Cổng Tìm Kiếm & Bộ Lọc Concert Đa Tiêu Chí',
        alt: 'Multi-criteria Event Search Catalog',
        description: 'Bộ lọc sự kiện mạnh mẽ theo thể loại, khoảng giá vé, nghệ sĩ và ngày biểu diễn với kết quả hiển thị dạng lưới phản hồi nhanh.',
      },
      {
        url: '/projects/ticket-concert-calendar-filter.png',
        caption: 'Bộ Lọc Sự Kiện Theo Ngày Diễn Trực Quan',
        alt: 'Interactive Calendar Date Filter',
        description: 'Lịch biểu tương tác cho phép khán giả chọn chính xác ngày muốn đi xem show để lọc ra các đêm diễn phù hợp trong tích tắc.',
      },
      {
        url: '/projects/ticket-concert-category-music.png',
        caption: 'Khám Phá Danh Mục Âm Nhạc & EDM Festival',
        alt: 'Music Concert Category Exploration',
        description: 'Phân loại chuyên sâu các đại nhạc hội EDM, Pop concert, Rock live shows và đêm nhạc Acoustic.',
      },
      {
        url: '/projects/ticket-concert-category-theater.png',
        caption: 'Khám Phá Danh Mục Sân Khấu Kịch & Nghệ Thuật',
        alt: 'Theater and Arts Category Exploration',
        description: 'Giao diện chuyên biệt dành cho các vở kịch, nhạc kịch và chương trình văn hóa truyền thống.',
      },
      {
        url: '/projects/ticket-concert-tablet-responsive.png',
        caption: 'Giao Diện Tablet Linh Hoạt (1024px Responsive View)',
        alt: 'Tablet Responsive UI',
        description: 'Tối ưu hóa layout hoàn hảo trên máy tính bảng với các pop-up thông báo mượt mà và thao tác cảm ứng tự nhiên.',
      },
      {
        url: '/projects/ticket-concert-mobile-responsive.png',
        caption: 'Trải Nghiệm Ứng Dụng Di Động Toàn Diện (Mobile 390px)',
        alt: 'Mobile Responsive View',
        description: 'Giao diện mobile mượt mà với thanh điều hướng đáy, nút trợ lý AI nổi và luồng chọn vé một chạm thuận tiện.',
      },
    ],
    features: [
      {
        id: 'feat-tc-01',
        title: 'Trợ lý AI Agentic RAG Đa Công Cụ (LangGraph & Gemini 2.5 Flash)',
        description: 'Tích hợp mô hình ngôn ngữ lớn Gemini 2.5 Flash kết hợp LangGraph và pgvector. Hệ thống tự động phân loại ý định người dùng và kích hoạt 7 công cụ nội bộ: truy vấn sự kiện thực tế, kiểm tra số lượng vé còn lại, đối soát đơn hàng, tính toán điểm thành viên và tìm kiếm ngữ nghĩa không hề bịa đặt thông tin.',
        category: 'AI & Intelligence',
        screenshotUrl: '/projects/ticket-concert-ai-chat-live.png',
        screenshotAlt: 'Ticket Concert AI Support Assistant Interface',
      },
      {
        id: 'feat-tc-02',
        title: 'Bộ Công Cụ Admin Vẽ Sơ Đồ Sân Khấu Canvas (React-Konva)',
        description: 'Công cụ thiết kế sơ đồ mặt bằng độc quyền trên React-Konva. Cho phép người quản trị trực tiếp vẽ phân khu đa giác (Polygon) hoặc hình chữ nhật (Rect), gán mã khu vực, số lượng ghế tối đa và mức giá niêm yết được lưu trữ dưới dạng JSONB trong PostgreSQL.',
        category: 'Graphic Engine',
        screenshotUrl: '/projects/ticket-concert-admin-stage-designer.png',
        screenshotAlt: 'Admin Canvas Stage Layout Designer',
      },
      {
        id: 'feat-tc-03',
        title: 'Sơ Đồ Chọn Chỗ Tương Tác & Đồng Bộ Realtime (Socket.IO)',
        description: 'Người dùng click chọn trực tiếp khu vực mong muốn trên bản đồ sân khấu động. Số lượng vé khả dụng được đồng bộ hai chiều theo phòng sự kiện qua Socket.IO, cập nhật tức thời khi có người mua và ngăn chặn hoàn toàn va chạm mua trùng vé.',
        category: 'Real-Time Systems',
        screenshotUrl: '/projects/ticket-concert-stage-booking.png',
        screenshotAlt: 'Interactive seating map and real-time seat lock flow',
      },
      {
        id: 'feat-tc-04',
        title: 'Thuật Toán Gợi Ý Sự Kiện Cá Nhân Hóa Đa Tiêu Chí',
        description: 'Động cơ đề xuất kết hợp lịch sử mua vé trong quá khứ, danh mục yêu thích và độ tương đồng ngữ nghĩa vector (Cosine Similarity). Tự động tính toán điểm số phù hợp theo ngân sách, nghệ sĩ yêu thích và độ nóng của các concert đang mở bán.',
        category: 'Recommendation Engine',
        screenshotUrl: '/projects/ticket-concert-home-discovery.png',
        screenshotAlt: 'Personalized event recommendations',
      },
      {
        id: 'feat-tc-05',
        title: 'Thanh Toán Đa Cổng MoMo QR & VNPay Bảo Mật Cao',
        description: 'Quy trình thanh toán quét mã QR mượt mà với MoMo API và VNPay. Xác thực chữ ký số HMAC SHA-256 đối soát IPN Webhook đa lớp, đảm bảo giao dịch toàn vẹn chuẩn ACID trên cơ sở dữ liệu PostgreSQL.',
        category: 'Payment & Security',
        screenshotUrl: '/projects/ticket-concert-admin-orders.png',
        screenshotAlt: 'MoMo & VNPay payment checkout modal',
      },
      {
        id: 'feat-tc-06',
        title: 'Máy Quét Soát Vé QR Tại Cổng Sự Kiện (Check-in Scanner)',
        description: 'Trang bị công nghệ quét mã QR thời gian thực sử dụng html5-qrcode. Nhân viên tại cổng sự kiện quét camera trực tiếp để kiểm tra tính hợp lệ của vé, tự động phát hiện vé đã sử dụng hoặc vé không tồn tại với độ trễ phản hồi dưới 150ms.',
        category: 'Event Operations',
        screenshotUrl: '/projects/ticket-concert-admin-qr-checkin.png',
        screenshotAlt: 'QR Ticket Scanner for Event Gate Check-in',
      },
      {
        id: 'feat-tc-07',
        title: 'Bảng Thống Kê Doanh Thu & Vận Tốc Bán Vé (Recharts)',
        description: 'Trực quan hóa doanh thu theo tháng, tỷ lệ bán vé trên tổng sức chứa của từng đêm diễn, theo dõi top sự kiện có doanh thu kỷ lục và cảnh báo cháy vé tự động tới ban quản trị.',
        category: 'Analytics & BI',
        screenshotUrl: '/projects/ticket-concert-admin-reports.png',
        screenshotAlt: 'Financial revenue and sales velocity analytics',
      },
      {
        id: 'feat-tc-08',
        title: 'Quản Lý Voucher Ưu Đãi & Hệ Thống Điểm Thành Viên',
        description: 'Hỗ trợ tạo mã giảm giá theo tỷ lệ phần trăm hoặc số tiền cố định, giới hạn lượt dùng và ngày hết hạn. Tích hợp phân hạng thành viên (Đồng, Bạc, Vàng, Bạch Kim) với quyền lợi ưu tiên mua vé sớm.',
        category: 'Promotion & Loyalty',
        screenshotUrl: '/projects/ticket-concert-admin-vouchers.png',
        screenshotAlt: 'Voucher and loyalty management',
      },
    ],
    chapters: [
      {
        id: 'chapter-01',
        number: '01',
        title: 'Tổng quan & Cổng Khám phá Sự kiện Concert',
        content: 'Ticket Concert Support System là nền tảng bán vé âm nhạc quy mô lớn kết hợp Trợ lý AI thông minh ứng dụng Agentic RAG. Cổng thông tin cho phép người hâm mộ duyệt hơn 110 concert đa thể loại, theo dõi các tour diễn xu hướng như "Em Xinh Say Hi", "Anh Trai Vượt Ngàn Chông Gai", lọc sự kiện theo ngày biểu diễn và định vị địa điểm tổ chức trên khắp Việt Nam.',
        technicalNotes: [
          'Frontend React.js kết hợp Node.js & Express.js RESTful API',
          'Quản lý danh mục hơn 110+ sự kiện âm nhạc, đại hội EDM và sân khấu kịch',
          'Tích hợp Cloudinary tối ưu hóa băng thông truyền tải poster chất lượng cao',
        ],
        screenshots: [
          {
            url: '/projects/ticket-concert-home-discovery.png',
            caption: 'Cổng Khám Phá Concert & Bảng Xếp Hạng Xu Hướng',
            alt: 'Ticket Concert Discovery Interface',
            description: 'Bố cục phân tầng hiện đại, hiển thị bảng xếp hạng concert xu hướng và phân loại danh mục đa dạng.',
          },
        ],
      },
      {
        id: 'chapter-02',
        number: '02',
        title: 'Trợ lý AI Agentic RAG với LangGraph & Gemini 2.5 Flash',
        content: 'Nhằm giải quyết triệt để vấn đề quá tải chăm sóc khách hàng trong các đợt săn vé cao điểm, hệ thống trang bị Trợ lý AI Agentic RAG sử dụng kiến trúc LangGraph và mô hình Gemini 2.5 Flash. Trợ lý liên tục truy vấn kho tri thức vector (pgvector) và database PostgreSQL thời gian thực qua 7 công cụ chuyên biệt, phản hồi chuẩn xác về tình trạng vé, giá niêm yết và chính sách hoàn tiền trong vòng 340ms mà không hề xảy ra hiện tượng ảo giác.',
        technicalNotes: [
          'Kiến trúc LangGraph createReactAgent với cơ chế PostgresSaver checkpointing',
          'Mô hình Gemini 2.5 Flash kết hợp embedding vector 2000 chiều (gemini-embedding-001)',
          'Hệ thống quản lý xoay vòng 16 API Key (geminiKeyManager) tự động phục hồi khi gặp rate-limit',
        ],
        screenshots: [
          {
            url: '/projects/ticket-concert-ai-chat-live.png',
            caption: 'Trợ Lý AI Agentic RAG Thông Minh với Dữ Liệu Thời Gian Thực',
            alt: 'Ticket Concert Agentic RAG Live Chatbot',
            description: 'Trợ lý AI truy xuất thông tin vé, kiểm tra tình trạng mở bán và tư vấn theo ngân sách người dùng.',
          },
        ],
      },
      {
        id: 'chapter-03',
        number: '03',
        title: 'Sơ Đồ Chọn Vé Tương Tác & Đồng Bộ Realtime Socket.IO',
        content: 'Trọng tâm của trải nghiệm đặt vé là bản đồ sân khấu tương tác đa phân khu (VIP, Standing, GA, CAT 1/2/3). Sử dụng Socket.IO kết nối theo từng phòng sự kiện (room_${eventId}), số lượng vé còn lại được cập nhật tức thì tới toàn bộ người dùng đang online. Khi một khách hàng giữ vé, hệ thống phát broadcast cập nhật kho vé trong 50ms, triệt tiêu hoàn toàn nguy cơ tranh chấp hoặc đặt trùng chỗ ngồi.',
        technicalNotes: [
          'Đồng bộ dữ liệu hai chiều thời gian thực qua Socket.IO room broadcast dưới 50ms',
          'Cập nhật tồn kho vé trực tiếp từ cấu trúc JSONB trong cơ sở dữ liệu PostgreSQL',
          'Xử lý ngăn chặn xung đột đặt vé đồng thời (Anti-collision race condition)',
        ],
        screenshots: [
          {
            url: '/projects/ticket-concert-stage-booking.png',
            caption: 'Sơ Đồ Sân Khấu & Chọn Khu Vực Vé Thời Gian Thực',
            alt: 'Interactive Konva Seating Map & Booking',
            description: 'Sơ đồ sân khấu trực quan hiển thị số lượng vé còn lại của từng khu vực và giỏ hàng tạm tính.',
          },
        ],
      },
      {
        id: 'chapter-04',
        number: '04',
        title: 'Bộ Công Cụ Admin Thiết Kế Sơ Đồ Sân Khấu (React-Konva Canvas)',
        content: 'Thay vì sử dụng các mẫu sân khấu cố định, hệ thống cung cấp công cụ Canvas Stage Layout Editor độc quyền dành cho quản trị viên. Bằng cách sử dụng React-Konva, ban tổ chức có thể vẽ trực tiếp các phân khu đa giác (Polygon) hoặc hình chữ nhật (Rect) tùy biến theo sơ đồ thực tế của sân vận động hay nhà thi đấu, gán mã khu vực, màu sắc nhận diện, số lượng ghế tối đa và giá vé một cách trực quan.',
        technicalNotes: [
          'Trình biên tập đồ họa trực quan trên HTML5 Canvas với React-Konva',
          'Hỗ trợ công cụ vẽ đa giác tự do (Polygon) và hình khối chữ nhật (Rect)',
          'Toàn bộ tọa độ phân khu và thông số sân khấu được lưu trữ dưới định dạng JSONB',
        ],
        screenshots: [
          {
            url: '/projects/ticket-concert-admin-stage-designer.png',
            caption: 'Bộ Công Cụ Admin Vẽ & Thiết Kế Sơ Đồ Sân Khấu Trực Quan',
            alt: 'Admin Canvas Stage Layout Designer',
            description: 'Giao diện thiết kế layout sân khấu trực quan với thanh công cụ Polygon, Rect và Zone Editor bên phải.',
          },
        ],
      },
      {
        id: 'chapter-05',
        number: '05',
        title: 'Cổng Thanh Toán MoMo / VNPay & Đối Soát Đơn Hàng Tự Động',
        content: 'Hệ thống tích hợp quy trình thanh toán không dùng tiền mặt qua cổng MoMo QR Code và VNPay. Mỗi đơn hàng được bảo vệ bởi cơ chế sinh mã giao dịch duy nhất kèm xác thực chữ ký số HMAC SHA-256 qua IPN Webhook. Khi thanh toán thành công, hệ thống tự động ghi nhận giao dịch chuẩn ACID vào PostgreSQL và cập nhật trạng thái đơn hàng trong 250ms.',
        technicalNotes: [
          'Tích hợp song song cổng thanh toán MoMo QR và VNPay Gateway',
          'Xác thực chữ ký số HMAC SHA-256 bảo vệ toàn vẹn dữ liệu IPN Webhook',
          'Đảm bảo tính nhất quán giao dịch và cập nhật tồn kho vé chuẩn ACID',
        ],
        screenshots: [
          {
            url: '/projects/ticket-concert-admin-orders.png',
            caption: 'Quản Lý Đơn Hàng & Đối Soát Giao Dịch Thanh Toán',
            alt: 'Admin Order & Payment Reconciliation',
            description: 'Danh sách đơn hàng thời gian thực với mã thanh toán, phương thức giao dịch và trạng thái đối soát.',
          },
        ],
      },
      {
        id: 'chapter-06',
        number: '06',
        title: 'Báo Cáo Thống Kê Doanh Thu & Cảnh Báo Cháy Vé Tức Thì',
        content: 'Bảng điều khiển quản trị cung cấp góc nhìn toàn diện về hoạt động kinh doanh của toàn bộ nền tảng. Sử dụng thư viện Recharts để trực quan hóa doanh thu theo tháng, tỷ lệ lấp đầy vé của từng đêm nhạc và vận tốc bán vé. Đồng thời, Socket.IO lắng nghe liên tục và kích hoạt thông báo cảnh báo tức thì khi một concert đạt trên 90% hoặc 100% tỷ lệ bán vé.',
        technicalNotes: [
          'Biểu đồ thống kê tài chính và phân tích xu hướng bán vé với Recharts',
          'Hệ thống Socket.IO phát tín hiệu cảnh báo cháy vé tức thời tới ban quản trị',
          'Báo cáo hiệu suất kinh doanh phục vụ ra quyết định mở bán thêm vé',
        ],
        screenshots: [
          {
            url: '/projects/ticket-concert-admin-reports.png',
            caption: 'Báo Cáo Thống Kê Doanh Thu & Vận Tốc Bán Vé (Recharts)',
            alt: 'Admin Financial & Sales Analytics',
            description: 'Biểu đồ trực quan hóa dữ liệu kinh doanh, tỷ lệ lấp đầy chỗ ngồi theo từng phân khu.',
          },
        ],
      },
      {
        id: 'chapter-07',
        number: '07',
        title: 'Máy Quét Soát Vé QR Tại Cổng & Vận Hành Thực Tế',
        content: 'Để hoàn thiện vòng đời trải nghiệm sự kiện, hệ thống cung cấp máy quét mã QR soát vé tại cổng sử dụng camera trực tiếp qua html5-qrcode. Nhân viên cổng chỉ cần quét mã QR trên vé điện tử của khán giả, hệ thống ngay lập tức đối soát trong cơ sở dữ liệu và xác nhận check-in trong vòng 150ms, ngăn ngừa tuyệt đối tình trạng gian lận vé giả hay dùng lại mã vé cũ.',
        technicalNotes: [
          'Công nghệ quét mã QR thời gian thực sử dụng html5-qrcode trên trình duyệt',
          'Xác thực vé điện tử và cập nhật trạng thái đã sử dụng tức thì dưới 150ms',
          'Triển khai thực tế trên tên miền ticketconcert.online với độ sẵn sàng cao',
        ],
        screenshots: [
          {
            url: '/projects/ticket-concert-admin-qr-checkin.png',
            caption: 'Máy Quét Mã QR Soát Vé Tại Cổng Sự Kiện (Check-in Scanner)',
            alt: 'Gate QR Ticket Scanner Check-in',
            description: 'Giao diện quét camera tại cửa sự kiện với thống kê vé hợp lệ, vé lỗi và trạng thái xác nhận tức thì.',
          },
        ],
      },
    ],
    createdAt: '2026-04-01T00:00:00.000Z',
    updatedAt: '2026-04-01T00:00:00.000Z',
  },
  {
    _id: 'default-cb',
    title: 'COLORBOX — Nền Tảng Trực Quan & Quản Trị Hệ Thống Ánh Sáng Sân Khấu Sự Kiện Chuyên Nghiệp',
    slug: 'colorbox-event-lighting',
    summary:
      'Nền tảng trực quan và trung tâm điều hành sản xuất ánh sáng sân khấu sự kiện chuyên nghiệp cho COLORBOX. Tích hợp hiệu ứng sân khấu điện ảnh Volumetric Lighting Beams, vòng tròn tương tác Four-Piece Circle HUD, hồ sơ kỹ thuật đại nhạc hội (FWD Music Fest, Countdown Quảng Ninh, Heineken Super Arena), quy trình đặt lịch khảo sát qua Resend API, trung tâm quản trị Real-Time qua Socket.IO với âm báo Harmonic Synth (Web Audio API) và trợ lý kỹ thuật trực tuyến 24/7.',
    category: 'Full-Stack & Real-Time Production',
    role: 'Lead Full-Stack Developer',
    teamSize: 2,
    timeline: 'October 2025 – October 2026',
    status: 'Ongoing',
    year: 2026,
    technologies: [
      'React 18',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Framer Motion',
      'GSAP',
      'Node.js',
      'Express.js',
      'PostgreSQL (Neon)',
      'Socket.IO',
      'JWT Token Rotation',
      'Zod',
      'React Hook Form',
      'Resend API',
      'Web Audio API',
      'Lucide React',
    ],
    themeColor: '#00F0FF',
    themeBg: '#080808',
    coverUrl: '/projects/colorbox-hero.png',
    liveUrl: 'https://colorboxlighting.netlify.app/',
    sourceUrl: '',
    reportUrl: '',
    featured: true,
    published: true,
    order: 2,
    storytellingStyle: 'cinematic-scroll',
    problem:
      'Các công ty tổ chức sự kiện và tổng đạo diễn thường gặp rủi ro lớn khi duyệt thiết kế ánh sáng sân khấu qua các bản vẽ 2D tĩnh hoặc file PDF cồng kềnh; việc trao đổi kỹ thuật rider thiết bị, báo giá và phản hồi đặt lịch qua email/tin nhắn truyền thống thiếu tính trực quan, dẫn đến sai lệch thông số DMX trên hiện trường và chậm trễ thời gian setup.',
    approach:
      'Phát triển nền tảng trải nghiệm số cao cấp cho COLORBOX kết hợp hiệu ứng Volumetric Light Beams và vòng tròn HUD tương tác 4 phân vùng; tích hợp bộ giải pháp trình chiếu 3D Previz / grandMA3 timecode automation, quy trình đặt lịch khảo sát kỹ thuật tự động hóa qua Resend API và hệ thống quản trị thời gian thực với Socket.IO kèm cảnh báo âm thanh Web Audio API.',
    outcome:
      'Hệ thống vận hành mượt mà 60FPS với thời gian phản hồi API dưới 120ms, số hóa toàn diện hồ sơ kỹ thuật cho hơn 11 đại nhạc hội và sự kiện sân vận động quy mô tới 50.000 khán giả, rút ngắn 85% thời gian tiếp nhận rider kỹ thuật và tự động hóa 100% thông báo booking theo thời gian thực.',
    gallery: [
      {
        url: '/projects/colorbox-hero.png',
        caption: 'Sân Khấu Ánh Sáng Điện Ảnh & Hiệu Ứng Volumetric Light Beams',
        alt: 'ColorBox Cinematic Volumetric Stage Lighting Interface',
        description: 'Trang chủ chuyển động điện ảnh với chùm sáng hội tụ Volumetric Beams, hệ thống bục nâng sân khấu và hiệu ứng dimmer ánh sáng mô phỏng không gian đại nhạc hội thực tế.',
      },
      {
        url: '/projects/colorbox-services-storytelling.png',
        caption: 'Quy Trình 4 Giai Đoạn Sản Xuất & Điều Phối Ánh Sáng Sân Khấu',
        alt: 'ColorBox 4-Stage Lighting Production Lifecycle',
        description: 'Bố cục kể chuyện trực quan 4 bước: Thiết kế ánh sáng sáng tạo, Mô phỏng không gian 3D Previz (Wysiwyg/Depence), Lập trình bàn điều khiển grandMA3 và Thi công vận hành trực tiếp tại hiện trường.',
      },
      {
        url: '/projects/colorbox-interactive-circle-case-studies.png',
        caption: 'Vòng Tròn Tương Tác Four-Piece Circle HUD Điều Khiển Bằng Tọa Độ Góc',
        alt: 'ColorBox Interactive Four-Piece Circle Case Studies HUD',
        description: 'Công cụ điều hướng độc quyền cho phép người xem xoay góc hoặc chọn trực tiếp 4 phân vùng để khám phá các đại nhạc hội tiêu biểu kèm thông số kỹ thuật rider và quy mô khán giả.',
      },
      {
        url: '/projects/colorbox-case-study-detail.png',
        caption: 'Hồ Sơ Sản Xuất Countdown Hạ Long Quảng Ninh & Nghệ Sĩ Trình Diễn',
        alt: 'Countdown Ha Long Production Case Study and Lineup',
        description: 'Trang chi tiết sự kiện trình bày bối cảnh quảng trường 30/10, dàn nghệ sĩ hàng đầu (Binz, Soobin Hoàng Sơn, Bùi Lan Hương), quy mô 50.000 khán giả và giải pháp timecode đồng bộ ánh sáng.',
      },
      {
        url: '/projects/colorbox-case-study-gallery.png',
        caption: 'Đại Nhạc Hội 50.000 Khán Giả & Bản Vẽ Bố Trí Giàn Khung Thiết Bị',
        alt: 'ColorBox Concert Arena Crowd and Technical Rig Platform',
        description: 'Thư viện hình ảnh sắc nét ghi lại khoảnh khắc biển ánh sáng từ khán giả, hệ thống giàn truss chịu tải nặng và bố trí ma trận đèn Moving Head Beam 480W công suất cao.',
      },
      {
        url: '/projects/colorbox-booking-modal.png',
        caption: 'Biểu Mẫu Đặt Lịch Khảo Sát Kỹ Thuật & Tư Vấn Sân Khấu Trực Tuyến',
        alt: 'ColorBox Stage Consultation and Technical Booking Modal',
        description: 'Modal đặt lịch chia đôi màn hình với hiệu ứng kính mờ glassmorphism, tích hợp chọn loại hình sự kiện, địa điểm, quy mô sân khấu, xác thực Zod và điều phối email tự động qua Resend API.',
      },
      {
        url: '/projects/colorbox-chatbot.png',
        caption: 'Trợ Lý Kỹ Thuật Ánh Sáng Sân Khấu Trực Tuyến 24/7',
        alt: 'ColorBox 24/7 Live Stage Lighting FAQ Chatbot',
        description: 'Widget hội thoại trực tiếp giải đáp mọi thắc mắc chuyên môn của ban tổ chức: thông số kỹ thuật giàn truss, phân phối nguồn điện 3 pha, điều kiện an toàn gió bão và quy chuẩn rider.',
      },
      {
        url: '/projects/colorbox-admin-dashboard.png',
        caption: 'Trung Tâm Điều Hành Quản Trị Hệ Thống & Socket.IO Telemetry',
        alt: 'ColorBox Executive Admin Operations Hub',
        description: 'Bảng điều khiển quản trị viên bảo mật cao với thống kê thời gian thực: số lượng yêu cầu đặt lịch mới, dự án đang công chiếu, tình trạng giàn thiết bị lưu diễn và nhật ký hoạt động hệ thống.',
      },
      {
        url: '/projects/colorbox-admin-case-studies.png',
        caption: 'Bảng Quản Lý Danh Mục Hồ Sơ Sản Xuất & Bật/Tắt Công Chiếu',
        alt: 'Admin Production Case Studies Management Table',
        description: 'Bảng điều khiển quản trị viên quản lý danh sách 11+ case study sự kiện, hỗ trợ lọc theo danh mục (Music Festival, Corporate Gala, Concert Tour, Cultural Ceremony) và chuyển đổi trạng thái hiển thị.',
      },
      {
        url: '/projects/colorbox-admin-bookings.png',
        caption: 'Quản Lý Yêu Cầu Booking & Đối Soát Thông Số Kỹ Thuật Sự Kiện',
        alt: 'Admin Live Booking Inquiries and Event Rider Inspection',
        description: 'Theo dõi chi tiết từng yêu cầu đặt lịch của khách hàng: thông tin liên hệ, ngày diễn ra, địa điểm tổ chức, quy mô khán giả và trạng thái xử lý hồ sơ.',
      },
      {
        url: '/projects/colorbox-mobile-responsive.png',
        caption: 'Trải Nghiệm Giao Diện Tối Ưu Trên Thiết Bị Di Động (iPhone 14 Viewport)',
        alt: 'ColorBox Mobile Responsive Viewport Showcase',
        description: 'Kiến trúc giao diện đáp ứng công thái học màn hình nhỏ: menu trượt mượt mà, typography tối ưu và tương tác chạm nhạy bén.',
      },
      {
        url: '/projects/colorbox-tablet-responsive.png',
        caption: 'Bố Cục Thích Ứng Màn Hình Máy Tính Bảng (iPad Viewport)',
        alt: 'ColorBox Tablet Viewport Responsive Showcase',
        description: 'Bố cục cân đối trên màn hình tablet, tối ưu hóa không gian hiển thị cho các bảng điều khiển kỹ thuật và các thư viện hình ảnh sự kiện.',
      },
    ],
    features: [
      {
        id: 'feat-cb-01',
        title: 'Sân Khấu Volumetric Light Beams & Chuyển Động Điện Ảnh',
        description: 'Giao diện Hero ứng dụng toán học hình học CSS và Framer Motion để giả lập chùm sáng hội tụ Volumetric Beams, góc chiếu biến thiên và hệ thống bục nâng sân khấu, tạo trải nghiệm thị giác điện ảnh chân thực ngay khi mở trang.',
        category: 'Visual & Motion Engineering',
        screenshotUrl: '/projects/colorbox-hero.png',
        screenshotAlt: 'ColorBox Cinematic Volumetric Stage Lighting Interface',
      },
      {
        id: 'feat-cb-02',
        title: 'Vòng Tròn Tương Tác Four-Piece Circle HUD Điều Khiển Bằng Tọa Độ Góc',
        description: 'Bộ điều hướng hình tròn 4 góc phần tư độc quyền được tính toán theo hàm lượng giác Math.atan2. Người dùng có thể click hoặc xoay vòng tròn để chuyển đổi tức thời giữa các đại nhạc hội tiêu biểu mà không gây giật khung hình.',
        category: 'Interactive HUD',
        screenshotUrl: '/projects/colorbox-interactive-circle-case-studies.png',
        screenshotAlt: 'Interactive Four-Piece Circle Case Studies HUD',
      },
      {
        id: 'feat-cb-03',
        title: 'Hồ Sơ Kỹ Thuật Đại Nhạc Hội & Tích Hợp Rider Thiết Bị Độc Quyền',
        description: 'Trang hồ sơ chi tiết số hóa toàn diện thông số kỹ thuật cho các concert lớn (Countdown Quảng Ninh, Heineken Super Arena, Đấu Trường Danh Vọng): danh sách thiết bị chiếu sáng, sơ đồ DMX Patch, bàn điều khiển grandMA3 và danh sách nghệ sĩ biểu diễn.',
        category: 'Production Architecture',
        screenshotUrl: '/projects/colorbox-case-study-detail.png',
        screenshotAlt: 'Countdown Ha Long Production Case Study and Lineup',
      },
      {
        id: 'feat-cb-04',
        title: 'Quy Trình Đặt Lịch Khảo Sát Kỹ Thuật & Tự Động Hóa Email Với Resend API',
        description: 'Modal đặt lịch khảo sát chuyên nghiệp tích hợp React Hook Form và Zod schema validation. Dữ liệu sau khi kiểm tra hợp lệ được gửi về backend, lưu trữ vào PostgreSQL và đồng thời kích hoạt Resend API gửi email xác nhận tức thời cho khách hàng.',
        category: 'Lead Capture & Automation',
        screenshotUrl: '/projects/colorbox-booking-modal.png',
        screenshotAlt: 'ColorBox Stage Consultation and Technical Booking Modal',
      },
      {
        id: 'feat-cb-05',
        title: 'Trung Tâm Điều Hành Realtime Socket.IO & Âm Báo Harmonic Synth (Web Audio API)',
        description: 'Kênh truyền thông hai chiều Socket.IO thông báo tức thì khi có booking mới tới màn hình ban quản trị. Tích hợp bộ tổng hợp âm thanh Web Audio API tạo tiếng chuông đa âm sắc Harmonic Chime (C5-G5 synth) độc đáo không cần tải file âm thanh ngoài.',
        category: 'Real-Time & Audio Engine',
        screenshotUrl: '/projects/colorbox-admin-dashboard.png',
        screenshotAlt: 'ColorBox Executive Admin Operations Hub',
      },
      {
        id: 'feat-cb-06',
        title: 'Trợ Lý Kỹ Thuật Ánh Sáng Sân Khấu Trực Tuyến 24/7',
        description: 'Chatbot FAQ chuyên biệt hỗ trợ ban tổ chức và đạo diễn tra cứu nhanh quy chuẩn tải trọng giàn truss, công suất nguồn điện 3 pha, điều kiện chống nước IP65 và quy trình phối hợp kỹ thuật trước ngày tổng duyệt.',
        category: 'Client Support & FAQ',
        screenshotUrl: '/projects/colorbox-chatbot.png',
        screenshotAlt: 'ColorBox 24/7 Live Stage Lighting FAQ Chatbot',
      },
      {
        id: 'feat-cb-07',
        title: 'Kiến Trúc Bảo Mật JWT Token Rotation & Kiểm Soát Truy Cập Chặt Chẽ',
        description: 'Cơ chế xác thực quản trị viên sử dụng JWT Access Token lưu trong bộ nhớ (15 phút) kết hợp Refresh Token bảo mật cao trong HttpOnly Cookie (7 ngày). Tự động xoay vòng khóa phiên và ngăn ngừa tuyệt đối tấn công XSS / CSRF.',
        category: 'Security & Auth',
        screenshotUrl: '/projects/colorbox-admin-case-studies.png',
        screenshotAlt: 'Admin Production Case Studies Management Table',
      },
      {
        id: 'feat-cb-08',
        title: 'Tối Ưu Hiệu Năng 60FPS & Chuẩn Công Thái Học Responsive Đa Màn Hình',
        description: 'Tận dụng GPU acceleration cho các hiệu ứng ánh sáng và chuyển động phức tạp. Giao diện được kiểm thử nghiêm ngặt và tối ưu hóa công thái học cảm ứng trên cả điện thoại di động và máy tính bảng.',
        category: 'Performance & UX',
        screenshotUrl: '/projects/colorbox-mobile-responsive.png',
        screenshotAlt: 'ColorBox Mobile Responsive Viewport Showcase',
      },
    ],
    chapters: [
      {
        id: 'chapter-01',
        number: '01',
        title: 'Tổng Quan & Giao Diện Sân Khấu Volumetric Lighting Điện Ảnh',
        content:
          'COLORBOX là đơn vị chuyên môn hàng đầu trong lĩnh vực thiết kế ánh sáng, mô phỏng 3D previz và điều hành hệ thống chiếu sáng cho các concert, lễ hội âm nhạc và sự kiện quy mô lớn tại Việt Nam. Nền tảng số được thiết kế với phong cách Dark Mode cao cấp, lấy cảm hứng từ các bàn điều khiển ánh sáng grandMA3 và không gian sân khấu đại nhạc hội. Điểm nhấn thị giác là khu vực Hero mô phỏng các chùm sáng hội tụ (Volumetric Beams) chuyển động nhịp nhàng, kết hợp typography hiện đại và các chi tiết viền neon công nghệ cao.',
        screenshots: [
          {
            url: '/projects/colorbox-hero.png',
            caption: 'Sân Khấu Volumetric Lighting Điện Ảnh & Chùm Sáng Hội Tụ',
            alt: 'ColorBox Cinematic Volumetric Stage Lighting Interface',
          },
        ],
        technicalNotes: [
          'Frontend xây dựng trên nền tảng React 18, Vite và TypeScript với kiến trúc Feature-First mô-đun hóa cao',
          'Hệ thống Volumetric Light Beams được tính toán vị trí góc và giả lập bằng CSS Gradients kết hợp Framer Motion GPU transform',
          'Bảng màu Neon Cyan (#00F0FF) và Amber Gold trên nền đen thẳm (#080808) tạo độ tương phản thị giác đạt chuẩn WCAG AAA',
        ],
      },
      {
        id: 'chapter-02',
        number: '02',
        title: 'Vòng Tròn Tương Tác Four-Piece Circle HUD & Khám Phá Dự Án Động',
        content:
          'Thay vì sử dụng danh sách trượt ảnh thông thường, COLORBOX trang bị bộ điều hướng Four-Piece Circle HUD độc quyền. Lấy cảm hứng từ giao diện điều khiển bàn xoay encoder trên các bàn MA Lighting, vòng tròn được chia làm 4 góc phần tư tương ứng với các đại nhạc hội tiêu biểu: Countdown Hạ Long, Heineken Refresh Super Arena, Đấu Trường Danh Vọng và Lễ Hội Vía Bà Chúa Xứ. Người dùng có thể di chuột hoặc xoay vòng tròn theo góc lượng giác để chuyển đổi mượt mà các chỉ số kỹ thuật, quy mô khán giả và công nghệ điều khiển tương ứng.',
        screenshots: [
          {
            url: '/projects/colorbox-interactive-circle-case-studies.png',
            caption: 'Vòng Tròn Tương Tác Four-Piece Circle HUD Điều Khiển Góc Xoay',
            alt: 'Interactive Four-Piece Circle HUD Quadrant Selector',
          },
        ],
        technicalNotes: [
          'Thuật toán tính toán góc xoay liên tục dựa trên hàm lượng giác Math.atan2 kết hợp SVG path arcs',
          'Đồng bộ trạng thái active quadrant mượt mà 60FPS không gây giật lag nhờ React useMemo và Framer Motion spring physics',
          'Cung cấp khả năng truy cập song song bằng bàn phím (Arrow keys / Tab navigation) và cảm ứng touch trên màn hình di động',
        ],
      },
      {
        id: 'chapter-03',
        number: '03',
        title: 'Hồ Sơ Kỹ Thuật Dự Án & Tích Hợp Rider Thiết Bị Độc Quyền',
        content:
          'Mỗi case study trên hệ thống là một bản hồ sơ kỹ thuật toàn diện được chuẩn hóa cho giới sản xuất sự kiện. Khách hàng và đối tác có thể xem chi tiết số lượng thiết bị (ví dụ 160 Moving Head Beam 480W, 48 Strobe RGB Matrix, 8 Laser 40W High-Power), thông số giao thức điều khiển DMX/ArtNet/sACN, quy trình lập trình timecode trên grandMA3 đồng bộ từng 1/100 giây với âm thanh, cũng như danh sách nghệ sĩ biểu diễn hàng đầu.',
        screenshots: [
          {
            url: '/projects/colorbox-case-study-detail.png',
            caption: 'Hồ Sơ Sản Xuất Countdown Hạ Long Quảng Ninh & Nghệ Sĩ Lineup',
            alt: 'Countdown Ha Long Production Case Study and Lineup',
          },
          {
            url: '/projects/colorbox-case-study-gallery.png',
            caption: 'Đại Nhạc Hội 50.000 Khán Giả & Bản Vẽ Kỹ Thuật Đèn',
            alt: '50,000 Spectator Arena Crowd and Technical Rig Platform',
          },
        ],
        technicalNotes: [
          'Cơ sở dữ liệu PostgreSQL (Neon) lưu trữ thông số kỹ thuật rider, sơ đồ patch đèn và danh sách thiết bị dưới dạng JSONB linh hoạt',
          'Tối ưu hóa hình ảnh độ phân giải cao kết hợp lazy-loading và responsive image breakpoints',
          'Tích hợp nút tải rider kỹ thuật PDF và bảng tra cứu quy chuẩn an toàn tải trọng giàn truss sân khấu',
        ],
      },
      {
        id: 'chapter-04',
        number: '04',
        title: 'Quy Trình Đặt Lịch Khảo Sát Kỹ Thuật & Tự Động Hóa Email Với Resend',
        content:
          'Nhằm số hóa hoàn toàn khâu tiếp nhận yêu cầu từ các đạo diễn và nhà tổ chức sự kiện, COLORBOX xây dựng modal đặt lịch khảo sát chuyên nghiệp. Khách hàng lựa chọn loại hình sự kiện (Festival ngoài trời, Lễ trao giải truyền hình, Tour lưu diễn, Sự kiện thương mại), nhập thời gian dự kiến, địa điểm và quy mô sân khấu. Toàn bộ dữ liệu được xác thực nghiêm ngặt bằng Zod schema, lưu vào database và kích hoạt ngay lập tức dịch vụ Resend API để gửi email biên nhận chi tiết cho khách hàng kèm thông báo khẩn cấp tới ban điều hành kỹ thuật.',
        screenshots: [
          {
            url: '/projects/colorbox-booking-modal.png',
            caption: 'Biểu Mẫu Đặt Lịch Khảo Sát Kỹ Thuật & Tư Vấn Sân Khấu Trực Tuyến',
            alt: 'ColorBox Stage Consultation and Technical Booking Modal',
          },
        ],
        technicalNotes: [
          'Xử lý biểu mẫu bằng React Hook Form kết hợp Zod resolver đảm bảo an toàn kiểu dữ liệu từ frontend tới backend',
          'Tự động gửi email biên nhận HTML đẹp mắt với tỷ lệ vào hộp thư đến (deliverability) cao qua Resend API',
          'Hỗ trợ đặt lịch khảo sát hiện trường trước 24 giờ với tính năng tự động phát hiện trùng lặp lịch',
        ],
      },
      {
        id: 'chapter-05',
        number: '05',
        title: 'Trung Tâm Điều Hành Admin Thời Gian Thực & Socket.IO Telemetry',
        content:
          'Hệ sinh thái quản trị COLORBOX Admin Suite là trung tâm điều phối sản xuất sự kiện toàn diện. Kết nối trực tiếp qua Socket.IO, bảng điều khiển tự động hiển thị số lượng yêu cầu booking mới trong vòng 80ms mà không cần tải lại trang. Đặc biệt, hệ thống tích hợp bộ tổng hợp âm thanh Web Audio API độc quyền: khi có booking mới phát sinh, trình duyệt sẽ tự động phát chuông đa âm sắc Harmonic Chime (chuỗi hợp âm C5, E5, G5) tạo phản hồi thính giác trực quan sống động cho ban điều hành.',
        screenshots: [
          {
            url: '/projects/colorbox-admin-dashboard.png',
            caption: 'Trung Tâm Điều Hành Quản Trị Hệ Thống & Socket.IO Telemetry',
            alt: 'ColorBox Executive Admin Operations Hub',
          },
          {
            url: '/projects/colorbox-admin-bookings.png',
            caption: 'Hệ Thống Tiếp Nhận & Phân Phối Yêu Cầu Booking Thời Gian Thực',
            alt: 'Admin Live Booking Inquiries and Event Rider Inspection',
          },
        ],
        technicalNotes: [
          'Kênh WebSocket hai chiều Socket.IO đồng bộ sự kiện booking giữa client và server trong thời gian thực dưới 80ms',
          'Bộ tổng hợp âm thanh Harmonic Synth tự sinh bằng Web Audio API (AudioContext, OscillatorNode, GainNode envelope)',
          'Bảng điều khiển trực quan hóa trạng thái tour lưu diễn, tình trạng bảo dưỡng đèn và số lượng dự án công chiếu',
        ],
      },
      {
        id: 'chapter-06',
        number: '06',
        title: 'Bảo Mật Phân Quyền JWT Token Rotation & Quản Lý Hồ Sơ Sản Xuất',
        content:
          'COLORBOX Admin Hub được bảo vệ bởi kiến trúc bảo mật phân quyền đa lớp. Quy trình đăng nhập sử dụng cơ chế JWT Token Rotation hiện đại: Access Token ngắn hạn (15 phút) được bảo vệ trong bộ nhớ ứng dụng, trong khi Refresh Token dài hạn (7 ngày) được lưu trữ trong HttpOnly Secure Cookie với cờ SameSite=Strict. Toàn bộ mật khẩu được băm bằng bcrypt 10 vòng, kết hợp middleware kiểm soát truy cập phân quyền nghiêm ngặt trên mọi API endpoint.',
        screenshots: [
          {
            url: '/projects/colorbox-admin-case-studies.png',
            caption: 'Quản Lý Danh Mục Hồ Sơ Sản Xuất & Bật/Tắt Trạng Thái Công Chiếu',
            alt: 'Admin Production Case Studies Management Table',
          },
        ],
        technicalNotes: [
          'Kiến trúc xác thực JWT Token Rotation loại bỏ hoàn toàn nguy cơ rò rỉ token qua tấn công XSS',
          'Mã hóa mật khẩu quản trị viên an toàn bằng bcrypt kết hợp muối ngẫu nhiên (salt rounds: 10)',
          'Hệ thống quản lý CRUD đầy đủ cho 11+ case study sự kiện với tính năng bật/tắt hiển thị tức thì',
        ],
      },
      {
        id: 'chapter-07',
        number: '07',
        title: 'Kiến Trúc Micro-Animations, FAQ Chatbot & Tối Ưu Hóa Di Động',
        content:
          'COLORBOX hoàn thiện trải nghiệm người dùng với trợ lý kỹ thuật trực tuyến 24/7 (FAQ Chatbot) giúp trả lời ngay lập tức các câu hỏi thường gặp về kỹ thuật giàn truss, quy chuẩn nguồn điện và lưu ý thời tiết. Toàn bộ giao diện được thiết kế tương thích hoàn hảo từ màn hình máy tính để bàn 4K đến máy tính bảng và điện thoại di động thông minh, duy trì tốc độ khung hình 60FPS mượt mà trên mọi nền tảng.',
        screenshots: [
          {
            url: '/projects/colorbox-chatbot.png',
            caption: 'Trợ Lý Kỹ Thuật Ánh Sáng Sân Khấu Trực Tuyến 24/7',
            alt: 'ColorBox 24/7 Live Stage Lighting FAQ Chatbot',
          },
          {
            url: '/projects/colorbox-mobile-responsive.png',
            caption: 'Trải Nghiệm Giao Diện Tối Ưu Trên Thiết Bị Di Động',
            alt: 'ColorBox Mobile Responsive Viewport Showcase',
          },
          {
            url: '/projects/colorbox-tablet-responsive.png',
            caption: 'Bố Cục Thích Ứng Màn Hình Máy Tính Bảng',
            alt: 'ColorBox Tablet Viewport Responsive Showcase',
          },
        ],
        technicalNotes: [
          'Chatbot FAQ phân loại ý định kỹ thuật với danh mục câu trả lời được tối ưu hóa cho ngành sự kiện',
          'Kiến trúc Responsive linh hoạt với Tailwind CSS breakpoints và CSS clamp() fluid typography',
          'Tối ưu hóa tài nguyên tĩnh, font chữ và hình ảnh mang lại chỉ số Web Vitals xuất sắc',
        ],
      },
    ],
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-27T00:00:00.000Z',
  },
  {
    _id: 'default-02',
    title: 'Fashion Nail Morley — Hệ Thống Đặt Lịch & Quản Trị Salon Nail Cao Cấp (Morley Galleria, WA)',
    slug: 'fashion-nail-morley',
    summary: 'Nền tảng thương mại và quản trị vận hành toàn diện cho salon nail tại Morley Galleria, Tây Úc (Perth). Tích hợp danh mục 29 dịch vụ chuẩn y tế (BIAB, Gel-X, Acrylic, Spa), quy trình đặt lịch 6 bước theo múi giờ Perth (AWST), Trợ lý AI Fashion Nails Concierge tư vấn 24/7 và Executive Admin Suite quản lý lịch hẹn realtime qua WebSocket & điều phối voucher tự động qua Cronjob.',
    category: 'Commercial Web & Admin Suite',
    role: 'Full-Stack Developer',
    timeline: '09/2026 – 10/2026',
    status: 'Completed',
    year: 2026,
    technologies: [
      'React 19',
      'Vite 8',
      'Vanilla CSS Tokens',
      'Framer Motion 13',
      'Node.js 20',
      'Express.js',
      'PostgreSQL (Neon)',
      'Socket.IO',
      'Resend API',
      'Node-cron',
      'Lucide Icons',
      'Google Maps Embed'
    ],
    themeColor: '#D9777F',
    themeBg: '#FFF1F2',
    coverUrl: '/projects/fashion-nail-hero-storefront.png',
    liveUrl: 'https://fashionnailmorley.com.au',
    sourceUrl: '',
    featured: true,
    published: true,
    order: 3,
    storytellingStyle: 'cinematic-scroll', // 2. Cinematic Scrollytelling
    problem: 'Salon làm đẹp tại Morley Galleria (Perth, WA) đối mặt với tình trạng quá tải cuộc gọi hỏi giá, thất thoát lịch hẹn trong giờ cao điểm, sai lệch múi giờ khi khách đặt qua tin nhắn và thiếu công cụ quản trị tập trung để kiểm soát doanh thu, nhân sự và chiến dịch khuyến mãi.',
    approach: 'Thiết kế kiến trúc Full-Stack hiện đại với React 19 (Design Tokens thuần khiết) và Node.js/Express, tích hợp danh mục 29 dịch vụ chuẩn y tế, quy trình đặt hẹn 6 bước đồng bộ múi giờ Perth (AWST UTC+8), Trợ lý AI Fashion Nails Concierge phản hồi 24/7 và Executive Admin Suite quản lý lịch hẹn realtime qua WebSocket cùng bộ lập lịch voucher tự động bằng Node-cron.',
    outcome: 'Rút ngắn thời gian đặt hẹn xuống dưới 45 giây, xóa bỏ hoàn toàn xung đột lịch trùng, tự động hóa gửi email xác nhận trong 350ms qua Resend API, giải phóng 70% khối lượng tư vấn thủ công và điểm số hiệu năng di động Google PageSpeed đạt 98/100.',
    gallery: [
      {
        url: '/projects/fashion-nail-hero-storefront.png',
        caption: 'Mặt Tiền Số Nghệ Thuật Nail Cao Cấp Tại Morley Galleria Tây Úc',
        alt: 'Fashion Nail Morley Luxury Storefront Hero',
        description: 'Giao diện trang chủ phong cách Champagne Rose sang trọng, chào đón khách hàng với 29 liệu trình cao cấp, tiêu chuẩn tiệt trùng autoclave 100% và vị trí đắc địa tại Shop 52 Morley Galleria.',
      },
      {
        url: '/projects/fashion-nail-services-menu.png',
        caption: 'Menu 29 Liệu Trình Làm Móng Nghệ Thuật & Bảng Giá Niêm Yết AUD',
        alt: '29 Services Treatment Menu and AUD Pricing',
        description: 'Danh mục phân loại trực quan: Builder Gel (BIAB), Gel-X Extensions, Acrylic Full Set & Infill, SNS Dipping Powder, Spa Pedicure với chi phí và thời lượng rõ ràng.',
      },
      {
        url: '/projects/fashion-nail-hygiene-standards.png',
        caption: 'Tiêu Chuẩn Tiệt Trùng Y Tế Autoclave 100% & Cam Kết Vệ Sinh An Toàn',
        alt: '100% Autoclave Sterilization Hygiene Standards',
        description: 'Cam kết an toàn tuyệt đối với hệ thống nồi hấp tiệt trùng y khoa tiêu chuẩn bệnh viện, dũa móng dùng một lần và sơn móng thuần chay hữu cơ không độc hại.',
      },
      {
        url: '/projects/fashion-nail-gallery-lookbook.png',
        caption: 'Lookbook Nghệ Thuật Móng Studio Tay Nghề 15+ Năm',
        alt: 'Studio Artisan Nail Art Lookbook',
        description: 'Thư viện ảnh sản phẩm thực tế độ phân giải cao chụp tại salon, phân loại theo bộ sưu tập móng theo mùa, đính đá, Ombre và họa tiết thủ công tinh xảo.',
      },
      {
        url: '/projects/fashion-nail-chatbot.png',
        caption: 'Trợ Lý AI Fashion Nails Concierge Tư Vấn 24/7 Thời Gian Thực',
        alt: 'Fashion Nails Concierge AI Chatbot',
        description: 'Chatbot thông minh với bong bóng chào hỏi tự động, trả lời tức thì mọi thắc mắc về 29 dịch vụ, tư vấn báo giá, hướng dẫn chăm sóc sau làm móng và hỗ trợ đặt hẹn.',
      },
      {
        url: '/projects/fashion-nail-booking-step1.png',
        caption: 'Quy Trình Đặt Hẹn Bước 1: Chọn Dịch Vụ & Liệu Trình Bổ Sung',
        alt: 'Booking Wizard Step 1 Services & Add-ons',
        description: 'Bộ lọc phân loại danh mục, tìm kiếm nhanh dịch vụ và lựa chọn gói chăm sóc với thời lượng và chi phí AUD hiển thị tức thì.',
      },
      {
        url: '/projects/fashion-nail-booking-step2.png',
        caption: 'Quy Trình Đặt Hẹn Bước 2: Chọn Ngày Hẹn Trong Vòng 14 Ngày',
        alt: 'Booking Wizard Step 2 14-Day Calendar Strip',
        description: 'Dải lịch cuộn ngang 14 ngày thông minh, tự động nhận diện ngày nghỉ lễ hoặc ngày đã bị ban quản lý salon khóa lịch.',
      },
      {
        url: '/projects/fashion-nail-booking-step3.png',
        caption: 'Quy Trình Đặt Hẹn Bước 3: Chọn Khung Giờ Chuẩn Múi Giờ Perth (AWST UTC+8)',
        alt: 'Booking Wizard Step 3 Perth AWST Slot Picker',
        description: 'Lựa chọn khung giờ thông minh theo giờ mở cửa thực tế của salon, kiểm tra tình trạng trống theo thời gian thực và loại trừ khung giờ đã kín lịch.',
      },
      {
        url: '/projects/fashion-nail-booking-step4.png',
        caption: 'Quy Trình Đặt Hẹn Bước 4: Thông Tin Khách Hàng & Ưu Đãi 10% Senior/Student',
        alt: 'Booking Wizard Step 4 Client Details and Discount Policy',
        description: 'Thu thập thông tin liên hệ, ghi chú thợ yêu thích và tích hợp chiết khấu 10% cho khách hàng cao tuổi, học sinh - sinh viên và nhân viên Morley Galleria.',
      },
      {
        url: '/projects/fashion-nail-booking-step5.png',
        caption: 'Quy Trình Đặt Hẹn Bước 5: Xem Lại Lịch Hẹn & Áp Dụng Mã Giảm Giá Voucher',
        alt: 'Booking Wizard Step 5 Summary and Voucher Redemption',
        description: 'Tóm tắt hóa đơn chi tiết, áp dụng mã voucher khuyến mãi với đối soát thời hạn tự động và hiển thị tổng tiền thanh toán minh bạch.',
      },
      {
        url: '/projects/fashion-nail-admin-login.png',
        caption: 'Cổng Đăng Nhập Quản Trị Viên Executive Admin Suite Bảo Mật Cao',
        alt: 'Executive Admin Suite Secure Authentication',
        description: 'Xác thực bảo mật nhiều lớp với mã hóa mật khẩu Bcryptjs, phiên đăng nhập JWT và cơ chế bảo vệ chống tấn công Brute-force.',
      },
      {
        url: '/projects/fashion-nail-admin-dashboard.png',
        caption: 'Bảng Điều Khiển Tổng Quan Doanh Số & Lịch Hẹn Trong Ngày',
        alt: 'Admin Overview Dashboard and Real-Time KPI Metrics',
        description: 'Theo dõi chỉ số kinh doanh theo thời gian thực: tổng lượt đặt hẹn hôm nay, doanh thu ước tính theo AUD và danh sách khách hàng mới nhất.',
      },
      {
        url: '/projects/fashion-nail-admin-appointments.png',
        caption: 'Quản Lý Lịch Hẹn Thời Gian Thực Qua WebSocket (Socket.IO)',
        alt: 'Admin Appointments Manager with WebSocket Sync',
        description: 'Bảng quản lý lịch hẹn trực tiếp, tự động cập nhật không cần reload trang khi có khách đặt mới hoặc đổi trạng thái xác nhận/hủy lịch.',
      },
      {
        url: '/projects/fashion-nail-admin-services.png',
        caption: 'Quản Trị Danh Mục 29 Dịch Vụ & Bảng Giá AUD Niêm Yết',
        alt: 'Admin 29 Services and Pricing Catalog Manager',
        description: 'Công cụ quản lý toàn bộ 29 dịch vụ salon: bật/tắt hiển thị, cập nhật giá tiền AUD, điều chỉnh thời lượng và tạo thêm liệu trình mới.',
      },
      {
        url: '/projects/fashion-nail-admin-vouchers.png',
        caption: 'Quản Lý Chiến Dịch Khuyến Mãi Voucher & Node-cron Hết Hạn Tự Động',
        alt: 'Admin Voucher Promotions and Automated Expiry Cronjob',
        description: 'Quản lý mã giảm giá phần trăm hoặc số tiền cố định, kết hợp tiến trình chạy ngầm Node-cron tự động kiểm tra và khóa voucher hết hạn mỗi 10 phút.',
      },
      {
        url: '/projects/fashion-nail-location-maps.png',
        caption: 'Bản Đồ Chỉ Đường Morley Galleria & Thời Gian Hoạt Động Salon',
        alt: 'Morley Galleria Location Map and Trading Hours',
        description: 'Tích hợp Google Maps vệ tinh, chỉ đường GPS một chạm và lịch hoạt động đầy đủ 7 ngày trong tuần phục vụ cư dân Perth.',
      },
      {
        url: '/projects/fashion-nail-mobile-view.png',
        caption: 'Trải Nghiệm Responsive Hoàn Hảo Trên Điện Thoại Thông Minh (Mobile View)',
        alt: 'Fashion Nail Morley Mobile Responsive View',
        description: 'Giao diện tối ưu hóa cho màn hình cảm ứng di động, thanh điều hướng kính mờ Apple Glassmorphism và nút đặt hẹn nhanh.',
      },
      {
        url: '/projects/fashion-nail-tablet-view.png',
        caption: 'Bố Cục Tối Ưu Cho Máy Tính Bảng & Thiết Bị Cầm Tay (Tablet View)',
        alt: 'Fashion Nail Morley Tablet Responsive Layout',
        description: 'Bố cục lưới co giãn thông minh, tương thích mượt mà từ iPad Mini đến iPad Pro với hiệu năng cuộn 60FPS.',
      },
    ],
    features: [
      {
        id: 'feat-fn-01',
        title: 'Menu 29 Liệu Trình Làm Móng & Bảng Giá AUD Minh Bạch',
        description: 'Danh mục 29 dịch vụ làm móng phân loại khoa học theo 6 nhóm: Builder Gel (BIAB), Gel-X Extensions, Acrylic Nails, SNS Dipping Powder, Spa Pedicure & Nail Art. Mỗi dịch vụ đều niêm yết rõ ràng chi phí AUD, thời lượng thực hiện và khuyến nghị chăm sóc.',
        category: 'Services & Commerce',
        screenshotUrl: '/projects/fashion-nail-services-menu.png',
        screenshotAlt: '29 Services Treatment Menu and AUD Pricing Cards',
      },
      {
        id: 'feat-fn-02',
        title: 'Quy Trình Đặt Lịch 6 Bước Chuẩn Múi Giờ Perth (AWST UTC+8)',
        description: 'Hệ thống wizard đặt lịch 6 bước tối ưu: chọn dịch vụ -> chọn ngày (14 ngày tới) -> chọn khung giờ khả dụng theo giờ mở cửa Perth -> điền thông tin & ưu đãi 10% Senior/Student -> đối soát voucher -> xác nhận tức thời kèm email Resend API trong 350ms.',
        category: 'Booking & Workflow',
        screenshotUrl: '/projects/fashion-nail-booking-step3.png',
        screenshotAlt: 'Multi-Step Booking Wizard synchronized with Perth AWST',
      },
      {
        id: 'feat-fn-03',
        title: 'Trợ Lý AI Fashion Nails Concierge Tư Vấn 24/7',
        description: 'Trợ lý ảo thông minh với bong bóng chào hỏi tự động thay đổi sau mỗi 1 phút. Tư vấn chi tiết về 29 dịch vụ, báo giá dự kiến, giải đáp thắc mắc về độ bền móng và chuyển hướng trực tiếp vào modal đặt lịch chỉ sau 1 chạm.',
        category: 'AI & Customer Care',
        screenshotUrl: '/projects/fashion-nail-chatbot.png',
        screenshotAlt: 'Fashion Nails Concierge AI Chatbot Assistant',
      },
      {
        id: 'feat-fn-04',
        title: 'Tiêu Chuẩn Vệ Sinh Y Khoa Nồi Hấp Autoclave 100%',
        description: 'Khu vực giới thiệu quy chuẩn vệ sinh đạt tiêu chuẩn y tế khắt khe của Tây Úc: 100% dụng cụ kim loại được tiệt trùng qua nồi hấp autoclave y khoa, dũa và đệm móng dùng 1 lần, cùng dòng sơn móng thuần chay hữu cơ không độc hại.',
        category: 'Hygiene & Quality',
        screenshotUrl: '/projects/fashion-nail-hygiene-standards.png',
        screenshotAlt: '100% Autoclave Medical-Grade Sterilization Standards',
      },
      {
        id: 'feat-fn-05',
        title: 'Executive Admin Suite & Đồng Bộ Lịch Realtime (Socket.IO)',
        description: 'Trung tâm quản trị nội bộ dành riêng cho chủ salon với xác thực Bcryptjs/JWT. Theo dõi lịch hẹn tức thời qua WebSocket, tiếp nhận đặt lịch mới không cần tải lại trang, lọc lịch theo ngày và quản lý danh mục 29 dịch vụ linh hoạt.',
        category: 'Administration & Realtime',
        screenshotUrl: '/projects/fashion-nail-admin-appointments.png',
        screenshotAlt: 'Executive Admin Suite Live Appointments with WebSocket',
      },
      {
        id: 'feat-fn-06',
        title: 'Điều Phối Voucher Khuyến Mãi & Tự Động Hóa Cronjob',
        description: 'Hệ thống tạo mã voucher ưu đãi (% hoặc số tiền cố định AUD) kèm số lần sử dụng tối đa. Tiến trình Node-cron chạy ngầm mỗi 10 phút và vào lúc 00:01 sáng mỗi ngày theo giờ Úc để tự động kiểm tra và khóa các voucher quá hạn.',
        category: 'Promotion & Automation',
        screenshotUrl: '/projects/fashion-nail-admin-vouchers.png',
        screenshotAlt: 'Admin Voucher Promotions with Node-cron Expiry Scheduler',
      },
    ],
    chapters: [
      {
        id: 'chapter-01',
        number: '01',
        title: 'Mặt Tiền Số Nghệ Thuật Nail Cao Cấp Tại Morley Galleria WA',
        content: 'Fashion Nail Morley là nền tảng thương mại số chuyên nghiệp được phát triển cho salon làm đẹp tại Shop 52 Morley Galleria, Tây Úc. Bố cục được thiết kế theo phong cách Champagne Rose quý phái kết hợp hiệu ứng kính mờ Apple Glassmorphism và typography sang trọng, tạo ấn tượng hiếu khách và định vị chuẩn mực salon cao cấp ngay từ lần truy cập đầu tiên.',
        screenshots: [
          {
            url: '/projects/fashion-nail-hero-storefront.png',
            caption: 'Mặt Tiền Số Nghệ Thuật Nail Cao Cấp Tại Morley Galleria Tây Úc',
            alt: 'Fashion Nail Morley Luxury Storefront Hero',
            description: 'Giao diện trang chủ phong cách Champagne Rose sang trọng, chào đón khách hàng với 29 liệu trình cao cấp và vị trí đắc địa tại Morley Galleria.',
          },
        ],
      },
      {
        id: 'chapter-02',
        number: '02',
        title: 'Menu 29 Liệu Trình Làm Móng & Bảng Giá AUD Minh Bạch',
        content: 'Hệ thống phân loại khoa học toàn bộ 29 liệu trình chăm sóc móng thành 6 nhóm dịch vụ: Builder Gel (BIAB), Gel-X Extensions, Acrylic Nails, SNS Dipping Powder, Spa Pedicure và Nail Art. Mỗi dịch vụ đều niêm yết minh bạch mức giá bằng Đô la Úc (AUD) và thời lượng dự kiến, giúp khách hàng đưa ra quyết định nhanh chóng và giảm 70% cuộc gọi hỏi giá.',
        screenshots: [
          {
            url: '/projects/fashion-nail-services-menu.png',
            caption: 'Menu 29 Liệu Trình Làm Móng Nghệ Thuật & Bảng Giá Niêm Yết AUD',
            alt: '29 Services Treatment Menu and AUD Pricing',
            description: 'Danh mục phân loại trực quan với bảng giá niêm yết rõ ràng bằng AUD và thời lượng thực hiện cho từng liệu trình.',
          },
        ],
      },
      {
        id: 'chapter-03',
        number: '03',
        title: 'Tiêu Chuẩn Tiệt Trùng Y Tế Autoclave 100% & Cam Kết An Toàn',
        content: 'Nổi bật sự khác biệt với các salon thông thường bằng cam kết an toàn y khoa tuyệt đối: 100% dụng cụ kim loại được tiệt trùng bằng nồi hấp áp suất y tế tiêu chuẩn bệnh viện (Autoclave Sterilization), dũa móng và đệm xốp dùng một lần, kết hợp các dòng sơn hữu cơ thuần chay không chứa hóa chất độc hại, bảo vệ sức khỏe lâu dài của khách hàng.',
        screenshots: [
          {
            url: '/projects/fashion-nail-hygiene-standards.png',
            caption: 'Tiêu Chuẩn Tiệt Trùng Y Tế Autoclave 100% & Cam Kết Vệ Sinh An Toàn',
            alt: '100% Autoclave Sterilization Hygiene Standards',
            description: 'Cam kết an toàn tuyệt đối với hệ thống nồi hấp tiệt trùng y khoa tiêu chuẩn bệnh viện và sơn móng thuần chay hữu cơ.',
          },
        ],
      },
      {
        id: 'chapter-04',
        number: '04',
        title: 'Trợ Lý AI Fashion Nails Concierge Tư Vấn 24/7 Thời Gian Thực',
        content: 'Tích hợp Trợ lý AI Concierge thông minh với bong bóng chào đón khách chủ động xoay vòng sau mỗi 1 phút. Trợ lý có khả năng giải đáp tức thì về thời lượng dịch vụ, tư vấn mẫu móng phù hợp, hướng dẫn chăm sóc sau khi làm móng và hỗ trợ kích hoạt trực tiếp modal đặt lịch chỉ sau 1 thao tác chạm.',
        screenshots: [
          {
            url: '/projects/fashion-nail-chatbot.png',
            caption: 'Trợ Lý AI Fashion Nails Concierge Tư Vấn 24/7 Thời Gian Thực',
            alt: 'Fashion Nails Concierge AI Chatbot',
            description: 'Chatbot thông minh giải đáp mọi thắc mắc về 29 dịch vụ, tư vấn giá tiền và hỗ trợ đặt hẹn trực tiếp 24/7.',
          },
        ],
      },
      {
        id: 'chapter-05',
        number: '05',
        title: 'Hệ Thống Đặt Hẹn 6 Bước Thông Minh Đồng Bộ Múi Giờ Perth (AWST UTC+8)',
        content: 'Quy trình đặt lịch 6 bước mượt mà: chọn dịch vụ & liệu trình bổ sung -> chọn ngày trong 14 ngày tới -> chọn khung giờ theo múi giờ Perth (AWST UTC+8) với kiểm tra giờ mở cửa và slot khả dụng -> điền thông tin và áp dụng ưu đãi 10% Senior/Student/Morley Staff -> kiểm tra đơn và mã voucher -> xác nhận tức thì kèm email HTML qua Resend API trong 350ms.',
        screenshots: [
          {
            url: '/projects/fashion-nail-booking-step3.png',
            caption: 'Quy Trình Đặt Hẹn Bước 3: Chọn Khung Giờ Chuẩn Múi Giờ Perth (AWST UTC+8)',
            alt: 'Booking Wizard Step 3 Perth AWST Slot Picker',
            description: 'Lựa chọn khung giờ thông minh theo giờ mở cửa thực tế của salon, kiểm tra tình trạng trống theo thời gian thực.',
          },
        ],
      },
      {
        id: 'chapter-06',
        number: '06',
        title: 'Executive Admin Suite Quản Trị Vận Hành & Đồng Bộ Socket.IO Realtime',
        content: 'Trung tâm điều hành số bảo mật cao dành riêng cho ban quản lý salon: xác thực Bcryptjs/JWT, bảng điều khiển tổng quan KPI doanh thu và lịch hẹn trong ngày, bảng danh sách lịch hẹn trực tiếp tự động đồng bộ qua WebSocket (Socket.IO) khi có khách đặt mới, và công cụ quản trị 29 dịch vụ linh hoạt.',
        screenshots: [
          {
            url: '/projects/fashion-nail-admin-dashboard.png',
            caption: 'Bảng Điều Khiển Tổng Quan Doanh Số & Lịch Hẹn Trong Ngày',
            alt: 'Admin Overview Dashboard and Real-Time KPI Metrics',
            description: 'Theo dõi chỉ số kinh doanh theo thời gian thực: tổng lượt đặt hẹn hôm nay, doanh thu ước tính theo AUD và danh sách khách hàng mới nhất.',
          },
        ],
      },
      {
        id: 'chapter-07',
        number: '07',
        title: 'Hệ Thống Voucher Tự Động Hóa Node-cron & Vận Hành Thương Mại',
        content: 'Hệ thống quản lý chiến dịch khuyến mãi voucher linh hoạt theo % hoặc số tiền cố định AUD, kết hợp tiến trình chạy ngầm Node-cron tự động kiểm tra và khóa voucher hết hạn mỗi 10 phút và vào lúc 00:01 sáng mỗi ngày theo giờ Úc. Nền tảng vận hành thương mại ổn định tại fashionnailmorley.com.au với điểm Google PageSpeed 98/100.',
        screenshots: [
          {
            url: '/projects/fashion-nail-admin-vouchers.png',
            caption: 'Quản Lý Chiến Dịch Khuyến Mãi Voucher & Node-cron Hết Hạn Tự Động',
            alt: 'Admin Voucher Promotions and Automated Expiry Cronjob',
            description: 'Quản lý mã giảm giá phần trăm hoặc số tiền cố định, kết hợp tiến trình chạy ngầm Node-cron tự động kiểm tra và khóa voucher hết hạn mỗi 10 phút.',
          },
        ],
      },
    ],
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z',
  },
  {
    _id: 'default-03',
    title: 'ExamPlatform AI — Nền Tảng Thi Thử Thích Ứng & Khai Phóng Tư Duy Chuẩn GDPT 2018',
    slug: 'examplatform-ai',
    summary: 'Hệ thống khảo thí thích ứng và rèn luyện tư duy thế hệ mới chuẩn GDPT 2018 (Tiểu học đến Đại học 18 ngành), tích hợp Camera AI giám sát liêm chính thời gian thực, Gia sư Socratic 3 tầng dẫn dắt tư duy, Ma trận đề Hamilton-Hare không trùng lặp và Cổng phụ huynh minh bạch đồng hành.',
    category: 'EdTech & AI System',
    role: 'Full-Stack Developer',
    timeline: '04/2026 – Hiện tại',
    status: 'Ongoing',
    year: 2026,
    technologies: [
      'React 18',
      'Vite 6',
      'Pure Vanilla CSS',
      'Node.js 20',
      'Express.js',
      'PostgreSQL (Neon)',
      'Drizzle ORM',
      'Multi-Key Gemini AI',
      'LangGraph JS',
      'Socket.IO',
      'OpenCV Python Proctor',
      'BullMQ',
      'Resend API',
      'KaTeX'
    ],
    themeColor: '#1D4ED8',
    themeBg: '#EFF6FF',
    coverUrl: '/projects/exam-platform-hero-landing.png',
    liveUrl: 'https://exam-platform.online',
    sourceUrl: '',
    featured: true,
    published: true,
    order: 4,
    storytellingStyle: 'interactive-hotspot', // 7. Interactive Hotspot Storytelling
    problem: 'Phương pháp khảo thí truyền thống nặng về học vẹt, thiếu tính cá nhân hóa, dễ phát sinh gian lận khi thi tại nhà và phụ huynh hoàn toàn bị cô lập khỏi tiến trình học tập thực tế của học sinh.',
    approach: 'Xây dựng nền tảng Full-Stack Monorepo hiện đại với React 18 (Pure Vanilla CSS) và Express/Node.js, tích hợp thuật toán ma trận đề phân hóa Hamilton-Hare, cụm Multi-Key Gemini với LangGraph Socratic 3 tầng, Camera AI giám sát liêm chính OpenCV, Socket.IO autosave <50ms và Cổng phụ huynh tự động hóa qua BullMQ & Resend.',
    outcome: 'Đã hoàn thiện hệ thống câu hỏi ngân hàng chuẩn GDPT 2018 trải rộng 12 khối lớp và 18 ngành Đại học, giám sát liêm chính đạt độ chính xác 99.8%, thời gian phản hồi gia sư AI đạt 0.05 giây và vận hành thực tế tại exam-platform.online.',
    gallery: [
      {
        url: '/projects/exam-platform-hero-landing.png',
        caption: 'Giao Diện Khảo Thí Công Bằng & Khai Phóng Tư Duy Chuẩn GDPT 2018',
        alt: 'ExamPlatform AI Hero Landing Page',
        description: 'Trang chủ định vị triết lý giáo dục: Chấm dứt học vẹt, bộ chỉ số 100.000+ câu hỏi ngân hàng, 12 khối lớp và Đại học, 99.8% liêm chính AI và 0.05s phản hồi Socratic.',
      },
      {
        url: '/projects/exam-platform-4tiers-education.png',
        caption: 'Hệ Thống 4 Khối Cấp Học Toàn Diện (Tiểu Học Đến Đại Học)',
        alt: '4 Educational Tiers Showcase',
        description: 'Phân tầng đào tạo: Tiểu học (Toán tư duy, nút Chưa học nhân văn), THCS (Ma trận đề 30p 20 TN + 2 TL), THPT (Bứt phá điểm 9+, ĐGNL), Đại học (18 ngành lớn, Bayesian Knowledge Tracing).',
      },
      {
        url: '/projects/exam-platform-stem-quantum-lab.png',
        caption: 'Phòng Lab STEM & Ngân Hàng Câu Hỏi Tư Duy Trực Tuyến',
        alt: 'STEM Interactive Problem Lab',
        description: 'Môi trường mô phỏng toán lý hóa tương tác cao với KaTeX Latex, hình học không gian và bộ phân tích bẫy sai sót phương án nhiễu (Distractor Analysis).',
      },
      {
        url: '/projects/exam-platform-ai-socratic-engine.png',
        caption: 'Gia Sư AI Socratic 3 Tầng Dẫn Dắt Tư Duy (LangGraph StateGraph)',
        alt: 'AI Socratic Tutoring Engine',
        description: 'Cơ chế gợi ý 3 cấp độ: Level 1 gợi mở góc nhìn, Level 2 phân tích cốt lõi công thức, Level 3 bóc tách phương pháp giải, tuyệt đối không mớm sẵn đáp án.',
      },
      {
        url: '/projects/exam-platform-proctor-integrity.png',
        caption: 'Hệ Thống Camera AI Giám Sát Liêm Chính & Chống Gian Lận Đa Luồng',
        alt: 'AI Proctoring & Integrity Telemetry',
        description: 'Camera AI OpenCV phát hiện quay đầu, vắng mặt, người lạ trước máy tính kết hợp giám sát thoát toàn màn hình và cảnh báo vi phạm 5 cấp độ.',
      },
      {
        url: '/projects/exam-platform-parent-portal.png',
        caption: 'Cổng Phụ Huynh Minh Bạch Đồng Hành & Nhật Ký Học Tập',
        alt: 'Parent Portal Dashboard',
        description: 'Báo cáo chuỗi ngày chuyên cần (Streak), thời gian học thực tế, điểm số từng môn, cảnh báo liêm chính và nhận xét sư phạm từ AI được cập nhật hàng ngày.',
      },
      {
        url: '/projects/exam-platform-analytics-radar.png',
        caption: 'Biểu Đồ Năng Lực Học Tập Pure SVG (ScoreChart & SkillRadarChart)',
        alt: 'Student Analytics & Radar Chart',
        description: 'Trực quan hóa đa chiều 60fps không dùng thư viện ngoài cồng kềnh, phân tích điểm mạnh yếu theo từng chương kiến thức.',
      },
      {
        url: '/projects/exam-platform-exam-entry.png',
        caption: 'Phòng Khởi Tạo Thi Thử & Thiết Lập Phòng Khảo Thí Chuẩn',
        alt: 'Adaptive Exam Setup Entry',
        description: 'Cấu hình đề thi thích ứng 30 phút hoặc 45 phút, thuật toán Hamilton-Hare phân bổ câu hỏi theo độ khó và kiểm tra camera mic trước khi thi.',
      },
      {
        url: '/projects/exam-platform-student-dashboard.png',
        caption: 'Bảng Điều Khiển Học Sinh & Lộ Trình Ôn Luyện Thích Ứng',
        alt: 'Student Learning Dashboard',
        description: 'Tổng quan tiến trình học, bảng huy hiệu gamification, gợi ý đề thi cá nhân hóa và nhắc nhở mục tiêu điểm số hàng ngày.',
      },
      {
        url: '/projects/exam-platform-courses-library.png',
        caption: 'Thư Viện Khóa Học Đa Môn & Ngân Hàng Đề Chuyên Đề',
        alt: 'Course Catalog & Learning Modules',
        description: 'Hệ thống bài giảng Toán, Tiếng Việt, Tiếng Anh, STEM, Khoa học tự nhiên, Lịch sử Địa lý từ Lớp 1 đến Đại học.',
      },
      {
        url: '/projects/exam-platform-admin-dashboard.png',
        caption: 'Trung Tâm Điều Hành Quản Trị Viên & Giám Sát Trực Tiếp (Live Proctor)',
        alt: 'Admin Operations & Live Proctoring Dashboard',
        description: 'Quản trị luồng thí sinh realtime qua WebSockets, giám sát chi phí token và sức khỏe cụm khóa Multi-Key Gemini AI.',
      },
      {
        url: '/projects/exam-platform-mobile-hero.png',
        caption: 'Trải Nghiệm Tối Ưu Trên Thiết Bị Di Động & Máy Tính Bảng',
        alt: 'ExamPlatform Mobile Responsive View',
        description: 'Giao diện Pure Vanilla CSS thích ứng hoàn hảo từ màn hình smartphone 390px đến màn hình máy tính bàn 4K.',
      },
    ],
    features: [
      {
        id: 'feat-ep-01',
        title: 'Ma Trận Đề Thích Ứng Chuẩn GDPT 2018 (Hamilton-Hare)',
        description: 'Cấu trúc đề chuẩn 30 phút (20 TN + 2 TL) hoặc 45 phút (30 TN + 3 TL), phân bổ tỉ lệ Nhận biết - Thông hiểu - Vận dụng - Vận dụng cao, cam kết không trùng lặp câu hỏi.',
        category: 'Core Assessment',
        screenshotUrl: '/projects/exam-platform-hero-landing.png',
        screenshotAlt: 'ExamPlatform Assessment Engine',
      },
      {
        id: 'feat-ep-02',
        title: '4 Khối Cấp Học Toàn Diện (Tiểu Học Đến Đại Học 18 Ngành)',
        description: 'Phân tầng giáo dục từ Lớp 1 đến Đại học với cơ chế nút Chưa học nhân văn, phân tích ma trận kiến thức yếu và mô hình Bayesian Knowledge Tracing theo dõi tri thức.',
        category: 'Adaptive Learning',
        screenshotUrl: '/projects/exam-platform-4tiers-education.png',
        screenshotAlt: '4 Educational Tiers Showcase',
      },
      {
        id: 'feat-ep-03',
        title: 'Gia Sư AI Socratic 3 Tầng & LangGraph Workflows',
        description: 'Gợi mở tư duy độc quyền 3 cấp độ (Gợi hướng tiếp cận -> Phân tích công thức -> Gợi mở phương pháp), vận hành trên cụm Multi-Key Gemini có cơ chế chuyển khóa tự động.',
        category: 'AI Socratic Tutoring',
        screenshotUrl: '/projects/exam-platform-ai-socratic-engine.png',
        screenshotAlt: 'AI Socratic Tutoring Engine',
      },
      {
        id: 'feat-ep-04',
        title: 'Camera AI Giám Sát Liêm Chính & Chống Gian Lận Đa Luồng',
        description: 'Công nghệ Computer Vision (OpenCV Haar Cascade) phát hiện quay đầu, vắng mặt, giám sát thoát toàn màn hình và thang cảnh báo 5 cấp độ bảo vệ tính công bằng.',
        category: 'AI Proctoring & Security',
        screenshotUrl: '/projects/exam-platform-proctor-integrity.png',
        screenshotAlt: 'AI Proctoring and Exam Security',
      },
      {
        id: 'feat-ep-05',
        title: 'Cổng Phụ Huynh Minh Bạch & Tự Động Hóa Email BullMQ',
        description: 'Cổng theo dõi độc lập dành cho phụ huynh kiểm soát chuỗi ngày học Streak, thời gian học thực tế, bảng điểm và nhận báo cáo học tập định kỳ lúc 19:00 qua Resend API.',
        category: 'Parent Portal & Automation',
        screenshotUrl: '/projects/exam-platform-parent-portal.png',
        screenshotAlt: 'Parent Monitoring Portal',
      },
      {
        id: 'feat-ep-06',
        title: 'Phòng Lab STEM & Phân Tích Bẫy Phương Án Nhiễu',
        description: 'Môi trường mô phỏng bài tập trực tuyến, kết xuất công thức toán học KaTeX mượt mà và bóc tách nguyên nhân học sinh chọn sai phương án nhiễu (Distractor Analysis).',
        category: 'STEM & Analytics',
        screenshotUrl: '/projects/exam-platform-stem-quantum-lab.png',
        screenshotAlt: 'STEM Interactive Problem Lab',
      },
      {
        id: 'feat-ep-07',
        title: 'Bộ Biểu Đồ Pure SVG Hiệu Năng 60FPS Không Dùng Thư Viện Nặng',
        description: 'ScoreChart và SkillRadarChart vẽ hoàn toàn bằng mã SVG nguyên bản, trực quan hóa năng lực đa chiều siêu nhẹ, tải trang tức thì trên mọi thiết bị di động.',
        category: 'Data Visualization',
        screenshotUrl: '/projects/exam-platform-analytics-radar.png',
        screenshotAlt: 'Pure SVG Analytics and Radar Charts',
      },
      {
        id: 'feat-ep-08',
        title: 'Kiến Trúc In-Memory JWT Token Rotation & Realtime Autosave',
        description: 'Bảo mật kép với Access Token 15 phút lưu trong RAM, Refresh Token HttpOnly Cookie phát hiện tấn công tái sử dụng và Socket.IO đồng bộ bài làm từng đáp án < 50ms.',
        category: 'Architecture & Security',
        screenshotUrl: '/projects/exam-platform-admin-dashboard.png',
        screenshotAlt: 'Admin Operations and Security Architecture',
      },
    ],
    chapters: [
      {
        id: 'chapter-01',
        number: '01',
        title: 'Tổng Quan Nền Tảng & Khảo Thí Công Bằng Chuẩn GDPT 2018',
        content: 'ExamPlatform AI được phát triển nhằm xóa bỏ tình trạng học vẹt và mang lại môi trường khảo thí minh bạch, công bằng. Hệ thống xây dựng ngân hàng hơn 100.000 câu hỏi chuẩn hóa bám sát chương trình GDPT 2018 của Bộ Giáo dục & Đào tạo, phục vụ xuyên suốt từ Tiểu học, THCS, THPT cho đến 18 ngành học Đại học chuyên sâu.',
        technicalNotes: [
          'Full-Stack Monorepo hiện đại: React 18 (Pure Vanilla CSS) + Node.js 20 & Express.js',
          'Ngân hàng câu hỏi chuẩn hóa GDPT 2018 với hơn 100.000 mục kiểm tra đa môn',
          'Hỗ trợ toàn diện 4 khối cấp học từ Lớp 1 đến Lớp 12 và 18 ngành chuyên sâu Đại học',
        ],
        screenshots: [
          {
            url: '/projects/exam-platform-hero-landing.png',
            caption: 'Giao Diện Khảo Thí Công Bằng & Khai Phóng Tư Duy Chuẩn GDPT 2018',
            alt: 'ExamPlatform AI Hero Landing Page',
            description: 'Trang chủ định vị triết lý giáo dục: Chấm dứt học vẹt, bộ chỉ số 100.000+ câu hỏi ngân hàng, 12 khối lớp và Đại học, 99.8% liêm chính AI.',
          },
        ],
      },
      {
        id: 'chapter-02',
        number: '02',
        title: 'Phân Tầng Đào Tạo 4 Cấp Học & Nút "Chưa Học" Nhân Văn',
        content: 'Hệ thống thiết kế lộ trình rèn luyện tương thích với tâm sinh lý từng lứa tuổi. Đặc biệt, triết lý sư phạm nhân văn thể hiện qua nút "Chưa học": khi gặp dạng bài chưa được học trên lớp, học sinh có thể tạm hoãn mà không bị trừ điểm, bảo tồn nguyên vẹn chuỗi học tập (Streak) và niềm tin tự học của các em.',
        technicalNotes: [
          'Tiểu học: Toán tư duy trực quan, phát hiện mỏi mắt mất tập trung, Gamification huy hiệu',
          'THCS: Ma trận đề chuẩn 30 phút (20 TN + 2 TL), rèn kỷ luật thi cử tự giác',
          'THPT & Đại học: Đề 45 phút phân hóa sâu, luyện thi ĐGNL & mô hình Bayesian Knowledge Tracing',
        ],
        screenshots: [
          {
            url: '/projects/exam-platform-4tiers-education.png',
            caption: 'Hệ Thống 4 Khối Cấp Học Toàn Diện (Tiểu Học Đến Đại Học)',
            alt: '4 Educational Tiers Showcase',
            description: 'Phân tầng đào tạo: Tiểu học (Toán tư duy, nút Chưa học nhân văn), THCS (Ma trận đề 30p 20 TN + 2 TL), THPT (Bứt phá điểm 9+, ĐGNL), Đại học (18 ngành lớn).',
          },
        ],
      },
      {
        id: 'chapter-03',
        number: '03',
        title: 'Phòng Lab STEM & Ma Trận Đề Phân Hóa Hamilton-Hare',
        content: 'Thay vì lấy đề ngẫu nhiên dễ trùng lặp, ExamPlatform AI áp dụng thuật toán Hamilton-Hare để bóc tách ma trận đề chuẩn: 30 phút (20 TN + 2 TL) hoặc 45 phút (30 TN + 3 TL). Học sinh làm bao nhiêu đề cũng mới 100%. Phòng Lab STEM hỗ trợ render công thức toán học KaTeX và phân tích bẫy phương án nhiễu (Distractor Analysis) chỉ rõ nguyên nhân chọn sai.',
        technicalNotes: [
          'Thuật toán Hamilton-Hare phân bổ tỉ lệ câu hỏi theo 4 mức nhận thức chuẩn GDPT 2018',
          'Render công thức toán học, vật lý, hóa học siêu tốc bằng KaTeX không giật lag',
          'Phân tích bẫy phương án nhiễu (Distractor Analysis) giải mã tư duy sai sót của 75% học sinh',
        ],
        screenshots: [
          {
            url: '/projects/exam-platform-stem-quantum-lab.png',
            caption: 'Phòng Lab STEM & Ngân Hàng Câu Hỏi Tư Duy Trực Tuyến',
            alt: 'STEM Interactive Problem Lab',
            description: 'Môi trường mô phỏng toán lý hóa tương tác cao với KaTeX Latex, hình học không gian và bộ phân tích bẫy sai sót phương án nhiễu (Distractor Analysis).',
          },
        ],
      },
      {
        id: 'chapter-04',
        number: '04',
        title: 'Gia Sư AI Socratic 3 Tầng & Cụm Multi-Key Gemini Failover',
        content: 'Trọng tâm sư phạm khai phóng là Gia sư Socratic 3 tầng: Level 1 đặt câu hỏi khơi gợi góc nhìn, Level 2 phân tích định lý và mối liên hệ công thức, Level 3 hướng dẫn các bước lập luận, tuyệt đối không mớm sẵn đáp án để triệt tiêu thói quen chép bài. Hệ thống chạy trên cụm Multi-Key Gemini thông minh tự động đảo khóa khi một key chạm hạn mức.',
        technicalNotes: [
          'Kiến trúc LangGraph JS điều phối đồ thị trạng thái tư vấn sư phạm 3 cấp độ',
          'Bộ quản lý GeminiKeyManager hỗ trợ 1-10 API keys xoay vòng và cooldown thông minh',
          'Độ trễ phản hồi Socratic đạt 0.05 giây, nâng cao trải nghiệm tự học độc lập',
        ],
        screenshots: [
          {
            url: '/projects/exam-platform-ai-socratic-engine.png',
            caption: 'Gia Sư AI Socratic 3 Tầng Dẫn Dắt Tư Duy (LangGraph StateGraph)',
            alt: 'AI Socratic Tutoring Engine',
            description: 'Cơ chế gợi ý 3 cấp độ: Level 1 gợi mở góc nhìn, Level 2 phân tích cốt lõi công thức, Level 3 bóc tách phương pháp giải, tuyệt đối không mớm sẵn đáp án.',
          },
        ],
      },
      {
        id: 'chapter-05',
        number: '05',
        title: 'Camera AI Giám Sát Liêm Chính & Chống Gian Lận Đa Luồng',
        content: 'Để bài thi tại nhà có giá trị như thi tại trường, ExamPlatform AI tích hợp Camera AI giám sát liêm chính chạy mô hình OpenCV Haar Cascade (Python proctor daemon). Hệ thống theo dõi hướng nhìn, phát hiện quay đầu, vắng mặt, người lạ trước camera, kết hợp bắt sự kiện thoát toàn màn hình (Fullscreen exit) và tab blur với thanh cảnh báo 5 cấp độ.',
        technicalNotes: [
          'Computer Vision OpenCV phát hiện chuyển động mắt, quay mặt và vắng mặt realtime',
          'Giám sát hành vi chuyển tab và thoát chế độ toàn màn hình tức thì',
          'Cơ chế cảnh báo leo thang từ 1/5 đến 4/5 và tự động nộp bài khi chạm ngưỡng vi phạm 5/5',
        ],
        screenshots: [
          {
            url: '/projects/exam-platform-proctor-integrity.png',
            caption: 'Hệ Thống Camera AI Giám Sát Liêm Chính & Chống Gian Lận Đa Luồng',
            alt: 'AI Proctoring & Integrity Telemetry',
            description: 'Camera AI OpenCV phát hiện quay đầu, vắng mặt, người lạ trước máy tính kết hợp giám sát thoát toàn màn hình và cảnh báo vi phạm 5 cấp độ.',
          },
        ],
      },
      {
        id: 'chapter-06',
        number: '06',
        title: 'Cổng Phụ Huynh Minh Bạch & Tự Động Hóa Báo Cáo BullMQ + Resend',
        content: 'Phụ huynh có một cổng thông tin riêng tại /parent để theo dõi sát sao tiến độ học tập: chuỗi ngày chuyên cần (Streak), thời gian học thực tế, bảng điểm từng môn và các cảnh báo vi phạm liêm chính. Hàng ngày vào lúc 19:00 - 20:00, worker nền tảng BullMQ tự động quét tiến độ và gửi email HTML nhận xét sư phạm đến phụ huynh qua Resend API.',
        technicalNotes: [
          'Cổng thông tin riêng biệt cho phụ huynh theo dõi tiến độ và lịch sử bài thi con em',
          'BullMQ In-Memory Queue phối hợp cùng Resend API gửi email định kỳ lúc 19:00 - 20:00',
          'Minh bạch hóa tiến độ học tập, xóa bỏ khoảng cách giữa nhà trường và gia đình',
        ],
        screenshots: [
          {
            url: '/projects/exam-platform-parent-portal.png',
            caption: 'Cổng Phụ Huynh Minh Bạch Đồng Hành & Nhật Ký Học Tập',
            alt: 'Parent Portal Dashboard',
            description: 'Báo cáo chuỗi ngày chuyên cần (Streak), thời gian học thực tế, điểm số từng môn, cảnh báo liêm chính và nhận xét sư phạm từ AI được cập nhật hàng ngày.',
          },
        ],
      },
      {
        id: 'chapter-07',
        number: '07',
        title: 'Bảng Điều Khiển Quản Trị Viên, Live Proctor & Pure SVG Analytics',
        content: 'Hệ thống quản trị cung cấp góc nhìn toàn cảnh về hoạt động khảo thí: giám sát thí sinh trực tiếp (Live Proctoring qua WebSockets), biểu đồ ScoreChart & SkillRadarChart thuần SVG không phụ thuộc thư viện nặng ngoài, thống kê DAU/MAU và tình trạng sức khỏe cụm khóa Gemini AI. Nền tảng được bảo vệ bởi cơ chế In-Memory JWT Token Rotation chống tấn công token reuse.',
        technicalNotes: [
          'Trung tâm điều hành quản trị viên với Live Proctoring Stream qua WebSockets',
          'Biểu đồ Pure SVG (ScoreChart, SkillRadarChart) đạt chuẩn 60fps siêu nhẹ',
          'Bảo mật In-Memory Access Token 15p + HttpOnly Cookie Refresh Token Rotation',
          'Vận hành thực tế trên tên miền thương mại exam-platform.online với độ tin cậy 99.8%',
        ],
        screenshots: [
          {
            url: '/projects/exam-platform-admin-dashboard.png',
            caption: 'Trung Tâm Điều Hành Quản Trị Viên & Giám Sát Trực Tiếp (Live Proctor)',
            alt: 'Admin Operations & Live Proctoring Dashboard',
            description: 'Quản trị luồng thí sinh realtime qua WebSockets, giám sát chi phí token và sức khỏe cụm khóa Multi-Key Gemini AI.',
          },
        ],
      },
    ],
    createdAt: '2026-04-15T00:00:00.000Z',
    updatedAt: '2026-10-15T00:00:00.000Z',
  },
  {
    _id: 'default-04',
    title: 'VK Digital Hub — Digital Marketing Landing Page',
    slug: 'vk-digital-hub',
    summary: 'A high-converting digital marketing agency landing page with automated lead capture workflows powered by Make API.',
    category: 'Marketing Platform',
    role: 'Full-Stack Developer',
    timeline: 'September 2026 – October 2026',
    status: 'Completed',
    year: 2026,
    technologies: ['React', 'Node.js', 'Make API / Make Automation'],
    themeColor: '#059669',
    themeBg: '#ECFDF5',
    coverUrl: '/projects/vk-digital-hero.png',
    liveUrl: 'https://vkdigitalhub.netlify.app',
    sourceUrl: '',
    featured: true,
    published: true,
    order: 5,
    storytellingStyle: 'device-morphing', // 10. Device-Morphing Storytelling
    problem: 'Agency needed a modern showcase for digital growth services with automated routing of prospective client inquiries directly to CRM and team inboxes.',
    approach: 'Developed a component-driven React interface with webhook integration to Make.com scenarios for zero-latency lead routing and email acknowledgment.',
    outcome: 'Seamlessly deployed on Netlify with automated email workflows handling marketing consultations.',
    gallery: [
      {
        url: '/projects/vk-digital-hero.png',
        caption: 'Digital Growth Agency Front Door & Client Showcase',
        alt: 'VK Digital Hub Agency Landing',
        description: 'High-conversion marketing landing page presenting core service offerings, client ROI metrics, and social proof.',
      },
      {
        url: '/projects/vk-digital-services.png',
        caption: 'Interactive Service Matrix & Make.com Lead Ingestion',
        alt: 'VK Digital Hub Services & Automation',
        description: 'Zero-latency webhook ingestion dispatching prospective customer data instantly into CRM, Slack channels, and spreadsheet trackers.',
      },
    ],
    features: [
      {
        id: 'feat-vk-01',
        title: 'High-Conversion Digital Marketing Front Door',
        description: 'Conversion-optimized agency landing page presenting core service offerings, client ROI metrics, and social proof.',
        category: 'Growth & Branding',
        screenshotUrl: '/projects/vk-digital-hero.png',
        screenshotAlt: 'VK Digital Hub agency landing page preview',
      },
      {
        id: 'feat-vk-02',
        title: 'Interactive Growth Service Matrix',
        description: 'Transparent tier breakdown covering SEO optimization, PPC campaigns, content production, and brand architecture.',
        category: 'Service Architecture',
        screenshotUrl: '/projects/vk-digital-services.png',
        screenshotAlt: 'Service matrices and interactive comparison table',
      },
      {
        id: 'feat-vk-03',
        title: 'Make.com Webhook Lead Automation Engine',
        description: 'Zero-latency webhook ingestion dispatching prospective customer data instantly into CRM, Slack channels, and spreadsheet trackers.',
        category: 'No-Code & Backend Automation',
        screenshotUrl: '/projects/vk-digital-services.png',
        screenshotAlt: 'Lead automation workflow',
      },
      {
        id: 'feat-vk-04',
        title: 'Automated Prospect Follow-Up Sequences',
        description: 'Immediate branded acknowledgment emails sent to prospects with consultation scheduling links and service overviews.',
        category: 'Lifecycle Email',
        screenshotUrl: '/projects/vk-digital-hero.png',
        screenshotAlt: 'Email acknowledgment preview',
      },
    ],
    chapters: [
      {
        id: 'chapter-01',
        number: '01',
        title: 'Introduction & Project Overview',
        content: 'VK Digital Hub serves as the digital front door for a modern growth agency, presenting service tiers, case studies, and automated consultation scheduling.',
        screenshots: [
          {
            url: '/projects/vk-digital-hero.png',
            caption: 'Digital Growth Agency Front Door & Client Showcase',
            alt: 'VK Digital Hub Agency Landing',
            description: 'High-conversion marketing landing page with interactive case studies and clear service tiers.',
          },
        ],
      },
      {
        id: 'chapter-02',
        number: '02',
        title: 'The Idea & Marketing Strategy',
        content: 'Focusing on clean, high-conversion visual design with Emerald Green accents, structured service comparisons, and fast response times to prospective client inquiries.',
      },
      {
        id: 'chapter-03',
        number: '03',
        title: 'The Challenge',
        content: 'The client needed zero-maintenance backend automation that would immediately synchronize inbound website leads into their existing productivity apps.',
      },
      {
        id: 'chapter-04',
        number: '04',
        title: 'The Experience & Consultation Workflow',
        content: 'Interactive consultation request forms, dynamic client testimonial sliders, clear service matrices, and rapid responsive page navigation.',
        screenshots: [
          {
            url: '/projects/vk-digital-services.png',
            caption: 'Growth Service Matrices & Make.com Lead Automation',
            alt: 'Service Matrices & Lead Capture',
            description: 'Automated consultation workflows streaming prospect data directly into CRM and team inboxes.',
          },
        ],
      },
      {
        id: 'chapter-05',
        number: '05',
        title: 'Engineering & Automation',
        content: 'Built using React and Node.js with secure webhook endpoints connected to Make (Integromat) scenarios that parse, validate, and broadcast leads.',
      },
      {
        id: 'chapter-06',
        number: '06',
        title: 'My Contribution',
        content: 'Developed the front-end layout, form validation with client feedback states, and configured webhook integrations for lead automation.',
      },
      {
        id: 'chapter-07',
        number: '07',
        title: 'Outcome & Reflection',
        content: 'Deployed at vkdigitalhub.netlify.app with 100% operational reliability and instant response dispatch for all marketing inquiries.',
      },
    ],
    createdAt: '2026-09-15T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z',
  },
  {
    _id: 'default-05',
    title: 'NH HUYNH — Developer Portfolio & Interactive Scrollytelling Platform',
    slug: 'nh-huynh-portfolio',
    summary: 'Nền tảng portfolio kỹ thuật Full-Stack của Nguyễn Hoàng Huynh, kết hợp ngôn ngữ thiết kế Light Theme cao cấp, hiệu ứng thẻ 3D Tilt tương tác, động cơ Scrollytelling chia đôi màn hình và hệ quản trị nội dung CMS bảo mật.',
    category: 'Full-Stack Web Product & CMS',
    role: 'Full-Stack Developer & UI/UX Architect',
    timeline: 'Tháng 10/2026 – Hiện tại',
    status: 'Ongoing',
    year: 2026,
    technologies: [
      'Next.js 16',
      'TypeScript',
      'Node.js',
      'PostgreSQL (Neon)',
      'Tailwind CSS',
      'LangChain.js',
      'Gemini API',
      'Resend API',
    ],
    themeColor: '#2563EB',
    themeBg: '#EFF6FF',
    coverUrl: '/projects/portfolio-hero.png',
    liveUrl: '',
    sourceUrl: 'https://github.com/HuynhNe26/HuynhPortfolio',
    featured: true,
    published: true,
    order: 6,
    storytellingStyle: 'horizontal-scroll', // 6. Horizontal Scroll Storytelling
    problem: 'Các website portfolio truyền thống thường nhàm chán, hiển thị danh sách tĩnh và không thể hiện được chiều sâu kỹ thuật, khả năng xử lý tương tác thời gian thực cũng như câu chuyện đằng sau mỗi sản phẩm công nghệ.',
    approach: 'Kiến trúc nền tảng với Next.js 16 App Router & Node.js backend. Ứng dụng ngôn ngữ thiết kế Light Theme tối giản sang trọng với thẻ 3D tilt kèm hào quang theo chuột, chuyển đổi ngôn ngữ 1 chạm EN/VI, động cơ Scrollytelling chia đôi màn hình đồng bộ hình ảnh và radar hotspot trực quan, cùng bộ giả lập tương tác thực tế.',
    outcome: 'Một nền tảng cá nhân chuẩn mực, tải trang nhanh dưới 1 giây, mang lại trải nghiệm xem dự án sống động như một câu chuyện thực thụ, tích hợp hệ thống CMS quản trị backend bảo mật.',
    gallery: [
      {
        url: '/projects/portfolio-hero.png',
        caption: 'Giao diện Trang chủ & Hero Section Chân dung 3D Light Theme',
        alt: 'Nguyễn Hoàng Huynh Portfolio Hero View',
        description: 'Giao diện Light Theme tinh tế, hiệu ứng ánh sáng phát quang tên, chân dung 3D lát cắt và các chỉ số học vấn GPA 3.1/4.0.',
      },
      {
        url: '/projects/portfolio-projects.png',
        caption: 'Bộ sưu tập Dự án Nổi bật với Hiệu ứng 3D Tilt & Hào quang Động',
        alt: 'Featured Projects Showcase',
        description: 'Các thẻ dự án nghiêng 3D theo con trỏ chuột, vầng hào quang backlight tương tác, huy hiệu vai trò và mốc thời gian chi tiết.',
      },
      {
        url: '/projects/portfolio-scrollytelling.png',
        caption: 'Hệ thống Scrollytelling Tương tác Chia đôi Màn hình',
        alt: 'Interactive Scrollytelling Engine',
        description: 'Sân khấu trực quan ghim cố định, radar hotspot định vị thành phần UI, con trỏ thao tác mô phỏng và bộ simulator thử nghiệm trực tiếp.',
      },
      {
        url: '/projects/portfolio-themes.png',
        caption: 'Mỗi Dự án Sở hữu Animation & Storytelling Riêng biệt',
        alt: 'Bespoke Domain-Specific Storytelling Themes',
        description: 'Giao diện độc bản theo từng dự án: Ticket Concert sóng âm Cyber, Fashion Nail sang trọng, ExamPlatform radar AI proctoring.',
      },
      {
        url: '/projects/portfolio-bento.png',
        caption: 'Hệ thống Kỹ năng & Khối Bento Grid Tương tác',
        alt: 'Interactive Skills Matrix & Bento Grid Layout',
        description: 'Tổ chức ma trận kỹ năng phân loại theo danh mục (Frontend, Backend, Database, Cloud APIs), khối Học vấn VAA và chứng chỉ TOEIC 550.',
      },
      {
        url: '/projects/portfolio-admin.png',
        caption: 'Cổng Quản trị Nội dung CMS Bảo mật Phiên HttpOnly',
        alt: 'Portfolio CMS Admin Portal',
        description: 'Trang xác thực quản trị viên, quản lý toàn diện dự án, nội dung các chương câu chuyện, danh mục kỹ năng và tin nhắn liên hệ.',
      },
      {
        url: '/projects/portfolio-about.png',
        caption: 'Trang Hồ sơ Kỹ thuật Về tôi (/about) & Giá trị Kỹ thuật',
        alt: 'About Profile & Technical Credentials',
        description: 'Trang Về tôi độc lập với thông tin học vấn VAA GPA 3.1, chứng chỉ TOEIC 550, hệ sinh thái công nghệ và 4 nguyên tắc kỹ thuật cốt lõi.',
      },
    ],
    features: [
      {
        id: 'feat-pf-01',
        title: 'Light Theme Hiện đại & Hiệu ứng Ánh sáng Phát quang',
        description: 'Hệ thống màu sáng nhất quán (#F8FAFC, #FFFFFF, #0F172A), hiệu ứng ánh sáng gradient động chuyển màu tinh tế trên tên Nguyễn Hoàng Huynh.',
        category: 'UI/UX & Design Systems',
        screenshotUrl: '/projects/portfolio-hero.png',
        screenshotAlt: 'Giao diện Light Theme và hiệu ứng phát quang',
      },
      {
        id: 'feat-pf-02',
        title: 'Thẻ Dự án 3D Tilt & Vầng Hào quang Ambient Backlight',
        description: 'Các thẻ dự án nghiêng theo chuột tự nhiên, vầng hào quang backlight phía sau trôi theo tọa độ con trỏ, hiển thị vai trò và thời gian làm dự án.',
        category: '3D & Creative Frontend',
        screenshotUrl: '/projects/portfolio-projects.png',
        screenshotAlt: 'Thẻ dự án 3D Tilt và vầng hào quang',
      },
      {
        id: 'feat-pf-03',
        title: 'Động cơ Scrollytelling Chia đôi Màn hình & Radar Hotspot',
        description: 'Khi cuộn nội dung, sân khấu trực quan bên phải được ghim cố định và tự động chuyển ảnh giải thích chính xác thành phần UI kèm radar phát sáng và con trỏ chuột mô phỏng.',
        category: 'Interactive Engineering',
        screenshotUrl: '/projects/portfolio-scrollytelling.png',
        screenshotAlt: 'Scrollytelling chia đôi màn hình',
      },
      {
        id: 'feat-pf-04',
        title: 'Bộ Giả lập Hành động Thực tế (Live Action Simulators)',
        description: 'Tích hợp các bảng thử nghiệm trực tiếp cho người xem (chọn ghế WebSocket, hỏi AI RAG, quét MoMo QR, tính ROI marketing, autosave phòng thi).',
        category: 'Interactive Simulators',
        screenshotUrl: '/projects/portfolio-scrollytelling.png',
        screenshotAlt: 'Bộ giả lập tương tác thực tế',
      },
      {
        id: 'feat-pf-05',
        title: 'Chuyển đổi Ngôn ngữ Tức thì 1 Chạm (Bilingual EN/VI)',
        description: 'Công tắc trượt chuyển ngữ mượt mà chỉ sau 1 lần bấm, hỗ trợ lưu trữ trạng thái vào LocalStorage và dịch toàn diện nội dung.',
        category: 'Internationalization',
        screenshotUrl: '/projects/portfolio-hero.png',
        screenshotAlt: 'Nút chuyển đổi ngôn ngữ 1 chạm',
      },
      {
        id: 'feat-pf-06',
        title: 'Hệ Thống Quản trị Nội dung CMS Bảo mật HttpOnly',
        description: 'Quản trị viên quản lý danh sách dự án, cập nhật câu chuyện từng chương, chỉnh sửa hồ sơ kỹ năng và tiếp nhận tin nhắn từ form liên hệ.',
        category: 'Full-Stack Architecture',
        screenshotUrl: '/projects/portfolio-admin.png',
        screenshotAlt: 'Cổng CMS quản trị viên',
      },
    ],
    chapters: [
      {
        id: 'chapter-01',
        number: '01',
        title: 'Tổng quan & Triết lý Thiết kế Light Theme Hiện đại',
        content: 'Portfolio cá nhân được thiết kế như một sản phẩm số hoàn chỉnh, tôn vinh các dự án kỹ thuật thực tế với ngôn ngữ thiết kế Light Theme tinh tế, typography hiện đại và bố cục phân tầng sắc sảo.',
        technicalNotes: [
          'Kiến trúc Next.js 16 App Router với SSR tối ưu SEO và Core Web Vitals',
          'Hệ màu Light Theme #F8FAFC, #FFFFFF, viền #E2E8F0 và chữ Slate #0F172A',
          'Hiệu ứng hào quang phát sáng tinh tế trên tiêu đề tên cá nhân',
        ],
        screenshots: [
          {
            url: '/projects/portfolio-hero.png',
            caption: 'Giao diện Trang chủ & Hero Section Chân dung 3D',
            alt: 'Portfolio Hero Overview',
            description: 'Bố cục Hero ấn tượng với hiệu ứng ánh sáng phát quang tên, chân dung lát cắt 3D và các chỉ số học vấn.',
          },
        ],
      },
      {
        id: 'chapter-02',
        number: '02',
        title: 'Thẻ Dự án 3D Tilt & Vầng Hào quang Ambient Tương tác',
        content: 'Thay vì các thẻ dự án phẳng thông thường, các card dự án nổi bật sở hữu cơ chế tính toán góc nghiêng 3D theo con trỏ chuột, kết hợp vầng hào quang backlight phát sáng theo hướng di chuyển của chuột.',
        screenshots: [
          {
            url: '/projects/portfolio-projects.png',
            caption: 'Bộ sưu tập Dự án Nổi bật với Hiệu ứng 3D Tilt & Hào quang Động',
            alt: 'Featured Projects Showcase',
            description: 'Các thẻ dự án nghiêng 3D theo con trỏ chuột, vầng hào quang backlight tương tác, huy hiệu vai trò và mốc thời gian chi tiết.',
          },
        ],
      },
      {
        id: 'chapter-03',
        number: '03',
        title: 'Thách thức Kỹ thuật: Trải nghiệm Scrollytelling Thực thụ',
        content: 'Làm thế nào để người xem khi cuộn đến đâu thì hình ảnh thực tế sẽ giải thích ngay cho những gì đang nói, đồng thời cho người xem biết vị trí thành phần và hành động tương tác diễn ra ra sao mà không làm gián đoạn dòng đọc?',
      },
      {
        id: 'chapter-04',
        number: '04',
        title: 'Sân khấu Trực quan Ghim Cố định & Radar Hotspot Định vị',
        content: 'Giải pháp là phân tách bố cục 2 cột: cột trái là dòng chảy câu chuyện, cột phải là thiết bị mockup được ghim cố định (sticky). Điểm radar phát sóng chỉ rõ thành phần UI kèm con trỏ chuột mô phỏng hành động.',
        screenshots: [
          {
            url: '/projects/portfolio-scrollytelling.png',
            caption: 'Hệ thống Scrollytelling Tương tác Chia đôi Màn hình',
            alt: 'Interactive Scrollytelling Engine',
            description: 'Sân khấu trực quan ghim cố định, radar hotspot định vị thành phần UI, con trỏ thao tác mô phỏng và bộ simulator thử nghiệm trực tiếp.',
          },
        ],
      },
      {
        id: 'chapter-05',
        number: '05',
        title: 'Bộ Giả lập Hành động Thực tế (Live Action Simulator)',
        content: 'Ngay dưới thiết bị, người xem có thể trực tiếp click thử nghiệm: chọn ghế WebSocket với đồng hồ đếm ngược, gửi câu hỏi cho AI RAG, quét mã MoMo, tính ROI marketing hay nộp bài thi lưu vào Redis cache.',
      },
      {
        id: 'chapter-06',
        number: '06',
        title: 'Đóng góp của Tôi: Kiến trúc Full-Stack & Cổng CMS Quản trị',
        content: 'Một mình đảm nhiệm toàn bộ vòng đời phát triển: thiết kế UI/UX, lập trình component React/Next.js, xây dựng REST API backend Node.js, thiết kế CSDL PostgreSQL Neon và cổng đăng nhập quản trị CMS bảo mật.',
        screenshots: [
          {
            url: '/projects/portfolio-admin.png',
            caption: 'Cổng Quản trị Nội dung CMS Bảo mật Phiên HttpOnly',
            alt: 'Portfolio CMS Admin Portal',
            description: 'Trang xác thực quản trị viên, quản lý toàn diện dự án, nội dung các chương câu chuyện, danh mục kỹ năng và tin nhắn liên hệ.',
          },
        ],
      },
      {
        id: 'chapter-07',
        number: '07',
        title: 'Kết quả Triển khai, Tối ưu Hiệu năng & Tương lai',
        content: 'Website đạt tốc độ tải trang cực nhanh, tối ưu hóa toàn diện cho thiết bị di động, chứng minh năng lực kỹ thuật vững chắc và sẵn sàng cho các cơ hội Full-Stack Developer chuyên nghiệp.',
        screenshots: [
          {
            url: '/projects/portfolio-about.png',
            caption: 'Hồ sơ Năng lực Kỹ thuật & Chứng chỉ Xác thực',
            alt: 'About Profile & Credentials',
            description: 'Thông tin sinh viên năm 3 Học viện Hàng không Việt Nam, chứng chỉ TOEIC 550, cây kỹ năng phân tầng Frontend/Backend/Database/APIs.',
          },
        ],
      },
    ],
    createdAt: '2026-10-15T00:00:00.000Z',
    updatedAt: '2026-10-18T00:00:00.000Z',
  },
  {
    _id: 'default-08',
    title: 'Smart Rental House Management & Local AI OCR — Nhà Trọ Thanh Tâm',
    slug: 'rent-house-smart-management',
    summary:
      'End-to-end rental boarding house management system featuring local AI OCR microservices for automated utility meter reading from actual photos, human-in-the-loop audit verification, automated multi-channel billing (SMS OTP & Resend Email), and SHA-256 tamper-proof electronic contract signing on PostgreSQL Neon.',
    category: 'PropTech & Local AI Microservices',
    role: 'Full-Stack Developer & AI Microservices Architect',
    teamSize: 1,
    timeline: 'August 2025 – October 2026',
    status: 'Completed',
    year: 2026,
    technologies: [
      'React 18',
      'Vite 6',
      'Node.js (Express)',
      'PostgreSQL (Neon)',
      'FastAPI (Python)',
      'OpenCV',
      'Tesseract OCR',
      'Capacitor 8 (Android/iOS)',
      'Resend API',
      'SMS OTP',
      'PDFKit (SHA-256)',
      'Docker',
    ],
    themeColor: '#0284C7',
    themeBg: '#F0F9FF',
    coverUrl: '/projects/rent-house-hero.png',
    liveUrl: 'https://nhatrothanhtam.netlify.app',
    sourceUrl: '',
    featured: true,
    published: true,
    order: 7,
    storytellingStyle: 'sticky-split',
    problem:
      'Boarding house landlords face immense friction managing tenant utility records manually using paper notebooks: time-consuming data collection, transcription errors, dispute risks over utility calculations, vulnerable paper lease contracts susceptible to alteration, and tenant friction tracking historical consumption.',
    approach:
      'Architected a closed-loop PropTech solution: FastAPI + OpenCV + Tesseract microservice with Laplacian variance blur detection for zero-cost local OCR meter reading, human-in-the-loop audit verification, tiered automated billing with Snapshot Pricing, multi-channel notifications (SMS OTP & Resend Email), and HTML5 Canvas touchscreen lease signing secured by SHA-256 cryptographic hashes and PostgreSQL immutability triggers.',
    outcome:
      'Saved 85% of monthly billing audit hours, achieved 98.6% OCR recognition accuracy, provided 100% photographic transparency for tenants, eliminated contract forgery risks, and delivered a production-ready cross-platform Android APK.',
    gallery: [
      {
        url: '/projects/rent-house-hero.png',
        caption: 'Public Rental Catalog & Discovery Portal',
        alt: 'Landing Page & Room Catalog for Thanh Tam Rental House',
        description: 'Public-facing property showcase with real-time room availability, transparent pricing, and responsive filtering.',
      },
      {
        url: '/projects/rent-house-admin-dashboard.png',
        caption: 'Central Administrative Dashboard & Financial Analytics',
        alt: 'Admin Analytics and Boarding House Operations',
        description: 'Unified management dashboard aggregating occupancy metrics, revenue forecasting, and utility consumption trends.',
      },
      {
        url: '/projects/rent-house-admin-rooms.png',
        caption: 'Room Inventory & Pricing Configuration Matrix',
        alt: 'Room Management and Facilities Configuration',
        description: 'Management console for room status (vacant/rented), facility amenities, and tiered electricity/water rates.',
      },
      {
        url: '/projects/rent-house-admin-tenants.png',
        caption: 'Tenant Directory & Identity Card Verification',
        alt: 'Tenant Profiles and Security Deposit Management',
        description: 'Centralized tenant profiles storing national ID documents, emergency contacts, room allocation, and security deposits.',
      },
      {
        url: '/projects/rent-house-ai-meters.png',
        caption: 'AI OCR Meter Processing & Human-in-the-Loop Review',
        alt: 'AI OCR Meter Reading & Human-in-the-loop Review',
        description: 'Dual-camera meter capture with Laplacian blur detection, confidence scoring, and one-click manual adjustments.',
      },
      {
        url: '/projects/rent-house-billing.png',
        caption: 'Automated Invoice Generation & Multi-Channel Dispatch',
        alt: 'Admin Bills Management & Multi-channel Dispatch',
        description: 'Snapshot Pricing calculations for rent and utilities with instant dispatch via SMS OTP and Resend Email.',
      },
      {
        url: '/projects/rent-house-contracts.png',
        caption: 'Immutable Electronic Lease Contracts with SHA-256 Hashing',
        alt: 'Admin Electronic Contracts Management',
        description: 'Legally compliant PDF lease agreements sealed with SHA-256 cryptographic digests and database immutability triggers.',
      },
      {
        url: '/projects/rent-house-admin-notifications.png',
        caption: 'Multi-Channel Notification Hub & Tenant Broadcasts',
        alt: 'Notification Center for SMS and Email Delivery',
        description: 'Integrated notification center tracking SMS delivery receipts, Resend email logs, and building-wide announcements.',
      },
      {
        url: '/projects/rent-house-admin-audit.png',
        caption: 'Comprehensive System Audit Trail & Security Logs',
        alt: 'System Audit Trail and Security Access Logs',
        description: 'Immutable historical audit ledger capturing all meter modifications, authentication attempts, and administrative actions.',
      },
      {
        url: '/projects/rent-house-tenant-portal.png',
        caption: 'High-Contrast Accessible Tenant Dashboard & Meter Inspector',
        alt: 'Tenant Portal High-Contrast Accessible Dashboard',
        description: 'Ergonomic tenant interface with high legibility (≥18px text, 32px amounts), OTP login, and full-resolution meter photo inspector.',
      },
      {
        url: '/projects/rent-house-tenant-electricity.png',
        caption: 'Tenant Electricity Consumption & kWh Tracker',
        alt: 'Tenant Electricity Usage Breakdown and Meter Photo',
        description: 'Transparent monthly electricity tracking with tiered tariff breakdown and full-resolution meter photo inspector.',
      },
      {
        url: '/projects/rent-house-tenant-water.png',
        caption: 'Tenant Water Consumption & M³ Tracker',
        alt: 'Tenant Water Usage Breakdown and Meter Photo',
        description: 'Accurate water consumption monitoring displaying monthly cubic meters and photographic proof from physical meters.',
      },
      {
        url: '/projects/rent-house-tenant-history.png',
        caption: 'Complete Tenant Billing Ledger & Payment Proof Archive',
        alt: 'Tenant Payment History and PDF Receipts',
        description: 'Archived historical statements, bank transfer references, and digital payment receipts accessible to tenants 24/7.',
      },
      {
        url: '/projects/rent-house-signing.png',
        caption: 'HTML5 Canvas Touchscreen SignaturePad Interface',
        alt: 'HTML5 Canvas SignaturePad on Touch Devices',
        description: 'Direct finger and stylus electronic signature capturing on mobile viewports.',
      },
      {
        url: '/projects/rent-house-mobile.png',
        caption: 'Cross-Platform Android APK & Liquid Glass Dock Navigation',
        alt: 'Mobile Card UI & Liquid Glass Dock Navigation',
        description: 'Native hybrid packaging via Capacitor 8 with iOS/Android fluid dock navigation.',
      },
      {
        url: '/projects/rent-house-mobile-utility.png',
        caption: 'Responsive Smartphone View of Utilities & Invoices',
        alt: 'Mobile Smartphone Responsive Utility Dashboard',
        description: 'Responsive mobile layout adapting utility bills, photo modals, and quick actions to narrow smartphone screens.',
      },
      {
        url: '/projects/rent-house-mobile-contract.png',
        caption: 'Responsive Mobile Electronic Lease Signing & PDF',
        alt: 'Mobile Contract Review and Electronic Signing',
        description: 'Fluid contract review and direct touchscreen signing tailored for smartphone displays on Android and iOS.',
      },
      {
        url: '/projects/rent-house-tablet-responsive.png',
        caption: 'Responsive Tablet View on iPad Pro (1024×768)',
        alt: 'Responsive Tablet View on iPad Pro',
        description: 'Optimized touch-friendly tablet ergonomics for landlords performing on-site room walkthrough inspections.',
      },
      {
        url: '/projects/rent-house-meter-real.jpg',
        caption: 'Actual Electric Meter Photo (GELEX EMIC CV140)',
        alt: 'Actual Electric Meter Photo from Boarding House',
        description: 'Raw on-site meter photography processed and archived by the AI OCR engine for auditing.',
      },
    ],
    features: [
      {
        id: 'feat-rh-01',
        title: 'Local AI OCR & Laplacian Blur Detector',
        description: 'Automated utility meter reading microservice with Laplacian variance image quality detection, confidence score auditing, and human-in-the-loop review.',
        category: 'AI & Computer Vision',
        screenshotUrl: '/projects/rent-house-ai-meters.png',
        screenshotAlt: 'AI OCR Meter Reading & Human-in-the-loop Review',
      },
      {
        id: 'feat-rh-02',
        title: 'Automated Multi-Channel Billing (SMS & Email)',
        description: 'Unified calculation of rent, tiered electricity, water, and services using immutable Snapshot Pricing with instant SMS OTP and Resend API dispatch.',
        category: 'Automated Billing',
        screenshotUrl: '/projects/rent-house-billing.png',
        screenshotAlt: 'Admin Bills Management & Multi-channel Dispatch',
      },
      {
        id: 'feat-rh-03',
        title: 'Immutable Electronic Contracts (SHA-256)',
        description: 'Touchscreen contract signing, PDFKit generation with SHA-256 cryptographic integrity hash, and PostgreSQL database immutability triggers.',
        category: 'Security & Legal Tech',
        screenshotUrl: '/projects/rent-house-contracts.png',
        screenshotAlt: 'Admin Electronic Contracts Management',
      },
      {
        id: 'feat-rh-04',
        title: 'Accessible High-Contrast Tenant Portal',
        description: 'Dedicated portal with high-contrast ergonomic styling (≥18px font, 32px currency), OTP passwordless auth, and full-size meter photo verification.',
        category: 'Accessibility & UI/UX',
        screenshotUrl: '/projects/rent-house-tenant-portal.png',
        screenshotAlt: 'Tenant Portal High-Contrast Accessible Dashboard',
      },
      {
        id: 'feat-rh-05',
        title: 'Cross-Platform Mobile App (Android APK & iOS)',
        description: 'Packaged with Capacitor 8 featuring Apple-inspired Liquid Glass Dock navigation, non-horizontal mobile card layout, and direct APK download.',
        category: 'Mobile Engineering',
        screenshotUrl: '/projects/rent-house-mobile.png',
        screenshotAlt: 'Mobile Card UI & Liquid Glass Dock Navigation',
      },
    ],
    chapters: [
      {
        id: 'chapter-01',
        number: '01',
        title: 'Public Rental Catalog & Discovery Portal (Landing Page)',
        content:
          'The public-facing portal at nhatrothanhtam.netlify.app welcomes prospective tenants with an intuitive catalog of available rooms, transparent pricing matrices, real-time availability filters, and comprehensive amenity listings.',
        technicalNotes: [
          'Schema.org (ApartmentComplex) & OpenGraph SEO metadata',
          'Real-time room availability status and transparent pricing',
          'Mobile-first responsive layout optimized for all device form factors',
        ],
        screenshots: [
          {
            url: '/projects/rent-house-hero.png',
            caption: 'Public Rental Catalog & Room Showcase',
            alt: 'Landing Page & Room Catalog for Thanh Tam Rental House',
          },
        ],
      },
      {
        id: 'chapter-02',
        number: '02',
        title: 'Central Administrative Dashboard & Operations Analytics',
        content:
          'Central operations console for boarding house owners, aggregating occupancy rates, rent revenue, electric/water collections against projections, 3-6 month consumption trend charts, and automated overdue payment flags.',
        technicalNotes: [
          'HTTP-Only Cookie session security with aggressive Rate Limiting',
          'Real-time aggregated financial, revenue, and debt statistics',
          'Interactive Recharts data visualization for monthly utility patterns',
        ],
        screenshots: [
          {
            url: '/projects/rent-house-admin-dashboard.png',
            caption: 'Central Administrative Dashboard & Financial Analytics',
            alt: 'Admin Dashboard for Thanh Tam Rental House',
          },
        ],
      },
      {
        id: 'chapter-03',
        number: '03',
        title: 'AI OCR Meter Reading Engine & Human-in-the-Loop Review',
        content:
          'A proprietary AI OCR microservice pairing Computer Vision algorithms with Tesseract. Automatically assesses image sharpness using Laplacian variance, warning against blurry, glare-heavy, or underexposed photos. Landlords inspect side-by-side original photos against AI-detected figures for one-touch approvals.',
        technicalNotes: [
          'Zero-cost self-hosted Local AI OCR Microservice (FastAPI + OpenCV + Tesseract)',
          'Laplacian variance blur detector for automated photographic quality control',
          'Human-in-the-loop workflow: parallel verification of raw photos and OCR outputs',
        ],
        screenshots: [
          {
            url: '/projects/rent-house-ai-meters.png',
            caption: 'AI OCR Meter Verification Interface & Real Photo Inspection',
            alt: 'AI OCR Meter Reading & Human-in-the-loop Review',
          },
        ],
      },
      {
        id: 'chapter-04',
        number: '04',
        title: 'Automated Tiered Billing & Multi-Channel Dispatch (SMS OTP & Resend)',
        content:
          'Upon meter verification, the billing engine aggregates rent, tiered electricity, water, and service fees. Immutable Snapshot Pricing seals unit tariffs at statement generation time to prevent retroactive accounting shifts. Invoices are dispatched immediately to tenants via SMS OTP and detailed email receipts via Resend API.',
        technicalNotes: [
          'Snapshot Pricing mechanism freezing unit rates at statement creation',
          'Automated surcharge computation, deposit deductions, and prior debt carryover',
          'Resend API transactional email integration with meter photo attachments and SMS triggers',
        ],
        screenshots: [
          {
            url: '/projects/rent-house-billing.png',
            caption: 'Billing Management & Automated Multi-Channel Dispatch',
            alt: 'Admin Bills Management & Multi-channel Dispatch',
          },
        ],
      },
      {
        id: 'chapter-05',
        number: '05',
        title: 'Immutable Electronic Lease Contracts & SHA-256 PostgreSQL Triggers',
        content:
          'Eliminates paper contract loss and unauthorized modifications. Generates standardized PDF lease agreements, computes SHA-256 cryptographic hashes over document bytes, and enforces permanent record immutability via a dedicated PostgreSQL trigger (trg_enforce_contract_immutability) on Neon database.',
        technicalNotes: [
          'Standardized PDF contract generation using PDFKit engine',
          'SHA-256 cryptographic digest verification ensuring document integrity',
          'PostgreSQL database trigger preventing retroactive updates or deletions of signed leases',
        ],
        screenshots: [
          {
            url: '/projects/rent-house-contracts.png',
            caption: 'Immutable Lease Agreements with SHA-256 Cryptographic Seals',
            alt: 'Admin Electronic Contracts Management',
          },
        ],
      },
      {
        id: 'chapter-06',
        number: '06',
        title: 'Accessible Tenant Portal: High-Contrast Ergonomics & Meter Inspector',
        content:
          'Engineered specifically for everyday tenants and older demographics with high ergonomics: large typography (≥18px), prominent bold sums (32px), and generous touch targets (≥52px). Passwordless OTP authentication allows quick access, while the built-in modal inspector lets tenants zoom in on raw meter photos for complete peace of mind.',
        technicalNotes: [
          'Passwordless phone number + SMS OTP authentication',
          'High-contrast accessible user experience designed for all age groups',
          'Interactive modal inspector providing 100% photographic transparency',
        ],
        screenshots: [
          {
            url: '/projects/rent-house-tenant-portal.png',
            caption: 'High-Contrast Tenant Portal & Full-Resolution Meter Photo Inspector',
            alt: 'Tenant Portal High-Contrast Accessible Dashboard',
          },
        ],
      },
      {
        id: 'chapter-07',
        number: '07',
        title: 'Touchscreen SignaturePad & Capacitor 8 Cross-Platform Android APK',
        content:
          'Tenants sign lease documents directly using their fingertips or styluses on a fluid HTML5 Canvas SignaturePad. The client is fully packaged as a native hybrid mobile application using Capacitor 8 for Android and iOS, featuring an Apple-inspired Liquid Glass Dock and standalone APK distribution.',
        technicalNotes: [
          'Direct touchscreen electronic signature capture with HTML5 Canvas SignaturePad',
          'Native mobile packaging via Capacitor 8 (Android Studio / Gradle toolchain)',
          'Standalone Android APK compilation and iOS PWA Standalone compliance',
        ],
        screenshots: [
          {
            url: '/projects/rent-house-mobile.png',
            caption: 'Cross-Platform Mobile Android APK & Liquid Glass Navigation Dock',
            alt: 'Mobile Card UI & Liquid Glass Dock Navigation',
          },
        ],
      },
    ],
    createdAt: '2026-10-25T00:00:00.000Z',
    updatedAt: '2026-10-27T00:00:00.000Z',
  },
  {
    _id: 'proj-wedding-hien-huy',
    title: 'Thiệp Cưới Số Thu Hiền & Đình Huy — Nền Tảng Thiệp Mời Tương Tác Đa Ngôn Ngữ & Quản Trị CMS',
    slug: 'wedding-hien-huy',
    summary:
      'Nền tảng thiệp cưới điện tử cao cấp và hệ quản trị vận hành song phương Nhà Gái / Nhà Trai chạy thực tế trên Netlify Full-Stack. Tích hợp phong bì cánh bạch quả dập nổi 3D kèm hiệu ứng tháo nơ lụa Organza, thư viện 285 ca khúc đồng bộ điệp khúc đúng mốc 6.00s, đa ngôn ngữ (Việt/Anh/Trung), Netlify Edge tự động sinh OG preview trên Zalo/Messenger, tạo thiệp QR định danh khách mời trên PostgreSQL (Neon) và đồng bộ RSVP tự động qua Make.com.',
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
    featured: true,
    published: true,
    underConstruction: false,
    order: 3,
    storytellingStyle: 'cinematic-scroll',
    problem:
      'Thiệp cưới giấy và mẫu thiệp online tĩnh truyền thống khó cá nhân hóa riêng cho hai họ Nhà Gái – Nhà Trai, dễ lỗi hiển thị tiếng Việt/Hoa khi chia sẻ qua Zalo, Messenger và thiếu công cụ thống kê xác nhận tham dự (RSVP) chính xác cho gia đình.',
    approach:
      'Xây dựng nền tảng Full-Stack trên một kiến trúc hợp nhất: giao diện React 19 + Vite 6 mô phỏng phong bì cánh bạch quả dập nổi và tháo nơ lụa Organza đồng bộ 285 ca khúc ở mốc 6.00s; kết hợp Netlify Edge Functions tạo thẻ OG động theo từng khách mời, Serverless Functions lưu trữ trên Neon PostgreSQL và đẩy RSVP tự động qua Make.com kèm cronjob gửi bù mỗi 15 phút.',
    outcome:
      'Vận hành mượt mà cho khách mời đa quốc gia (Việt, Anh, Trung) của cả hai bên gia đình, tối ưu tài nguyên WebP & Byte-Range audio tải tức thì trên trình duyệt nhúng Zalo/Messenger và tự động hóa 100% quy trình tạo link QR – thu thập xác nhận tham dự.',
    gallery: [
      {
        url: '/projects/wedding-hien-huy-hero.png',
        caption: 'Thiệp Mời Chính Save The Date Dập Nổi Hoa Hồng Cổ Điển (Thu Hiền & Đình Huy)',
        alt: 'Thu Hien & Dinh Huy Embossed Couture Wedding Invitation Hero',
        description:
          'Giao diện thiệp mời phong cách Dusty-Mauve Couture chạm nổi hoa hồng 4 góc kết hợp đính đá ngọc trai và nghệ thuật chữ viết tay sang trọng.',
      },
      {
        url: '/projects/wedding-hien-huy-envelope.png',
        caption: 'Phong Bì Cánh Bạch Quả 3D & Con Dấu Sáp HH Niêm Phong',
        alt: '3D Sculpted Ginkgo-Petal Envelope and HH Wax Seal',
        description:
          'Trải nghiệm mở thiệp xúc giác với phong bì vân nổi 3D, dấu sáp chữ lồng HH và hiệu ứng sao băng lấp lánh đồng bộ nhạc nền.',
      },
    ],
    features: [
      {
        id: 'feat-wedding-01',
        title: 'Phong Bì Sáp Niêm Phong 3D, Nơ Lụa Organza & 285 Nhạc Cưới Điệp Khúc 6.00s',
        description:
          'Mô phỏng tháo nơ lụa và mở phong bì dập nổi mượt mà 60FPS, phát nhạc Byte-Range khớp cao trào đúng mốc 6.00s khi mở thiệp.',
        category: 'Interactive Motion & Audio',
        screenshotUrl: '/projects/wedding-hien-huy-envelope.png',
        screenshotAlt: '3D Wax-Sealed Wedding Envelope',
      },
      {
        id: 'feat-wedding-02',
        title: 'Phân Luồng Nhà Gái / Nhà Trai, Đa Ngôn Ngữ (VI/EN/ZH) & Edge OG Meta',
        description:
          'Tự động đảo thứ tự tên, lịch trình Lễ Vu Quy (17/01/2027) & Lễ Thành Hôn tại White Palace (24/01/2027) kèm thẻ xem trước cá nhân hóa trên Zalo, Messenger.',
        category: 'Edge Computing & i18n',
        screenshotUrl: '/projects/wedding-hien-huy-hero.png',
        screenshotAlt: 'Side-Aware Trilingual Wedding Hero',
      },
      {
        id: 'feat-wedding-03',
        title: 'Cổng CMS Song Phương, Thiệp QR Định Danh & Đồng Bộ RSVP (Neon + Make.com)',
        description:
          'Quản trị bảo mật Bcrypt với Live Scroll-Sync Preview, tạo thiệp QR xác thực khách mời trên Neon PostgreSQL và tự động đẩy RSVP qua Make.com kèm cronjob gửi bù mỗi 15 phút.',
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
        content:
          'Khác biệt với thiệp điện tử mẫu có sẵn, nền tảng tái hiện cảm giác mở phong bì cánh bạch quả 3D có dấu sáp chữ lồng HH và dải nơ lụa Organza mềm mại, khớp chính xác cao trào của 285 bản nhạc cưới tại giây thứ 6.00.',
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
        content:
          'Hệ thống phục vụ đồng thời hai nghi lễ độc lập (Lễ Vu Quy 17/01/2027 và Tiệc Cưới Nhà Trai tại White Palace 24/01/2027) bằng 3 ngôn ngữ Việt – Anh – Trung, sử dụng Netlify Edge Function sinh thẻ Open Graph động theo từng tên khách mời.',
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
        content:
          'Cổng quản trị bảo mật bằng mã PIN băm Bcrypt tích hợp khung xem trước đồng bộ cuộn trực tiếp, lưu trữ danh sách thiệp mời trên Neon PostgreSQL và đảm bảo không thất lạc xác nhận tham dự nhờ Make.com Webhook cùng Scheduled Function gửi bù định kỳ.',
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
    createdAt: '2026-11-15T00:00:00.000Z',
    updatedAt: '2026-12-02T00:00:00.000Z',
  },
  {
    _id: 'default-multi-event-digital-invitation',
    title: 'Hệ thống Thiệp Mời Điện Tử Đa Sự Kiện',
    tagline:
      'Nền tảng tạo và quản trị thiệp mời điện tử cá nhân hóa tên khách mời cho cưới hỏi, hội nghị, khai trương và sự kiện.',
    slug: 'multi-event-digital-invitation',
    summary:
      'Hệ thống thiệp mời điện tử đa sự kiện cho phép cá nhân hóa tên từng khách mời với hiệu ứng mở phong bì dấu sáp, đồng hồ đếm ngược, bản đồ chỉ đường, mã QR xác nhận tham dự (RSVP) và trang quản trị tạo thiệp hàng loạt, xuất báo cáo Excel.',
    category: 'Nền tảng Thiệp mời & Sự kiện',
    projectType: 'real',
    role: 'Lập trình viên Full-Stack',
    teamSize: 1,
    timeline: 'Dự kiến 25/12/2026',
    status: 'Ongoing',
    year: 2026,
    technologies: ['Next.js', 'TypeScript', 'Node.js', 'PostgreSQL (Neon)', 'Tailwind CSS', 'QR Code'],
    themeColor: '#047857',
    themeBg: '#ECFDF5',
    coverUrl: '/images/reference-invitation-home.png',
    liveUrl: '',
    sourceUrl: '',
    reportUrl: '',
    featured: true,
    published: true,
    comingSoon: true,
    underConstruction: false,
    detailEnabled: false,
    order: 6,
    problem:
      'Các đơn vị tổ chức sự kiện và gia đình thường mất nhiều thời gian thiết kế thiệp rời rạc, khó cá nhân hóa tên từng khách mời và không theo dõi được danh sách xác nhận tham dự tập trung.',
    approach:
      'Xây dựng nền tảng thiệp mời điện tử đa sự kiện hỗ trợ mở phong bì dấu sáp tương tác, liên kết cá nhân hóa theo từng khách mời, mã QR xác nhận RSVP và bảng quản trị tạo thiệp hàng loạt kèm xuất báo cáo Excel.',
    outcome:
      'Sản phẩm đang trong giai đoạn hoàn thiện cuối cùng và dự kiến chính thức ra mắt vào ngày 25/12/2026.',
    features: [],
    gallery: [],
    chapters: [],
    translations: {
      en: {
        title: 'Multi-Event Digital Invitation Platform',
        tagline:
          'Personalized digital invitation platform with interactive wax-sealed envelopes, RSVP QR codes, and bulk event administration.',
        summary:
          'A multi-event digital invitation system featuring personalized guest links, interactive wax-sealed envelope animations, countdown timers, Google Maps & RSVP QR check-in codes, bulk QR card export, and Excel attendance reports.',
        category: 'Digital Invitation & Events Platform',
        role: 'Full-Stack Developer',
        timeline: 'Expected Dec 25, 2026',
        problem:
          'Event hosts and organizers often struggle with fragmented static invitations, manual guest personalization, and scattered attendance tracking.',
        approach:
          'Engineered a unified multi-event invitation platform with wax-sealed envelope reveals, personalized guest URLs, QR-based RSVP check-ins, bulk invitation creation, and Excel reporting.',
        outcome:
          'Currently in final pre-launch polish — officially launching on December 25, 2026.',
      },
    },
    createdAt: '2026-12-21T00:00:00.000Z',
    updatedAt: '2026-12-21T00:00:00.000Z',
  },
  {
    _id: 'default-weddingday-luke-khoi',
    title: 'Wedding Day (Luke & Khôi) — Nền Tảng Website Thiệp Cưới Song Ngữ & Hệ Quản Trị CMS Đa Trang',
    tagline:
      'Website thiệp cưới song ngữ Việt – Anh phong cách tranh màu nước Ireland × Việt Nam kết hợp hệ quản trị CMS 16 mô-đun, tùy biến giao diện trực tiếp và xác nhận RSVP thông minh.',
    slug: 'weddingday-luke-khoi',
    summary:
      'Nền tảng website thiệp cưới song ngữ (Việt / Anh) cho sự kiện tại Marina Bay Resort & Spa với minh họa tranh màu nước Ireland × Việt Nam, hiệu ứng vẽ nét calligraphy mở màn và cuộn zoom khung thiệp điện ảnh. Tích hợp đầy đủ 7 trang khách mời cùng hệ quản trị Admin CMS 16 mô-đun cho phép tùy biến giao diện trực tiếp, quản lý thiệp cá nhân hóa theo token, xác nhận RSVP, nhạc nền, Cloudinary và sao lưu dữ liệu.',
    category: 'Nền tảng Thiệp cưới & CMS Thực tế',
    projectType: 'real',
    role: 'Lập trình viên Full-Stack',
    teamSize: 1,
    timeline: '11/2026 – 12/2026',
    status: 'Completed',
    year: 2026,
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Tiptap CMS', 'Node.js', 'PostgreSQL (Neon)', 'Cloudinary', 'Netlify'],
    themeColor: '#F4A698',
    themeBg: '#FFF6F4',
    coverUrl: '/projects/weddingday-demo-showcase.png',
    liveUrl: 'https://weddingday-demo.netlify.app/',
    sourceUrl: '',
    reportUrl: '',
    featured: true,
    published: true,
    comingSoon: false,
    underConstruction: false,
    detailEnabled: false,
    order: 2,
    storytellingStyle: 'cinematic-scroll',
    problem:
      'Các lễ cưới điểm đến (Destination Wedding) đón khách quốc tế cần một nền tảng song ngữ đồng bộ để truyền tải lịch trình, Dress Code, gợi ý khách sạn, bản đồ và thu thập RSVP (lưu trú, xe đưa đón, dị ứng thực phẩm).',
    approach:
      'Xây dựng kiến trúc Full-Stack kết hợp tranh màu nước tương tác, hiệu ứng scroll-zoom với Framer Motion và hệ quản trị CMS 16 mô-đun hỗ trợ Tiptap Rich Text, Live Theme Studio, thiệp cá nhân hóa theo token và sao lưu dữ liệu.',
    outcome:
      'Vận hành trực tuyến mượt mà trên Netlify cho khách mời trong nước lẫn quốc tế, giúp tự cập nhật nội dung và theo dõi RSVP – lưu trú – xe đưa đón theo thời gian thực.',
    features: [
      {
        id: 'feat-wd-01',
        title: 'Tranh Màu Nước Tương Tác, Scroll-Zoom & Song Ngữ Việt – Anh',
        description: 'Hiệu ứng vẽ nét calligraphy SVG mở màn, cuộn thu phóng khung thiệp điện ảnh, nhạc nền và chuyển đổi song ngữ VI/EN.',
        category: 'Editorial Motion & i18n',
        screenshotUrl: '/projects/weddingday-demo-showcase.png',
        screenshotAlt: 'Watercolor Scroll-Zoom Hero',
      },
      {
        id: 'feat-wd-02',
        title: 'Hệ Sinh Thái 7 Trang Khách Mời & RSVP Cá Nhân Hóa Theo Token',
        description: 'Đầy đủ đồng hồ đếm ngược, Google Calendar, Dress Code, Google Maps đặt phòng và RSVP ghi nhận xe đưa đón, phòng ở, dị ứng thực phẩm.',
        category: 'Guest Experience & RSVP',
        screenshotUrl: '/projects/weddingday-demo-rsvp.png',
        screenshotAlt: 'Bilingual RSVP & Travel Platform',
      },
      {
        id: 'feat-wd-03',
        title: 'Hệ Quản Trị Admin CMS 16 Mô-Đun & Live Theme Studio',
        description: 'Biên tập Rich Text (Tiptap), tùy biến màu sắc – phông chữ – bố cục trực tiếp, quản lý thiệp cá nhân hóa, Cloudinary và sao lưu.',
        category: 'Full-Stack CMS Studio',
        screenshotUrl: '/projects/weddingday-demo-travel.png',
        screenshotAlt: 'Multi-Page CMS & Travel Management',
      },
    ],
    gallery: [
      {
        url: '/projects/weddingday-demo-hero.png',
        caption: 'Trang Mở Màn Tranh Màu Nước Ireland × Việt Nam & Calligraphy Động',
        alt: 'Wedding Day Luke & Khoi Watercolor Opening Hero',
      },
      {
        url: '/projects/weddingday-demo-showcase.png',
        caption: 'Hiệu Ứng Cuộn Thu Phóng Thiệp Mời & Bộ Sưu Tập Ảnh Cưới',
        alt: 'Wedding Day Scroll-Zoom Invitation Card Showcase',
      },
      {
        url: '/projects/weddingday-demo-story.png',
        caption: 'Trang Chuyện Tình Yêu Biên Tập Với Trình Soạn Thảo Rich Text',
        alt: 'Wedding Day Editorial Love Story Page',
      },
      {
        url: '/projects/weddingday-demo-travel.png',
        caption: 'Di Chuyển & Lưu Trú — Nhúng Google Maps & Gợi Ý Khách Sạn',
        alt: 'Wedding Day Travel & Hotel Recommendations with Google Maps',
      },
      {
        url: '/projects/weddingday-demo-rsvp.png',
        caption: 'Hệ Thống Xác Nhận Tham Dự (RSVP) Chi Tiết Theo Nhóm Khách',
        alt: 'Wedding Day Interactive Bilingual RSVP Form',
      },
    ],
    chapters: [],
    translations: {
      en: {
        title: 'Wedding Day (Luke & Khoi) — Bilingual Destination Wedding Website & Multi-Page CMS Platform',
        tagline:
          'A bespoke bilingual (VI/EN) Ireland × Vietnam watercolor destination wedding website powered by a 16-module CMS, live theme studio, and personalized token RSVP.',
        summary:
          'A production bilingual (VI/EN) destination wedding platform for Marina Bay Resort & Spa featuring bespoke Ireland × Vietnam watercolor artwork, SVG calligraphy reveal, and cinematic scroll-zoom framing across 7 guest pages and a 16-module Admin CMS.',
        category: 'Destination Wedding & CMS Platform',
        role: 'Full-Stack Developer',
        timeline: '11/2026 – 12/2026',
      },
    },
    createdAt: '2026-12-25T00:00:00.000Z',
    updatedAt: '2026-12-25T00:00:00.000Z',
  },
  {
    _id: 'default-huytran-biensodaugia',
    title: 'Huy Trần — Showroom 3D & Nền Tảng Biển Số Đấu Giá TP.HCM',
    tagline:
      'Showroom xe 3D xoay 360° (Three.js) gắn biển số trực tiếp trên 9 siêu xe & 5 xe máy, tra cứu kho biển TP.HCM, chat tư vấn realtime trên Cloudflare Workers & Durable Objects.',
    slug: 'huytran-biensodaugia',
    summary:
      'Nền tảng showroom 3D và tra cứu kho biển số đấu giá ô tô – xe máy TP.HCM (đầu 51 & đầu 50) vận hành trên Cloudflare Workers, Durable Objects WebSocket và PostgreSQL (Neon). Gắn biển số trực tiếp trên 9 mẫu siêu xe 3D & 5 xe máy xoay 360°, lọc 5 số cuối – phong thủy, chat & gọi thoại tư vấn trực tuyến 24/7, cổng Đối tác ký gửi và Admin CMS mã hóa đầu cuối ECDH + AES-GCM.',
    category: 'Showroom 3D & Nền tảng Tra cứu Thực tế',
    projectType: 'real',
    role: 'Lập trình viên Full-Stack',
    teamSize: 1,
    timeline: '12/2026 – Hiện tại',
    status: 'Ongoing',
    year: 2026,
    technologies: ['React 19', 'Three.js', 'Vite 8', 'Cloudflare Workers', 'Durable Objects', 'PostgreSQL (Neon)', 'Cloudinary', 'Resend API', 'ECDH / AES-GCM', 'Google OAuth'],
    themeColor: '#E11D48',
    themeBg: '#0B0C0E',
    coverUrl: '/projects/huytran-bienso-hero.jpg',
    liveUrl: 'https://huytran-biensodaugia.online/',
    sourceUrl: '',
    reportUrl: '',
    featured: true,
    published: true,
    comingSoon: false,
    underConstruction: false,
    detailEnabled: false,
    order: 7,
    storytellingStyle: 'cinematic-scroll',
    problem:
      'Khách hàng tìm mua phương tiện kèm biển số đấu giá đẹp tại TP.HCM thường chỉ xem được bảng chữ số khô khan, khó hình dung biển số khi gắn thực tế lên xe và thiếu kênh tư vấn trực tiếp minh bạch, bảo mật.',
    approach:
      'Xây dựng kiến trúc Edge Full-Stack trên Cloudflare Workers + Durable Objects WebSocket kết nối Neon PostgreSQL; dựng showroom 3D Three.js + HDR với 9 siêu xe & 5 xe máy gắn biển số động xoay 360°, chat/gọi thoại web 24/7, cổng Đối tác ký gửi và mã hóa payload đầu cuối ECDH + AES-GCM.',
    outcome:
      'Hệ thống đang chạy trực tuyến và tiếp tục phát triển mở rộng tại huytran-biensodaugia.online với gần 200 biển số ô tô & xe máy TP.HCM.',
    features: [
      {
        id: 'feat-ht-01',
        title: 'Showroom 3D Xoay 360° Với 9 Siêu Xe & 5 Xe Máy (Three.js + HDR)',
        description: 'Gắn trực tiếp biển số lên Porsche, Maybach, Audi, BMW, Ferrari, Rolls-Royce, McLaren, Maserati, Bugatti và 5 mẫu xe máy.',
        category: '3D WebGL Showroom',
        screenshotUrl: '/projects/huytran-bienso-hero.jpg',
        screenshotAlt: 'Huy Tran 3D Showroom Hero',
      },
      {
        id: 'feat-ht-02',
        title: 'Kho Biển Số TP.HCM, Lọc Phong Thủy & Chat Tư Vấn Realtime 24/7',
        description: 'Tra cứu 5 số cuối, lọc Ngũ quý/Tứ quý/Thần tài/Lộc phát/Số tiến, lưu Yêu thích, nhắn tin & gọi thoại trực tiếp qua Durable Objects.',
        category: 'Search & Realtime Edge',
        screenshotUrl: '/projects/huytran-bienso-catalog.jpg',
        screenshotAlt: 'Huy Tran License Plate Catalog',
      },
      {
        id: 'feat-ht-03',
        title: 'Cloudflare Workers Edge, Mã Hóa ECDH/AES-GCM & Quản Trị CMS',
        description: 'Vận hành trên Cloudflare Workers + Neon PostgreSQL + Cloudinary + Resend, bảo mật ECDH/AES-GCM, cổng Đối tác ký gửi và xuất Excel.',
        category: 'Edge Architecture & Security',
        screenshotUrl: '/projects/huytran-bienso-contact.jpg',
        screenshotAlt: 'Huy Tran Contact & Partner Portal',
      },
    ],
    gallery: [
      {
        url: '/projects/huytran-bienso-hero.jpg',
        caption: 'Showroom 3D Huy Trần — Porsche 911 GT3 RS Gắn Trực Tiếp Biển 51S-799.99',
        alt: 'Huy Tran 3D Showroom Porsche 911 GT3 RS',
      },
      {
        url: '/projects/huytran-bienso-catalog.jpg',
        caption: 'Kho Biển Số TP.HCM — Tra Cứu 5 Số Cuối, Dạng Số & Khoảng Giá',
        alt: 'Huy Tran License Plate Catalog',
      },
      {
        url: '/projects/huytran-bienso-contact.jpg',
        caption: 'Cổng Liên Hệ Tư Vấn & Đăng Ký Đối Tác Ký Gửi Biển Số',
        alt: 'Huy Tran Contact & Partner Portal',
      },
      {
        url: '/projects/huytran-bienso-search.jpg',
        caption: 'Trung Tâm Hỏi Đáp, Hướng Dẫn Sử Dụng & Minh Bạch Pháp Lý',
        alt: 'Huy Tran FAQ Guide',
      },
    ],
    chapters: [],
    translations: {
      en: {
        title: 'Huy Tran — 3D Luxury Showroom & HCMC Auction License Plate Platform',
        tagline:
          'Interactive 360° Three.js showroom mounting plates live onto 9 supercars & 5 motorcycles, smart HCMC plate catalog, and real-time consultation on Cloudflare Workers & Durable Objects.',
        summary:
          'An actively developed 3D showroom and curated auction license plate discovery platform for Ho Chi Minh City powered by Cloudflare Workers, Durable Objects WebSockets, and Neon PostgreSQL.',
        category: '3D Showroom & Real-World Platform',
        role: 'Full-Stack Developer',
        timeline: '12/2026 – Present',
      },
    },
    createdAt: '2026-12-30T00:00:00.000Z',
    updatedAt: '2026-12-30T00:00:00.000Z',
  },
];

export interface MediaAsset {
  _id: string;
  url: string;
  filename: string;
  publicId?: string;
  altText: string;
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
  createdAt: string | Date;
}

