/**
 * Public identity and metadata shared by the portfolio pages.
 */

export function getSiteUrl(): string {
  // Priority 1: User explicitly configured domain in environment
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.APP_URL ||
    process.env.URL;

  if (
    raw &&
    !raw.includes('localhost') &&
    !raw.includes('127.0.0.1') &&
    !raw.includes('huynhportfolio.netlify.app')
  ) {
    return raw.replace(/\/$/, '');
  }

  // Priority 2: Production Netlify or canonical fallback
  if (process.env.NODE_ENV === 'production') {
    return 'https://hoanghuynh-portfolio.netlify.app';
  }

  // Local development default
  return raw ? raw.replace(/\/$/, '') : 'http://localhost:3000';
}

export const siteConfig = {
  name: 'Nguyễn Hoàng Huynh',
  alternateNames: [
    'Nguyen Hoang Huynh',
    'HuynhNe26',
    'NH HUYNH',
    'Hoàng Huynh',
    'Huynh Nguyễn',
  ],
  title: 'Nguyễn Hoàng Huynh | Thiết kế Website, Dự án Thực tế & Liên hệ',
  shortTitle: 'NH HUYNH | Full-Stack Web Developer',
  headline: 'Full-Stack Web Developer — Dự án Thực tế & Thiết kế Website theo yêu cầu',
  description:
    'Khám phá các dự án thực tế & sản phẩm web Full-Stack do Nguyễn Hoàng Huynh phát triển: Showroom 3D Biển Số Đấu Giá Huy Trần, Thiệp Cưới Song Ngữ Luke & Khôi, Fashion Nail Morley, ExamPlatform AI, Ticket Concert Agentic RAG, COLORBOX. Liên hệ trực tiếp để tư vấn & thiết kế website theo yêu cầu.',
  descriptionEn:
    'Explore real-world Full-Stack web applications & AI platforms built by Nguyen Hoang Huynh: 3D Showroom Huy Tran License Plates, Bilingual Wedding CMS, Fashion Nail Morley, ExamPlatform AI, Ticket Concert Agentic RAG, and COLORBOX. Contact directly for custom web development.',
  url: getSiteUrl(),
  ogImage: '/og-image.png',
  locale: 'vi_VN',
  alternateLocales: ['en_US'],
  author: {
    name: 'Nguyễn Hoàng Huynh',
    asciiName: 'Nguyen Hoang Huynh',
    url: 'https://github.com/HuynhNe26',
    email: 'nguyenhoanghuynh.vn@gmail.com',
    phone: '+84 937 569 205',
    github: 'https://github.com/HuynhNe26',
    repo: 'https://github.com/HuynhNe26/HuynhPortfolio',
    role: 'Full-Stack Web Developer & Software Engineer',
    university: 'Học viện Hàng không Việt Nam (Vietnam Aviation Academy)',
    major: 'Information Technology (Công nghệ thông tin)',
    gpa: '3.1 / 4.0',
    hometown: 'Đồng Nai, Việt Nam',
    location: 'Thành phố Hồ Chí Minh & Đồng Nai, Việt Nam',
    availability: 'Available for custom websites, full-stack web apps & client projects',
    avatar: '/avatar.jpg',
  },
  keywords: [
    // Brand & Contact
    'Nguyễn Hoàng Huynh',
    'Nguyen Hoang Huynh',
    'HuynhNe26',
    'NH HUYNH',
    'Liên hệ Nguyễn Hoàng Huynh',
    'Đặt làm website theo yêu cầu',
    'Thiết kế website chuyên nghiệp TP.HCM',
    'Dịch vụ lập trình web Full-Stack',
    'Nhận làm website theo yêu cầu',
    'Thiết kế website chuẩn SEO và AI Search',
    'Custom Web Application Development Vietnam',
    'Full-Stack Web Developer Vietnam',

    // Core Technologies
    'Next.js 16',
    'React 19',
    'TypeScript',
    'Node.js',
    'Three.js 3D Showroom',
    'Cloudflare Workers',
    'Agentic RAG',
    'Google Gemini API',
    'PostgreSQL Neon',
    'WebSocket Realtime',

    // Projects (SEO keyword anchoring for direct project search)
    'Huy Trần Biển Số Đấu Giá 3D',
    'huytran-biensodaugia online',
    'Showroom 3D Biển Số Đẹp TP.HCM',
    'Wedding Day Luke Khôi',
    'weddingday-demo netlify app',
    'Website Thiệp Cưới Song Ngữ CMS',
    'Thiệp Cưới Số Thu Hiền Đình Huy',
    'weddinghienhuy netlify app',
    'Fashion Nail Morley',
    'fashionnailmorley com au',
    'ExamPlatform AI',
    'exam platform online',
    'Ticket Concert Support System Agentic RAG',
    'ticketconcert online',
    'COLORBOX Event Stage Lighting Platform',
    'colorboxlighting netlify app',
    'VK Digital Hub',
    'vkdigitalhub netlify app',
    'Nhà Trọ Thanh Tâm AI OCR',
  ],
};
