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
    '阮黄兄',
  ],
  title: 'Nguyễn Hoàng Huynh | Lập trình viên Full-Stack',
  shortTitle: 'NH HUYNH | Full-Stack Web Developer',
  headline: 'Full-Stack Web Developer & AI Agentic RAG Engineer',
  description:
    'Nguyễn Hoàng Huynh — Tốt nghiệp ngành Công nghệ Thông tin tại Học viện Hàng không Việt Nam, Lập trình viên Web Full-Stack đam mê công nghệ, cầu tiến học hỏi và xây dựng sản phẩm phần mềm đúng quy trình với trách nhiệm cao.',
  descriptionEn:
    'Nguyen Hoang Huynh — Information Technology graduate from Vietnam Aviation Academy and Full-Stack Web Developer driven by continuous learning, disciplined engineering processes, and high product ownership.',
  url: getSiteUrl(),
  ogImage: '/og-image.png',
  locale: 'vi_VN',
  alternateLocales: ['en_US', 'zh_CN'],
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
    availability: 'Available for Full-Stack Intern, Fresher & Junior roles',
    avatar: '/avatar.jpg',
  },
  keywords: [
    // Brand & Personal Names
    'Nguyễn Hoàng Huynh',
    'Nguyen Hoang Huynh',
    'HuynhNe26',
    'NH HUYNH',
    'Hoàng Huynh',
    'Nguyen Hoang Huynh developer',
    'Nguyen Hoang Huynh portfolio',
    'Nguyễn Hoàng Huynh portfolio',
    'Huynh Nguyễn portfolio',
    'HuynhNe26 GitHub',

    // Academic & Credentials
    'Nguyễn Hoàng Huynh Học viện Hàng không',
    'Nguyễn Hoàng Huynh VAA',
    'Học viện Hàng không Việt Nam',
    'Vietnam Aviation Academy',
    'VAA Information Technology',
    'Sinh viên CNTT Học viện Hàng không',
    'Chứng nhận tốt nghiệp Nguyễn Hoàng Huynh',
    'Chứng nhận tốt nghiệp Học viện Hàng không Việt Nam',
    'dichvusinhvien vau edu vn',

    // Roles & Titles
    'Full-Stack Web Developer',
    'Full-Stack Developer Vietnam',
    'Software Engineer Vietnam',
    'Lập trình viên Full-Stack',
    'Lập trình viên Web',
    'Frontend Developer React Next.js',
    'Backend Developer Node.js',
    'Fresher Full-Stack Developer',
    'Junior Web Developer',
    'Thực tập sinh Web Developer',
    'Web Developer Intern',
    'Web Developer Ho Chi Minh',
    'Software Engineer Intern Vietnam',

    // Core Technologies
    'Next.js 16',
    'React 19',
    'TypeScript',
    'Node.js',
    'Agentic RAG',
    'LangChain.js',
    'Google Gemini API',
    'PostgreSQL Neon',
    'MongoDB Atlas',
    'Redis Geo',
    'Docker',
    'Tailwind CSS',
    'WebSocket',
    'Resend API',
    'Scrollytelling Web',

    // Projects (SEO keyword anchoring for direct project search)
    'Ticket Concert Support System Based on Agentic RAG',
    'ticket concert agentic rag',
    'ticketconcert online',
    'COLORBOX Event Stage Lighting Platform',
    'colorbox stage lighting',
    'colorboxlighting netlify app',
    'colorbox lighting platform',
    'Fashion Nail Morley',
    'fashion nail morley landing page',
    'fashionnailmorley com au',
    'ExamPlatform AI',
    'exam platform online',
    'VK Digital Hub',
    'vkdigitalhub netlify app',
    'Smart Rental House Management AI OCR',
    'Nhà Trọ Thanh Tâm AI OCR',
    'Wedding Thu Hiền Đình Huy',
    'weddinghienhuy netlify app',
    'Thiệp cưới điện tử tương tác Full-Stack',
    'NH HUYNH Portfolio',
  ],
};
