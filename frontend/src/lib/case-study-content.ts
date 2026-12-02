import type { Language } from '@/context/language-context';
import type { Project, ProjectFeature, ScreenshotItem } from '@/lib/types';
import { getLocalizedProject, isPublicLiveUrl } from '@/lib/project-translations';

const copy = {
  vi: {
    back: 'Quay lại danh sách dự án',
    realWorldBadge: 'Dự án thực tế',
    completed: 'Đã hoàn thành',
    ongoing: 'Đang phát triển',
    live: 'Trải nghiệm Website thực tế',
    source: 'Xem mã nguồn GitHub',
    report: 'Xem tài liệu báo cáo',
    exploreFeatures: 'Xem các chức năng chính',
    role: 'Vai trò đảm nhiệm',
    team: 'Quy mô thực hiện',
    solo: 'Phát triển độc lập (100%)',
    members: 'thành viên',
    timeline: 'Thời gian thực hiện',
    field: 'Lĩnh vực sản phẩm',
    previewLabel: 'Giao diện thực tế của sản phẩm',
    openLiveSite: 'Mở trang thật',
    enlarge: 'Phóng to ảnh',
    storyEyebrow: 'TÓM TẮT DỰ ÁN TRONG 30 GIÂY',
    storyTitle: 'Sản phẩm này giải quyết vấn đề gì?',
    storySubtitle: 'Ba góc nhìn ngắn gọn giúp bạn nắm nhanh nhu cầu ban đầu, giải pháp triển khai và giá trị thực tế mang lại.',
    problemLabel: 'Nhu cầu thực tế',
    problemSub: 'Khó khăn trước khi có hệ thống',
    approachLabel: 'Giải pháp xây dựng',
    approachSub: 'Cách thiết kế & triển khai sản phẩm',
    outcomeLabel: 'Hiệu quả mang lại',
    outcomeSub: 'Giá trị thực tế cho khách hàng & người dùng',
    featuresEyebrow: 'TRẢI NGHIỆM CHỨC NĂNG CHÍNH',
    featuresTitle: 'Các hạng mục & tính năng cốt lõi đã làm',
    featuresSubtitle: 'Bấm chọn từng tính năng bên trái để xem hình ảnh giao diện thực tế và mô tả hoạt động tương ứng.',
    featureScreenTag: 'Màn hình tính năng',
    prevFeature: 'Mục trước',
    nextFeature: 'Mục tiếp theo',
    galleryEyebrow: 'THƯ VIỆN HÌNH ẢNH GIAO DIỆN',
    galleryTitle: 'Các màn hình chi tiết của sản phẩm',
    gallerySubtitle: 'Bấm vào bất kỳ hình ảnh nào để phóng to toàn màn hình và xem rõ từng chi tiết thiết kế.',
    showAllScreens: 'Xem thêm tất cả màn hình',
    showLessScreens: 'Thu gọn bớt hình ảnh',
    stackEyebrow: 'CÔNG NGHỆ SỬ DỤNG',
    stackTitle: 'Nền tảng kỹ thuật đứng sau sản phẩm',
    stackSubtitle: 'Các công nghệ hiện đại được lựa chọn để đảm bảo giao diện mượt mà, bảo mật dữ liệu và vận hành ổn định lâu dài.',
    ctaEyebrow: 'BẠN CẦN XÂY DỰNG SẢN PHẨM TƯƠNG TỰ?',
    ctaTitle: 'Hãy trao đổi về ý tưởng hoặc nhu cầu website của bạn.',
    ctaDesc: 'Mình nhận thiết kế & phát triển trọn gói từ giao diện người dùng, hệ thống quản trị (CMS) đến tự động hóa quy trình thực tế.',
    ctaPrimary: 'Liên hệ trao đổi ngay',
    ctaSecondary: 'Xem tất cả dự án khác',
    previousProject: 'Dự án trước',
    nextProject: 'Dự án tiếp theo',
    close: 'Đóng cửa sổ phóng to',
    previousImage: 'Ảnh trước',
    nextImage: 'Ảnh tiếp theo',
    imageCounter: 'Màn hình',
  },
  en: {
    back: 'Back to all projects',
    realWorldBadge: 'Real-World Project',
    completed: 'Completed',
    ongoing: 'In Progress',
    live: 'Visit Live Website',
    source: 'View GitHub Source',
    report: 'View Project Report',
    exploreFeatures: 'Explore Key Features',
    role: 'My Role',
    team: 'Team Setup',
    solo: 'Solo Developer (End-to-End)',
    members: 'members',
    timeline: 'Timeline',
    field: 'Product Category',
    previewLabel: 'Live product interface preview',
    openLiveSite: 'Open live site',
    enlarge: 'Click to enlarge',
    storyEyebrow: 'PROJECT AT A GLANCE',
    storyTitle: 'What does this product solve?',
    storySubtitle: 'A clear breakdown of the real-world need, what was built, and the practical value delivered to users.',
    problemLabel: 'Client & User Need',
    problemSub: 'Challenges before the platform',
    approachLabel: 'What Was Built',
    approachSub: 'Product design & system workflow',
    outcomeLabel: 'Real-World Impact',
    outcomeSub: 'Practical results & operational value',
    featuresEyebrow: 'KEY PRODUCT FEATURES',
    featuresTitle: 'Core features & workflows delivered',
    featuresSubtitle: 'Select any feature on the left to inspect its real interface screen and how it works for users.',
    featureScreenTag: 'Feature Screen',
    prevFeature: 'Previous',
    nextFeature: 'Next',
    galleryEyebrow: 'INTERFACE GALLERY',
    galleryTitle: 'More screens from the finished product',
    gallerySubtitle: 'Click on any screen below to inspect the full-resolution design in lightbox view.',
    showAllScreens: 'Show all interface screens',
    showLessScreens: 'Show fewer screens',
    stackEyebrow: 'TECHNOLOGY STACK',
    stackTitle: 'Built for speed, reliability & scale',
    stackSubtitle: 'Modern technologies chosen to keep the user experience fast, secure, and effortless to maintain.',
    ctaEyebrow: 'LOOKING FOR A SIMILAR SOLUTION?',
    ctaTitle: 'Let’s discuss your website or software idea.',
    ctaDesc: 'I build complete digital products end-to-end — from clean customer-facing interfaces to intuitive admin dashboards and automation.',
    ctaPrimary: 'Get in Touch',
    ctaSecondary: 'Browse All Projects',
    previousProject: 'Previous project',
    nextProject: 'Next project',
    close: 'Close preview',
    previousImage: 'Previous image',
    nextImage: 'Next image',
    imageCounter: 'Screen',
  },
  zh: {
    back: '返回全部项目',
    realWorldBadge: '商业实战项目',
    completed: '已完成交付',
    ongoing: '持续迭代中',
    live: '访问线上真实网站',
    source: '查看 GitHub 源码',
    report: '查看项目文档',
    exploreFeatures: '浏览核心功能',
    role: '担任角色',
    team: '团队规模',
    solo: '独立全栈开发 (100%)',
    members: '位成员',
    timeline: '开发周期',
    field: '产品领域',
    previewLabel: '真实产品界面预览',
    openLiveSite: '打开线上网站',
    enlarge: '点击放大查看',
    storyEyebrow: '30 秒读懂项目价值',
    storyTitle: '这款产品解决了什么实际问题？',
    storySubtitle: '从真实业务痛点、产品解决方案到最终落地成效，直观了解项目的核心价值。',
    problemLabel: '真实业务痛点',
    problemSub: '系统上线前面临的困扰',
    approachLabel: '产品解决方案',
    approachSub: '界面设计与系统实现思路',
    outcomeLabel: '落地成效与价值',
    outcomeSub: '为客户与用户带来的实际提升',
    featuresEyebrow: '核心功能演示',
    featuresTitle: '已落地的关键功能模块',
    featuresSubtitle: '点击左侧任意功能模块，即可查看对应的真实界面截图与使用说明。',
    featureScreenTag: '功能界面',
    prevFeature: '上一项',
    nextFeature: '下一项',
    galleryEyebrow: '完整界面图集',
    galleryTitle: '更多产品细节与界面截图',
    gallerySubtitle: '点击任意截图即可全屏高清放大预览每一个界面细节。',
    showAllScreens: '展开查看全部截图',
    showLessScreens: '收起部分截图',
    stackEyebrow: '核心技术栈',
    stackTitle: '支撑产品稳定运行的技术体系',
    stackSubtitle: '选用成熟现代的前后端与云端技术，保障流畅体验、数据安全与长期易维护性。',
    ctaEyebrow: '需要定制类似的网站或系统？',
    ctaTitle: '欢迎随时沟通您的产品构想或业务需求。',
    ctaDesc: '提供从前端交互设计、管理后台（CMS）到自动化工作流的一站式全栈开发服务。',
    ctaPrimary: '立即联系沟通',
    ctaSecondary: '查看其他项目',
    previousProject: '上一个项目',
    nextProject: '下一个项目',
    close: '关闭大图预览',
    previousImage: '上一张',
    nextImage: '下一张',
    imageCounter: '界面',
  },
};

