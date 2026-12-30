'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ProjectListItem } from '@/lib/types';
import { isLocalImage } from '@/lib/is-local-image';
import { revealOnScroll } from '@/lib/reveal-on-scroll';
import { useProjectLoading } from '@/components/project-loading-overlay';
import { TechIcon } from '@/components/tech-icon';
import { ProjectPreviewVideo, getProjectPreviewVideo } from '@/components/project-preview-video';
import { useLanguage, type Language } from '@/context/language-context';
import { getLocalizedProject, isPublicLiveUrl, getCaseStudyReportUrl, isRealWorldProject } from '@/lib/project-translations';
import { buildProductOrderHref, triggerHomeProductOrder } from '@/lib/product-order';

interface FeaturedProjectsGridProps {
  projects: ProjectListItem[];
}

interface ProjectTiltCardProps {
  project: ProjectListItem;
}

const FALLBACK_COVERS_BY_SLUG: Record<string, string> = {
  'ticket-concert-agentic-rag': '/projects/ticket-concert-hero.png',
  'colorbox-event-lighting': '/projects/colorbox-hero.png',
  'fashion-nail-morley': '/projects/fashion-nail-hero-storefront.png',
  'weddingday-luke-khoi': '/projects/weddingday-demo-showcase.png',
  'huytran-biensodaugia': '/projects/huytran-bienso-hero.jpg',
  'wedding-hien-huy': '/projects/wedding-hien-huy-hero.png',
  'multi-event-digital-invitation': '/images/reference-invitation-home.png',
  'examplatform-ai': '/projects/exam-platform-hero-landing.png',
  'vk-digital-hub': '/projects/vk-digital-hero.png',
  'nh-huynh-portfolio': '/projects/portfolio-hero.png',
  'rent-house-smart-management': '/projects/rent-house-hero.png',
};

/**
 * Format any timeline string into standard Month/Year (MM/YYYY) format
 * Examples:
 * - "August 2025 – April 2026" -> "08/2025 – 04/2026"
 * - "April 2026 – Present" -> "04/2026 – Hiện tại" (vi) / "04/2026 – Present" (en)
 * - "September 2026 – October 2026" -> "09/2026 – 10/2026"
 */
export function formatTimelineMonthYear(rawTimeline?: string, lang: Language = 'vi'): string {
  if (!rawTimeline) return '';

  const monthMap: Record<string, string> = {
    january: '01', jan: '01',
    february: '02', feb: '02',
    march: '03', mar: '03',
    april: '04', apr: '04',
    may: '05',
    june: '06', jun: '06',
    july: '07', jul: '07',
    august: '08', aug: '08',
    september: '09', sep: '09', sept: '09',
    october: '10', oct: '10',
    november: '11', nov: '11',
    december: '12', dec: '12',
    'tháng 1': '01', 'tháng 01': '01',
    'tháng 2': '02', 'tháng 02': '02',
    'tháng 3': '03', 'tháng 03': '03',
    'tháng 4': '04', 'tháng 04': '04',
    'tháng 5': '05', 'tháng 05': '05',
    'tháng 6': '06', 'tháng 06': '06',
    'tháng 7': '07', 'tháng 07': '07',
    'tháng 8': '08', 'tháng 08': '08',
    'tháng 9': '09', 'tháng 09': '09',
    'tháng 10': '10',
    'tháng 11': '11',
    'tháng 12': '12',
  };

  let formatted = rawTimeline;

  // Replace English/Vietnamese month name + 4-digit year with MM/YYYY
  formatted = formatted.replace(/\b([a-zA-ZÀ-ỹ\s]+?)\s+(\d{4})\b/g, (match, monthStr, year) => {
    const key = monthStr.trim().toLowerCase();
    if (monthMap[key]) {
      return `${monthMap[key]}/${year}`;
    }
    return match;
  });

  // Handle "Present" / "Now" / "Hiện tại"
  const presentText = lang === 'vi' ? 'Hiện tại' : 'Present';
  formatted = formatted.replace(/\b(present|now|hiện tại)\b/gi, presentText);

  // Normalize dash
  formatted = formatted.replace(/\s*[-–—]\s*/g, ' – ');

  return formatted;
}

