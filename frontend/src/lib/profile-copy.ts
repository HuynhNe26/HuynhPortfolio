import type { Language } from '@/context/language-context';
import { defaultProfile, type Profile, type ProfileCopy } from '@/lib/types';

// The old SQL installer seeded English text in the only available profile.
// Match exact seed values only. Never guess the language of someone's edits.
const originalEnglish = {
  title: 'Full-Stack Web Developer',
  headline: 'Full-Stack Web Developer — Crafting Thoughtful Digital Products',
  introduction: 'I am a passionate Information Technology student and Full-Stack Web Developer who enjoys transforming creative ideas into functional, scalable, and user-friendly digital products.',
  biography: 'Currently in my third year of Information Technology at Vietnam Aviation Academy (GPA 3.1/4.0), I continuously explore modern web technologies, backend engineering, database design, authentication, API integrations, and practical software architecture. Through academic projects, collaborative development, and real-world website implementations, I aim to strengthen my engineering skills and build meaningful digital experiences.',
  dateOfBirth: 'August 26, 2005',
  hometown: 'Đồng Nai City, Vietnam',
  location: 'Đồng Nai & Ho Chi Minh City, Vietnam',
  availability: 'Available for Full-Stack Developer Intern, Fresher & Junior roles',
};

const originalVietnamese: typeof originalEnglish = {
  title: defaultProfile.title,
  headline: 'Lập trình viên Web Full-Stack — Xây dựng sản phẩm số chỉn chu',
  introduction: 'Tôi là sinh viên Công nghệ Thông tin và lập trình viên Web Full-Stack. Tôi thích biến những ý tưởng sáng tạo thành sản phẩm số hữu ích, dễ dùng và có khả năng mở rộng.',
  biography: 'Tôi đang học năm ba ngành Công nghệ Thông tin tại Học viện Hàng không Việt Nam (GPA 3.1/4.0). Tôi tìm hiểu các công nghệ web hiện đại, lập trình backend, thiết kế cơ sở dữ liệu, xác thực người dùng, tích hợp API và kiến trúc phần mềm. Qua các đồ án, dự án nhóm và quá trình triển khai website thực tế, tôi rèn luyện kỹ năng kỹ thuật và xây dựng những sản phẩm có ích cho người dùng.',
  dateOfBirth: defaultProfile.dateOfBirth,
  hometown: defaultProfile.hometown,
  location: defaultProfile.location,
  availability: 'Đang nhận thiết kế & lập trình website, ứng dụng web Full-Stack theo yêu cầu cho khách hàng',
};

// Use the existing English About copy for profiles without an English edition.
const englishDefaults = {
  title: 'Full-Stack Web Developer',
  headline: 'Passion for Craft, Disciplined Process & High Ownership',
  introduction: 'Information Technology graduate from Vietnam Aviation Academy. Starting out without prior corporate tenure, I bring a deep passion for software engineering, an eagerness to learn and sharpen my craft every day, and high accountability to deliver clean, process-driven digital products.',
  biography: 'I am an Information Technology graduate from Vietnam Aviation Academy (GPA 3.1/4.0). Starting out without prior corporate tenure, I built my engineering foundation by researching deeply and shipping end-to-end web applications — from requirements analysis and database modeling through backend/frontend development, testing, and cloud deployment.\n\nTo me, passion for IT goes hand in hand with humility and engineering discipline. I am always ready to listen, learn fast, and sharpen my technical knowledge to build maintainable software that follows rigorous development processes with high personal accountability.',
  hometown: 'Dong Nai, Vietnam',
  location: 'Dong Nai & Ho Chi Minh City, Vietnam',
  availability: 'Available for custom websites, full-stack web apps & client projects',
};

export function profileName(name: string, lang: Language, englishName?: string) {
  const display = name?.trim() || defaultProfile.name;
  if (lang === 'vi') return display;
  return englishName?.trim() || (display === defaultProfile.name ? 'Nguyen Hoang Huynh' : display);
}

export function profileCopy(profile: Profile, lang: Language): ProfileCopy {
  const en = profile.translations?.en;
  const value = (key: keyof typeof originalEnglish) => {
    const existing = profile[key] ?? '';
    if (lang === 'vi' && existing === originalEnglish[key]) {
      return originalVietnamese[key];
    }
    if (!en && existing === originalEnglish[key]) {
      return key === 'availability' ? englishDefaults.availability : existing;
    }
    if (lang === 'vi') return existing;
    // Keep custom content when upgrading a single-language profile.
    if (en?.[key] !== undefined) return en[key];
    return key !== 'dateOfBirth' && existing === defaultProfile[key] ? englishDefaults[key] : existing;
  };

  return {
    name: profileName(profile.name, lang, en?.name),
    title: value('title'),
    headline: value('headline'),
    introduction: value('introduction'),
    biography: value('biography'),
    dateOfBirth: value('dateOfBirth'),
    hometown: value('hometown'),
    location: value('location'),
    availability: value('availability'),
    resumeUrl: (lang === 'en' ? en?.resumeUrl : undefined) ?? profile.resumeUrl ?? '',
  };
}