export const getShowcaseCopy = (lang: Language) => copy[lang];

const legacyCaseStudyCopy = {
  vi: {
    back: 'Tất cả dự án', caseStudy: 'Thiết kế & phát triển sản phẩm', completed: 'Đã hoàn thành', ongoing: 'Đang phát triển',
    live: 'Trải nghiệm website', source: 'Mã nguồn', report: 'Báo cáo dự án', explore: 'Khám phá dự án',
    role: 'Vai trò', team: 'Đội ngũ', solo: 'Phát triển độc lập', members: 'thành viên', timeline: 'Thời gian', field: 'Lĩnh vực',
    overview: 'Tổng quan', experience: 'Trải nghiệm sản phẩm', stack: 'Công nghệ', outcome: 'Kết quả', gallery: 'Thư viện giao diện',
    context: 'Từ bài toán thực tế đến một sản phẩm hoàn chỉnh.', challenge: 'Bài toán', solution: 'Cách tiếp cận',
    experienceTitle: 'Đi sâu vào từng trải nghiệm.', experienceIntro: 'Chọn một chức năng để khám phá luồng sử dụng, giao diện và cách triển khai.',
    implementation: 'Điểm nhấn kỹ thuật', preview: 'Giao diện sản phẩm', enlarge: 'Phóng to ảnh',
    stackTitle: 'Những công nghệ đứng sau sản phẩm.', stackIntro: 'Bộ công nghệ được sử dụng để xây dựng giao diện, xử lý nghiệp vụ và triển khai dự án.',
    resultTitle: 'Giá trị sau cùng của dự án.', galleryTitle: 'Một góc nhìn đầy đủ hơn.', galleryIntro: 'Các màn hình và chi tiết khác trong quá trình hoàn thiện sản phẩm.',
    close: 'Đóng ảnh', previousImage: 'Ảnh trước', nextImage: 'Ảnh tiếp theo', image: 'Ảnh', of: '/',
    previous: 'Dự án trước', next: 'Dự án tiếp theo', all: 'Xem tất cả dự án',
    contactEyebrow: 'CÙNG TẠO RA SẢN PHẨM TIẾP THEO', contactTitle: 'Bạn có một ý tưởng muốn hiện thực hóa?', contact: 'Cùng trao đổi',
  },
  en: {
    back: 'All projects', caseStudy: 'Product design & development', completed: 'Completed', ongoing: 'In progress',
    live: 'Visit website', source: 'Source code', report: 'Project report', explore: 'Explore the project',
    role: 'My role', team: 'Team', solo: 'Independent developer', members: 'members', timeline: 'Timeline', field: 'Discipline',
    overview: 'Overview', experience: 'Product experience', stack: 'Technology', outcome: 'Outcome', gallery: 'Interface gallery',
    context: 'From a real challenge to a considered product.', challenge: 'The challenge', solution: 'The approach',
    experienceTitle: 'A closer look at the experience.', experienceIntro: 'Select a feature to explore its interface, user journey, and implementation.',
    implementation: 'Engineering highlights', preview: 'Product interface', enlarge: 'Enlarge image',
    stackTitle: 'The technology behind the experience.', stackIntro: 'The tools used to build the interface, handle business logic, and deliver the product.',
    resultTitle: 'What the project delivers.', galleryTitle: 'See the bigger picture.', galleryIntro: 'More screens and details from the finished product.',
    close: 'Close image', previousImage: 'Previous image', nextImage: 'Next image', image: 'Image', of: '/',
    previous: 'Previous project', next: 'Next project', all: 'View all projects',
    contactEyebrow: 'LET’S BUILD WHAT COMES NEXT', contactTitle: 'Have an idea you want to bring to life?', contact: 'Let’s talk',
  },
  zh: {
    back: '所有项目', caseStudy: '产品设计与开发', completed: '已完成', ongoing: '开发中',
    live: '访问网站', source: '源代码', report: '项目报告', explore: '探索项目',
    role: '我的职责', team: '团队', solo: '独立开发', members: '位成员', timeline: '开发周期', field: '领域',
    overview: '项目概览', experience: '产品体验', stack: '技术栈', outcome: '项目成果', gallery: '界面图集',
    context: '从实际需求到完整产品。', challenge: '面临的挑战', solution: '解决方案',
    experienceTitle: '深入了解产品体验。', experienceIntro: '选择一个功能，查看其界面、用户流程和实现方式。',
    implementation: '技术亮点', preview: '产品界面', enlarge: '放大图片',
    stackTitle: '体验背后的技术。', stackIntro: '用于构建界面、处理业务逻辑和部署产品的技术工具。',
    resultTitle: '项目带来的价值。', galleryTitle: '了解更多产品细节。', galleryIntro: '查看产品的其他界面与设计细节。',
    close: '关闭图片', previousImage: '上一张', nextImage: '下一张', image: '图片', of: '/',
    previous: '上一个项目', next: '下一个项目', all: '查看所有项目',
    contactEyebrow: '一起打造下一个产品', contactTitle: '有想要实现的创意吗？', contact: '联系我',
  },
};