function ProjectTiltCard({ project }: ProjectTiltCardProps) {
  const { t, lang } = useLanguage();
  const showProjectLoading = useProjectLoading();
  const router = useRouter();
  const isRealWorld = isRealWorldProject(project.slug, project.projectType);
  const backlightRef = useRef<HTMLDivElement>(null);
  const ambientRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rafIdRef = useRef<number | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    // If theme sweep is running, freeze 3D tilt to prevent GPU composite glitching
    if (
      typeof document !== 'undefined' &&
      (document.documentElement.hasAttribute('data-theme-switching') ||
        document.documentElement.hasAttribute('data-theme-sweeping'))
    ) {
      return;
    }

    const card = e.currentTarget;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Relative mouse offset from center (-1 to 1)
    const percentX = (x - centerX) / centerX;
    const percentY = (y - centerY) / centerY;

    // Premium, noticeable 3D tilt (8.5deg for natural responsiveness)
    const maxTilt = 8.5;
    const rotateX = (-percentY * maxTilt).toFixed(2);
    const rotateY = (percentX * maxTilt).toFixed(2);

    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
    }

    rafIdRef.current = requestAnimationFrame(() => {
      // 1. Tilt card in 3D
      if (card) {
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.018, 1.018, 1.018)`;
        card.style.transition = 'transform 0.08s ease-out';
      }

      // 2. Light BEHIND the card follows cursor position in real-time
      if (backlightRef.current) {
        backlightRef.current.style.opacity = '0.85';
        backlightRef.current.style.background = `radial-gradient(circle 300px at ${x}px ${y}px, var(--card-glow, #38BDF8) 0%, transparent 75%)`;
        backlightRef.current.style.transform = `translate3d(${percentX * 20}px, ${percentY * 20}px, 0)`;
      }

      // 3. Ambient glow on card surface follows cursor
      if (ambientRef.current) {
        ambientRef.current.style.opacity = '0.22';
        ambientRef.current.style.background = `radial-gradient(circle 360px at ${x}px ${y}px, var(--card-glow, #38BDF8) 0%, transparent 65%)`;
      }

      // 4. Specular glare highlight on card surface follows cursor
      if (glareRef.current) {
        glareRef.current.style.opacity = '0.6';
        glareRef.current.style.background = `radial-gradient(circle 320px at ${x}px ${y}px, rgba(255, 255, 255, 0.45) 0%, transparent 65%)`;
      }
    });
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    if (
      typeof document !== 'undefined' &&
      (document.documentElement.hasAttribute('data-theme-switching') ||
        document.documentElement.hasAttribute('data-theme-sweeping'))
    ) {
      return;
    }
    e.currentTarget.style.transition = 'transform 0.15s ease-out, border-color 0.35s ease, box-shadow 0.35s ease';
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLElement>) => {
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
    }
    const card = e.currentTarget;
    card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.35s ease, box-shadow 0.35s ease';
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    if (backlightRef.current) {
      backlightRef.current.style.opacity = '0';
      backlightRef.current.style.transform = '';
      backlightRef.current.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    }
    if (ambientRef.current) {
      ambientRef.current.style.opacity = '0.06';
      ambientRef.current.style.transition = 'opacity 0.4s ease';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
      glareRef.current.style.transition = 'opacity 0.4s ease';
    }
  };

  const coverUrl =
    project.coverUrl?.trim() ||
    (!project.translations && FALLBACK_COVERS_BY_SLUG[project.slug]);
  const previewVideoUrl = !project.comingSoon ? getProjectPreviewVideo(project.slug) : null;
  const glowColor = project.themeColor || '#2563EB';
  const localized = getLocalizedProject(project, lang);
  const reportUrl = getCaseStudyReportUrl(project.reportUrl);
  const formattedTimeline = project.translations ? localized.timeline : formatTimelineMonthYear(project.timeline, lang);
  const displayTechs = project.technologies?.slice(0, 4) || [];
  const remainingCount = (project.technologies?.length || 0) - displayTechs.length;
  const isComingSoon = Boolean(project.comingSoon);
  const detailEnabled = !isComingSoon && Boolean(project.detailEnabled);
  const hasLive = !isComingSoon && isPublicLiveUrl(project.liveUrl, project.slug);
  const hasSource = !isComingSoon && isPublicLiveUrl(project.sourceUrl);

  const imageBoxContent = (
    <>
      {previewVideoUrl ? (
        <ProjectPreviewVideo
          src={previewVideoUrl}
          poster={coverUrl || undefined}
          className="hh-card-img"
          ariaLabel={localized.title}
        />
      ) : coverUrl ? (
        <Image
          src={coverUrl}
          alt={localized.title}
          width={720}
          height={460}
          sizes="(max-width: 640px) calc(100vw - 64px), (max-width: 820px) calc(100vw - 80px), (max-width: 1200px) 45vw, 550px"
          className="hh-card-img"
          loading="lazy"
          decoding="async"
          unoptimized={!isLocalImage(coverUrl)}
        />
      ) : (
        <span className="hh-card-cover-text">{localized.title}</span>
      )}
      {previewVideoUrl && (
        <span className="hh-card-redesign-badge">
          <span className="hh-redesign-dot" aria-hidden="true" />
          <span>{lang === 'vi' ? 'Giao diện mới dự kiến' : 'New UI Preview'}</span>
        </span>
      )}
      {isRealWorld ? (
        <span className="hh-card-cat-badge real-world" title={t('card.realWorldBadge')}>
          <span className="hh-real-world-star" aria-hidden="true">★</span>
          <span>{t('card.realWorldBadge')}</span>
        </span>
      ) : (
        <span className="hh-card-cat-badge">
          <span>{localized.category}</span>
        </span>
      )}
      <span className={`hh-card-status-badge ${isComingSoon ? 'coming-soon' : project.status === 'Ongoing' ? 'ongoing' : 'completed'}`}>
        <span className="hh-status-dot-ping" />
        <span>{localized.status}</span>
      </span>
    </>
  );

  return (
    <article
      ref={revealOnScroll}
      className="hh-project-card"
      style={{ '--card-glow': glowColor, cursor: detailEnabled ? 'pointer' : 'default' } as React.CSSProperties}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={(e) => {
        if (!detailEnabled) return;
        const target = e.target as HTMLElement;
        if (target.closest('a') || target.closest('button')) return;
        showProjectLoading();
        router.push(`/projects/${project.slug}`);
      }}
    >
      <div ref={backlightRef} className="hh-card-backlight-glow" aria-hidden="true" />
      <div ref={ambientRef} className="hh-project-card-ambient" aria-hidden="true" />
      <div ref={glareRef} className="hh-project-card-glare" aria-hidden="true" />

      {detailEnabled ? (
        <Link href={`/projects/${project.slug}`} className="hh-card-image-box">
          {imageBoxContent}
        </Link>
      ) : hasLive ? (
        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="hh-card-image-box">
          {imageBoxContent}
        </a>
      ) : (
        <div className="hh-card-image-box">{imageBoxContent}</div>
      )}

      {/* CARD BODY CONTENT */}
      <div className="hh-card-content">
        {detailEnabled ? (
          <Link href={`/projects/${project.slug}`} className="hh-card-title-link">
            <h3 className="hh-card-title">{localized.title}</h3>
          </Link>
        ) : hasLive ? (
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="hh-card-title-link">
            <h3 className="hh-card-title">{localized.title}</h3>
          </a>
        ) : (
          <div className="hh-card-title-link">
            <h3 className="hh-card-title">{localized.title}</h3>
          </div>
        )}

        {/* PROJECT SUMMARY / MÔ TẢ DỰ ÁN */}
        {localized.summary && (
          <p className="hh-card-summary" title={localized.summary}>
            {localized.summary}
          </p>
        )}

        {/* 1. VAI TRÒ & 2. THỜI GIAN THEO THÁNG/NĂM */}
        <div className="hh-card-meta-grid">
          <div className="hh-card-meta-box">
            <span className="hh-meta-label">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
              <span>{t('featured.role')}</span>
            </span>
            <span className="hh-meta-val" title={localized.role}>
              {localized.role}
            </span>
          </div>

          <div className="hh-card-meta-box">
            <span className="hh-meta-label">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              <span>{t('featured.timeline')}</span>
            </span>
            <span className="hh-meta-val" title={formattedTimeline}>
              {formattedTimeline}
            </span>
          </div>
        </div>

        {/* 3. CÔNG NGHỆ SỬ DỤNG */}
        <div className="hh-card-techs-section">
          <span className="hh-techs-label">{t('featured.techStack')}</span>
          <div className="hh-card-techs-list">
            {displayTechs.map((tech) => (
              <span key={tech} className="hh-card-tech-tag">
                <TechIcon name={tech} className="hh-card-tech-icon" />
                <span>{tech}</span>
              </span>
            ))}
            {remainingCount > 0 && (
              <span className="hh-card-tech-tag hh-tech-more">+{remainingCount}</span>
            )}
          </div>
        </div>

        {/* 4. CÁC NÚT: ẨN HOÀN TOÀN KHI SẮP RA MẮT; HIỆN KHI ĐÃ RA MẮT */}
        {isComingSoon ? (
          <div className="hh-card-coming-soon-strip" aria-label={lang === 'vi' ? 'Dự án sắp ra mắt' : 'Coming soon'}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>
              {lang === 'vi' ? 'Dự án sắp ra mắt' : 'Coming Soon'}
            </span>
          </div>
        ) : (
        <div className="hh-card-actions-row">
          {detailEnabled && (
            <Link
              href={`/projects/${project.slug}`}
              className="hh-card-btn hh-btn-card-detail"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
              </svg>
              <span>{t('featured.viewDetails')}</span>
            </Link>
          )}

          {detailEnabled && reportUrl && (
            <a
              href={reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hh-card-btn hh-btn-card-report"
              onClick={(e) => e.stopPropagation()}
              title={lang === 'vi' ? 'Xem báo cáo dự án' : 'View project report'}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <line x1="10" y1="9" x2="8" y2="9"/>
              </svg>
              <span>{t('featured.viewReport')}</span>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                <polyline points="15 3 21 3 21 9"/>
                <line x1="10" y1="14" x2="21" y2="3"/>
              </svg>
            </a>
          )}

          {hasLive && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`hh-card-btn ${detailEnabled ? 'hh-btn-card-live' : 'hh-btn-card-detail'}`}
              onClick={(e) => e.stopPropagation()}
            >
              <span>{t('featured.visitProduct')}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                <polyline points="15 3 21 3 21 9"/>
                <line x1="10" y1="14" x2="21" y2="3"/>
              </svg>
            </a>
          )}

          {hasSource && (
            <a
              href={project.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hh-card-btn hh-btn-card-live"
              onClick={(e) => e.stopPropagation()}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              <span>GitHub</span>
            </a>
          )}

          <button
            type="button"
            className="hh-card-btn hh-btn-card-order"
            onClick={(e) => {
              e.stopPropagation();
              const handled = triggerHomeProductOrder(localized.title, project.slug);
              if (!handled) {
                router.push(buildProductOrderHref(localized.title, project.slug));
              }
            }}
            title={lang === 'vi' ? 'Điền sẵn form tư vấn sản phẩm tương tự' : 'Pre-fill consultation form for a similar product'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            <span>{lang === 'vi' ? 'Tư vấn sản phẩm' : 'Product Consultation'}</span>
          </button>
        </div>
        )}
      </div>
    </article>
  );
}

