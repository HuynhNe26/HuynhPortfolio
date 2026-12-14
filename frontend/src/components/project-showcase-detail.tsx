'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Project, ProjectListItem, ScreenshotItem } from '@/lib/types';
import { useLanguage } from '@/context/language-context';
import { getLocalizedProject, isPublicLiveUrl } from '@/lib/project-translations';
import {
  getShowcaseCopy,
  getCaseStudyNarrative,
  getCaseStudyPresentation,
  getCaseStudyReportUrl,
  getShowcaseFeatures,
  getShowcaseGallery,
} from '@/lib/case-study-content';
import { formatTimelineMonthYear, isRealWorldProject } from '@/components/featured-projects-grid';
import { TechIcon } from '@/components/tech-icon';
import { isLocalImage } from '@/lib/is-local-image';

interface ProjectShowcaseDetailProps {
  project: Project;
  prevProject: ProjectListItem | null;
  nextProject: ProjectListItem | null;
}

export function ProjectShowcaseDetail({
  project,
  prevProject,
  nextProject,
}: ProjectShowcaseDetailProps) {
  const { lang } = useLanguage();
  const c = getShowcaseCopy(lang);
  const localized = getLocalizedProject(project, lang);
  const presentation = getCaseStudyPresentation(project, lang);
  const narrative = getCaseStudyNarrative(project, lang);
  const features = getShowcaseFeatures(project, lang);
  const gallery = getShowcaseGallery(project, lang);
  const reportUrl = getCaseStudyReportUrl(project.reportUrl);

  const isRealWorld = isRealWorldProject(project.slug);
  const hasPublicLive = isPublicLiveUrl(project.liveUrl) && project.slug !== 'nh-huynh-portfolio';
  const formattedTimeline = formatTimelineMonthYear(localized.timeline || project.timeline, lang);

  let domain = `${project.slug}.app`;
  if (hasPublicLive && project.liveUrl) {
    try {
      domain = new URL(project.liveUrl).hostname.replace(/^www\./, '');
    } catch {
      domain = `${project.slug}.app`;
    }
  }

  const [activeFeatureIdx, setActiveFeatureIdx] = useState(0);
  const [showAllGallery, setShowAllGallery] = useState(false);
  const [lightbox, setLightbox] = useState<{ items: ScreenshotItem[]; index: number } | null>(null);

  useEffect(() => {
    setActiveFeatureIdx(0);
    setShowAllGallery(false);
    setLightbox(null);
  }, [project.slug]);

  useEffect(() => {
    if (!lightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightbox(null);
      } else if (e.key === 'ArrowRight') {
        setLightbox((curr) =>
          curr ? { ...curr, index: (curr.index + 1) % curr.items.length } : null
        );
      } else if (e.key === 'ArrowLeft') {
        setLightbox((curr) =>
          curr ? { ...curr, index: (curr.index - 1 + curr.items.length) % curr.items.length } : null
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightbox]);

  const safeFeatureIdx = Math.min(activeFeatureIdx, Math.max(0, features.length - 1));
  const currentFeature = features[safeFeatureIdx];
  const visibleGallery = showAllGallery ? gallery : gallery.slice(0, 6);

  const openHeroLightbox = () => {
    const heroUrl = project.coverUrl || gallery[0]?.url;
    if (!heroUrl) return;
    const allItems: ScreenshotItem[] =
      gallery.length > 0
        ? gallery
        : [{ url: heroUrl, caption: localized.title, alt: localized.title }];
    const matchIdx = allItems.findIndex((g) => g.url === heroUrl);
    setLightbox({ items: allItems, index: matchIdx >= 0 ? matchIdx : 0 });
  };

  const openFeatureLightbox = () => {
    if (!currentFeature?.screenshotUrl) return;
    const featureSlides: ScreenshotItem[] = features.map((f) => ({
      url: f.screenshotUrl,
      caption: f.title,
      description: f.description,
      alt: f.screenshotAlt || f.title,
    }));
    setLightbox({ items: featureSlides, index: safeFeatureIdx });
  };

  const prevLocalized = prevProject ? getLocalizedProject(prevProject, lang) : null;
  const nextLocalized = nextProject ? getLocalizedProject(nextProject, lang) : null;

  return (
    <div
      className="hh-showcase-page"
      style={
        {
          '--showcase-accent': project.themeColor || '#2563EB',
          '--showcase-tint': project.themeBg || '#EFF6FF',
        } as React.CSSProperties
      }
    >
      {/* 1. HERO OVERVIEW & LIVE INTERFACE FRAME */}
      <header className="hh-sc-hero">
        <div className="container">
          <div className="hh-sc-topbar">
            <Link href="/projects" className="hh-sc-back-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              <span className="hh-lang-text">{c.back}</span>
            </Link>

            <div className="hh-sc-badges">
              {isRealWorld && (
                <span className="hh-sc-pill real-world">
                  <span aria-hidden="true">★</span>
                  <span className="hh-lang-text">{c.realWorldBadge}</span>
                </span>
              )}
              <span className={`hh-sc-pill status ${project.status === 'Ongoing' ? 'ongoing' : 'completed'}`}>
                <span className="hh-sc-status-dot" aria-hidden="true" />
                <span className="hh-lang-text">
                  {project.status === 'Ongoing' ? c.ongoing : c.completed}
                </span>
              </span>
              <span className="hh-sc-pill year">{project.year}</span>
            </div>
          </div>

          <div className="hh-sc-hero-grid">
            <div className="hh-sc-hero-copy">
              <span className="hh-sc-category-tag">
                <span className="hh-lang-text">{localized.category}</span>
              </span>

              <h1 className="hh-sc-title hh-lang-text">{localized.title}</h1>

              {presentation.subtitle && (
                <p className="hh-sc-tagline hh-lang-text">{presentation.subtitle}</p>
              )}

              <p className="hh-sc-summary hh-lang-text">{localized.summary}</p>

              <div className="hh-sc-cta-row">
                {hasPublicLive ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hh-sc-btn hh-sc-btn-primary"
                  >
                    <span className="hh-lang-text">{c.live}</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                ) : (
                  <a href="#showcase-features" className="hh-sc-btn hh-sc-btn-primary">
                    <span className="hh-lang-text">{c.exploreFeatures}</span>
                    <span aria-hidden="true">↓</span>
                  </a>
                )}

                {project.sourceUrl && (
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hh-sc-btn hh-sc-btn-secondary"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                    </svg>
                    <span className="hh-lang-text">{c.source}</span>
                  </a>
                )}

                {reportUrl && (
                  <a
                    href={reportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hh-sc-btn hh-sc-btn-secondary"
                  >
                    <span className="hh-lang-text">{c.report}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>

            {/* INTERACTIVE BROWSER MOCKUP */}
            <div className="hh-sc-browser-shell">
              <div className="hh-sc-browser-bar">
                <div className="hh-sc-browser-dots" aria-hidden="true">
                  <span className="dot-r" />
                  <span className="dot-y" />
                  <span className="dot-g" />
                </div>
                <div className="hh-sc-browser-url">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <span>{domain}</span>
                </div>
                {hasPublicLive && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hh-sc-browser-live-link"
                  >
                    <span className="hh-lang-text">{c.openLiveSite}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                className="hh-sc-browser-viewport"
                onClick={openHeroLightbox}
                aria-label={`${c.enlarge} — ${localized.title}`}
              >
                {project.coverUrl ? (
                  <Image
                    src={project.coverUrl}
                    alt={localized.title}
                    width={1280}
                    height={800}
                    priority
                    unoptimized={!isLocalImage(project.coverUrl)}
                    className="hh-sc-browser-img"
                  />
                ) : (
                  <div className="hh-sc-browser-fallback">{localized.title}</div>
                )}
                <span className="hh-sc-zoom-badge">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    <line x1="11" y1="8" x2="11" y2="14" />
                    <line x1="8" y1="11" x2="14" y2="11" />
                  </svg>
                  <span className="hh-lang-text">{c.enlarge}</span>
                </span>
              </button>
            </div>
          </div>

          {/* 4-ITEM QUICK FACTS STRIP */}
          <dl className="hh-sc-facts-grid">
            <div className="hh-sc-fact-card">
              <dt className="hh-lang-text">{c.role}</dt>
              <dd className="hh-lang-text">{localized.role}</dd>
            </div>
            <div className="hh-sc-fact-card">
              <dt className="hh-lang-text">{c.team}</dt>
              <dd className="hh-lang-text">
                {project.teamSize && project.teamSize > 1
                  ? `${project.teamSize} ${c.members}`
                  : c.solo}
              </dd>
            </div>
            <div className="hh-sc-fact-card">
              <dt className="hh-lang-text">{c.timeline}</dt>
              <dd className="hh-lang-text">{formattedTimeline || project.year}</dd>
            </div>
            <div className="hh-sc-fact-card">
              <dt className="hh-lang-text">{c.field}</dt>
              <dd className="hh-lang-text">{localized.category}</dd>
            </div>
          </dl>
        </div>
      </header>

      {/* 2. 3-CARD VALUE SUMMARY (NEED -> SOLUTION -> IMPACT) */}
      <section className="hh-sc-section hh-sc-story-section">
        <div className="container">
          <div className="hh-sc-section-head">
            <span className="hh-sc-eyebrow hh-lang-text">{c.storyEyebrow}</span>
            <h2 className="hh-sc-h2 hh-lang-text">{c.storyTitle}</h2>
            <p className="hh-sc-lead hh-lang-text">{c.storySubtitle}</p>
          </div>

          <div className="hh-sc-value-grid">
            <article className="hh-sc-value-card problem">
              <div className="hh-sc-value-top">
                <span className="hh-sc-step-num">01</span>
                <div className="hh-sc-value-titles">
                  <h3 className="hh-lang-text">{c.problemLabel}</h3>
                  <span className="hh-lang-text">{c.problemSub}</span>
                </div>
              </div>
              <p className="hh-sc-value-body hh-lang-text">{narrative.problem}</p>
            </article>

            <article className="hh-sc-value-card approach">
              <div className="hh-sc-value-top">
                <span className="hh-sc-step-num">02</span>
                <div className="hh-sc-value-titles">
                  <h3 className="hh-lang-text">{c.approachLabel}</h3>
                  <span className="hh-lang-text">{c.approachSub}</span>
                </div>
              </div>
              <p className="hh-sc-value-body hh-lang-text">{narrative.approach}</p>
            </article>

            <article className="hh-sc-value-card outcome">
              <div className="hh-sc-value-top">
                <span className="hh-sc-step-num">03</span>
                <div className="hh-sc-value-titles">
                  <h3 className="hh-lang-text">{c.outcomeLabel}</h3>
                  <span className="hh-lang-text">{c.outcomeSub}</span>
                </div>
              </div>
              <p className="hh-sc-value-body hh-lang-text">{narrative.outcome}</p>
            </article>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE KEY FEATURES SHOWCASE */}
      {features.length > 0 && (
        <section id="showcase-features" className="hh-sc-section hh-sc-features-section">
          <div className="container">
            <div className="hh-sc-section-head">
              <span className="hh-sc-eyebrow hh-lang-text">{c.featuresEyebrow}</span>
              <h2 className="hh-sc-h2 hh-lang-text">{c.featuresTitle}</h2>
              <p className="hh-sc-lead hh-lang-text">{c.featuresSubtitle}</p>
            </div>

            <div className="hh-sc-features-layout">
              <div className="hh-sc-feature-list" role="tablist" aria-label={c.featuresTitle}>
                {features.map((feat, idx) => {
                  const isActive = idx === safeFeatureIdx;
                  return (
                    <button
                      key={feat.id || idx}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`hh-sc-feature-tab ${isActive ? 'is-active' : ''}`}
                      onClick={() => setActiveFeatureIdx(idx)}
                    >
                      <span className="hh-sc-feat-index">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="hh-sc-feat-copy">
                        <strong className="hh-sc-feat-title hh-lang-text">{feat.title}</strong>
                        <p className="hh-sc-feat-desc hh-lang-text">{feat.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {currentFeature && (
                <div className="hh-sc-feature-stage" role="tabpanel">
                  <div className="hh-sc-stage-card">
                    <div className="hh-sc-stage-bar">
                      <span className="hh-sc-stage-badge">
                        <span className="hh-lang-text">{c.featureScreenTag}</span>{' '}
                        <strong>
                          {String(safeFeatureIdx + 1).padStart(2, '0')} / {String(features.length).padStart(2, '0')}
                        </strong>
                      </span>

                      {features.length > 1 && (
                        <div className="hh-sc-stage-Controls">
                          <button
                            type="button"
                            className="hh-sc-mini-nav"
                            onClick={() =>
                              setActiveFeatureIdx((safeFeatureIdx - 1 + features.length) % features.length)
                            }
                            aria-label={c.prevFeature}
                          >
                            ← <span className="hh-lang-text">{c.prevFeature}</span>
                          </button>
                          <button
                            type="button"
                            className="hh-sc-mini-nav"
                            onClick={() =>
                              setActiveFeatureIdx((safeFeatureIdx + 1) % features.length)
                            }
                            aria-label={c.nextFeature}
                          >
                            <span className="hh-lang-text">{c.nextFeature}</span> →
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      className="hh-sc-stage-screen"
                      onClick={openFeatureLightbox}
                      aria-label={`${c.enlarge} — ${currentFeature.title}`}
                    >
                      <Image
                        src={currentFeature.screenshotUrl}
                        alt={currentFeature.screenshotAlt || currentFeature.title}
                        width={1200}
                        height={760}
                        unoptimized={!isLocalImage(currentFeature.screenshotUrl)}
                        className="hh-sc-stage-img"
                      />
                      <span className="hh-sc-zoom-badge">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                          <circle cx="11" cy="11" r="8" />
                          <line x1="21" y1="21" x2="16.65" y2="16.65" />
                          <line x1="11" y1="8" x2="11" y2="14" />
                          <line x1="8" y1="11" x2="14" y2="11" />
                        </svg>
                        <span className="hh-lang-text">{c.enlarge}</span>
                      </span>
                    </button>

                    <div className="hh-sc-stage-caption">
                      <h3 className="hh-lang-text">{currentFeature.title}</h3>
                      <p className="hh-lang-text">{currentFeature.description}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 4. INTERFACE SCREEN GALLERY */}
      {gallery.length > 1 && (
        <section className="hh-sc-section hh-sc-gallery-section">
          <div className="container">
            <div className="hh-sc-section-head">
              <span className="hh-sc-eyebrow hh-lang-text">{c.galleryEyebrow}</span>
              <h2 className="hh-sc-h2 hh-lang-text">{c.galleryTitle}</h2>
              <p className="hh-sc-lead hh-lang-text">{c.gallerySubtitle}</p>
            </div>

            <div className="hh-sc-gallery-grid">
              {visibleGallery.map((item, idx) => (
                <button
                  key={`${item.url}-${idx}`}
                  type="button"
                  className="hh-sc-gallery-card"
                  onClick={() => setLightbox({ items: gallery, index: idx })}
                >
                  <div className="hh-sc-gallery-thumb">
                    <Image
                      src={item.url}
                      alt={item.alt || item.caption}
                      width={720}
                      height={460}
                      unoptimized={!isLocalImage(item.url)}
                      className="hh-sc-gallery-img"
                    />
                    <span className="hh-sc-gallery-zoom" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                    </span>
                  </div>
                  <div className="hh-sc-gallery-meta">
                    <span className="hh-sc-gallery-num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="hh-sc-gallery-caption hh-lang-text">{item.caption}</span>
                  </div>
                </button>
              ))}
            </div>

            {gallery.length > 6 && (
              <div className="hh-sc-gallery-more-wrap">
                <button
                  type="button"
                  className="hh-sc-btn hh-sc-btn-secondary"
                  onClick={() => setShowAllGallery((prev) => !prev)}
                >
                  <span className="hh-lang-text">
                    {showAllGallery
                      ? c.showLessScreens
                      : `${c.showAllScreens} (${gallery.length})`}
                  </span>
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. CLEAN TECHNOLOGY STACK */}
      {project.technologies && project.technologies.length > 0 && (
        <section className="hh-sc-section hh-sc-stack-section">
          <div className="container">
            <div className="hh-sc-section-head">
              <span className="hh-sc-eyebrow hh-lang-text">{c.stackEyebrow}</span>
              <h2 className="hh-sc-h2 hh-lang-text">{c.stackTitle}</h2>
              <p className="hh-sc-lead hh-lang-text">{c.stackSubtitle}</p>
            </div>

            <ul className="hh-sc-tech-grid">
              {project.technologies.map((tech) => (
                <li key={tech} className="hh-sc-tech-card">
                  <span className="hh-sc-tech-icon" aria-hidden="true">
                    <TechIcon name={tech} className="w-6 h-6" />
                  </span>
                  <span className="hh-sc-tech-name">{tech}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 6. CLIENT CTA & PREV/NEXT PROJECT NAVIGATION */}
      <section className="hh-sc-section hh-sc-bottom-section">
        <div className="container">
          <div className="hh-sc-cta-banner">
            <span className="hh-sc-cta-eyebrow hh-lang-text">{c.ctaEyebrow}</span>
            <h2 className="hh-sc-cta-title hh-lang-text">{c.ctaTitle}</h2>
            <p className="hh-sc-cta-desc hh-lang-text">{c.ctaDesc}</p>
            <div className="hh-sc-cta-actions">
              <Link href="/contact" className="hh-sc-btn hh-sc-btn-primary">
                <span className="hh-lang-text">{c.ctaPrimary}</span>
                <span aria-hidden="true">→</span>
              </Link>
              {hasPublicLive && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hh-sc-btn hh-sc-btn-secondary"
                >
                  <span className="hh-lang-text">{c.live}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
              <Link href="/projects" className="hh-sc-btn hh-sc-btn-secondary">
                <span className="hh-lang-text">{c.ctaSecondary}</span>
              </Link>
            </div>
          </div>

          {(prevProject || nextProject) && (
            <nav className="hh-sc-pager" aria-label="Project navigation">
              {prevProject && prevLocalized ? (
                <Link href={`/projects/${prevProject.slug}`} className="hh-sc-pager-card">
                  {prevProject.coverUrl && (
                    <div className="hh-sc-pager-thumb">
                      <Image
                        src={prevProject.coverUrl}
                        alt={prevLocalized.title}
                        width={160}
                        height={104}
                        unoptimized={!isLocalImage(prevProject.coverUrl)}
                      />
                    </div>
                  )}
                  <div className="hh-sc-pager-text">
                    <span className="hh-sc-pager-dir hh-lang-text">← {c.previousProject}</span>
                    <strong className="hh-lang-text">{prevLocalized.title}</strong>
                  </div>
                </Link>
              ) : (
                <div />
              )}

              {nextProject && nextLocalized && (
                <Link href={`/projects/${nextProject.slug}`} className="hh-sc-pager-card is-next">
                  <div className="hh-sc-pager-text">
                    <span className="hh-sc-pager-dir hh-lang-text">{c.nextProject} →</span>
                    <strong className="hh-lang-text">{nextLocalized.title}</strong>
                  </div>
                  {nextProject.coverUrl && (
                    <div className="hh-sc-pager-thumb">
                      <Image
                        src={nextProject.coverUrl}
                        alt={nextLocalized.title}
                        width={160}
                        height={104}
                        unoptimized={!isLocalImage(nextProject.coverUrl)}
                      />
                    </div>
                  )}
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>

      {/* FULLSCREEN IMAGE LIGHTBOX */}
      {lightbox && lightbox.items[lightbox.index] && (
        <div
          className="hh-sc-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.items[lightbox.index].caption}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightbox(null);
          }}
        >
          <div className="hh-sc-lightbox-modal">
            <div className="hh-sc-lightbox-top">
              <span className="hh-sc-lightbox-counter">
                <span className="hh-lang-text">{c.imageCounter}</span>{' '}
                {lightbox.index + 1} / {lightbox.items.length} —{' '}
                <strong>{lightbox.items[lightbox.index].caption}</strong>
              </span>
              <button
                type="button"
                className="hh-sc-lightbox-close"
                onClick={() => setLightbox(null)}
                aria-label={c.close}
              >
                ✕
              </button>
            </div>

            <div className="hh-sc-lightbox-body">
              {lightbox.items.length > 1 && (
                <button
                  type="button"
                  className="hh-sc-lightbox-arrow prev"
                  onClick={() =>
                    setLightbox({
                      ...lightbox,
                      index: (lightbox.index - 1 + lightbox.items.length) % lightbox.items.length,
                    })
                  }
                  aria-label={c.previousImage}
                >
                  ‹
                </button>
              )}

              <div className="hh-sc-lightbox-img-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={lightbox.items[lightbox.index].url}
                  alt={lightbox.items[lightbox.index].alt || lightbox.items[lightbox.index].caption}
                  className="hh-sc-lightbox-img"
                />
              </div>

              {lightbox.items.length > 1 && (
                <button
                  type="button"
                  className="hh-sc-lightbox-arrow next"
                  onClick={() =>
                    setLightbox({
                      ...lightbox,
                      index: (lightbox.index + 1) % lightbox.items.length,
                    })
                  }
                  aria-label={c.nextImage}
                >
                  ›
                </button>
              )}
            </div>

            {lightbox.items[lightbox.index].description && (
              <p className="hh-sc-lightbox-desc">
                {lightbox.items[lightbox.index].description}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
