'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/context/language-context';
import { DEFAULT_POPUP_ITEMS, type PopupAnnouncementItem } from '@/lib/popup-defaults';
import { revealOnScroll } from '@/lib/reveal-on-scroll';
import {
  getVideoPosterUrl,
  isPopupModalOpen,
  POPUP_CLOSED_EVENT,
  POPUP_OPENED_EVENT,
  resolveOptimizedVideoUrl,
} from '@/lib/video-media';
import styles from './latest-announcements.module.css';

interface LatestAnnouncementsSectionProps {
  enabled?: boolean;
  autoAdvanceSeconds?: number;
  videoUrl?: string;
  brandName?: string;
  englishName?: string;
  items?: PopupAnnouncementItem[];
}

function normalizeSlide(item: PopupAnnouncementItem, fallbackVideoUrl: string): PopupAnnouncementItem {
  const isVideo =
    item.mediaType === 'video' ||
    (!item.mediaType && Boolean(item.videoUrl));

  if (isVideo) {
    const rawUrl = item.videoUrl || fallbackVideoUrl;
    const resolvedVideoUrl = resolveOptimizedVideoUrl(rawUrl);
    return {
      ...item,
      mediaType: 'video',
      videoUrl: resolvedVideoUrl,
    };
  }

  return {
    ...item,
    mediaType: 'image',
    videoUrl: '',
  };
}

