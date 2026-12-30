'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { ProjectListItem } from '@/lib/types';
import { isLocalImage } from '@/lib/is-local-image';
import { TechIcon } from './tech-icon';
import { ProjectPreviewVideo, getProjectPreviewVideo } from './project-preview-video';
import { useLanguage } from '@/context/language-context';
import {
  getLocalizedProject,
  isPublicLiveUrl,
  getCaseStudyReportUrl,
  isRealWorldProject,
} from '@/lib/project-translations';
import { buildProductOrderHref } from '@/lib/product-order';

export function ProjectStackShowcase({ projects }: { projects: ProjectListItem[] }) {
  const { t, lang } = useLanguage();

  if (!projects || projects.length === 0) {
    return (
      <div className="pro-empty-card">
        <div className="empty-icon" aria-hidden="true">📂</div>
        <h3>{t('projects.emptyTitle')}</h3>
        <p>{t('projects.emptyDesc')}</p>
      </div>
    );
  }

  return (
    <div className="project-stack-deck">
      {projects.map((project, index) => {
        const localized = getLocalizedProject(project, lang);
        const isComingSoon = Boolean(project.comingSoon);
        const previewVideoUrl = !isComingSoon ? getProjectPreviewVideo(project.slug) : null;
        const detailEnabled = !isComingSoon && Boolean(project.detailEnabled);
        const reportUrl = detailEnabled ? getCaseStudyReportUrl(project.reportUrl) : null;
        const hasPublicLive = !isComingSoon && isPublicLiveUrl(project.liveUrl, project.slug);

        // Up to 3 localized key features
        const keyFeatures = localized.features.slice(0, 3);

        return (
          <article
            key={project._id || project.slug}
            className="horizontal-stack-card horizontal-stack-backdrop"
            style={
              {
                '--card-index': index,
                '--project-accent': project.themeColor || '#38BDF8',
                '--project-accent-bg': project.themeBg || '#0F172A',
              } as React.CSSProperties
            }
          >
            {/* FULL-BLEED BACKGROUND IMAGE OR RUNNING VIDEO */}
            <div className="horizontal-card-bg" aria-hidden="true">
              {previewVideoUrl ? (
                <ProjectPreviewVideo
                  src={previewVideoUrl}
                  poster={project.coverUrl || undefined}
                  className="horizontal-bg-media"
                  ariaLabel={localized.title}
                />
              ) : project.coverUrl ? (
                <Image
                  src={project.coverUrl}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 1200px"
                  className="horizontal-bg-media"
                  unoptimized={!isLocalImage(project.coverUrl)}
                />
              ) : (
                <div className="horizontal-bg-fallback" />
              )}
              <div className="horizontal-card-scrim" />
            </div>

            {/* FOREGROUND LAYER: BALANCED CONTENT ON LEFT, EASY-ACCESS ACTIONS ON RIGHT */}
            <div className="horizontal-card-overlay-grid">
              <div className="horizontal-card-content">
                <div className="card-pills-row">
                  {isRealWorldProject(project.slug, project.projectType) && (
                    <span className="card-real-world-pill">
                      <span aria-hidden="true">★ </span>
                      <span className="hh-lang-text">{t('card.realWorldBadge')}</span>
                    </span>
                  )}
                  <span className="card-category-pill">
                    <span className="hh-lang-text">{localized.category}</span>
                  </span>
                  <span
                    className={`card-status-pill ${
                      isComingSoon
                        ? 'coming-soon'
                        : project.status === 'Ongoing'
                          ? 'ongoing'
                          : 'completed'
                    }`}
                  >
                    <span className="pro-status-dot" />
                    <span className="hh-lang-text">{localized.status}</span>
                  </span>
                  {previewVideoUrl && (
                    <span className="card-redesign-pill">
                      <span className="hh-redesign-dot" aria-hidden="true" />
                      <span className="hh-lang-text">
                        {lang === 'vi' ? 'Giao diện mới dự kiến' : 'New UI Preview'}
                      </span>
                    </span>
                  )}
                  <span className="card-year-pill">{project.year}</span>
                </div>

                <h3 className="horizontal-card-title">
                  {detailEnabled ? (
                    <Link href={`/projects/${project.slug}`} className="card-title-link">
                      {localized.title}
                    </Link>
                  ) : hasPublicLive ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="card-title-link"
                    >
                      {localized.title}
                    </a>
                  ) : (
                    <span className="card-title-link">{localized.title}</span>
                  )}
                </h3>

                <p className="horizontal-card-summary">{localized.summary}</p>

                {keyFeatures.length > 0 && (
                  <div className="card-features-list">
                    <span className="features-list-label hh-lang-text">
                      {t('projects.featuresTitle')}
                    </span>
                    <ul>
                      {keyFeatures.map((feat, featIdx) => {
                        const descText =
                          feat.description.length > 105
                            ? `${feat.description.slice(0, 102)}...`
                            : feat.description;
                        return (
                          <li
                            key={
                              'id' in feat && feat.id
                                ? feat.id
                                : `${project.slug}-feat-${featIdx}`
                            }
                          >
                            <span className="feature-dot" aria-hidden="true" />
                            <span className="hh-lang-text">
                              <strong>{feat.title}:</strong> {descText}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                <div className="card-tech-row" aria-label="Technologies used">
                  {project.technologies.slice(0, 6).map((tech) => (
                    <span key={tech} className="horizontal-tech-pill">
                      <TechIcon name={tech} className="horizontal-tech-icon" />
                      <span>{tech}</span>
                    </span>
                  ))}
                  {project.technologies.length > 6 && (
                    <span className="horizontal-tech-pill more">
                      +{project.technologies.length - 6}
                    </span>
                  )}
                </div>
              </div>

              {/* RIGHT ACTION RAIL: EASY TO SPOT & CLICK */}
              <div className="horizontal-card-right-actions">
                {isComingSoon ? (
                  <div
                    className="pro-coming-soon-strip horizontal-backdrop-coming-soon"
                    aria-label={lang === 'vi' ? 'Dự án sắp ra mắt' : 'Coming soon'}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    <span>{lang === 'vi' ? 'Dự án sắp ra mắt' : 'Coming Soon'}</span>
                  </div>
                ) : (
                  <>
                    {hasPublicLive && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="horizontal-cta-btn horizontal-cta-primary"
                      >
                        <span className="hh-lang-text">
                          {lang === 'vi' ? 'Xem sản phẩm' : 'View Product'}
                        </span>
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </a>
                    )}

                    {detailEnabled && (
                      <Link
                        href={`/projects/${project.slug}`}
                        className="horizontal-cta-btn horizontal-cta-glass"
                      >
                        <span className="hh-lang-text">{t('projects.caseStudy')}</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    )}

                    {reportUrl && (
                      <a
                        href={reportUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="horizontal-cta-btn horizontal-cta-glass"
                      >
                        <span className="hh-lang-text">{t('projects.viewReport')}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}

                    <Link
                      href={buildProductOrderHref(localized.title, project.slug)}
                      className="horizontal-cta-btn horizontal-cta-accent"
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                      <span className="hh-lang-text">
                        {lang === 'vi' ? 'Tư vấn sản phẩm' : 'Product Consultation'}
                      </span>
                    </Link>

                    <Link href="/#contact" className="horizontal-cta-btn horizontal-cta-glass">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                      <span className="hh-lang-text">
                        {lang === 'vi' ? 'Liên hệ ngay' : 'Contact Now'}
                      </span>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
