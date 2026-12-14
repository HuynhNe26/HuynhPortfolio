'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Profile } from '@/lib/types';
import { TechBadge } from '@/components/tech-icon';
import { useLanguage } from '@/context/language-context';
import { CertificateModal } from '@/components/certificate-modal';

interface AboutPageClientProps {
  profile: Profile;
}

export function AboutPageClient({ profile }: AboutPageClientProps) {
  const { t, lang } = useLanguage();
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);

  // Name localized according to user requirements:
  // English name MUST have NO diacritics: Nguyen Hoang Huynh
  const displayName =
    lang === 'zh'
      ? '阮黄兄 (Nguyen Hoang Huynh)'
      : lang === 'en'
      ? 'Nguyen Hoang Huynh'
      : 'Nguyễn Hoàng Huynh';

  return (
    <main id="main-content" className="container section about-standalone-page">
      {/* 1. HERO HEADER INTRO WITH EXECUTIVE SNAPSHOT */}
      <div className="about-hero-intro">
        <div className="about-hero-main">
          <p className="eyebrow">
            {lang === 'vi'
              ? 'HỒ SƠ & TIỂU SỬ KỸ THUẬT'
              : lang === 'zh'
              ? '工程师档案与技术背景'
              : 'ENGINEERING PROFILE & BACKGROUND'}
          </p>
          <h1>
            {lang === 'vi'
              ? 'Đam mê Công nghệ, Tư duy Đúng Quy trình & Trách nhiệm Cao'
              : lang === 'zh'
              ? '热爱技术、严守工程规范与高度责任感'
              : 'Passion for Craft, Disciplined Process & High Ownership'}
            <span className="brand-dot">.</span>
          </h1>
          <p className="lead-text">
            {lang === 'vi'
              ? 'Tốt nghiệp ngành Công nghệ Thông tin tại Học viện Hàng không Việt Nam (GPA 3.1 / 4.0). Dù chưa có kinh nghiệm làm việc thực tế tại doanh nghiệp, tôi mang theo niềm đam mê lớn với ngành IT, tinh thần luôn sẵn sàng học hỏi, chủ động trau dồi kỹ năng và cam kết xây dựng từng sản phẩm chỉn chu, đúng quy trình với tinh thần trách nhiệm cao nhất.'
              : lang === 'zh'
              ? '毕业于越南航空学院信息技术专业（GPA 3.1 / 4.0）。虽然初入行业尚无企业工作经验，但我怀揣对 IT 的深厚热情，始终保持谦逊好学、不断精进专业技能，致力于以规范的软件开发流程和高度责任心打造优质产品。'
              : 'Information Technology graduate from Vietnam Aviation Academy (GPA 3.1 / 4.0). Starting out without prior corporate tenure, I bring a deep passion for software engineering, an eagerness to learn and sharpen my craft every day, and high accountability to deliver clean, process-driven digital products.'}
          </p>
        </div>

        {/* RIGHT COLUMN: EXECUTIVE SNAPSHOT WIDGET */}
        <aside className="about-hero-snapshot" aria-label="Executive Engineering Snapshot">
          <div className="snapshot-card-header">
            <span className="snapshot-tag">
              <span className="status-dot live" />
              <span className="hh-lang-text">
                {lang === 'vi' ? 'Tổng quan Kỹ thuật' : lang === 'zh' ? '工程师核心速览' : 'Technical Snapshot'}
              </span>
            </span>
            <span className="snapshot-location">
              <span aria-hidden="true">📍 </span>
              <span className="hh-lang-text">
                {lang === 'vi' ? 'TP.HCM & Đồng Nai' : lang === 'zh' ? '胡志明市 & 同奈' : 'HCMC & Dong Nai'}
              </span>
            </span>
          </div>

          <div className="snapshot-metrics-grid">
            <div className="snapshot-metric-item">
              <span className="metric-icon" aria-hidden="true">🎓</span>
              <div className="metric-content">
                <span className="metric-value">GPA 3.1 / 4.0</span>
                <span className="metric-label">
                  {lang === 'vi' ? 'Học viện Hàng không VN' : lang === 'zh' ? '越南航空学院' : 'Vietnam Aviation Academy'}
                </span>
                <span className="metric-sub">
                  {lang === 'vi' ? 'Đã tốt nghiệp CNTT (2023–2026)' : lang === 'zh' ? '信息技术学士（已毕业）' : 'B.S. IT Graduate (2023–2026)'}
                </span>
              </div>
            </div>

            <div className="snapshot-metric-item">
              <span className="metric-icon" aria-hidden="true">📜</span>
              <div className="metric-content">
                <span className="metric-value">TOEIC 550</span>
                <span className="metric-label">
                  {lang === 'vi' ? 'Chứng chỉ Quốc tế ETS' : lang === 'zh' ? 'ETS 国际认证' : 'ETS International Cert'}
                </span>
                <span className="metric-sub">
                  {lang === 'vi' ? 'Nghe & Đọc hiểu kỹ thuật' : lang === 'zh' ? '英语听读交流' : 'Listening & Reading'}
                </span>
              </div>
            </div>

            <div className="snapshot-metric-item">
              <span className="metric-icon" aria-hidden="true">⚡</span>
              <div className="metric-content">
                <span className="metric-value">Full-Stack</span>
                <span className="metric-label">Next.js 16 • TypeScript</span>
                <span className="metric-sub">
                  {lang === 'vi' ? 'Node.js, PostgreSQL, Redis' : lang === 'zh' ? '现代 Web 全栈体系' : 'Node.js, PostgreSQL, Redis'}
                </span>
              </div>
            </div>

            <div className="snapshot-metric-item">
              <span className="metric-icon" aria-hidden="true">🤖</span>
              <div className="metric-content">
                <span className="metric-value">AI Integration</span>
                <span className="metric-label">Gemini API • Agentic</span>
                <span className="metric-sub">
                  {lang === 'vi' ? 'RAG, Vector & Tự động hóa' : lang === 'zh' ? '智能体工作流落地' : 'RAG, Vector & Automation'}
                </span>
              </div>
            </div>
          </div>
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
                : lang === 'zh'
                ? '个人基本信息'
                : 'Personal Dossier'}
            </h3>
            <ul className="fact-list">
              <li>
                <span className="fact-label">
                  {lang === 'vi' ? 'Họ và Tên' : lang === 'zh' ? '姓名' : 'Full Name'}
                </span>
                <span className="fact-value">{displayName}</span>
              </li>
              <li>
                <span className="fact-label">
                  {lang === 'vi' ? 'Chuyên môn' : lang === 'zh' ? '核心角色' : 'Role'}
                </span>
                <span className="fact-value">
                  {lang === 'vi'
                    ? 'Lập trình viên Web Full-Stack'
                    : lang === 'zh'
                    ? 'Web 全栈开发工程师'
                    : 'Full-Stack Web Developer'}
                </span>
              </li>
              <li>
                <span className="fact-label">
                  {lang === 'vi' ? 'Ngày sinh' : lang === 'zh' ? '出生日期' : 'Date of Birth'}
                </span>
                <span className="fact-value">26/08/2005</span>
              </li>
              <li>
                <span className="fact-label">
                  {lang === 'vi' ? 'Quê quán' : lang === 'zh' ? '籍贯' : 'Hometown'}
                </span>
                <span className="fact-value">
                  {lang === 'vi'
                    ? 'Đồng Nai, Việt Nam'
                    : lang === 'zh'
                    ? '越南同奈'
                    : 'Dong Nai, Vietnam'}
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
                  {lang === 'vi' ? 'Điện thoại' : lang === 'zh' ? '联系电话' : 'Phone'}
                </span>
                <a href={`tel:${profile.phone.replace(/\s+/g, '')}`} className="fact-value fact-link">
                  {profile.phone}
                </a>
              </li>
            </ul>

            <div className="profile-actions">
              <Link href="/contact" className="button button-pro-primary full-width">
                <span>
                  {lang === 'vi' ? 'Liên hệ Hợp tác' : lang === 'zh' ? '立即沟通' : 'Get in Touch'}
                </span>
                <span aria-hidden="true">↗</span>
              </Link>
              <a
                href={profile.resumeUrl || '/cv/Nguyen-Hoang-Huynh-CV.pdf'}
                download="Nguyen-Hoang-Huynh-CV.pdf"
                className="button button-pro-secondary full-width"
              >
                <span>
                  {lang === 'vi' ? 'Tải xuống CV' : lang === 'zh' ? '下载个人简历' : 'Download Resume'}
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
                : lang === 'zh'
                ? '01 / 个人履历与技术愿景'
                : '01 / BIOGRAPHY & CAREER OUTLOOK'}
            </p>
            <h2>
              {lang === 'vi'
                ? 'Kết nối mã nguồn sạch với trải nghiệm người dùng thực tế.'
                : lang === 'zh'
                ? '以严谨优雅的代码架构连接卓越的用户体验。'
                : 'Connecting clean architecture with human interaction.'}
            </h2>
            <div className="prose-text">
              <p>
                {lang === 'vi'
                  ? 'Tôi đã tốt nghiệp ngành Công nghệ Thông tin tại Học viện Hàng không Việt Nam (GPA 3.1/4.0). Xuất phát điểm là người mới ra trường chưa có kinh nghiệm làm việc thực tế tại doanh nghiệp, tôi chọn cách tự rèn luyện năng lực cốt lõi qua việc trực tiếp thiết kế và hoàn thiện trọn vẹn nhiều dự án web từ phân tích bài toán, xây dựng cơ sở dữ liệu, phát triển Backend – Frontend đến kiểm thử và triển khai thực tế.'
                  : lang === 'zh'
                  ? '我已毕业于越南航空学院信息技术专业（GPA 3.1/4.0）。作为初出茅庐、尚无企业任职经历的新人，我通过深入钻研与独立完成多个全栈 Web 项目（从需求分析、数据库建模、前后端开发到测试与上线部署）来锤炼扎实的工程基本功。'
                  : 'I am an Information Technology graduate from Vietnam Aviation Academy (GPA 3.1 / 4.0). Starting out without prior corporate tenure, I built my engineering foundation by researching deeply and shipping end-to-end web applications — from requirements analysis and database modeling through backend/frontend development, testing, and cloud deployment.'}
              </p>
              <p>
                {lang === 'vi'
                  ? 'Với tôi, niềm đam mê dành cho ngành IT luôn đi cùng sự cầu thị và kỷ luật nghề nghiệp. Tôi luôn sẵn sàng lắng nghe, không ngừng học hỏi để trau dồi kỹ năng, nâng cao kiến thức chuyên môn nhằm tạo ra các sản phẩm phần mềm bám sát quy trình chuẩn mực, dễ bảo trì và đặt tinh thần trách nhiệm lên hàng đầu.'
                  : lang === 'zh'
                  ? '对我而言，对 IT 的热爱必须与谦逊好学和职业纪律同行。我随时准备倾听反馈、快速学习新知、持续打磨专业技能，严格遵循规范的软件开发流程，以高度的责任感交付稳定、易维护的优质产品。'
                  : 'To me, passion for IT goes hand in hand with humility and engineering discipline. I am always ready to listen, learn fast, and sharpen my technical knowledge to build maintainable software that follows rigorous development processes with high personal accountability.'}
              </p>
            </div>
          </section>

          {/* CHAPTER 02: EDUCATION & ACADEMIC HIGHLIGHTS */}
          <section className="about-section-block">
            <p className="eyebrow">
              {lang === 'vi'
                ? '02 / HỌC VẤN & BẰNG CẤP'
                : lang === 'zh'
                ? '02 / 教育经历与学术培养'
                : '02 / EDUCATION & ACADEMIC JOURNEY'}
            </p>
            <h2>
              {lang === 'vi'
                ? 'Nền tảng Học vấn & Đào tạo'
                : lang === 'zh'
                ? '学术根基与系统工程培训'
                : 'Academic Foundation & Training'}
            </h2>
            <div className="timeline-cards">
              <div className="timeline-card">
                <div className="timeline-header">
                  <div>
                    <span className="timeline-period">
                      {lang === 'vi' ? '2023 – 2026 (Đã tốt nghiệp)' : lang === 'zh' ? '2023 – 2026（已毕业）' : '2023 – 2026 (Graduated)'}
                    </span>
                    <h3>
                      {lang === 'vi'
                        ? 'Học viện Hàng không Việt Nam (VAA)'
                        : lang === 'zh'
                        ? '越南航空学院 (VAA)'
                        : 'Vietnam Aviation Academy'}
                    </h3>
                  </div>
                  <span className="gpa-pill">GPA 3.1 / 4.0</span>
                </div>
                <p className="timeline-major">
                  {lang === 'vi'
                    ? 'Cử nhân Công nghệ Thông tin (CNTT)'
                    : lang === 'zh'
                    ? '工学学士 • 计算机科学与技术'
                    : 'Bachelor of Science in Information Technology'}
                </p>
                <p className="timeline-note">
                  {lang === 'vi'
                    ? 'Đã tốt nghiệp ngành Công nghệ Thông tin • Rèn luyện nền tảng vững chắc về quy trình phát triển phần mềm, thiết kế cơ sở dữ liệu (PostgreSQL/SQL), cấu trúc dữ liệu & giải thuật và phát triển ứng dụng Web Full-Stack.'
                    : lang === 'zh'
                    ? '信息技术专业毕业 • 扎实掌握规范软件开发流程、数据库系统设计 (PostgreSQL/SQL)、数据结构与算法以及全栈 Web 应用工程开发。'
                    : 'Graduated in Information Technology • Built a solid foundation in structured software engineering lifecycles, database design (PostgreSQL/SQL), data structures & algorithms, and full-stack web development.'}
                </p>
                <div className="cert-bottom-actions" style={{ marginTop: '14px' }}>
                  <span className="cert-badge cert-badge-verified">
                    <span className="cert-verified-dot" aria-hidden="true" />
                    <span className="hh-lang-text">
                      {lang === 'vi'
                        ? 'Chứng nhận chính thức VAA'
                        : lang === 'zh'
                        ? 'VAA 官方毕业认证'
                        : 'Official VAA Credential'}
                    </span>
                  </span>
                  <a
                    href="https://dichvusinhvien.vau.edu.vn/d205bdff-89c4-4a95-b28b-26f017839116"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cert-view-cta"
                  >
                    <span className="hh-lang-text">
                      {lang === 'vi'
                        ? 'Xem chứng nhận tốt nghiệp ↗'
                        : lang === 'zh'
                        ? '查看官方毕业认证 ↗'
                        : 'View Graduation Certificate ↗'}
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 03: VERIFIED CERTIFICATIONS */}
          <section className="about-section-block">
            <p className="eyebrow">
              {lang === 'vi'
                ? '03 / CHỨNG CHỈ XÁC THỰC'
                : lang === 'zh'
                ? '03 / 权威资格认证'
                : '03 / VERIFIED CREDENTIALS'}
            </p>
            <h2>
              {lang === 'vi'
                ? 'Chứng chỉ & Văn bằng Quốc tế'
                : lang === 'zh'
                ? '国际权威认证证书'
                : 'International Certifications'}
            </h2>
            <div className="certificate-cards">
              <a
                href="/certificates/toeic-550.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="certificate-card certificate-card-interactive"
                title={
                  lang === 'vi'
                    ? 'Nhấn để mở file PDF chứng chỉ chính thức (mở tab mới)'
                    : lang === 'zh'
                    ? '点击在新标签页打开官方证书 PDF'
                    : 'Click to open official certificate PDF in new tab'
                }
              >
                <div className="hh-cert-thumb-preview">
                  <Image
                    src="/certificates/toeic-550-thumb.jpg"
                    alt={`TOEIC Official Score Certificate - ${displayName}`}
                    width={160}
                    height={115}
                    className="hh-cert-thumb-img"
                  />
                  <div className="hh-cert-thumb-overlay" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </div>
                </div>

                <div className="cert-body">
                  <div className="hh-cert-badge-row">
                    <span className="ets-logo-txt-pill">ETS</span>
                    <span className="cert-status-tag">
                      {lang === 'vi' ? 'Chứng nhận chính thức' : lang === 'zh' ? '官方权威验证' : 'Official Verified'}
                    </span>
                  </div>
                  <h3>
                    {lang === 'vi'
                      ? 'TOEIC 550 - Kỹ năng Nghe & Đọc'
                      : lang === 'zh'
                      ? 'TOEIC 550 - 听力与阅读官方认证'
                      : 'TOEIC 550 — Listening & Reading'}
                  </h3>
                  <p className="cert-meta">
                    {lang === 'vi'
                      ? 'Cấp bởi Tổ chức Khảo thí ETS Hoa Kỳ • Tháng 10, 2025'
                      : lang === 'zh'
                      ? '由美国教育考试服务中心 (ETS) 签发 • 2025年10月'
                      : 'Issued by Educational Testing Service (ETS), USA • October 2025'}
                  </p>
                  <div className="cert-bottom-actions">
                    <div className="cert-badge">
                      {lang === 'vi' ? 'Điểm đạt: 550 / 990' : lang === 'zh' ? '考试总分: 550 / 990' : 'Score: 550 / 990'}
                    </div>
                    <span className="cert-view-cta">
                      {lang === 'vi'
                        ? 'Xem chi tiết chứng chỉ (PDF) ↗'
                        : lang === 'zh'
                        ? '查看官方证书详情 (PDF) ↗'
                        : 'View Certificate PDF ↗'}
                    </span>
                  </div>
                </div>
              </a>
            </div>

            <CertificateModal
              isOpen={isCertModalOpen}
              onClose={() => setIsCertModalOpen(false)}
              certificate={{
                name:
                  lang === 'vi'
                    ? 'Chứng chỉ TOEIC Nghe & Đọc (550 / 990)'
                    : lang === 'zh'
                    ? 'TOEIC 听力与阅读官方成绩证书 (550 / 990)'
                    : 'TOEIC Listening & Reading Certificate (550 / 990)',
                issuer: 'ETS (Educational Testing Service)',
                score: '550 / 990',
                issueDate: lang === 'vi' ? 'Tháng 10, 2025' : lang === 'zh' ? '2025年10月' : 'October 2025',
                imageUrl: '/certificates/toeic-550-official.jpg',
              }}
            />
          </section>

          {/* CHAPTER 04: CATEGORIZED TECHNICAL TOOLKIT */}
          <section className="about-section-block">
            <p className="eyebrow">
              {lang === 'vi'
                ? '04 / KỸ NĂNG CHUYÊN MÔN'
                : lang === 'zh'
                ? '04 / 专业技能架构'
                : '04 / TECHNICAL EXPERTISE'}
            </p>
            <h2>
              {lang === 'vi'
                ? 'Hệ sinh thái Công nghệ Phân loại'
                : lang === 'zh'
                ? '分类技术生态与工具栈'
                : 'Categorized Technical Toolkit'}
            </h2>
            <div className="skills-categorized-grid">
              <div className="skill-group">
                <h4>{lang === 'vi' ? 'Lập trình Frontend' : lang === 'zh' ? '前端技术栈' : 'Frontend Development'}</h4>
                <div className="tags">
                  {profile.skillsCategorized.frontend.map((s) => (
                    <TechBadge key={s} tech={s} />
                  ))}
                </div>
              </div>
              <div className="skill-group">
                <h4>{lang === 'vi' ? 'Kỹ thuật Backend' : lang === 'zh' ? '后端技术工程' : 'Backend Engineering'}</h4>
                <div className="tags">
                  {profile.skillsCategorized.backend.map((s) => (
                    <TechBadge key={s} tech={s} />
                  ))}
                </div>
              </div>
              <div className="skill-group">
                <h4>{lang === 'vi' ? 'Cơ sở Dữ liệu' : lang === 'zh' ? '数据库系统' : 'Databases & Storage'}</h4>
                <div className="tags">
                  {profile.skillsCategorized.databases.map((s) => (
                    <TechBadge key={s} tech={s} />
                  ))}
                </div>
              </div>
              <div className="skill-group">
                <h4>{lang === 'vi' ? 'API & Tích hợp Dịch vụ' : lang === 'zh' ? 'API 与云端集成' : 'APIs & Cloud Integrations'}</h4>
                <div className="tags">
                  {profile.skillsCategorized.apis.map((s) => (
                    <TechBadge key={s} tech={s} />
                  ))}
                </div>
              </div>
              <div className="skill-group full-width-group">
                <h4>{lang === 'vi' ? 'Công cụ & Triển khai' : lang === 'zh' ? '工程工具与部署运维' : 'Tools & Deployment'}</h4>
                <div className="tags">
                  {profile.skillsCategorized.tools.map((s) => (
                    <TechBadge key={s} tech={s} />
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* CHAPTER 05: CORE ENGINEERING VALUES & WORK ETHIC */}
          <section className="about-section-block">
            <p className="eyebrow">
              {lang === 'vi'
                ? '05 / TRIẾT LÝ & NGUYÊN TẮC LÀM VIỆC'
                : lang === 'zh'
                ? '05 / 核心价值观与研发准则'
                : '05 / CORE VALUES & WORK ETHICS'}
            </p>
            <h2>
              {lang === 'vi'
                ? 'Nguyên tắc Kỹ thuật Xây dựng Sản phẩm'
                : lang === 'zh'
                ? '产品研发工程准则'
                : 'Engineering Principles & Standards'}
            </h2>
            <div className="about-values-grid">
              <div className="about-value-card">
                <div className="value-icon-box">💎</div>
                <h4>{lang === 'vi' ? 'Mã nguồn Sạch & Dễ Bảo trì' : lang === 'zh' ? '整洁代码与高可维护性' : 'Clean & Maintainable Code'}</h4>
                <p>
                  {lang === 'vi'
                    ? 'Tuân thủ các nguyên tắc thiết kế SOLID, DRY, tổ chức cấu trúc module hóa rõ ràng, tự tài liệu hóa và kiểm soát type an toàn tuyệt đối với TypeScript.'
                    : lang === 'zh'
                    ? '遵循 SOLID 与 DRY 架构准则，清晰的模块化拆分，以 TypeScript 全面实现严格类型安全与可预测性。'
                    : 'Adhering to SOLID and DRY paradigms with modular boundaries, self-documenting naming, and 100% strict TypeScript types.'}
                </p>
              </div>

              <div className="about-value-card">
                <div className="value-icon-box">⚡</div>
                <h4>{lang === 'vi' ? 'Tối ưu Hiệu năng & Chuẩn SEO' : lang === 'zh' ? '极致性能与深度 SEO' : 'Performance & SEO First'}</h4>
                <p>
                  {lang === 'vi'
                    ? 'Đảm bảo tốc độ tải trang dưới 1 giây, tối ưu Core Web Vitals, SSR/SSG thông minh, lazy-loading hình ảnh và cấu trúc dữ liệu JSON-LD phong phú.'
                    : lang === 'zh'
                    ? '保障次秒级首屏加载，极致优化 Core Web Vitals，结合智能 SSR/SSG、图片懒加载与完备的 JSON-LD 结构化数据。'
                    : 'Sub-second initial loads, optimal Core Web Vitals, intelligent SSR/SSG rendering, lazy loading, and schema JSON-LD indexing.'}
                </p>
              </div>

              <div className="about-value-card">
                <div className="value-icon-box">🤖</div>
                <h4>{lang === 'vi' ? 'Ứng dụng AI & Đổi mới Thực tiễn' : lang === 'zh' ? 'AI 赋能与实用创新' : 'AI-Driven & Innovation'}</h4>
                <p>
                  {lang === 'vi'
                    ? 'Chủ động đón đầu và tích hợp các mô hình AI Agentic, Gemini API, RAG và tự động hóa để tăng tốc hiệu suất làm việc và giải quyết bài toán phức tạp.'
                    : lang === 'zh'
                    ? '主动拥抱并深度整合 AI Agentic 智能体、Gemini API、RAG 与自动化工程，加速交付并攻克复杂业务痛点。'
                    : 'Proactively leveraging AI Agentic workflows, Gemini API, and RAG architectures to accelerate throughput and solve real problems.'}
                </p>
              </div>

              <div className="about-value-card">
                <div className="value-icon-box">🎯</div>
                <h4>{lang === 'vi' ? 'Lấy Trải nghiệm làm Trọng tâm' : lang === 'zh' ? '以用户体验为核心' : 'User Experience Centric'}</h4>
                <p>
                  {lang === 'vi'
                    ? 'Chăm chút tỉ mỉ từng chi tiết giao diện, khả năng phản hồi mượt mà trên mọi thiết bị và hỗ trợ hoàn hảo cả 2 chế độ Sáng / Tối cùng 3 ngôn ngữ.'
                    : lang === 'zh'
                    ? '细致雕琢每个微交互与动效，全面适配跨端响应式，原生支持明暗双色模式与多语言国际化。'
                    : 'Obsessing over micro-interactions, responsive touch targets, smooth transitions, and seamless Light/Dark themes across 3 languages.'}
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
                  : lang === 'zh'
                  ? '有项目合作或岗位机会想要沟通？'
                  : 'Have a project or opportunity to discuss?'}
              </h3>
              <p>
                {lang === 'vi'
                  ? 'Tôi luôn sẵn sàng tiếp nhận các cơ hội phát triển web full-stack, thực tập hoặc dự án phần mềm mới.'
                  : lang === 'zh'
                  ? '我随时准备好迎接新的 Web 全栈开发、实习或合作机遇。'
                  : "I'm open to full-stack web engineering roles, internships, and collaborative software projects."}
              </p>
            </div>
            <div className="about-cta-buttons">
              <Link href="/contact" className="button button-pro-primary">
                <span>{lang === 'vi' ? 'Liên hệ ngay' : lang === 'zh' ? '立即联系' : "Let's Talk"}</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link href="/projects" className="button button-pro-secondary">
                <span>{lang === 'vi' ? 'Xem các dự án' : lang === 'zh' ? '浏览项目作品' : 'View Projects'}</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
