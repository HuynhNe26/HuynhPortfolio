'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';

export type Language = 'en' | 'vi';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Nav
    'nav.home': 'Home',
    'nav.about': 'About Me',
    'nav.projects': 'Projects',
    'nav.experience': 'Experience',
    'nav.education': 'Education',
    'nav.contact': 'Contact',
    'nav.letsTalk': "Let's Talk",
    'nav.stack': 'Stack',
    'nav.cms': 'CMS Portal',
    'nav.status': 'Open for Client Projects',

    // Hero Showcase (Frame 1)
    'hero.role': 'Web Developer',
    'hero.badge': 'Available for Custom Web & Software Projects',
    'hero.subtitle': 'Full-Stack Software Engineer & System Architect',
    'hero.bio': 'Information Technology graduate from Vietnam Aviation Academy. Starting out with genuine passion for software engineering, I am eager to learn, sharpen my skills every day, and deliver reliable products built through disciplined processes and high ownership.',
    'hero.intro': 'Information Technology graduate from Vietnam Aviation Academy (GPA 3.1 / 4.0). Driven by curiosity, continuous learning, and a strong sense of responsibility to build clean, well-engineered full-stack web products.',
    'hero.viewProjects': 'View My Projects',
    'hero.contactMe': 'Contact Me',
    'hero.viewWork': 'View Featured Projects',
    'hero.getInTouch': 'Get in Touch',
    'hero.stats.gpa': 'GPA',
    'hero.stats.projects': 'Projects',
    'hero.stats.learning': 'Years learning',
    'hero.stats.passion': 'Passion',
    'hero.scrollHint': 'Scroll to explore',

    // Featured Projects (Frame 2)
    'featured.eyebrow': 'MY WORK',
    'featured.title': 'Featured Projects',
    'featured.subtitle': "A collection of projects I've built during my academic journey and personal learning, each with unique challenges and real-world impact.",
    'featured.role': 'Role',
    'featured.timeline': 'Timeline',
    'featured.techStack': 'Technologies',
    'featured.viewDetails': 'View Details',
    'featured.viewReport': 'View Report',
    'featured.visitProduct': 'Live Demo',
    'filter.all': 'All',
    'filter.realWorld': 'Real-World Projects',
    'filter.academic': 'Academic Capstones',
    'filter.webApp': 'Web Application',
    'filter.landing': 'Landing Page',
    'filter.ongoing': 'Ongoing',
    'featured.realWorld.eyebrow': 'PRODUCTION & CLIENT PROJECTS',
    'featured.realWorld.title': 'Real-World & Client Projects',
    'featured.realWorld.desc': 'Commercial client applications, marketing platforms, and live production software operating in the real world.',
    'featured.academic.eyebrow': 'ACADEMIC RESEARCH & CAPSTONES',
    'featured.academic.title': 'Technical Research & Capstone Systems',
    'featured.academic.desc': 'Complex engineering systems tackling high-concurrency event ticketing, live stage lighting production, and PropTech AI OCR.',
    'card.realWorldBadge': 'Real-World Project',

    // Bento Grid: About Me (Frame 4)
    'bento.about.eyebrow': 'ABOUT ME',
    'bento.about.heading1': 'Turning Ideas',
    'bento.about.heading2': 'Into Real Products',
    'bento.about.bio': "I'm Nguyen Hoang Huynh, an Information Technology graduate from Vietnam Aviation Academy. While stepping into the industry without prior corporate tenure, I bring deep passion for IT, an eagerness to learn and refine my craft, and high accountability for every product I build.",
    'bento.about.downloadCv': 'Download CV',
    'bento.badge.student': 'IT Graduate',
    'bento.badge.studentSub': 'Vietnam Aviation Academy',
    'bento.badge.passionate': 'Passionate about',
    'bento.badge.passionateSub': 'Web Development',

    // Bento Grid: Education & Certificates (Frame 5)
    'bento.edu.title': 'Education',
    'bento.cert.title': 'Certificates',
    'bento.more': 'More →',
    'bento.edu.school': 'Vietnam Aviation Academy',
    'bento.edu.major': 'Information Technology',
    'bento.edu.period': '2023 – 2026 (Graduated)',
    'bento.edu.gpa': 'GPA: 3.1/4.0',
    'bento.cert.name': 'TOEIC 550 - Listening & Reading',
    'bento.cert.issuer': 'Educational Testing Service',
    'bento.cert.date': 'October 2025',
    'bento.cert.score': 'Score: 550',

    // Bento Grid: Skills (Frame 6)
    'bento.skills.title': 'My Skills',
    'bento.skills.subtitle': 'Technologies I work with',
    'bento.skills.all': 'All',
    'bento.skills.frontend': 'Frontend',
    'bento.skills.backend': 'Backend',
    'bento.skills.database': 'Database',
    'bento.skills.tools': 'Tools & APIs',

    // Bento Grid: Contact (Frame 7)
    'bento.contact.eyebrow': 'GET IN TOUCH',
    'bento.contact.title': "Let's Build Something Amazing",
    'bento.contact.desc': 'Need a custom website, booking platform, digital invitation, or AI-powered web app? Share your idea and I will help you plan and build the right solution.',
    'bento.contact.replyNote': "Don't hesitate to reach out — I value every message and won't keep you waiting long!",
    'bento.contact.namePlaceholder': 'Your name',
    'bento.contact.emailPlaceholder': 'Your email',
    'bento.contact.msgPlaceholder': 'Your message',
    'bento.contact.sendBtn': 'Send Message',
    'bento.contact.sending': 'Sending...',
    'bento.contact.success': '✓ Message sent successfully! Thank you for reaching out.',

    // Case Study Detail (Frame 3)
    'case.back': '← Back to projects',
    'case.visitSite': 'Visit Website',
    'case.viewReport': 'View Report',
    'case.viewGithub': 'View on GitHub',
    'case.exploreArch': 'Explore Architecture',
    'case.role': 'My Role',
    'case.teamSize': 'Team Size',
    'case.solo': 'Solo Developer',
    'case.members': 'members',
    'case.time': 'Time',
    'case.status': 'Status',
    'case.inDev': 'In Development',
    'case.completed': 'Completed',
    'case.techsUsed': 'Technologies Used',
    'case.overview': 'Project Overview',
    'case.features': 'Key Features',

    // Storytelling & Pager
    'story.chaptersNav': '3D Story Chapters:',
    'story.prev': '← Previous Project',
    'story.next': 'Next Project →',
    'story.ctaEyebrow': 'READY TO COLLABORATE?',
    'story.ctaTitle': 'Let’s discuss what we can build together.',
    'story.ctaTalk': 'Start a Conversation ↗',
    'story.ctaMore': 'Explore More Work',

    // Projects Page (/projects)
    'projects.featuresTitle': 'Key Features',
    'projects.caseStudy': 'View Details',
    'projects.viewReport': 'View Report',
    'projects.liveSite': 'Live Demo',
    'projects.emptyTitle': 'No projects found',
    'projects.emptyDesc': 'Projects and case studies are being updated regularly.',
    'projectsPage.eyebrow': 'PRODUCTION SYSTEMS & CASE STUDIES',
    'projectsPage.title': 'Engineered for scale & resilience',
    'projectsPage.desc': 'Explore complete full-stack web applications, AI Agentic RAG implementations, and commercial web platforms engineered by Nguyen Hoang Huynh.',

    // About Page (/about)
    'aboutPage.eyebrow': 'PROFILE & BACKGROUND',
    'aboutPage.title': 'Engineering with precision & curiosity',
    'aboutPage.factsTitle': 'System Profile',
    'aboutPage.fullName': 'Full Name',
    'aboutPage.standing': 'Academic Standing',
    'aboutPage.standingVal': 'IT Graduate — Vietnam Aviation Academy',
    'aboutPage.institution': 'Institution',
    'aboutPage.institutionVal': 'Vietnam Aviation Academy',
    'aboutPage.gpa': 'Cumulative GPA',
    'aboutPage.english': 'English Credential',
    'aboutPage.englishVal': 'TOEIC 550 [ETS Certified]',
    'aboutPage.hometown': 'Location',
    'aboutPage.phone': 'Phone / Direct',
    'aboutPage.email': 'Email Address',

    // Contact Page (/contact)
    'contactPage.eyebrow': 'GET IN TOUCH',
    'contactPage.title': 'Let’s build something exceptional together.',
    'contactPage.desc': 'Need a custom website, booking system, digital invitation, or AI web application for your business? Share your requirements to discuss scope, timeline, and a tailored quote.',
    'contactPage.directChannel': 'Direct email:',
    'contactPage.phoneDirect': 'Direct Phone & WhatsApp:',
    'contactPage.formTitle': 'Send a Message',
    'contactPage.formSubtitle': "Fill in your details below and I'll get back to you promptly.",
    'contactPage.fieldName': 'Your name',
    'contactPage.fieldEmail': 'Email address',
    'contactPage.fieldMsg': 'What do you have in mind?',
    'contactPage.fieldSubmit': 'Send Message →',

    // Footer
    'footer.tagline': 'Engineered for performance, resilience, and visual craftsmanship.',
    'footer.rights': 'All rights reserved.',
    'footer.admin': 'Admin Console',
    'footer.top': 'Back to Top ↑',
    'footer.available': 'Available for custom websites, full-stack web applications & AI-powered client projects.',
  },
  vi: {
    // Nav
    'nav.home': 'Trang chủ',
    'nav.about': 'Về tôi',
    'nav.projects': 'Dự án',
    'nav.experience': 'Kinh nghiệm',
    'nav.education': 'Học vấn',
    'nav.contact': 'Liên hệ',
    'nav.letsTalk': 'Liên hệ ngay',
    'nav.stack': 'Kỹ năng',
    'nav.cms': 'Cổng CMS',
    'nav.status': 'Nhận dự án mới',

    // Hero Showcase (Frame 1)
    'hero.role': 'Lập trình viên Web',
    'hero.badge': 'Nhận thiết kế & lập trình Website theo yêu cầu',
    'hero.subtitle': 'Kỹ sư Phần mềm Full-Stack & Kiến trúc Hệ thống',
    'hero.bio': 'Tốt nghiệp ngành Công nghệ Thông tin tại Học viện Hàng không Việt Nam. Khởi đầu sự nghiệp với niềm đam mê lớn dành cho ngành IT, tôi luôn sẵn sàng học hỏi, không ngừng trau dồi kỹ năng để xây dựng các sản phẩm đúng quy trình và giàu tính trách nhiệm.',
    'hero.intro': 'Tốt nghiệp ngành Công nghệ Thông tin tại Học viện Hàng không Việt Nam (GPA 3.1 / 4.0). Dù mới bước vào nghề, tôi luôn giữ tinh thần cầu tiến, chủ động nâng cao chuyên môn và đặt trách nhiệm chất lượng sản phẩm lên hàng đầu.',
    'hero.viewProjects': 'Xem Dự án của tôi',
    'hero.contactMe': 'Liên hệ với tôi',
    'hero.viewWork': 'Xem Dự án Tiêu biểu',
    'hero.getInTouch': 'Liên hệ Hợp tác',
    'hero.stats.gpa': 'Điểm GPA',
    'hero.stats.projects': 'Dự án',
    'hero.stats.learning': 'Năm học hỏi',
    'hero.stats.passion': 'Đam mê',
    'hero.scrollHint': 'Cuộn để khám phá',

    // Featured Projects (Frame 2)
    'featured.eyebrow': 'DỰ ÁN CỦA TÔI',
    'featured.title': 'Dự án Nổi bật',
    'featured.subtitle': 'Tổng hợp các dự án tôi đã phát triển trong quá trình học đại học và tự nghiên cứu, mỗi dự án đều mang bài toán thực tế và ứng dụng công nghệ hiện đại.',
    'featured.role': 'Vai trò',
    'featured.timeline': 'Thời gian',
    'featured.techStack': 'Công nghệ',
    'featured.viewDetails': 'Xem chi tiết',
    'featured.viewReport': 'Xem báo cáo',
    'featured.visitProduct': 'Xem sản phẩm',
    'filter.all': 'Tất cả',
    'filter.realWorld': 'Dự án thực tế',
    'filter.academic': 'Đồ án Học thuật',
    'filter.webApp': 'Ứng dụng Web',
    'filter.landing': 'Trang đích Marketing',
    'filter.ongoing': 'Đang phát triển',
    'featured.realWorld.eyebrow': 'DỰ ÁN THỰC TẾ & KHÁCH HÀNG',
    'featured.realWorld.title': 'Dự án Triển khai Thực tế',
    'featured.realWorld.desc': 'Các sản phẩm số thương mại, trang đích khách hàng quốc tế và nền tảng dịch vụ đã triển khai chạy thực tế trên môi trường Production.',
    'featured.academic.eyebrow': 'ĐỒ ÁN HỌC THUẬT & NGHIÊN CỨU AI',
    'featured.academic.title': 'Đồ án Kỹ thuật & Nghiên cứu Chuyên sâu',
    'featured.academic.desc': 'Các hệ sinh thái phức tạp giải quyết bài toán lớn: đặt vé sự kiện AI Agentic RAG, điều phối ánh sáng sân khấu COLORBOX và quản lý phòng trọ AI OCR.',
    'card.realWorldBadge': 'Dự án thực tế',

    // Bento Grid: About Me (Frame 4)
    'bento.about.eyebrow': 'VỀ BẢN THÂN',
    'bento.about.heading1': 'Biến ý tưởng',
    'bento.about.heading2': 'Thành sản phẩm thực tế',
    'bento.about.bio': 'Tôi là Nguyễn Hoàng Huynh, vừa tốt nghiệp ngành Công nghệ Thông tin tại Học viện Hàng không Việt Nam. Dù chưa có kinh nghiệm làm việc tại doanh nghiệp, tôi luôn giữ ngọn lửa đam mê với ngành IT, tinh thần ham học hỏi, trau dồi kỹ năng mỗi ngày để tạo ra những sản phẩm chỉn chu, đúng quy trình và có trách nhiệm cao.',
    'bento.about.downloadCv': 'Tải xuống CV',
    'bento.badge.student': 'Đã tốt nghiệp',
    'bento.badge.studentSub': 'Cử nhân CNTT (VAA)',
    'bento.badge.passionate': 'Đam mê phát triển',
    'bento.badge.passionateSub': 'Lập trình Web',

    // Bento Grid: Education & Certificates (Frame 5)
    'bento.edu.title': 'Học vấn',
    'bento.cert.title': 'Chứng chỉ',
    'bento.more': 'Xem thêm →',
    'bento.edu.school': 'Học viện Hàng không Việt Nam',
    'bento.edu.major': 'Công nghệ Thông tin',
    'bento.edu.period': '2023 – 2026 (Đã tốt nghiệp)',
    'bento.edu.gpa': 'GPA: 3.1/4.0',
    'bento.cert.name': 'TOEIC 550 - Nghe & Đọc',
    'bento.cert.issuer': 'Tổ chức Khảo thí ETS Hoa Kỳ',
    'bento.cert.date': 'Tháng 10, 2025',
    'bento.cert.score': 'Điểm đạt: 550',

    // Bento Grid: Skills (Frame 6)
    'bento.skills.title': 'Kỹ năng chuyên môn',
    'bento.skills.subtitle': 'Công nghệ tôi sử dụng',
    'bento.skills.all': 'Tất cả',
    'bento.skills.frontend': 'Frontend',
    'bento.skills.backend': 'Backend',
    'bento.skills.database': 'Cơ sở dữ liệu',
    'bento.skills.tools': 'Công cụ & API',

    // Bento Grid: Contact (Frame 7)
    'bento.contact.eyebrow': 'LIÊN HỆ VỚI TÔI',
    'bento.contact.title': 'Cùng nhau xây dựng sản phẩm tuyệt vời',
    'bento.contact.desc': 'Bạn đang cần làm website, nền tảng đặt lịch, thiệp điện tử hay ứng dụng web tích hợp AI? Hãy để lại yêu cầu để tôi tư vấn giải pháp và báo giá phù hợp.',
    'bento.contact.replyNote': 'Đừng ngần ngại để lại lời nhắn — tôi luôn sẵn sàng lắng nghe và sẽ phản hồi bạn thật sớm!',
    'bento.contact.namePlaceholder': 'Họ và tên của bạn',
    'bento.contact.emailPlaceholder': 'Địa chỉ email của bạn',
    'bento.contact.msgPlaceholder': 'Nội dung tin nhắn...',
    'bento.contact.sendBtn': 'Gửi Tin Nhắn',
    'bento.contact.sending': 'Đang gửi...',
    'bento.contact.success': '✓ Tin nhắn đã được gửi thành công! Cảm ơn bạn đã liên hệ.',

    // Case Study Detail (Frame 3)
    'case.back': '← Quay lại danh sách dự án',
    'case.visitSite': 'Truy cập Website',
    'case.viewReport': 'Xem báo cáo',
    'case.viewGithub': 'Xem trên GitHub',
    'case.exploreArch': 'Khám phá Kiến trúc',
    'case.role': 'Vai trò của tôi',
    'case.teamSize': 'Quy mô nhóm',
    'case.solo': 'Lập trình viên độc lập',
    'case.members': 'thành viên',
    'case.time': 'Thời gian',
    'case.status': 'Trạng thái',
    'case.inDev': 'Đang phát triển',
    'case.completed': 'Đã hoàn thành',
    'case.techsUsed': 'Công nghệ sử dụng',
    'case.overview': 'Tổng quan dự án',
    'case.features': 'Tính năng cốt lõi',

    // Storytelling & Pager
    'story.chaptersNav': 'Các chương Kể chuyện 3D:',
    'story.prev': '← Dự án trước',
    'story.next': 'Dự án tiếp theo →',
    'story.ctaEyebrow': 'SẴN SÀNG HỢP TÁC?',
    'story.ctaTitle': 'Hãy cùng trao đổi những gì chúng ta có thể tạo nên.',
    'story.ctaTalk': 'Bắt đầu cuộc trò chuyện ↗',
    'story.ctaMore': 'Xem thêm các dự án khác',

    // Projects Page (/projects)
    'projects.featuresTitle': 'Tính năng nổi bật',
    'projects.caseStudy': 'Xem chi tiết',
    'projects.viewReport': 'Xem báo cáo',
    'projects.liveSite': 'Trang trực tiếp',
    'projects.emptyTitle': 'Chưa tìm thấy dự án',
    'projects.emptyDesc': 'Các dự án kỹ thuật và Case Study đang được cập nhật thường xuyên.',
    'projectsPage.eyebrow': 'HỆ THỐNG THỰC TẾ & BÀI HỌC KỸ THUẬT',
    'projectsPage.title': 'Thiết kế tối ưu cho Quy mô & Độ Tin cậy',
    'projectsPage.desc': 'Khám phá toàn bộ các ứng dụng web Full-Stack, hệ thống AI Agentic RAG và các nền tảng thương mại thực tế do Nguyễn Hoàng Huynh phát triển.',

    // About Page (/about)
    'aboutPage.eyebrow': 'HỒ SƠ & TIỂU SỬ KỸ THUẬT',
    'aboutPage.title': 'Kỹ thuật Chính xác, Hiệu năng & Đam mê Sáng tạo',
    'aboutPage.factsTitle': 'Thông tin Hệ thống',
    'aboutPage.fullName': 'Họ và Tên',
    'aboutPage.standing': 'Trình độ / Niên khóa',
    'aboutPage.standingVal': 'Đã tốt nghiệp CNTT (Khóa 2026)',
    'aboutPage.institution': 'Cơ sở đào tạo',
    'aboutPage.institutionVal': 'Học viện Hàng không Việt Nam',
    'aboutPage.gpa': 'GPA Tích lũy',
    'aboutPage.english': 'Chứng chỉ Ngoại ngữ',
    'aboutPage.englishVal': 'TOEIC 550 [Chứng nhận ETS]',
    'aboutPage.hometown': 'Địa điểm',
    'aboutPage.phone': 'Điện thoại trực tiếp',
    'aboutPage.email': 'Địa chỉ Email',

    // Contact Page (/contact)
    'contactPage.eyebrow': 'LIÊN HỆ VỚI TÔI',
    'contactPage.title': 'Cùng nhau xây dựng sản phẩm chất lượng vượt trội.',
    'contactPage.desc': 'Bạn đang cần thiết kế website, xây dựng phần mềm theo yêu cầu hay tích hợp AI cho sản phẩm kinh doanh? Hãy chia sẻ nhu cầu để cùng trao đổi giải pháp, tiến độ và báo giá.',
    'contactPage.directChannel': 'Email liên hệ trực tiếp:',
    'contactPage.phoneDirect': 'Điện thoại & Zalo trực tiếp:',
    'contactPage.formTitle': 'Gửi Tin Nhắn',
    'contactPage.formSubtitle': 'Điền thông tin của bạn vào bên dưới và tôi sẽ phản hồi sớm nhất.',
    'contactPage.fieldName': 'Họ và tên của bạn',
    'contactPage.fieldEmail': 'Địa chỉ email',
    'contactPage.fieldMsg': 'Bạn đang ấp ủ dự án hay ý tưởng gì?',
    'contactPage.fieldSubmit': 'Gửi Tin Nhắn →',

    // Footer
    'footer.tagline': 'Thiết kế tối ưu hiệu năng, độ tin cậy và trải nghiệm thị giác.',
    'footer.rights': 'Bảo lưu mọi quyền.',
    'footer.admin': 'Cổng Quản trị CMS',
    'footer.top': 'Lên Đầu trang ↑',
    'footer.available': 'Đang nhận thiết kế website, ứng dụng web Full-Stack & giải pháp tích hợp AI theo yêu cầu cho khách hàng.',
  },
};

