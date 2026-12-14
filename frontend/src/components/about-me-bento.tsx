'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { TechIcon } from '@/components/tech-icon';
import { useLanguage } from '@/context/language-context';
import { CertificateModal } from '@/components/certificate-modal';

interface AboutMeProps {
  email?: string;
  resumeUrl?: string;
}

const SKILLS_LIST = [
  { name: 'React', cat: 'Frontend' },
  { name: 'Next.js', cat: 'Frontend' },
  { name: 'Node.js', cat: 'Backend' },
  { name: 'TypeScript', cat: 'Frontend' },
  { name: 'PostgreSQL', cat: 'Database' },
  { name: 'MongoDB', cat: 'Database' },
  { name: 'Redis', cat: 'Database' },
  { name: 'Tailwind CSS', cat: 'Frontend' },
  { name: 'MoMo API', cat: 'Tools & APIs' },
  { name: 'Resend', cat: 'Tools & APIs' },
  { name: 'Cloudinary', cat: 'Tools & APIs' },
  { name: 'Gemini API', cat: 'Tools & APIs' },
  { name: 'LangChain', cat: 'Tools & APIs' },
  { name: 'WebSocket', cat: 'Backend' },
  { name: 'Git', cat: 'Tools & APIs' },
  { name: 'Docker', cat: 'Tools & APIs' },
];

/**
 * 1. ABOUT ME HERO SECTION
 * Placed directly above Featured Projects
 */
