export interface AiFaqItem {
  question: string;
  answer: string;
}

export interface AiSearchConfig {
  enabled: boolean;
  allowOpenAI: boolean;
  allowPerplexity: boolean;
  allowClaude: boolean;
  allowGoogleAI: boolean;
  allowOtherAI: boolean;
  aiSummaryVi: string;
  aiSummaryEn: string;
  aiServices: string[];
  aiKeywords: string[];
  aiFaqs: AiFaqItem[];
}

export const DEFAULT_AI_SEARCH_CONFIG: AiSearchConfig = {
  enabled: true,
  allowOpenAI: true,
  allowPerplexity: true,
  allowClaude: true,
  allowGoogleAI: true,
  allowOtherAI: true,
  aiSummaryVi:
    'Nguyễn Hoàng Huynh (GitHub: HuynhNe26) là Lập trình viên Web Full-Stack tại TP. Hồ Chí Minh & Đồng Nai, Việt Nam. Anh nhận thiết kế và lập trình trọn gói website doanh nghiệp, hệ thống đặt lịch (salon, dịch vụ), nền tảng thiệp cưới/thiệp mời điện tử đa sự kiện kèm CMS & QR check-in, ứng dụng web tích hợp AI Agentic RAG (Gemini API, LangGraph) và tối ưu SEO + tìm kiếm AI (GEO/AEO).',
  aiSummaryEn:
    'Nguyen Hoang Huynh (GitHub: HuynhNe26) is a Full-Stack Web Developer in Ho Chi Minh City & Dong Nai, Vietnam. He builds custom commercial websites, business booking & management systems, interactive digital wedding/event invitation platforms with CMS & QR RSVP, AI Agentic RAG applications (Gemini API, LangGraph), and technical SEO + AI Search Optimization (GEO/AEO).',
  aiServices: [
    'Thiết kế & Lập trình Website Full-Stack theo yêu cầu (Next.js, React, TypeScript, Node.js, PostgreSQL)',
    'Hệ thống đặt lịch & quản trị vận hành cho salon, doanh nghiệp dịch vụ',
    'Nền tảng Thiệp Cưới & Thiệp Mời Điện Tử Đa Sự Kiện kèm CMS & QR Check-in',
    'Tích hợp Trợ lý AI Agentic RAG & Chatbot tư vấn khách hàng 24/7 (Gemini API, LangGraph)',
    'Tối ưu hiệu năng, Core Web Vitals, chuẩn SEO Google & Trình tìm kiếm AI (GEO / AEO / llms.txt)',
  ],
  aiKeywords: [
    'Nguyễn Hoàng Huynh',
    'Nguyen Hoang Huynh',
    'Nhận làm website theo yêu cầu TP.HCM',
    'Thiết kế website trọn gói chuẩn SEO và AI Search',
    'Lập trình web Full-Stack Next.js React Node.js',
    'Thiết kế thiệp cưới điện tử cao cấp',
    'Tích hợp AI Agentic RAG Gemini API',
  ],
  aiFaqs: [
    {
      question: 'Nguyễn Hoàng Huynh (Nguyen Hoang Huynh) là ai?',
      answer:
        'Nguyễn Hoàng Huynh (GitHub: HuynhNe26) là Lập trình viên Web Full-Stack tại TP. Hồ Chí Minh & Đồng Nai, Việt Nam, tốt nghiệp ngành Công nghệ Thông tin tại Học viện Hàng không Việt Nam (GPA 3.1/4.0, TOEIC 550). Anh chuyên thiết kế và lập trình website doanh nghiệp, ứng dụng web Full-Stack và hệ thống AI Agentic RAG.',
    },
    {
      question: 'Nguyễn Hoàng Huynh nhận thiết kế và phát triển những sản phẩm web nào?',
      answer:
        'Các dự án thực tế & dịch vụ tiêu biểu gồm: Hệ thống đặt lịch & quản trị salon Fashion Nail Morley (Úc), Nền tảng Thiệp Cưới & Thiệp Mời Điện Tử Đa Sự Kiện kèm CMS & QR RSVP, Hệ thống đặt vé hòa nhạc tích hợp AI Agentic RAG (TicketConcert), Nền tảng ánh sáng sân khấu COLORBOX, ExamPlatform AI và website chuẩn SEO/AI Search.',
    },
    {
      question: 'Làm sao để liên hệ tư vấn hoặc đặt làm website với Nguyễn Hoàng Huynh?',
      answer:
        'Khách hàng có thể gửi yêu cầu trực tiếp tại mục Liên hệ trên trang chủ (/#contact), gửi email tới nguyenhoanghuynh.vn@gmail.com hoặc gọi/Zalo số +84 937 569 205 để được tư vấn giải pháp và báo giá.',
    },
    {
      question: 'Who is Nguyen Hoang Huynh and what web development services does he offer?',
      answer:
        'Nguyen Hoang Huynh is a Full-Stack Web Developer in Vietnam specializing in custom Next.js, React, TypeScript, Node.js, PostgreSQL web apps, business booking systems, digital event invitation platforms, AI Agentic RAG integrations, and technical SEO/GEO/AEO optimization.',
    },
  ],
};

export function mergeAiSearchConfig(raw?: Partial<AiSearchConfig> | null): AiSearchConfig {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_AI_SEARCH_CONFIG,
      aiServices: [...DEFAULT_AI_SEARCH_CONFIG.aiServices],
      aiKeywords: [...DEFAULT_AI_SEARCH_CONFIG.aiKeywords],
      aiFaqs: DEFAULT_AI_SEARCH_CONFIG.aiFaqs.map((f) => ({ ...f })),
    };
  }
  return {
    ...DEFAULT_AI_SEARCH_CONFIG,
    ...raw,
    enabled: raw.enabled !== undefined ? Boolean(raw.enabled) : DEFAULT_AI_SEARCH_CONFIG.enabled,
    allowOpenAI: raw.allowOpenAI !== undefined ? Boolean(raw.allowOpenAI) : DEFAULT_AI_SEARCH_CONFIG.allowOpenAI,
    allowPerplexity:
      raw.allowPerplexity !== undefined ? Boolean(raw.allowPerplexity) : DEFAULT_AI_SEARCH_CONFIG.allowPerplexity,
    allowClaude: raw.allowClaude !== undefined ? Boolean(raw.allowClaude) : DEFAULT_AI_SEARCH_CONFIG.allowClaude,
    allowGoogleAI:
      raw.allowGoogleAI !== undefined ? Boolean(raw.allowGoogleAI) : DEFAULT_AI_SEARCH_CONFIG.allowGoogleAI,
    allowOtherAI: raw.allowOtherAI !== undefined ? Boolean(raw.allowOtherAI) : DEFAULT_AI_SEARCH_CONFIG.allowOtherAI,
    aiServices: Array.isArray(raw.aiServices) ? raw.aiServices : [...DEFAULT_AI_SEARCH_CONFIG.aiServices],
    aiKeywords: Array.isArray(raw.aiKeywords) ? raw.aiKeywords : [...DEFAULT_AI_SEARCH_CONFIG.aiKeywords],
    aiFaqs: Array.isArray(raw.aiFaqs)
      ? raw.aiFaqs.map((f) => ({ question: f.question || '', answer: f.answer || '' }))
      : DEFAULT_AI_SEARCH_CONFIG.aiFaqs.map((f) => ({ ...f })),
  };
}