const LanguageContext = createContext<LanguageContextType>({
  lang: 'vi',
  setLang: () => {},
  toggleLang: () => {},
  t: (key: string) => key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Default to 'vi' as requested by user, but restore preference if stored
  const [lang, setLangState] = useState<Language>('vi');
  const isTransitioningRef = useRef(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('portfolio_lang');
      if (stored === 'en' || stored === 'vi') {
        setLangState(stored);
        document.documentElement.lang = stored;
      } else {
        // Default to Vietnamese
        setLangState('vi');
        localStorage.setItem('portfolio_lang', 'vi');
        document.documentElement.lang = 'vi';
      }
    } catch {
      // ignore
    }
  }, []);

  const setLang = (newLang: Language) => {
    if (newLang === lang || isTransitioningRef.current) return;

    if (typeof window === 'undefined') {
      setLangState(newLang);
      return;
    }

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setLangState(newLang);
      try {
        localStorage.setItem('portfolio_lang', newLang);
        document.documentElement.lang = newLang;
      } catch {}
      return;
    }

    isTransitioningRef.current = true;
    const root = document.documentElement;

    // Phase 1: Tear / rip old letters into puzzle shards (220ms)
    root.setAttribute('data-lang-shred', 'tearing');

    setTimeout(() => {
      // Phase 2: Synchronously flush React state and assemble new letters from puzzle shards
      flushSync(() => {
        setLangState(newLang);
        try {
          localStorage.setItem('portfolio_lang', newLang);
          root.lang = newLang;
        } catch {}
      });

      root.setAttribute('data-lang-shred', 'assembling');

      // Phase 3: Cleanup and settle into idle state after 360ms
      setTimeout(() => {
        root.removeAttribute('data-lang-shred');
        isTransitioningRef.current = false;
      }, 360);
    }, 220);
  };

  const toggleLang = () => {
    setLang(lang === 'vi' ? 'en' : 'vi');
  };

  const t = (key: string): string => {
    return translations[lang]?.[key] || translations.vi[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