export function AboutMeSection({
  email = 'nguyenhoanghuynh.vn@gmail.com',
  resumeUrl = '/cv/Nguyen-Hoang-Huynh-CV.pdf',
}: AboutMeProps) {
  const { t, lang } = useLanguage();

  return (
    <section id="about" data-section="about" className="hh-about-section">
      <div className="container">
        {/* ABOUT ME HERO CARD + PHOTO WITH FLOATING BADGES */}
        <div className="hh-bento-card hh-about-card">
          <div className="hh-about-left">
            <div className="hh-eyebrow-pill">
              <span className="hh-avatar-icon">👤</span>
              <span>{t('bento.about.eyebrow')}</span>
            </div>

            <h2 className="hh-about-heading">
              {t('bento.about.heading1')}
              <br />
              {t('bento.about.heading2')}
            </h2>

            <p className="hh-about-text">
              {t('bento.about.bio')}
            </p>

            <ul className="hh-about-info-list">
              <li>
                <span className="info-icon" aria-hidden="true">🎂</span>
                <span>26/08/2005</span>
              </li>
              <li>
                <span className="info-icon" aria-hidden="true">📍</span>
                <span>{lang === 'zh' ? '越南同奈 / 胡志明市' : (lang === 'vi' ? 'Đồng Nai & TP. Hồ Chí Minh, Việt Nam' : 'Dong Nai & Ho Chi Minh City, Vietnam')}</span>
              </li>
              <li>
                <span className="info-icon" aria-hidden="true">📞</span>
                <a href="tel:+84937569205">+84 937 569 205</a>
              </li>
              <li>
                <span className="info-icon" aria-hidden="true">✉️</span>
                <a href={`mailto:${email}`}>{email}</a>
              </li>
            </ul>

            <div className="hh-about-actions">
              <a
                href={resumeUrl || '/cv/Nguyen-Hoang-Huynh-CV.pdf'}
                download="Nguyen-Hoang-Huynh-CV.pdf"
                className="hh-btn-download-cv"
              >
                <span>{t('bento.about.downloadCv')}</span>
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          <div className="hh-about-right">
            <div className="hh-about-photo-wrapper">
              <Image
                src="/about-developer-studio.jpg"
                alt={
                  lang === 'zh'
                    ? '阮黄兄 (Nguyen Hoang Huynh) — 全栈 Web 开发工作室与系统架构环境'
                    : lang === 'en'
                    ? 'Nguyen Hoang Huynh — Full-Stack Web Development & Software Engineering Workspace'
                    : 'Không gian làm việc phát triển Web Full-Stack của Nguyễn Hoàng Huynh'
                }
                width={480}
                height={520}
                className="hh-about-photo"
                loading="lazy"
                decoding="async"
              />

              {/* FLOATING BADGE 1: 3rd year IT Student */}
              <div className="hh-floating-badge badge-top-right">
                <span className="badge-icon">🎓</span>
                <div className="badge-text">
                  <strong>{t('bento.badge.student')}</strong>
                  <span>{t('bento.badge.studentSub')}</span>
                </div>
              </div>

              {/* FLOATING BADGE 2: Passionate about Web Development */}
              <div className="hh-floating-badge badge-bottom-right">
                <span className="badge-heart-icon">💖</span>
                <div className="badge-text">
                  <span>{t('bento.badge.passionate')}</span>
                  <strong>{t('bento.badge.passionateSub')}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * 2. SKILLS, EDUCATION & CONTACT BENTO
 * Placed below Featured Projects
 */
export function SkillsEducationContact({ email = 'nguyenhoanghuynh.vn@gmail.com' }: AboutMeProps) {
  const { t, lang } = useLanguage();
  const [activeSkillCat, setActiveSkillCat] = useState('All');
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formPending, setFormPending] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  const skillTabs = [
    { id: 'All', label: t('bento.skills.all') },
    { id: 'Frontend', label: t('bento.skills.frontend') },
    { id: 'Backend', label: t('bento.skills.backend') },
    { id: 'Database', label: t('bento.skills.database') },
    { id: 'Tools & APIs', label: t('bento.skills.tools') },
  ];

  const filteredSkills = SKILLS_LIST.filter((s) => {
    if (activeSkillCat === 'All') return true;
    return s.cat === activeSkillCat;
  });

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormPending(true);
    setFormError('');
    setFormSuccess(false);

    try {
      const payload = JSON.stringify({
        name: formName.trim(),
        email: formEmail.trim(),
        message: formMessage.trim(),
      });
      let res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      });
      if (res.status >= 502 && res.status <= 504) {
        await new Promise((r) => setTimeout(r, 700));
        res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        });
      }

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const firstFieldErr =
          data?.fields && typeof data.fields === 'object'
            ? Object.values(data.fields as Record<string, string[]>).flat()[0]
            : undefined;
        throw new Error(
          firstFieldErr ||
            (data?.error && data.error !== 'Please check the highlighted fields.' ? data.error : '') ||
            (lang === 'vi'
              ? 'Không thể gửi tin nhắn. Vui lòng kiểm tra lại họ tên, email và nội dung.'
              : lang === 'zh'
              ? '消息发送失败，请检查填写内容后重试。'
              : 'Unable to send message. Please check your details and try again.')
        );
      }

      setFormSuccess(true);
      setFormName('');
      setFormEmail('');
      setFormMessage('');
    } catch (err: unknown) {
      const fallbackErr =
        lang === 'vi'
          ? 'Lỗi gửi tin nhắn.'
          : lang === 'zh'
          ? '发送消息时出错。'
          : 'Failed to send message.';
      setFormError(err instanceof Error ? err.message : fallbackErr);
    } finally {
      setFormPending(false);
    }
  };

  return (
    <section className="hh-bento-section">
      <div className="container hh-bento-grid-container">
        {/* ROW 1: MY SKILLS TECH MATRIX (DARK BENTO TILE) */}
        <div id="skills" data-section="skills" className="hh-bento-card hh-skills-card">
          <span id="experience" className="sr-only" aria-hidden="true" />
          <div className="hh-skills-header">
            <div>
              <h3 className="hh-skills-title">{t('bento.skills.title')}</h3>
              <p className="hh-skills-subtitle">{t('bento.skills.subtitle')}</p>
            </div>

            <div className="hh-skills-filter-tabs" role="tablist">
              {skillTabs.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`hh-skill-tab ${activeSkillCat === cat.id ? 'active' : ''}`}
                  onClick={() => setActiveSkillCat(cat.id)}
                >
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="hh-skills-icons-grid">
            {filteredSkills.map((s) => (
              <div key={s.name} className="hh-skill-icon-tile">
                <div className="skill-icon-box">
                  <TechIcon name={s.name} className="skill-svg-icon" />
                </div>
                <span className="skill-tile-name">{s.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ROW 2: EDUCATION & CERTIFICATES */}
        <div id="education" className="hh-bento-subgrid-2">
          {/* EDUCATION CARD */}
          <div className="hh-bento-card hh-edu-card">
            <div className="hh-card-top-row">
              <h3>{t('bento.edu.title')}</h3>
              <a
                href="https://dichvusinhvien.vau.edu.vn/d205bdff-89c4-4a95-b28b-26f017839116"
                target="_blank"
                rel="noopener noreferrer"
                className="hh-link-more hh-btn-cert-preview"
                title={
                  lang === 'vi'
                    ? 'Xem chứng nhận tốt nghiệp chính thức (mở tab mới)'
                    : lang === 'zh'
                    ? '在新标签页打开官方毕业认证'
                    : 'Open official graduation certificate in new tab'
                }
              >
                <span className="hh-lang-text">
                  {lang === 'vi'
                    ? 'Xem chứng nhận'
                    : lang === 'zh'
                    ? '毕业认证'
                    : 'Certificate'}
                </span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>

            <a
              href="https://dichvusinhvien.vau.edu.vn/d205bdff-89c4-4a95-b28b-26f017839116"
              target="_blank"
              rel="noopener noreferrer"
              className="hh-edu-item hh-edu-item-link"
              title={
                lang === 'vi'
                  ? 'Nhấn để xem chứng nhận tốt nghiệp chính thức của Học viện Hàng không Việt Nam (mở tab mới)'
                  : lang === 'zh'
                  ? '点击在新标签页查看越南航空学院官方毕业认证'
                  : 'Click to view official Graduation Certificate from Vietnam Aviation Academy (opens in new tab)'
              }
            >
              <div className="hh-edu-logo" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
              </div>
              <div className="hh-edu-details">
                <div className="hh-cert-badge-row">
                  <span className="ets-logo-txt-pill">VAA</span>
                  <span className="cert-status-tag">
                    <span className="cert-verified-dot" />
                    <span>{lang === 'vi' ? 'Đã xác thực' : lang === 'zh' ? '已官方认证' : 'Verified'}</span>
                  </span>
                </div>
                <h4>{t('bento.edu.school')}</h4>
                <p className="edu-major">{t('bento.edu.major')}</p>
                <div className="edu-meta">
                  <span>{t('bento.edu.period')}</span>
                  <span className="meta-dot">•</span>
                  <span className="gpa-highlight">{t('bento.edu.gpa')}</span>
                </div>
                <div className="hh-cert-view-link">
                  <span>
                    {lang === 'vi'
                      ? 'Xem chứng nhận tốt nghiệp ↗'
                      : lang === 'zh'
                      ? '查看官方毕业认证 ↗'
                      : 'View Graduation Certificate ↗'}
                  </span>
                </div>
              </div>
            </a>
          </div>

          {/* CERTIFICATES CARD WITH THUMBNAIL PREVIEW & LIGHTBOX */}
          <div className="hh-bento-card hh-cert-card">
            <div className="hh-card-top-row">
              <h3>{t('bento.cert.title')}</h3>
              <a
                href="/certificates/toeic-550.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="hh-link-more hh-btn-cert-preview"
                title={lang === 'vi' ? 'Xem chi tiết chứng chỉ PDF chính thức (mở tab mới)' : (lang === 'zh' ? '在新标签页打开官方证书 PDF' : 'Open official certificate PDF in new tab')}
              >
                <span>{lang === 'vi' ? 'Xem chi tiết PDF' : (lang === 'zh' ? '查看证书 PDF' : 'View PDF')}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>

            <a
              href="/certificates/toeic-550.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="hh-cert-interactive-box"
              title={lang === 'vi' ? 'Nhấn để xem chi tiết chứng chỉ TOEIC (file PDF chính thức mở trong tab mới)' : (lang === 'zh' ? '点击在新标签页查看官方证书 PDF' : 'Click to view official TOEIC certificate PDF')}
            >
              <div className="hh-cert-thumb-preview">
                <Image
                  src="/certificates/toeic-550-thumb.jpg"
                  alt={`TOEIC Official Score Certificate - ${lang === 'en' ? 'Nguyen Hoang Huynh' : 'Nguyễn Hoàng Huynh'}`}
                  width={140}
                  height={100}
                  className="hh-cert-thumb-img"
                  loading="lazy"
                  decoding="async"
                />
                <div className="hh-cert-thumb-overlay" aria-hidden="true">
                  <span className="cert-zoom-btn">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                    <span>PDF ↗</span>
                  </span>
                </div>
              </div>

              <div className="hh-edu-details">
                <div className="hh-cert-badge-row">
                  <span className="ets-logo-txt-pill">ETS</span>
                  <span className="cert-status-tag">
                    <span className="cert-verified-dot" />
                    <span>{lang === 'vi' ? 'Đã xác thực' : (lang === 'zh' ? '已官方认证' : 'Verified')}</span>
                  </span>
                </div>
                <h4>{t('bento.cert.name')}</h4>
                <p className="edu-major">{t('bento.cert.issuer')}</p>
                <div className="edu-meta">
                  <span>{t('bento.cert.date')}</span>
                  <span className="meta-dot">•</span>
                  <span className="score-highlight">{t('bento.cert.score')}</span>
                </div>
                <div className="hh-cert-view-link">
                  <span>{lang === 'vi' ? 'Xem chi tiết chứng chỉ (PDF) ↗' : (lang === 'zh' ? '查看官方证书详情 (PDF) ↗' : 'View Certificate PDF ↗')}</span>
                </div>
              </div>
            </a>
          </div>
        </div>

        {/* ROW 3: GET IN TOUCH CONTACT CARD */}
        <div id="contact" className="hh-bento-card hh-contact-card">
          <div className="hh-contact-intro">
            <div className="hh-eyebrow-pill">
              <span>{t('bento.contact.eyebrow')}</span>
            </div>
            <h3 className="hh-contact-title">{t('bento.contact.title')}</h3>
            <p className="hh-contact-desc">
              {t('bento.contact.desc')}
            </p>
          </div>

          <form onSubmit={handleSendMessage} className="hh-contact-form">
            {formSuccess && (
              <div className="hh-form-alert success">
                {t('bento.contact.success')}
              </div>
            )}
            {formError && (
              <div className="hh-form-alert error">
                ⚠️ {formError}
              </div>
            )}

            <div className="hh-form-field">
              <input
                type="text"
                placeholder={t('bento.contact.namePlaceholder')}
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
              />
            </div>

            <div className="hh-form-field">
              <input
                type="email"
                placeholder={t('bento.contact.emailPlaceholder')}
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                required
              />
            </div>

            <div className="hh-form-field">
              <textarea
                rows={4}
                placeholder={t('bento.contact.msgPlaceholder')}
                value={formMessage}
                onChange={(e) => setFormMessage(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="hh-btn-send-message" disabled={formPending}>
              <span>{formPending ? t('bento.contact.sending') : t('bento.contact.sendBtn')}</span>
              <svg className="send-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </div>
      </div>

      {/* OFFICIAL CERTIFICATE LIGHTBOX MODAL */}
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
  );
}

/**
 * Backwards compatibility export
 */
export function AboutMeBento({ email }: AboutMeProps) {
  return (
    <>
      <AboutMeSection email={email} />
      <SkillsEducationContact email={email} />
    </>
  );
}
