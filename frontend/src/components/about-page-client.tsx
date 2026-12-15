'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Profile } from '@/lib/types';
import { profileName, profileText } from '@/lib/profile-copy';
import { TechBadge } from '@/components/tech-icon';
import { useLanguage } from '@/context/language-context';
import { ProfileCredentials, useCredentials } from '@/components/profile-credentials';
import { getVisibleSkills } from '@/lib/profile-content';

interface AboutPageClientProps {
  profile: Profile;
}

export function AboutPageClient({ profile }: AboutPageClientProps) {
  const { lang } = useLanguage();
  const credentials = useCredentials(profile);
  const school = credentials.education[0];
  const certificate = credentials.certificates[0];
  const groups = getVisibleSkills(profile);
  const vi = lang === 'vi';

  const displayName = profileName(profile.name, lang);

  return (
    <main id="main-content" className="container section about-standalone-page">
      {/* 1. HERO HEADER INTRO WITH EXECUTIVE SNAPSHOT */}
      <div className="about-hero-intro">
        <div className="about-hero-main">
          <p className="eyebrow">
            {lang === 'vi'
              ? 'HỒ SƠ & TIỂU SỬ KỸ THUẬT'
              : 'ENGINEERING PROFILE & BACKGROUND'}
          </p>
          <h1>
            {profileText(profile, 'headline') || (lang === 'vi'
              ? 'Đam mê Công nghệ, Tư duy Đúng Quy trình & Trách nhiệm Cao'
              : 'Passion for Craft, Disciplined Process & High Ownership')}
            <span className="brand-dot">.</span>
          </h1>
          <p className="lead-text">
            {profileText(profile, 'introduction') || (vi
              ? 'Tốt nghiệp ngành Công nghệ Thông tin tại Học viện Hàng không Việt Nam. Dù chưa có kinh nghiệm làm việc thực tế tại doanh nghiệp, tôi mang theo niềm đam mê lớn với ngành IT, tinh thần luôn sẵn sàng học hỏi, chủ động trau dồi kỹ năng và cam kết xây dựng từng sản phẩm chỉn chu, đúng quy trình với tinh thần trách nhiệm cao nhất.'
              : 'Information Technology graduate from Vietnam Aviation Academy. Starting out without prior corporate tenure, I bring a deep passion for software engineering, an eagerness to learn and sharpen my craft every day, and high accountability to deliver clean, process-driven digital products.')}
          </p>
        </div>

        {/* RIGHT COLUMN: EXECUTIVE SNAPSHOT WIDGET */}
        <aside className="about-hero-snapshot" aria-label="Executive Engineering Snapshot">
          <div className="snapshot-card-header">
            <span className="snapshot-tag">
              <span className="status-dot live" />
              <span className="hh-lang-text">
                {lang === 'vi' ? 'Tổng quan Kỹ thuật' : 'Technical Snapshot'}
              </span>
            </span>
            <span className="snapshot-location">
              <span aria-hidden="true">📍 </span>
              <span className="hh-lang-text">
                {profileText(profile, 'location') || (lang === 'vi' ? 'TP.HCM & Đồng Nai' : 'HCMC & Dong Nai')}
              </span>
            </span>
          </div>

          <div className="snapshot-metrics-grid">
            {school && (
              <div className="snapshot-metric-item">
                <span className="metric-icon" aria-hidden="true">🎓</span>
                <div className="metric-content">
                  <span className="metric-value">{school.gpa ? `GPA ${school.gpa}` : (vi ? 'Học vấn' : 'Education')}</span>
                  <span className="metric-label">{school.institution}</span>
                  <span className="metric-sub">{[school.major, school.period].filter(Boolean).join(' · ')}</span>
                </div>
              </div>
            )}
            {certificate && (
              <div className="snapshot-metric-item">
                <span className="metric-icon" aria-hidden="true">📜</span>
                <div className="metric-content">
                  <span className="metric-value">{certificate.score || (vi ? 'Chứng chỉ' : 'Certificate')}</span>
                  <span className="metric-label">{certificate.name}</span>
                  <span className="metric-sub">{[certificate.issuer, certificate.issueDate].filter(Boolean).join(' · ')}</span>
                </div>
              </div>
            )}
            {groups.slice(0, 2).map(group => (
              <div className="snapshot-metric-item" key={group.id}>
                <span className="metric-icon" aria-hidden="true">⚡</span>
                <div className="metric-content">
                  <span className="metric-value">{group[lang]}</span>
                  <span className="metric-label">{group.names.slice(0, 2).join(' · ')}</span>
                  <span className="metric-sub">{group.names.slice(2, 5).join(', ')}</span>
                </div>
              </div>
            ))}
          </div>

          {profileText(profile, 'availability') && (
            <div className="snapshot-footer">
              <span className="snapshot-status-pill">
                <span className="status-dot live" />
                <span className="hh-lang-text">{profileText(profile, 'availability')}</span>
              </span>
            </div>
          )}
        </aside>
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
                  {profileText(profile, 'title') || (lang === 'vi' ? 'Lập trình viên Web Full-Stack' : 'Full-Stack Web Developer')}
                </span>
              </li>
              <li>
                <span className="fact-label">
                  {lang === 'vi' ? 'Ngày sinh' : 'Date of Birth'}
                </span>
                <span className="fact-value">{profileText(profile, 'dateOfBirth') || '26/08/2005'}</span>
              </li>
              <li>
                <span className="fact-label">
                  {lang === 'vi' ? 'Quê quán' : 'Hometown'}
                </span>
                <span className="fact-value">
                  {profileText(profile, 'hometown') || (lang === 'vi' ? 'Đồng Nai, Việt Nam' : 'Dong Nai, Vietnam')}
                </span>
              </li>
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
              <Link href="/contact" className="button button-pro-primary full-width">
                <span>
                  {lang === 'vi' ? 'Liên hệ Hợp tác' : 'Get in Touch'}
                </span>
                <span aria-hidden="true">↗</span>
              </Link>
              <a
                href={profile.resumeUrl || '/cv/Nguyen-Hoang-Huynh-CV.pdf'}
                download
                className="button button-pro-secondary full-width"
              >
                <span>
                  {lang === 'vi' ? 'Tải xuống CV' : 'Download Resume'}
                </span>
                <span aria-hidden="true">↓</span>
              </a>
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
              {profileText(profile, 'biography') ? (
                <p className="preserve-lines">{profile.biography}</p>
              ) : (
                <>
                  <p>
                    {vi
                      ? 'Tôi đã tốt nghiệp ngành Công nghệ Thông tin tại Học viện Hàng không Việt Nam (GPA 3.1/4.0). Xuất phát điểm là người mới ra trường chưa có kinh nghiệm làm việc thực tế tại doanh nghiệp, tôi chọn cách tự rèn luyện năng lực cốt lõi qua việc trực tiếp thiết kế và hoàn thiện trọn vẹn nhiều dự án web từ phân tích bài toán, xây dựng cơ sở dữ liệu, phát triển Backend – Frontend đến kiểm thử và triển khai thực tế.'
                      : 'I am an Information Technology graduate from Vietnam Aviation Academy (GPA 3.1/4.0). Starting out without prior corporate tenure, I built my engineering foundation by researching deeply and shipping end-to-end web applications — from requirements analysis and database modeling through backend/frontend development, testing, and cloud deployment.'}
                  </p>
                  <p>
                    {lang === 'vi'
                      ? 'Với tôi, niềm đam mê dành cho ngành IT luôn đi cùng sự cầu thị và kỷ luật nghề nghiệp. Tôi luôn sẵn sàng lắng nghe, không ngừng học hỏi để trau dồi kỹ năng, nâng cao kiến thức chuyên môn nhằm tạo ra các sản phẩm phần mềm bám sát quy trình chuẩn mực, dễ bảo trì và đặt tinh thần trách nhiệm lên hàng đầu.'
                      : 'To me, passion for IT goes hand in hand with humility and engineering discipline. I am always ready to listen, learn fast, and sharpen my technical knowledge to build maintainable software that follows rigorous development processes with high personal accountability.'}
                  </p>
                </>
              )}
            </div>
          </section>

          <ProfileCredentials {...credentials} detailed />

          {groups.length > 0 && (
            <section className="about-section-block">
              <p className="eyebrow">{vi ? '04 / KỸ NĂNG CHUYÊN MÔN' : '04 / TECHNICAL EXPERTISE'}</p>
              <h2>{vi ? 'Công nghệ tôi sử dụng' : 'Technical toolkit'}</h2>
              <div className="skills-categorized-grid">
                {groups.map((group, index) => (
                  <div className={`skill-group${index === groups.length - 1 && index % 2 === 0 ? ' full-width-group' : ''}`} key={group.id}>
                    <h4>{group[lang]}</h4>
                    <div className="tags">
                      {group.names.map(name => <TechBadge key={name} tech={name} />)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* CHAPTER 05: CORE ENGINEERING VALUES & WORK ETHIC */}
          <section className="about-section-block">
            <p className="eyebrow">
              {lang === 'vi'
                ? '05 / TRIẾT LÝ & NGUYÊN TẮC LÀM VIỆC'
                : '05 / CORE VALUES & WORK ETHICS'}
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
                <h4>{lang === 'vi' ? 'Tối ưu Hiệu năng & Chuẩn SEO' : 'Performance & SEO First'}</h4>
                <p>
                  {lang === 'vi'
                    ? 'Đảm bảo tốc độ tải trang dưới 1 giây, tối ưu Core Web Vitals, SSR/SSG thông minh, lazy-loading hình ảnh và cấu trúc dữ liệu JSON-LD phong phú.'
                    : 'Sub-second initial loads, optimal Core Web Vitals, intelligent SSR/SSG rendering, lazy loading, and schema JSON-LD indexing.'}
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
                  ? 'Bạn có dự án hoặc cơ hội hợp tác muốn trao đổi?'
                  : 'Have a project or opportunity to discuss?'}
              </h3>
              <p>
                {lang === 'vi'
                  ? 'Tôi luôn sẵn sàng tiếp nhận các cơ hội phát triển web full-stack, thực tập hoặc dự án phần mềm mới.'
                  : "I'm open to full-stack web engineering roles, internships, and collaborative software projects."}
              </p>
            </div>
            <div className="about-cta-buttons">
              <Link href="/contact" className="button button-pro-primary">
                <span>{lang === 'vi' ? 'Liên hệ ngay' : "Let's Talk"}</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link href="/projects" className="button button-pro-secondary">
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