export function LatestAnnouncementsSection({
  enabled = true,
  autoAdvanceSeconds = 7,
  videoUrl = '/videos/colorbox-preview.mp4',
  brandName = 'Nguyễn Hoàng Huynh',
  englishName = 'Nguyen Hoang Huynh',
  items,
}: LatestAnnouncementsSectionProps) {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  const [activeIndex, setActiveIndex] = useState(0);
  const [isNearView, setIsNearView] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [videoBuffering, setVideoBuffering] = useState(false);
  const [audioMutedHint, setAudioMutedHint] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const videoFillRef = useRef<HTMLSpanElement | null>(null);
  const userMutedRef = useRef(false);
  const ignoreVolumeEventsUntilRef = useRef(0);

  const resolvedVideoSrc = resolveOptimizedVideoUrl(videoUrl);

  const slides = useMemo(() => {
    if (!enabled) return [];
    const source = items !== undefined ? items : DEFAULT_POPUP_ITEMS;
    return source
      .filter((item) => item && item.enabled !== false && item.id !== 'new-interface-2027')
      .map((item) => normalizeSlide(item, resolvedVideoSrc));
  }, [enabled, items, resolvedVideoSrc]);

  const safeAutoAdvanceMs = Math.max(3, Math.min(60, Number(autoAdvanceSeconds) || 7)) * 1000;
  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  const activeSlide = slides[safeIndex];
  const activeSlideId = activeSlide?.id;
  const isActiveVideoSlide = Boolean(activeSlide?.videoUrl);

  // Observe whether this section is near/visible in viewport so inline videos never load or play off-screen
  useEffect(() => {
    setPopupOpen(isPopupModalOpen());
    const onPopupOpened = () => setPopupOpen(true);
    const onPopupClosed = () => setPopupOpen(false);
    window.addEventListener(POPUP_OPENED_EVENT, onPopupOpened);
    window.addEventListener(POPUP_CLOSED_EVENT, onPopupClosed);

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return () => {
        window.removeEventListener(POPUP_OPENED_EVENT, onPopupOpened);
        window.removeEventListener(POPUP_CLOSED_EVENT, onPopupClosed);
      };
    }

    const nearObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsNearView(true);
        }
      },
      { rootMargin: '160px 0px', threshold: 0.01 }
    );
    const playObserver = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        setIsInView(visible);
        if (visible) {
          setIsNearView(true);
        }
      },
      { threshold: 0.3 }
    );

    nearObserver.observe(el);
    playObserver.observe(el);
    return () => {
      nearObserver.disconnect();
      playObserver.disconnect();
      window.removeEventListener(POPUP_OPENED_EVENT, onPopupOpened);
      window.removeEventListener(POPUP_CLOSED_EVENT, onPopupClosed);
    };
  }, [slides.length]);

  const unmuteActiveVideo = useCallback(() => {
    if (!activeSlideId || userMutedRef.current) return;
    const video = videoRefs.current[activeSlideId];
    if (!video) return;
    ignoreVolumeEventsUntilRef.current = Date.now() + 300;
    video.muted = false;
    if (video.volume === 0) video.volume = 1;
    video
      .play()
      .then(() => {
        setAudioMutedHint(false);
      })
      .catch(() => {
        // Browser still requires direct click if gesture wasn't trusted
      });
  }, [activeSlideId]);

  // Synchronize video playback with active slide + viewport visibility (and never clash with open popup modal)
  useEffect(() => {
    if (videoFillRef.current) {
      videoFillRef.current.style.transform = 'scaleX(0)';
    }

    const popupModalOpen = popupOpen || isPopupModalOpen();
    let cancelled = false;
    if (!isInView || popupModalOpen || !isActiveVideoSlide) {
      setVideoBuffering(false);
    }

    Object.entries(videoRefs.current).forEach(([id, el]) => {
      if (!el) return;
      if (id === activeSlideId && isInView && !popupModalOpen) {
        try {
          el.currentTime = 0;
        } catch {
          // ignore before metadata
        }
        const wantMuted = userMutedRef.current;
        ignoreVolumeEventsUntilRef.current = Date.now() + 300;
        el.muted = wantMuted;
        if (!wantMuted && el.volume === 0) {
          el.volume = 1;
        }

        el.play()
          .then(() => {
            if (cancelled) return;
            const mutedNow = el.muted || el.volume === 0;
            setAudioMutedHint(mutedNow && !userMutedRef.current);
          })
          .catch(() => {
            if (cancelled) return;
            // Browser autoplay policy blocked unmuted audio before first user click/tap:
            // immediately fall back to muted playback so video never stalls, show Unmute pill,
            // and unlock sound on the first gesture anywhere on the page.
            ignoreVolumeEventsUntilRef.current = Date.now() + 300;
            el.muted = true;
            setAudioMutedHint(!userMutedRef.current);
            el.play().catch(() => {});
          });
      } else {
        el.pause();
        ignoreVolumeEventsUntilRef.current = Date.now() + 200;
        el.muted = true;
        if (id !== activeSlideId) {
          try {
            el.currentTime = 0;
          } catch {
            // ignore
          }
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeSlideId, isInView, isNearView, isActiveVideoSlide, popupOpen]);

  // Auto-unlock audio on first click/tap/keypress anywhere when browser autoplay blocked sound
  useEffect(() => {
    if (!isInView || !audioMutedHint || !isActiveVideoSlide) return;
    const handleFirstGesture = (event: Event) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.tagName === 'VIDEO') {
        return;
      }
      if (event instanceof KeyboardEvent && event.key === 'Escape') {
        return;
      }
      unmuteActiveVideo();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { capture: true });
    window.addEventListener('keydown', handleFirstGesture, { capture: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture, { capture: true });
      window.removeEventListener('keydown', handleFirstGesture, { capture: true });
    };
  }, [isInView, audioMutedHint, isActiveVideoSlide, unmuteActiveVideo]);

  // Video progress dot animation
  useEffect(() => {
    if (!isInView || !isActiveVideoSlide || !activeSlideId) return;
    let rafId = 0;
    const tick = () => {
      const video = videoRefs.current[activeSlideId];
      const fill = videoFillRef.current;
      if (video && fill && video.duration > 0) {
        const ratio = Math.min(1, Math.max(0, video.currentTime / video.duration));
        fill.style.transform = `scaleX(${ratio})`;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isInView, isActiveVideoSlide, activeSlideId]);

  // Auto-advance image slides while in view
  useEffect(() => {
    if (!isInView || slides.length <= 1 || isActiveVideoSlide) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, safeAutoAdvanceMs);
    return () => window.clearTimeout(timer);
  }, [isInView, safeIndex, slides.length, isActiveVideoSlide, safeAutoAdvanceMs]);

  // Only render this section when there is at least one active announcement
  if (!enabled || slides.length === 0) {
    return null;
  }

  const current = slides[safeIndex];
  const hasMultiple = slides.length > 1;
  const ctaLabel =
    (vi ? current.ctaLabelVi : current.ctaLabelEn) ||
    (vi ? 'Liên hệ ngay' : 'Contact Now');
  const rawCtaHref = current.ctaHref || '/#contact';
  const ctaHref =
    rawCtaHref === '/contact'
      ? '/#contact'
      : rawCtaHref === '/projects'
        ? '/#projects'
        : rawCtaHref;

  const handleInternalCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (ctaHref.startsWith('/#') && typeof window !== 'undefined' && window.location.pathname === '/') {
      const targetId = ctaHref.slice(2);
      const el = document.getElementById(targetId);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth' });
        try {
          history.pushState(null, '', ctaHref);
        } catch {}
      }
    }
  };

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const goTo = (idx: number) => {
    setActiveIndex(idx);
  };

  return (
    <section
      ref={sectionRef}
      id="latest-announcements"
      data-section="latest-announcements"
      aria-label={vi ? 'Thông báo mới nhất' : 'Latest announcements'}
      className={styles.section}
    >
      <div className={styles.wrapper}>
        <div className={styles.topLabel}>
          <div className="hh-eyebrow-pill">
            <span className="hh-avatar-icon" aria-hidden="true">🔔</span>
            <span>{vi ? 'THÔNG BÁO MỚI' : 'NEW ANNOUNCEMENTS'}</span>
          </div>
        </div>
        <div ref={revealOnScroll} className={styles.card}>
          <div className={styles.topBar}>
            <div className={styles.brand}>
              <svg width="22" height="22" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M6 7V25" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M6 16H16" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M16 7V25" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M16 16H26" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M26 7V25" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              </svg>
              <span className={styles.brandName}>
                {(vi ? brandName : englishName || brandName).toUpperCase()}
              </span>
            </div>

            {((current.badgeVi || current.badgeEn) || (current.dateBadgeVi || current.dateBadgeEn)) && (
              <div className={`${styles.badgesRow} ${styles.desktopBadges}`}>
                {(current.badgeVi || current.badgeEn) && (
                  <span className={styles.badge}>
                    {vi ? current.badgeVi : current.badgeEn || current.badgeVi}
                  </span>
                )}
                {(current.dateBadgeVi || current.dateBadgeEn) && (
                  <span className={`${styles.badge} ${styles.dateBadge}`}>
                    {vi ? current.dateBadgeVi : current.dateBadgeEn || current.dateBadgeVi}
                  </span>
                )}
              </div>
            )}

            {hasMultiple && (
              <span className={styles.topCounter}>
                {safeIndex + 1} / {slides.length}
              </span>
            )}
          </div>

          <div className={styles.header}>
            {((current.badgeVi || current.badgeEn) || (current.dateBadgeVi || current.dateBadgeEn)) && (
              <div className={`${styles.badgesRow} ${styles.mobileBadges}`}>
                {(current.badgeVi || current.badgeEn) && (
                  <span className={styles.badge}>
                    {vi ? current.badgeVi : current.badgeEn || current.badgeVi}
                  </span>
                )}
                {(current.dateBadgeVi || current.dateBadgeEn) && (
                  <span className={`${styles.badge} ${styles.dateBadge}`}>
                    {vi ? current.dateBadgeVi : current.dateBadgeEn || current.dateBadgeVi}
                  </span>
                )}
              </div>
            )}

            <h3 className={styles.title}>
              {vi ? current.titleVi : current.titleEn || current.titleVi}
            </h3>

            {(current.descVi || current.descEn) && (
              <p className={styles.desc}>
                {vi ? current.descVi : current.descEn || current.descVi}
              </p>
            )}
          </div>

          {slides.map((slide, idx) => {
            const isActive = idx === safeIndex;
            if (slide.videoUrl) {
              if (!isActive) {
                // Never mount inactive inline <video> elements
                return null;
              }
              const posterUrl = getVideoPosterUrl(slide.videoUrl);
              const shouldMountVideo = isNearView && !popupOpen;

              return (
                <div
                  key={slide.id}
                  className={`${styles.mediaFrame} ${styles.mediaFrameDark}`}
                >
                  {shouldMountVideo ? (
                    <>
                      <video
                        ref={(el) => {
                          videoRefs.current[slide.id] = el;
                        }}
                        className={styles.media}
                        src={slide.videoUrl}
                        poster={posterUrl}
                        controls
                        controlsList="nodownload"
                        onContextMenu={(e) => e.preventDefault()}
                        onLoadStart={() => setVideoBuffering(true)}
                        onWaiting={() => setVideoBuffering(true)}
                        onCanPlay={() => setVideoBuffering(false)}
                        onPlaying={() => setVideoBuffering(false)}
                        onError={() => setVideoBuffering(false)}
                        onVolumeChange={(e) => {
                          if (Date.now() < ignoreVolumeEventsUntilRef.current) {
                            return;
                          }
                          const currentlyMuted = e.currentTarget.muted || e.currentTarget.volume === 0;
                          userMutedRef.current = currentlyMuted;
                          if (!currentlyMuted) {
                            setAudioMutedHint(false);
                          }
                        }}
                        onEnded={(e) => {
                          if (hasMultiple) {
                            e.currentTarget.currentTime = 0;
                            if (videoFillRef.current) {
                              videoFillRef.current.style.transform = 'scaleX(0)';
                            }
                            setActiveIndex((prev) => (prev + 1) % slides.length);
                          }
                        }}
                        loop={!hasMultiple}
                        playsInline
                        preload={isInView ? 'auto' : 'metadata'}
                      />
                      {videoBuffering && (
                        <div className={styles.videoBufferingPill} aria-live="polite">
                          <span className={styles.videoSpinner} aria-hidden="true" />
                          <span>{vi ? 'Đang tải video…' : 'Loading video…'}</span>
                        </div>
                      )}
                      {audioMutedHint && (
                        <button
                          type="button"
                          className={styles.soundUnlockBtn}
                          onClick={() => {
                            userMutedRef.current = false;
                            unmuteActiveVideo();
                          }}
                          aria-label={vi ? 'Bật âm thanh video' : 'Unmute video'}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                          </svg>
                          <span>{vi ? 'Bật âm thanh' : 'Unmute'}</span>
                        </button>
                      )}
                    </>
                  ) : posterUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      className={styles.media}
                      src={posterUrl}
                      alt={vi ? slide.titleVi : slide.titleEn || slide.titleVi}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : null}
                </div>
              );
            }

            const resolvedImg =
              (vi ? slide.imageUrlVi : slide.imageUrlEn) ||
              slide.imageUrl ||
              slide.imageUrlVi ||
              slide.imageUrlEn;
            if (resolvedImg) {
              return (
                <div
                  key={slide.id}
                  className={styles.mediaFrame}
                  style={{ display: isActive ? 'block' : 'none' }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className={styles.media}
                    src={resolvedImg}
                    alt={vi ? slide.titleVi : slide.titleEn || slide.titleVi}
                    loading="lazy"
                  />
                </div>
              );
            }
            return null;
          })}

          <div className={styles.footer}>
            {hasMultiple && (
              <>
                <span className={styles.counterPill} aria-live="polite">
                  {safeIndex + 1} / {slides.length}
                </span>

                <div className={styles.navGroup} aria-label={vi ? 'Chuyển thông báo' : 'Switch announcement'}>
                  <button
                    type="button"
                    className={styles.navBtn}
                    onClick={goPrev}
                    aria-label={vi ? 'Thông báo trước' : 'Previous announcement'}
                    title={vi ? 'Thông báo trước' : 'Previous announcement'}
                  >
                    ←
                  </button>
                  <div className={styles.dotsWrap}>
                    <div className={styles.dots}>
                      {slides.map((slide, idx) => {
                        const isCurrent = idx === safeIndex;
                        return (
                          <button
                            key={slide.id}
                            type="button"
                            className={`${styles.dot} ${isCurrent ? styles.dotActive : ''}`}
                            onClick={() => goTo(idx)}
                            aria-label={`${vi ? 'Thông báo' : 'Announcement'} ${idx + 1}`}
                          >
                            {isCurrent &&
                              (isActiveVideoSlide ? (
                                <span
                                  ref={videoFillRef}
                                  className={styles.dotFill}
                                  style={{ transform: 'scaleX(0)' }}
                                />
                              ) : isInView ? (
                                <span
                                  key={`inline-dot-${activeSlideId}-${safeIndex}-${safeAutoAdvanceMs}`}
                                  className={styles.dotFillImage}
                                  style={{ animationDuration: `${safeAutoAdvanceMs}ms` }}
                                />
                              ) : (
                                <span className={styles.dotFillStatic} />
                              ))}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.navBtn}
                    onClick={goNext}
                    aria-label={vi ? 'Thông báo tiếp theo' : 'Next announcement'}
                    title={vi ? 'Thông báo tiếp theo' : 'Next announcement'}
                  >
                    →
                  </button>
                </div>
              </>
            )}

            {ctaHref.startsWith('https://') ? (
              <a href={ctaHref} target="_blank" rel="noreferrer" className={styles.ctaBtn}>
                {ctaLabel}
              </a>
            ) : (
              <Link href={ctaHref} className={styles.ctaBtn} onClick={handleInternalCtaClick}>
                {ctaLabel}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