export const getCaseStudyCopy = (lang: Language) => legacyCaseStudyCopy[lang];

export function getCaseStudyReportUrl(value?: string): string | null {
  if (!value || value.includes('/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/')) return null;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

type NarrativeBundle = {
  tagline: string;
  problem: string;
  approach: string;
  outcome: string;
};

export const CLIENT_FRIENDLY_NARRATIVES: Record<string, Record<Language, NarrativeBundle>> = {
  'wedding-hien-huy': {
    vi: {
      tagline: 'Thiệp cưới điện tử cao cấp gửi riêng từng khách mời, đồng bộ 285 bài nhạc & quản lý xác nhận tham dự cho hai gia đình.',
      problem:
        'Gia đình hai bên Nhà Gái & Nhà Trai cần một mẫu thiệp cưới trực tuyến sang trọng để gửi riêng tên từng vị khách bằng 3 ngôn ngữ (Việt – Anh – Trung), hiển thị đẹp mắt khi chia sẻ qua Zalo/Messenger và thống kê chính xác số lượng khách tham dự tiệc.',
      approach:
        'Thiết kế trải nghiệm mở phong bì sáp 3D & tháo nơ lụa sống động khớp đúng điệp khúc của 285 bài nhạc cưới; tách riêng luồng nội dung Lễ Vu Quy & Lễ Thành Hôn, đồng thời xây dựng trang quản trị (CMS) tạo thiệp QR và tự động lưu danh sách khách báo dự tiệc.',
      outcome:
        'Khách mời mở thiệp mượt mà ngay trên điện thoại không cần cài ứng dụng; khi gửi link qua Zalo hay Facebook tự động hiện đúng tên khách mời và gia đình theo dõi danh sách khách xác nhận tham dự hoàn toàn tự động.',
    },
    en: {
      tagline: 'A couture trilingual digital wedding invitation with personalized guest links, 285 synced songs, and automated RSVP tracking.',
      problem:
        'Both the Bride’s and Groom’s families needed an elegant online wedding invitation capable of greeting each guest by name across 3 languages (Vietnamese, English, Chinese), previewing cleanly on Zalo/Messenger, and tracking banquet RSVPs accurately.',
      approach:
        'Crafted an interactive 3D wax-sealed envelope and silk ribbon reveal timed to the chorus of 285 songs, paired with dedicated Bride/Groom schedules, dynamic social link previews, QR invitation generation, and an automated Neon + Make.com RSVP dashboard.',
      outcome:
        'Guests enjoy an effortless, memorable mobile invitation experience right inside chat apps, while both families generate personalized QR links in seconds and track attendance automatically in real time.',
    },
    zh: {
      tagline: '支持宾客专属署名、285 首副歌卡点配乐与双端自动回执统计的高定三语数字婚礼请柬。',
      problem:
        '女方与男方家庭希望拥有一份高雅的数字婚礼请柬，能够以越、英、中三语为每位宾客生成专属称呼链接，在 Zalo 与 Messenger 分享时完美展示预览，并准确统计赴宴人数。',
      approach:
        '打造 3D 浮雕火漆信封与欧根纱丝带拆解动效并精准同步 285 首婚礼音乐高潮；区分归宁宴与婚宴双端日程，结合动态社交预览卡片、二维码请柬生成后台与自动回执（RSVP）同步机制。',
      outcome:
        '宾客在手机聊天软件内即可流畅开启沉浸式请柬，双方家庭可一键生成专属邀请链接并实时掌握宾客出席情况，彻底省去人工统计繁琐。',
    },
  },
  'fashion-nail-morley': {
    vi: {
      tagline: 'Website xem bảng giá & đặt lịch hẹn tự động 24/7 kèm phần mềm quản lý cho tiệm Nail tại Perth (Úc).',
      problem:
        'Tiệm nail tại trung tâm thương mại Morley Galleria (Tây Úc) thường xuyên quá tải điện thoại hỏi giá trong giờ đông khách, dễ trùng lịch hẹn hoặc nhầm giờ khi khách nhắn tin đặt lịch rời rạc qua nhiều kênh.',
      approach:
        'Xây dựng website sang trọng niêm yết rõ ràng 29 dịch vụ làm móng & spa theo giá đô Úc (AUD), tích hợp quy trình đặt lịch 6 bước chuẩn múi giờ Perth, trợ lý AI tư vấn dịch vụ 24/7 và bảng điều khiển quản lý lịch hẹn trực tiếp cho chủ tiệm.',
      outcome:
        'Khách hàng dễ dàng xem giá và tự đặt lịch hẹn chỉ trong chưa đầy 1 phút kèm email xác nhận tức thì; chủ tiệm giảm tới 70% thời gian trực tin nhắn thủ công và quản lý lịch hẹn, chương trình khuyến mãi gọn nhẹ trên một màn hình.',
    },
    en: {
      tagline: '24/7 online service menu, Perth-timezone booking wizard, and live salon management suite for an Australian nail studio.',
      problem:
        'A busy beauty salon at Morley Galleria (Perth, WA) faced constant phone interruptions for price checks, missed DMs during peak hours, and scheduling mix-ups across manual booking channels.',
      approach:
        'Built a polished storefront showcasing 29 nail & spa treatments with transparent AUD pricing, a 6-step appointment wizard locked to Perth time (AWST), a 24/7 AI consultation assistant, and a real-time admin dashboard for staff and promotions.',
      outcome:
        'Clients book appointments in under a minute with instant email confirmation, cutting manual reception workload by 70% and eliminating double-booked time slots.',
    },
    zh: {
      tagline: '专为澳洲珀斯高端美甲沙龙打造的透明价目展示、24/7 在线预约向导与实时店务管理平台。',
      problem:
        '位于西澳 Morley Galleria 商场的美甲沙龙在高峰时段经常面临电话询价占线、私信预约遗漏以及人工排期冲突等运营痛点。',
      approach:
        '构建直观展示 29 项美甲与水疗护理澳元价格的品牌官网，集成严格遵循珀斯时区的 6 步预约向导、24/7 AI 客服顾问以及实时同步预约与优惠券的店务后台。',
      outcome:
        '顾客不到 1 分钟即可自主完成预约并收到确认邮件，大幅减轻门店 70% 的人工接待压力，实现零排期冲突的高效运营。',
    },
  },
  'examplatform-ai': {
    vi: {
      tagline: 'Nền tảng luyện thi trực tuyến tích hợp gia sư AI hướng dẫn tư duy từng bước và cổng theo dõi tiến độ cho phụ huynh.',
      problem:
        'Học sinh tự luyện đề ở nhà thường chỉ biết điểm đúng/sai mà không hiểu bản chất cách giải, trong khi phụ huynh và giáo viên khó nắm bắt quá trình học thực sự cũng như mức độ tập trung khi làm bài.',
      approach:
        'Phát triển hệ thống thi trực tuyến cho nhiều cấp học, kết hợp trợ lý AI gợi mở phương pháp giải từng bước (không chép sẵn đáp án), tính năng nhắc nhở tập trung qua camera khi thi và trang báo cáo kết quả hàng ngày dành riêng cho phụ huynh.',
      outcome:
        'Giúp học sinh hiểu sâu kiến thức thông qua lộ trình đề thi phù hợp năng lực; phụ huynh nắm rõ tiến độ học tập mỗi ngày của con và giáo viên tổ chức kiểm tra minh bạch, tiết kiệm thời gian chấm chữa.',
    },
    en: {
      tagline: 'Online learning & assessment platform with step-by-step AI tutoring, exam integrity monitoring, and a dedicated parent portal.',
      problem:
        'Students practicing online often see only raw scores without understanding how to solve missed problems, while parents and teachers lack clear visibility into study habits and exam focus.',
      approach:
        'Created a multi-grade exam platform pairing adaptive question banks with a Socratic AI tutor that guides students step by step without spoiling answers, webcam focus checks, and automated daily progress summaries for parents.',
      outcome:
        'Students build genuine problem-solving confidence, teachers streamline exam administration, and parents stay effortlessly informed about daily study milestones.',
    },
    zh: {
      tagline: '融合启发式 AI 逐步辅导、在线监考防作弊与家长进度门户的智能在线考试学习平台。',
      problem:
        '学生居家刷题往往只看到分数而不理解解题思路，家长与老师也难以直观掌握孩子的真实学习进度与考试专注度。',
      approach:
        '打造覆盖多学段的自适应在线考评平台，配备引导思考而不直接给答案的启发式 AI 导师、摄像头专注度检测以及每日自动推送学习报告的家长门户。',
      outcome:
        '帮助学生真正掌握解题方法、稳步提升成绩，同时让学校组考更透明高效，家长随时清晰了解学习进展。',
    },
  },
  'vk-digital-hub': {
    vi: {
      tagline: 'Website giới thiệu giải pháp Marketing chuyên nghiệp kết hợp tự động tiếp nhận và phản hồi khách hàng tiềm năng 24/7.',
      problem:
        'Đơn vị dịch vụ tiếp thị số cần một website rõ ràng, thuyết phục để trình bày các gói giải pháp cho doanh nghiệp và thu thập yêu cầu tư vấn mà không bị bỏ sót khách hàng ngoài giờ làm việc.',
      approach:
        'Thiết kế giao diện hiện đại phân tách mạch lạc từng gói dịch vụ và quy trình hợp tác, kết nối trực tiếp biểu mẫu đăng ký tư vấn với hệ thống tự động hóa Make.com để thông báo ngay cho đội ngũ phụ trách và gửi email xác nhận cho khách.',
      outcome:
        'Tạo ấn tượng chuyên nghiệp ngay từ lần truy cập đầu tiên, rút ngắn thời gian phản hồi khách hàng xuống tức thì 24/7 và loại bỏ hoàn toàn thao tác sao chép thông tin thủ công.',
    },
    en: {
      tagline: 'Clean agency showcase website with instant 24/7 lead routing and automated client follow-ups.',
      problem:
        'A digital marketing agency needed a clear, credible online presence to explain service packages and capture prospective business inquiries without losing leads outside office hours.',
      approach:
        'Designed a conversion-focused React website with structured service comparisons and connected consultation forms directly to Make.com automation workflows for instant team alerts and client confirmation emails.',
      outcome:
        'Delivers a trustworthy brand impression, acknowledges every prospect inquiry within seconds 24/7, and routes leads straight to the sales team with zero manual data entry.',
    },
    zh: {
      tagline: '清晰展示数字营销服务方案并实现 24/7 潜在客户咨询自动分发与邮件跟进的品牌官网。',
      problem:
        '数字营销机构需要一个直观专业的网站来展示服务套餐，并确保非工作时段的客户咨询也能得到及时响应与记录。',
      approach:
        '设计结构清晰、高转化率的 React 营销页面，将咨询表单与 Make.com 自动化工作流无缝对接，实现团队即时通知与客户确认邮件自动发送。',
      outcome:
        '树立专业可靠的机构形象，实现全天候秒级响应客户咨询，并彻底省去人工录入与整理线索的时间。',
    },
  },
  'ticket-concert-agentic-rag': {
    vi: {
      tagline: 'Hệ thống bán vé sự kiện & hòa nhạc trực tuyến với sơ đồ chọn ghế thời gian thực, trợ lý AI tư vấn vé và quét QR soát vé tại cổng.',
      problem:
        'Trong các đợt mở bán vé đêm nhạc đông người, khán giả thường khó tìm nhanh hạng vé phù hợp, dễ gặp lỗi chọn trùng chỗ ngồi và đội ngũ chăm sóc khách hàng bị quá tải tin nhắn hỏi thông tin.',
      approach:
        'Xây dựng nền tảng đặt vé khép kín: công cụ vẽ sơ đồ sân khấu trực quan cho ban tổ chức, bản đồ chọn chỗ cập nhật vé trống tức thì, thanh toán MoMo/VNPay, trợ lý AI tự động trả lời câu hỏi về sự kiện và trình quét mã QR check-in tại cổng.',
      outcome:
        'Khán giả đặt vé và nhận mã QR nhanh gọn không lo trùng ghế; ban tổ chức chủ động quản lý sơ đồ khán đài, theo dõi doanh thu trực tiếp và soát vé vào cổng chỉ trong vài giây.',
    },
    en: {
      tagline: 'End-to-end concert ticketing platform with live interactive seating maps, AI attendee support, MoMo/VNPay checkout, and QR gate check-in.',
      problem:
        'During high-demand concert sales, fans struggle to compare seating zones quickly, risk double-booking seats, and overwhelm support teams with repetitive questions about schedules and pricing.',
      approach:
        'Engineered a complete ticketing ecosystem combining a visual stage map designer for organizers, real-time seat availability sync, MoMo & VNPay digital payments, an AI assistant grounded in live event data, and browser-based QR ticket scanning.',
      outcome:
        'Delivers a smooth ticket-buying journey from discovery to venue entry, prevents concurrent seat conflicts, and gives organizers real-time sales visibility.',
    },
    zh: {
      tagline: '集可视化舞台选座、实时余票同步、AI 购票助手、电子支付与现场二维码验票于一体的演出票务平台。',
      problem:
        '大型演出开票期间，观众往往难以快速对比看台票档、容易遇到选座冲突，客服团队也面临大量重复咨询压力。',
      approach:
        '构建全流程票务系统：为主办方提供可视化舞台分区绘制工具，支持观众端实时余票同步选座、MoMo/VNPay 支付、基于实时数据的 AI 客服答疑以及现场扫码验票。',
      outcome:
        '让观众从选座购票到扫码入场全程顺畅无阻，彻底避免重复锁座，并助力主办方实时掌握票房动态。',
    },
  },
  'colorbox-event-lighting': {
    vi: {
      tagline: 'Website trình diễn nghệ thuật ánh sáng sân khấu sống động kết hợp hồ sơ sự kiện thực tế và đặt lịch khảo sát kỹ thuật trực tuyến.',
      problem:
        'Khách hàng và đạo diễn sự kiện khó cảm nhận được quy mô và hiệu ứng ánh sáng sân khấu của đơn vị thi công nếu chỉ xem qua tài liệu chữ tĩnh, đồng thời việc liên hệ đặt lịch khảo sát còn qua nhiều khâu trung gian.',
      approach:
        'Thiết kế website mang không gian chùm sáng sân khấu chuyển động mượt mà ngay trên trình duyệt, trình bày trực quan các đại nhạc hội thực tế đã thực hiện kèm thông số thiết bị và kết nối biểu mẫu đặt lịch khảo sát báo ngay về trung tâm điều hành.',
      outcome:
        'Thể hiện ấn tượng năng lực sản xuất ánh sáng chuyên nghiệp cho các sự kiện hàng chục nghìn khán giả, giúp khách hàng nắm rõ dịch vụ và gửi yêu cầu khảo sát nhanh chóng chỉ trong vài thao tác.',
    },
    en: {
      tagline: 'Interactive stage-lighting showcase and real-time technical survey booking platform for large-scale concerts and festivals.',
      problem:
        'Event directors and corporate clients struggle to evaluate stage-lighting quality from static PDFs alone, while traditional email back-and-forth slows down site-survey scheduling.',
      approach:
        'Created an immersive stage-inspired web platform featuring realistic light-beam motion, interactive festival case dossiers with equipment specs, and instant survey booking connected to a live admin notification console.',
      outcome:
        'Showcases stadium-scale lighting craftsmanship vividly in the browser and streamlines technical inquiry intake by 85%.',
    },
    zh: {
      tagline: '生动还原大型舞台灯光视觉效果并集成音乐节案例档案与实时勘景预约的演艺制作平台。',
      problem:
        '活动导演与企业客户仅凭静态文档难以直观评估舞台灯光效果，传统的邮件往返也拖慢了现场勘景与报价沟通效率。',
      approach:
        '打造极具舞台沉浸感的交互式网站，呈现动态体积光束视觉、万人级音乐节灯光配置档案，并打通实时提醒后台的在线勘景预约流程。',
      outcome:
        '在浏览器中直观展现大型演出的灯光制作实力，大幅缩短技术对接时间并实现预约需求即时响应。',
    },
  },
  'rent-house-smart-management': {
    vi: {
      tagline: 'Phần mềm quản lý nhà trọ khép kín: chụp ảnh đồng hồ điện nước tự đọc chỉ số bằng AI, tính hóa đơn tự động và ký hợp đồng điện tử.',
      problem:
        'Chủ nhà trọ ghi chép số điện nước bằng sổ tay rất dễ nhầm lẫn và mất thời gian cộng sổ cuối tháng; người thuê phòng cũng khó kiểm tra lại ảnh chụp đồng hồ hay tra cứu hợp đồng khi cần.',
      approach:
        'Xây dựng ứng dụng quản lý trọn gói: chủ nhà chỉ cần chụp ảnh công tơ để AI tự nhận diện con số và đối chiếu duyệt, hệ thống tự tính tiền phòng gửi qua SMS/Email, hỗ trợ ký hợp đồng điện tử trên màn hình cảm ứng và có cổng tra cứu riêng cho người thuê.',
      outcome:
        'Tiết kiệm hàng giờ tính toán sổ sách mỗi tháng, minh bạch hóa 100% chỉ số điện nước kèm ảnh chụp thực tế cho người thuê và quản lý toàn bộ phòng trọ gọn gàng trên cả máy tính lẫn điện thoại.',
    },
    en: {
      tagline: 'All-in-one rental property system with AI utility meter reading from photos, automated billing, e-contracts, and a tenant portal.',
      problem:
        'Landlords recording electricity and water meters by hand face monthly calculation errors and time-consuming bookkeeping, while tenants lack transparent access to meter photos, invoices, and lease agreements.',
      approach:
        'Built an integrated property management platform featuring AI photo meter recognition with human verification, automated SMS/email billing, touchscreen digital contract signing, and a self-service tenant portal.',
      outcome:
        'Eliminates manual billing mistakes, gives tenants full transparency with attached meter photos, and centralizes multi-room operations across desktop and mobile.',
    },
    zh: {
      tagline: '集 AI 拍照自动识别水电表、自动账单推送、电子合同签署与租客查询门户于一体的智能公寓管理系统。',
      problem:
        '房东手工抄录水电表不仅耗时且极易算错月末账单，租客也缺乏透明渠道核对水电表照片、历史账单与租赁合同。',
      approach:
        '构建闭环租务管理平台：支持拍照自动识别水电表读数并由房东核对确认，自动计算房租水电并通过短信/邮件发送，同时支持触屏电子签约与租客自助查询门户。',
      outcome:
        '每月节省大量人工核算时间，凭真实表计照片实现账单完全透明，让多房间租赁管理在电脑与手机端同样轻松高效。',
    },
  },
  'nh-huynh-portfolio': {
    vi: {
      tagline: 'Website hồ sơ năng lực cá nhân đa ngôn ngữ (Việt – Anh – Trung) kèm hệ quản trị CMS chủ động cập nhật dự án.',
      problem:
        'Một bản CV tĩnh khó truyền tải hết giao diện thực tế, cách vận hành và giá trị của các sản phẩm phần mềm đã xây dựng cho khách hàng cũng như nhà tuyển dụng quốc tế.',
      approach:
        'Thiết kế hệ thống Portfolio trực quan hỗ trợ 3 ngôn ngữ Việt – Anh – Trung, chuyển đổi giao diện Sáng/Tối mượt mà, trang giới thiệu chi tiết từng sản phẩm dễ hiểu đi kèm cổng quản trị CMS để cập nhật nội dung mọi lúc.',
      outcome:
        'Giúp khách hàng và nhà tuyển dụng nắm bắt rõ năng lực làm sản phẩm thực tế chỉ trong vài phút xem trang, đồng thời dễ dàng liên hệ hợp tác hoặc tải hồ sơ trực tiếp.',
    },
    en: {
      tagline: 'Multilingual developer portfolio (VI / EN / ZH) with client-friendly product showcases, smooth theming, and a built-in CMS.',
      problem:
        'A static resume cannot fully convey the real interfaces, user workflows, and practical business value behind delivered software projects for international clients and recruiters.',
      approach:
        'Engineered a fast Next.js portfolio supporting Vietnamese, English, and Chinese, smooth Light/Dark themes, visual product showcases, and a custom Admin CMS for effortless multilingual updates.',
      outcome:
        'Gives clients and hiring teams an immediate, crystal-clear view of real-world engineering capabilities and makes reaching out effortless.',
    },
    zh: {
      tagline: '支持越、英、中三语切换与亮暗主题过渡的个人作品集网站及内置多语言内容管理系统（CMS）。',
      problem:
        '静态简历难以向客户与招聘方直观呈现真实软件产品的交互界面、业务流程与实际落地价值。',
      approach:
        '打造基于 Next.js 的高性能多语言作品集平台，融合清晰直观的产品案例展示、流畅亮暗模式切换以及可随时维护三语内容的管理后台。',
      outcome:
        '帮助合作伙伴与招聘团队在数分钟内直观了解真实项目交付能力，并提供便捷高效的沟通渠道。',
    },
  },
};

export interface ShowcaseFeatureItem {
  id: string;
  title: string;
  description: string;
  category?: string;
  screenshotUrl: string;
  screenshotAlt: string;
}

export function getCaseStudyPresentation(project: Project, lang: Language) {
  const loc = getLocalizedProject(project, lang);
  const customTagline = lang === 'vi' ? undefined : project.translations?.[lang]?.tagline;
  const fallbackNarrative = CLIENT_FRIENDLY_NARRATIVES[project.slug]?.[lang];

  return {
    name: loc.title,
    subtitle: customTagline || fallbackNarrative?.tagline || '',
    description: loc.summary,
  };
}

export function getCaseStudyNarrative(project: Project, lang: Language): {
  tagline: string;
  problem: string;
  approach: string;
  outcome: string;
  chapters: NonNullable<Project['chapters']>;
} {
  const savedLang = lang === 'vi' ? undefined : project.translations?.[lang];
  const fallback = CLIENT_FRIENDLY_NARRATIVES[project.slug]?.[lang];
  const isDbCustomProject = Boolean(project._id && !project._id.startsWith('default-'));
  const baseChapters = project.chapters ?? [];

  if (lang === 'vi') {
    return {
      tagline: fallback?.tagline || '',
      problem: isDbCustomProject && project.problem ? project.problem : fallback?.problem || project.problem || project.summary,
      approach: isDbCustomProject && project.approach ? project.approach : fallback?.approach || project.approach || project.summary,
      outcome: isDbCustomProject && project.outcome ? project.outcome : fallback?.outcome || project.outcome || project.summary,
      chapters: baseChapters,
    };
  }

  return {
    tagline: savedLang?.tagline || fallback?.tagline || '',
    problem: savedLang?.problem || fallback?.problem || project.problem || project.summary,
    approach: savedLang?.approach || fallback?.approach || project.approach || project.summary,
    outcome: savedLang?.outcome || fallback?.outcome || project.outcome || project.summary,
    chapters: baseChapters,
  };
}

export function getShowcaseFeatures(project: Project, lang: Language): ShowcaseFeatureItem[] {
  const loc = getLocalizedProject(project, lang);
  const baseFeatures: ProjectFeature[] = project.features || [];
  const chapterScreens = (project.chapters || [])
    .map((ch) => ch.screenshots?.[0]?.url)
    .filter((u): u is string => Boolean(u));
  const galleryScreens = (project.gallery || [])
    .map((g) => g.url)
    .filter(Boolean);

  const sourceList = loc.features && loc.features.length > 0 ? loc.features : baseFeatures;

  if (sourceList.length > 0) {
    return sourceList.map((item, idx) => {
      const baseItem = baseFeatures[idx];
      const itemWithOptionalScreen = item as Partial<ProjectFeature>;
      const resolvedUrl =
        itemWithOptionalScreen.screenshotUrl ||
        baseItem?.screenshotUrl ||
        chapterScreens[idx] ||
        galleryScreens[idx] ||
        project.coverUrl ||
        '/og-image.png';

      return {
        id: itemWithOptionalScreen.id || baseItem?.id || `${project.slug}-feat-${idx + 1}`,
        title: item.title,
        description: item.description,
        category: itemWithOptionalScreen.category || baseItem?.category,
        screenshotUrl: resolvedUrl,
        screenshotAlt: itemWithOptionalScreen.screenshotAlt || baseItem?.screenshotAlt || item.title,
      };
    });
  }

  // Fallback to chapters if a custom project only has chapters
  if (project.chapters && project.chapters.length > 0) {
    return project.chapters.map((ch, idx) => ({
      id: ch.id || `${project.slug}-ch-${idx + 1}`,
      title: ch.title,
      description: ch.content,
      screenshotUrl: ch.screenshots?.[0]?.url || galleryScreens[idx] || project.coverUrl || '/og-image.png',
      screenshotAlt: ch.screenshots?.[0]?.alt || ch.title,
    }));
  }

  return [];
}

export function getShowcaseGallery(project: Project, lang: Language): ScreenshotItem[] {
  const savedGallery = lang === 'vi' ? undefined : project.translations?.[lang]?.gallery;
  const baseGallery = project.gallery || [];

  if (savedGallery && savedGallery.length > 0) {
    return savedGallery
      .filter((g) => Boolean(g.url))
      .map((g, idx) => ({
        url: g.url,
        caption: g.caption || baseGallery[idx]?.caption || project.title,
        description: g.description || baseGallery[idx]?.description,
        alt: g.alt || baseGallery[idx]?.alt || g.caption || project.title,
      }));
  }

  if (baseGallery.length > 0) {
    return baseGallery.filter((g) => Boolean(g.url));
  }

  // Collect unique screenshots from features & coverUrl if gallery is empty
  const seen = new Set<string>();
  const collected: ScreenshotItem[] = [];
  const pushUnique = (url?: string, caption?: string) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    collected.push({
      url,
      caption: caption || project.title,
      alt: caption || project.title,
    });
  };

  pushUnique(project.coverUrl, project.title);
  for (const f of project.features || []) {
    pushUnique(f.screenshotUrl, f.title);
  }
  return collected;
}

export { isPublicLiveUrl };
