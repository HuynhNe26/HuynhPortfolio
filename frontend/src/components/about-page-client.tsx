'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Profile } from '@/lib/types';
import { profileCopy } from '@/lib/profile-copy';
import { useLanguage } from '@/context/language-context';

interface AboutPageClientProps {
  profile: Profile;
}

export function AboutPageClient({ profile }: AboutPageClientProps) {
  const { lang } = useLanguage();
  const vi = lang === 'vi';

  const copy = profileCopy(profile, lang);
  const displayName = copy.name;

  return (
    <main id="main-content" className="container section about-standalone-page">
      {/* 1. HERO HEADER INTRO */}
      <div className="about-hero-intro about-hero-intro--single">
        <div className="about-hero-main">
          <p className="eyebrow">
            {lang === 'vi'
              ? 'HỒ SƠ & TIỂU SỬ KỸ THUẬT'
              : 'ENGINEERING PROFILE & BACKGROUND'}
          </p>
          <h1>
            {copy.headline}
            {!/[.!?…]$/.test(copy.headline) && <span className="brand-dot">.</span>}
          </h1>
          <p className="lead-text">
            {copy.introduction}
          </p>
        </div>
      </div>

      <div className="about-grid">
        {/* 2. LEFT SIDEBAR: EXECUTIVE PROFILE CARD */}
        <aside className="about-profile-card">
          <div className="pro-portrait-container" role="img" aria-label={`Portrait of ${displayName}`}>
            <div className="pro-portrait-frame">
              <Image
                src={profile.avatarUrl || '/avatar.jpg'}
                alt={displayName}
                fill
                sizes="(max-width: 768px) 100vw, 360px"
                className="pro-portrait-img"
                unoptimized
                priority
              />
            </div>
          </div>

          <div className="profile-quick-facts">
            <h3>
              {lang === 'vi'
                ? 'Hồ sơ Cá nhân'
                : 'Personal Dossier'}
            </h3>
            <ul className="fact-list">
              <li>
                <span className="fact-label">
                  {lang === 'vi' ? 'Họ và Tên' : 'Full Name'}
                </span>
                <span className="fact-value">{displayName}</span>
              </li>
              <li>
                <span className="fact-label">
                  {lang === 'vi' ? 'Chuyên môn' : 'Role'}
                </span>
                <span className="fact-value">
                  {copy.title}
                </span>
              </li>
              {copy.dateOfBirth && (
                <li>
                  <span className="fact-label">{vi ? 'Ngày sinh' : 'Date of Birth'}</span>
                  <span className="fact-value">{copy.dateOfBirth}</span>
                </li>
              )}
              {copy.hometown && (
                <li>
                  <span className="fact-label">{vi ? 'Quê quán' : 'Hometown'}</span>
                  <span className="fact-value">{copy.hometown}</span>
                </li>
              )}
              <li>
                <span className="fact-label">Email</span>
                <a href={`mailto:${profile.email}`} className="fact-value fact-link">
                  {profile.email}
                </a>
              </li>
              <li>
                <span className="fact-label">
                  {lang === 'vi' ? 'Điện thoại' : 'Phone'}
                </span>
                <a href={`tel:${profile.phone.replace(/\s+/g, '')}`} className="fact-value fact-link">
                  {profile.phone}
                </a>
              </li>
            </ul>

            <div className="profile-actions">
              <Link href="/#contact" className="button button-pro-primary full-width">
                <span>
                  {lang === 'vi' ? 'Liên hệ Hợp tác' : 'Get in Touch'}
                </span>
                <span aria-hidden="true">↗</span>
              </Link>
              {copy.resumeUrl && (
                <a href={copy.resumeUrl} download className="button button-pro-secondary full-width">
                  <span>{vi ? 'Tải xuống CV' : 'Download Resume'}</span>
                  <span aria-hidden="true">↓</span>
                </a>
              )}
            </div>
          </div>
        </aside>

        {/* 3. RIGHT MAIN CONTENT: DETAILED CHAPTERS */}
        <div className="about-details">
          {/* CHAPTER 01: BIOGRAPHY & VISION */}
          <section className="about-narrative">
            <p className="eyebrow">
              {lang === 'vi'
                ? '01 / TIỂU SỬ & ĐỊNH HƯỚNG NGHỀ NGHIỆP'
                : '01 / BIOGRAPHY & CAREER OUTLOOK'}
            </p>
            <h2>
              {lang === 'vi'
                ? 'Kết nối mã nguồn sạch với trải nghiệm người dùng thực tế.'
                : 'Connecting clean architecture with human interaction.'}
            </h2>
            <div className="prose-text">
              <p className="preserve-lines">{copy.biography}</p>
            </div>
          </section>

          {/* CHAPTER 02: CORE ENGINEERING VALUES & WORK ETHIC */}
          <section className="about-section-block">
            <p className="eyebrow">
              {lang === 'vi'
                ? '02 / TRIẾT LÝ & NGUYÊN TẮC LÀM VIỆC'
                : '02 / CORE VALUES & WORK ETHICS'}
            </p>
            <h2>
              {lang === 'vi'
                ? 'Nguyên tắc Kỹ thuật Xây dựng Sản phẩm'
                : 'Engineering Principles & Standards'}
            </h2>
            <div className="about-values-grid">
              <div className="about-value-card">
                <div className="value-icon-box">💎</div>
                <h4>{lang === 'vi' ? 'Mã nguồn Sạch & Dễ Bảo trì' : 'Clean & Maintainable Code'}</h4>
                <p>
                  {lang === 'vi'
                    ? 'Tuân thủ các nguyên tắc thiết kế SOLID, DRY, tổ chức cấu trúc module hóa rõ ràng, tự tài liệu hóa và kiểm soát type an toàn tuyệt đối với TypeScript.'
                    : 'Adhering to SOLID and DRY paradigms with modular boundaries, self-documenting naming, and 100% strict TypeScript types.'}
                </p>
              </div>

              <div className="about-value-card">
                <div className="value-icon-box">⚡</div>
                <h4>
                  {lang === 'vi'
                    ? 'Tối ưu Hiệu năng, SEO & Tìm kiếm AI (GEO/AEO)'
                    : 'Performance, SEO & AI Search (GEO/AEO)'}
                </h4>
                <p>
                  {lang === 'vi'
                    ? 'Đảm bảo tốc độ tải trang dưới 1 giây, tối ưu Core Web Vitals, SSR/SSG thông minh, dữ liệu cấu trúc JSON-LD chuyên sâu và chuẩn llms.txt giúp cả Google lẫn các trình tìm kiếm AI (ChatGPT, Perplexity, Gemini) dễ dàng nhận diện và trích dẫn.'
                    : 'Sub-second load times, Core Web Vitals, smart SSR/SSG, rich Schema.org JSON-LD entity graphs, and llms.txt indexing so both Google and AI search engines (ChatGPT, Perplexity, Gemini) accurately discover and cite your product.'}
                </p>
              </div>

              <div className="about-value-card">
                <div className="value-icon-box">🤖</div>
                <h4>{lang === 'vi' ? 'Ứng dụng AI & Đổi mới Thực tiễn' : 'AI-Driven & Innovation'}</h4>
                <p>
                  {lang === 'vi'
                    ? 'Chủ động đón đầu và tích hợp các mô hình AI Agentic, Gemini API, RAG và tự động hóa để tăng tốc hiệu suất làm việc và giải quyết bài toán phức tạp.'
                    : 'Proactively leveraging AI Agentic workflows, Gemini API, and RAG architectures to accelerate throughput and solve real problems.'}
                </p>
              </div>

              <div className="about-value-card">
                <div className="value-icon-box">🎯</div>
                <h4>{lang === 'vi' ? 'Lấy Trải nghiệm làm Trọng tâm' : 'User Experience Centric'}</h4>
                <p>
                  {lang === 'vi'
                    ? 'Chăm chút tỉ mỉ từng chi tiết giao diện, khả năng phản hồi mượt mà trên mọi thiết bị và hỗ trợ hoàn hảo cả 2 chế độ Sáng / Tối bằng tiếng Việt và tiếng Anh.'
                    : 'Obsessing over micro-interactions, responsive touch targets, smooth transitions, and seamless Light/Dark themes in Vietnamese and English.'}
                </p>
              </div>
            </div>
          </section>

          {/* 4. BOTTOM CALL-TO-ACTION BANNER */}
          <div className="about-bottom-cta">
            <div className="about-cta-content">
              <h3>
                {lang === 'vi'
                  ? 'Bạn đang cần thiết kế website hoặc phát triển phần mềm theo yêu cầu?'
                  : 'Looking to build a custom website or web application?'}
              </h3>
              <p>
                {lang === 'vi'
                  ? 'Tôi nhận tư vấn, thiết kế và lập trình trọn gói website doanh nghiệp, hệ thống đặt lịch, thiệp điện tử, ứng dụng web tích hợp AI và tối ưu SEO/AI Search cho khách hàng.'
                  : 'I partner with clients and businesses to design and ship custom websites, booking platforms, digital invitations, AI-powered web apps, and SEO/AI-ready digital products.'}
              </p>
            </div>
            <div className="about-cta-buttons">
              <Link href="/#contact" className="button button-pro-primary">
                <span>{lang === 'vi' ? 'Liên hệ tư vấn' : 'Start a Project'}</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link href="/#projects" className="button button-pro-secondary">
                <span>{lang === 'vi' ? 'Xem các dự án' : 'View Projects'}</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
