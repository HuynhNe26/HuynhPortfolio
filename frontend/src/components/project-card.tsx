'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Project } from '@/lib/types';
import { TechIcon } from './tech-icon';
import { ProjectPreviewVideo, getProjectPreviewVideo } from './project-preview-video';
import { useLanguage } from '@/context/language-context';
import { getCaseStudyReportUrl, getLocalizedProject, isPublicLiveUrl } from '@/lib/project-translations';
import { buildProductOrderHref } from '@/lib/product-order';

export function ProjectCard({ project }: { project: Project; index?: number }) {
  const { lang, t } = useLanguage();
  const localized = getLocalizedProject(project, lang);
  const isComingSoon = Boolean(project.comingSoon);
  const previewVideoUrl = !isComingSoon ? getProjectPreviewVideo(project.slug) : null;
  const detailEnabled = !isComingSoon && Boolean(project.detailEnabled);
  const hasPublicLive = !isComingSoon && isPublicLiveUrl(project.liveUrl, project.slug);
  const hasPublicSource = !isComingSoon && isPublicLiveUrl(project.sourceUrl);
  const reportUrl = isComingSoon ? null : getCaseStudyReportUrl(project.reportUrl);

  const domain = hasPublicLive && project.liveUrl.startsWith('https://')
    ? new URL(project.liveUrl).hostname.replace(/^www\./, '') : localized.title;

  return (
    <article
      className="pro-project-card"
      style={{
        '--card-accent': project.themeColor || '#2563EB',
      } as React.CSSProperties}
    >
      {/* 1. BROWSER WINDOW MOCKUP WITH REAL SCREENSHOT */}
      <div className="pro-window-frame">
        <div className="pro-window-topbar">
          <div className="window-dots" aria-hidden="true">
            <span className="dot dot-red" />
            <span className="dot dot-yellow" />
            <span className="dot dot-green" />
          </div>

          <div className="pro-window-address">
            <span className="address-lock" aria-hidden="true">🔒</span>
            <span className="address-text">{domain}</span>
          </div>

          {isComingSoon ? (
            <span className="window-local-badge">
              <span className="hh-lang-text">{lang === 'vi' ? 'Sắp ra mắt' : 'Coming Soon'}</span>
            </span>
          ) : hasPublicLive ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="window-live-badge"
              title="Visit live production website"
            >
              <span className="hh-lang-text">
                {lang === 'vi' ? 'Trực tiếp' : 'Live'}
              </span>
              <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span className="window-local-badge">
              <span className="hh-lang-text">{t('projects.caseStudy')}</span>
            </span>
          )}
        </div>

        {detailEnabled ? (
          <Link
            href={`/projects/${project.slug}`}
            className="pro-screenshot-link"
            aria-label={`${t('projects.caseStudy')} — ${localized.title}`}
          >
            {previewVideoUrl ? (
              <div className="pro-screenshot-wrapper">
                <ProjectPreviewVideo
                  src={previewVideoUrl}
                  poster={project.coverUrl || undefined}
                  className="pro-screenshot-img"
                  ariaLabel={localized.title}
                />
              </div>
            ) : project.coverUrl ? (
              <div className="pro-screenshot-wrapper">
                <Image
                  src={project.coverUrl}
                  alt={localized.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="pro-screenshot-img"
                  unoptimized
                />
              </div>
            ) : (
              <div className="pro-screenshot-fallback">
                <div className="fallback-monogram">{localized.title.slice(0, 2).toUpperCase()}</div>
                <span className="hh-lang-text">{localized.category}</span>
              </div>
            )}

            <div className="pro-screenshot-overlay">
              <span className="overlay-pill">
                <span className="hh-lang-text">{t('projects.caseStudy')}</span>
                <span aria-hidden="true"> →</span>
              </span>
            </div>
          </Link>
        ) : hasPublicLive ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pro-screenshot-link"
            aria-label={`${t('projects.liveSite')} — ${localized.title}`}
          >
            {previewVideoUrl ? (
              <div className="pro-screenshot-wrapper">
                <ProjectPreviewVideo
                  src={previewVideoUrl}
                  poster={project.coverUrl || undefined}
                  className="pro-screenshot-img"
                  ariaLabel={localized.title}
                />
              </div>
            ) : project.coverUrl ? (
              <div className="pro-screenshot-wrapper">
                <Image
                  src={project.coverUrl}
                  alt={localized.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="pro-screenshot-img"
                  unoptimized
                />
              </div>
            ) : (
              <div className="pro-screenshot-fallback">
                <div className="fallback-monogram">{localized.title.slice(0, 2).toUpperCase()}</div>
                <span className="hh-lang-text">{localized.category}</span>
              </div>
            )}
          </a>
        ) : (
          <div className="pro-screenshot-link">
            {previewVideoUrl ? (
              <div className="pro-screenshot-wrapper">
                <ProjectPreviewVideo
                  src={previewVideoUrl}
                  poster={project.coverUrl || undefined}
                  className="pro-screenshot-img"
                  ariaLabel={localized.title}
                />
              </div>
            ) : project.coverUrl ? (
              <div className="pro-screenshot-wrapper">
                <Image
                  src={project.coverUrl}
                  alt={localized.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="pro-screenshot-img"
                  unoptimized
                />
              </div>
            ) : (
              <div className="pro-screenshot-fallback">
                <div className="fallback-monogram">{localized.title.slice(0, 2).toUpperCase()}</div>
                <span className="hh-lang-text">{localized.category}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. CARD CONTENT & METADATA */}
      <div className="pro-card-body">
        <div className="pro-card-meta-row">
          <span className="pro-category-tag">
            <span className="hh-lang-text">{localized.category}</span>
          </span>
          <span className={`pro-status-tag ${isComingSoon ? 'coming-soon' : project.status === 'Ongoing' ? 'ongoing' : 'completed'}`}>
            <span className="pro-status-dot" />
            <span className="hh-lang-text">{localized.status}</span>
          </span>
          <span className="pro-year-tag">{project.year}</span>
        </div>

        <h3 className="pro-card-title">
          {detailEnabled ? (
            <Link href={`/projects/${project.slug}`} className="pro-title-link">
              {localized.title}
            </Link>
          ) : hasPublicLive ? (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="pro-title-link">
              {localized.title}
            </a>
          ) : (
            <span className="pro-title-link">{localized.title}</span>
          )}
        </h3>

        <p className="pro-card-summary">{localized.summary}</p>

        {/* HIGHLIGHTED ENGINEERING SPECS */}
        <div className="pro-specs-snippet">
          <div className="snippet-item">
            <span className="snippet-label hh-lang-text">
              {lang === 'vi' ? 'Vai trò:' : 'Role:'}
            </span>
            <span className="snippet-val hh-lang-text">{localized.role}</span>
          </div>
          <div className="snippet-item">
            <span className="snippet-label hh-lang-text">
              {lang === 'vi' ? 'Thời gian:' : 'Timeline:'}
            </span>
            <span className="snippet-val hh-lang-text">{localized.timeline}</span>
          </div>
        </div>

        {/* TECH STACK BADGES */}
        <div className="pro-tech-row" aria-label="Technologies used">
          {project.technologies.slice(0, 5).map((tech) => (
            <span key={tech} className="pro-tech-pill">
              <TechIcon name={tech} className="pro-tech-icon" />
              <span>{tech}</span>
            </span>
          ))}
          {project.technologies.length > 5 && (
            <span className="pro-tech-pill more">+{project.technologies.length - 5}</span>
          )}
        </div>

        {/* CARD ACTIONS */}
        {isComingSoon ? (
          <div className="pro-coming-soon-strip" aria-label={lang === 'vi' ? 'Dự án sắp ra mắt' : 'Coming soon'}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>{lang === 'vi' ? 'Dự án sắp ra mắt' : 'Coming Soon'}</span>
          </div>
        ) : (
        <div className="pro-card-footer">
          {detailEnabled && (
            <Link
              href={`/projects/${project.slug}`}
              className="pro-btn-primary"
              id={`view-study-${project.slug}`}
            >
              <span className="hh-lang-text">{t('projects.caseStudy')}</span>
              <span aria-hidden="true">→</span>
            </Link>
          )}

          <div className="pro-secondary-actions">
            {detailEnabled && reportUrl && (
              <a href={reportUrl} target="_blank" rel="noopener noreferrer" className="button button-pro-report">
                <span className="hh-lang-text">{lang === 'vi' ? 'Xem báo cáo' : 'View report'}</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}

            {hasPublicLive && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={detailEnabled ? 'pro-btn-secondary' : 'pro-btn-primary'}
                title="Launch live website in new tab"
              >
                <span className="hh-lang-text">{t('projects.liveSite')}</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}

            {hasPublicSource && (
              <a
                href={project.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pro-btn-secondary"
                title="View source code on GitHub"
              >
                <span>GitHub</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}

            <Link
              href={buildProductOrderHref(localized.title, project.slug)}
              className="pro-btn-secondary button-pro-order"
            >
              <span className="hh-lang-text">
                {lang === 'vi' ? 'Tư vấn sản phẩm' : 'Product Consultation'}
              </span>
            </Link>
          </div>
        </div>
        )}
      </div>
    </article>
  );
}

export function EmptyProjects({ unavailable }: { unavailable: boolean }) {
  const { t } = useLanguage();
  return (
    <div className="pro-empty-card">
      <div className="empty-icon" aria-hidden="true">📂</div>
      <h3>{unavailable ? t('projects.emptyTitle') : t('projects.emptyTitle')}</h3>
      <p>{t('projects.emptyDesc')}</p>
      <Link className="pro-btn-primary" href="/#contact">
        <span className="hh-lang-text">{t('nav.contact')}</span>
        <span aria-hidden="true">↗</span>
      </Link>
    </div>
  );
}