export function FeaturedProjectsGrid({ projects }: FeaturedProjectsGridProps) {
  const { t, lang } = useLanguage();
  const [activeTab, setActiveTab] = useState('All');

  const inGroup = (project: ProjectListItem) => isRealWorldProject(project.slug, project.projectType);
  const categories = (project: ProjectListItem) => [project.category, project.translations?.en?.category].join(' ');
  const realWorldProjects = projects.filter(inGroup);
  const academicProjects = projects.filter(project => !inGroup(project));
  const tabs = [
    { id: 'All', label: t('filter.all'), items: projects },
    { id: 'RealWorld', label: '★ ' + t('filter.realWorld') + ' (' + realWorldProjects.length + ')', items: realWorldProjects },
    { id: 'Academic', label: t('filter.academic'), items: academicProjects },
    { id: 'Web Application', label: t('filter.webApp'), items: projects.filter(project =>
      /application|ứng dụng|web|\bai\b|cms|platform|nền tảng/i.test(categories(project))) },
    { id: 'Landing Page', label: t('filter.landing'), items: projects.filter(project =>
      /landing|trang đích|marketing|tiếp thị/i.test(categories(project))) },
    { id: 'Ongoing', label: t('filter.ongoing'), items: projects.filter(project => project.status === 'Ongoing') },
  ].filter(tab => tab.items.length);
  const current = tabs.find(tab => tab.id === activeTab) || tabs[0];

  const grid = (items: ProjectListItem[]) => (
    <div className="hh-projects-grid">
      {items.map(project => <ProjectTiltCard key={project._id || project.slug} project={project} />)}
    </div>
  );

  return (
    <section id="projects" data-section="projects" className="hh-featured-projects-section">
      <span id="work" className="sr-only" aria-hidden="true" />
      <div className="container">
        {/* SECTION HEADER */}
        <div className="hh-projects-header">
          <h2 className="hh-section-title">{t('featured.title')}</h2>

          <p className="hh-section-subtitle">
            {t('featured.subtitle')}
          </p>

          {tabs.length > 1 && (
            <div className="hh-filter-pills-row">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={current.id === tab.id}
                  className={`hh-filter-pill ${current.id === tab.id ? 'active' : ''} ${tab.id === 'RealWorld' ? 'hh-pill-real-world' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {!current ? (
          <p className="muted">{t('projects.emptyDesc')}</p>
        ) : current.id !== 'All' ? grid(current.items) : (
          <div className="hh-projects-segmented-showcase">
            {realWorldProjects.length > 0 && (
              <div className="hh-project-category-block" id="real-world-projects">
                <div className="hh-block-header">
                  <h3 className="hh-block-title">{t('featured.realWorld.title')}</h3>
                  <p className="hh-block-desc">{t('featured.realWorld.desc')}</p>
                </div>
                {grid(realWorldProjects)}
              </div>
            )}
            {realWorldProjects.length > 0 && academicProjects.length > 0 && (
              <div className="hh-projects-section-divider" aria-hidden="true">
                <span className="divider-line" />
              </div>
            )}
            {academicProjects.length > 0 && (
              <div className="hh-project-category-block" id="academic-projects">
                <div className="hh-block-header">
                  <h3 className="hh-block-title">{t('featured.academic.title')}</h3>
                  <p className="hh-block-desc">{t('featured.academic.desc')}</p>
                </div>
                {grid(academicProjects)}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
