'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/context/language-context';
import { DEFAULT_POPUP_ITEMS, type PopupAnnouncementItem } from '@/lib/popup-defaults';
import {
  resolveActiveSeasonalPopup,
  type SeasonalConfig,
  type SeasonalHolidayId,
} from '@/lib/seasonal-themes';
import { INTRO_COMPLETE_EVENT, shouldWaitForIntro } from '@/lib/intro-badge-state';
import {
  getVideoPosterUrl,
  POPUP_CLOSED_EVENT,
  POPUP_OPENED_EVENT,
  resolveOptimizedVideoUrl,
} from '@/lib/video-media';
import { SeasonalPopupCard } from './seasonal-popup-card';
import styles from './announcement-popup.module.css';

export type { PopupAnnouncementItem } from '@/lib/popup-defaults';

export const OPEN_ANNOUNCEMENT_POPUP_EVENT = 'hh:open-announcement-popup';

export function openAnnouncementPopup(slideIndex = 0) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<{ slideIndex?: number }>(OPEN_ANNOUNCEMENT_POPUP_EVENT, {
      detail: { slideIndex },
    })
  );
}

const POPUP_CLOSED_KEY = 'hh_new_ui_popup_closed_v3';

interface AnnouncementPopupProps {
  enabled?: boolean;
  delaySeconds?: number;
  autoAdvanceSeconds?: number;
  videoUrl?: string;
  brandName?: string;
  englishName?: string;
  items?: PopupAnnouncementItem[];
  seasonalConfig?: SeasonalConfig | null;
  previewMode?: boolean;
  previewLang?: 'vi' | 'en';
  initialSlideIndex?: number;
  onPreviewClose?: () => void;
}

function normalizeSlideMedia(item: PopupAnnouncementItem, fallbackVideoUrl: string): PopupAnnouncementItem {
  if (item.mediaType === 'seasonal' && item.seasonalHolidayId) {
    return {
      ...item,
      mediaType: 'seasonal',
      videoUrl: '',
    };
  }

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

export function AnnouncementPopup({
  enabled = true,
  delaySeconds = 1,
  autoAdvanceSeconds = 7,
  videoUrl = '/videos/colorbox-preview.mp4',
  brandName = 'Nguyễn Hoàng Huynh',
  englishName = 'Nguyen Hoang Huynh',
  items,
  seasonalConfig,
  previewMode = false,
  previewLang,
  initialSlideIndex = 0,
  onPreviewClose,
}: AnnouncementPopupProps) {
  const { lang: contextLang } = useLanguage();
  const lang = previewLang ?? contextLang;
  const [open, setOpen] = useState(previewMode);
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, initialSlideIndex));
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [videoBuffering, setVideoBuffering] = useState(false);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const videoFillRef = useRef<HTMLSpanElement | null>(null);
  const userMutedRef = useRef(false);
  const audioBlockedRef = useRef(false);
  const ignoreVolumeEventsUntilRef = useRef(0);

  const updateAudioBlocked = useCallback((blocked: boolean) => {
    audioBlockedRef.current = blocked;
    setAudioBlocked(blocked);
  }, []);

  const resolvedVideoSrc = resolveOptimizedVideoUrl(videoUrl);

  const slides: PopupAnnouncementItem[] = useMemo(() => {
    const source = items !== undefined ? items : DEFAULT_POPUP_ITEMS;
    const baseSlides = source
      .filter((item) => item && item.enabled !== false && item.id !== 'new-interface-2027')
      .map((item) => normalizeSlideMedia(item, resolvedVideoSrc));

    if (previewMode) {
      return baseSlides;
    }

    const activeSeasonal = resolveActiveSeasonalPopup(seasonalConfig);
    if (!activeSeasonal) {
      return baseSlides;
    }

    const seasonalSlide: PopupAnnouncementItem = {
      id: `seasonal-${activeSeasonal.holiday.id}`,
      enabled: true,
      mediaType: 'seasonal',
      seasonalHolidayId: activeSeasonal.holiday.id,
      seasonalYear: activeSeasonal.displayYear,
      badgeVi: `${activeSeasonal.holiday.icon} ${activeSeasonal.badgeVi}`,
      badgeEn: `${activeSeasonal.holiday.icon} ${activeSeasonal.badgeEn}`,
      dateBadgeVi: '',
      dateBadgeEn: '',
      titleVi: activeSeasonal.titleVi,
      titleEn: activeSeasonal.titleEn,
      descVi: activeSeasonal.descVi,
      descEn: activeSeasonal.descEn,
      ctaLabelVi: activeSeasonal.ctaLabelVi,
      ctaLabelEn: activeSeasonal.ctaLabelEn,
      ctaHref: '',
    };

    return [seasonalSlide, ...baseSlides];
  }, [items, resolvedVideoSrc, previewMode, seasonalConfig]);

  const safeAutoAdvanceMs = Math.max(3, Math.min(60, Number(autoAdvanceSeconds) || 7)) * 1000;

  useEffect(() => {
    if (previewMode) return;
    if (!enabled || slides.length === 0) return;
    if (typeof window === 'undefined') return;
    if (window.location.pathname.startsWith('/admin')) return;

    try {
      if (window.sessionStorage.getItem(POPUP_CLOSED_KEY) === '1') {
        return;
      }
    } catch {
      // ignore storage errors
    }

    const ms = Math.max(0, Math.min(60, Number(delaySeconds) || 0)) * 1000;
    let openTimer: number | null = null;
    let fallbackTimer: number | null = null;
    let started = false;

    const startPopupTimer = (minDelayMs = 0) => {
      if (started) return;
      started = true;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      openTimer = window.setTimeout(() => {
        userMutedRef.current = false;
        updateAudioBlocked(false);
        setOpen(true);
      }, Math.max(minDelayMs, ms));
    };

    const waitForIntro = shouldWaitForIntro(
      seasonalConfig?.enableIntroBadge,
      window.location.pathname
    );

    if (waitForIntro) {
      const onIntroDone = () => startPopupTimer(600);
      window.addEventListener(INTRO_COMPLETE_EVENT, onIntroDone, { once: true });
      fallbackTimer = window.setTimeout(() => startPopupTimer(0), 7500);
      return () => {
        window.removeEventListener(INTRO_COMPLETE_EVENT, onIntroDone);
        if (openTimer !== null) window.clearTimeout(openTimer);
        if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
      };
    }

    startPopupTimer(0);

    return () => {
      if (openTimer !== null) window.clearTimeout(openTimer);
    };
  }, [enabled, delaySeconds, slides.length, previewMode, seasonalConfig?.enableIntroBadge, updateAudioBlocked]);

  useEffect(() => {
    if (previewMode || slides.length === 0) return;
    const onRequestOpen = (event: Event) => {
      const custom = event as CustomEvent<{ slideIndex?: number }>;
      const rawIdx = Number(custom.detail?.slideIndex ?? 0);
      const clamped = Number.isFinite(rawIdx)
        ? Math.max(0, Math.min(slides.length - 1, Math.trunc(rawIdx)))
        : 0;
      userMutedRef.current = false;
      updateAudioBlocked(false);
      setActiveIndex(clamped);
      setOpen(true);
    };
    window.addEventListener(OPEN_ANNOUNCEMENT_POPUP_EVENT, onRequestOpen);
    return () => window.removeEventListener(OPEN_ANNOUNCEMENT_POPUP_EVENT, onRequestOpen);
  }, [previewMode, slides.length, updateAudioBlocked]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.dispatchEvent(new Event(POPUP_OPENED_EVENT));
    return () => {
      document.body.style.overflow = prevOverflow;
      window.dispatchEvent(new Event(POPUP_CLOSED_EVENT));
    };
  }, [open]);

  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  const activeSlide = slides[safeIndex];
  const activeSlideId = activeSlide?.id;
  const isActiveVideoSlide = Boolean(activeSlide?.videoUrl);

  const unlockActiveAudio = useCallback(() => {
    if (!activeSlideId || userMutedRef.current) return;
    const video = videoRefs.current[activeSlideId];
    if (!video) return;
    ignoreVolumeEventsUntilRef.current = Date.now() + 500;
    video.defaultMuted = false;
    video.muted = false;
    video.volume = 1;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          if (!video.muted && video.volume > 0) {
            updateAudioBlocked(false);
          }
        })
        .catch(() => {
          // Keep muted fallback active if browser still requires a direct click
        });
    } else {
      updateAudioBlocked(false);
    }
  }, [activeSlideId, updateAudioBlocked]);

  useEffect(() => {
    if (!open) {
      setVideoBuffering(false);
      return;
    }
    if (videoFillRef.current) {
      videoFillRef.current.style.transform = 'scaleX(0)';
    }
    setVideoBuffering(isActiveVideoSlide);
    let cancelled = false;
    const cleanupListeners: Array<() => void> = [];

    const attemptPlay = (video: HTMLVideoElement, retryOnCanPlay = true) => {
      if (cancelled) return;
      const wantMuted = userMutedRef.current;
      ignoreVolumeEventsUntilRef.current = Date.now() + 500;
      video.defaultMuted = wantMuted;
      video.muted = wantMuted;
      if (!wantMuted) {
        video.volume = 1;
      }

      const playPromise = video.play();
      if (!playPromise) {
        if (!wantMuted && !video.muted) {
          updateAudioBlocked(false);
        }
        return;
      }

      playPromise
        .then(() => {
          if (cancelled) return;
          if (!wantMuted) {
            if (video.muted || video.volume === 0) {
              ignoreVolumeEventsUntilRef.current = Date.now() + 500;
              video.muted = false;
              video.volume = 1;
            }
            updateAudioBlocked(video.muted || video.volume === 0);
          }
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          const errorName = err instanceof DOMException ? err.name : '';

          // If playback was only interrupted while buffering/re-mounting, retry unmuted on canplay
          if (errorName === 'AbortError' && retryOnCanPlay) {
            const onReady = () => {
              video.removeEventListener('canplay', onReady);
              attemptPlay(video, false);
            };
            video.addEventListener('canplay', onReady, { once: true });
            cleanupListeners.push(() => video.removeEventListener('canplay', onReady));
            return;
          }

          // Browser autoplay policy blocked unmuted audio before first user gesture:
          // fall back to muted autoplay immediately so the video never stalls,
          // and arm instant audio unlock on first interaction.
          ignoreVolumeEventsUntilRef.current = Date.now() + 500;
          video.muted = true;
          updateAudioBlocked(true);
          video.play().catch(() => {});
        });
    };

    Object.entries(videoRefs.current).forEach(([id, el]) => {
      if (!el) return;
      if (id === activeSlideId) {
        try {
          el.currentTime = 0;
        } catch {
          // ignore if media metadata not loaded yet
        }
        attemptPlay(el, true);
      } else {
        el.pause();
        ignoreVolumeEventsUntilRef.current = Date.now() + 300;
        el.muted = true;
        try {
          el.currentTime = 0;
        } catch {
          // ignore
        }
      }
    });

    return () => {
      cancelled = true;
      cleanupListeners.forEach((fn) => fn());
    };
  }, [open, activeSlideId, isActiveVideoSlide, updateAudioBlocked]);

  useEffect(() => {
    if (!open || !audioBlocked || !isActiveVideoSlide) return;
    const handleFirstGesture = (event: Event) => {
      const target = event.target;
      if (target instanceof HTMLElement) {
        if (target.closest('[data-popup-close]') || target.tagName === 'VIDEO') {
          return;
        }
      }
      if (event instanceof KeyboardEvent && event.key === 'Escape') {
        return;
      }
      unlockActiveAudio();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { capture: true });
    window.addEventListener('click', handleFirstGesture, { capture: true });
    window.addEventListener('touchend', handleFirstGesture, { capture: true });
    window.addEventListener('keydown', handleFirstGesture, { capture: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture, { capture: true });
      window.removeEventListener('click', handleFirstGesture, { capture: true });
      window.removeEventListener('touchend', handleFirstGesture, { capture: true });
      window.removeEventListener('keydown', handleFirstGesture, { capture: true });
    };
  }, [open, audioBlocked, isActiveVideoSlide, unlockActiveAudio]);

  const handleClose = useCallback(() => {
    Object.values(videoRefs.current).forEach((el) => {
      el?.pause();
    });
    updateAudioBlocked(false);
    setOpen(false);
    if (previewMode) {
      onPreviewClose?.();
      return;
    }
    try {
      window.sessionStorage.setItem(POPUP_CLOSED_KEY, '1');
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('hh:popup-closed'));
    }
  }, [previewMode, onPreviewClose, updateAudioBlocked]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      } else if (slides.length > 1 && event.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % slides.length);
      } else if (slides.length > 1 && event.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, slides.length, handleClose]);

  useEffect(() => {
    if (!open || !isActiveVideoSlide || !activeSlideId) return;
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
  }, [open, isActiveVideoSlide, activeSlideId]);

  useEffect(() => {
    if (!open || slides.length <= 1 || isActiveVideoSlide) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, safeAutoAdvanceMs);
    return () => window.clearTimeout(timer);
  }, [open, safeIndex, slides.length, isActiveVideoSlide, safeAutoAdvanceMs]);

  if (!open || slides.length === 0) return null;

  const current = slides[safeIndex];
  const hasMultiple = slides.length > 1;
  const vi = lang === 'vi';

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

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
    handleClose();
    if (ctaHref.startsWith('/#') && typeof window !== 'undefined' && window.location.pathname === '/') {
      const targetId = ctaHref.slice(2);
      const el = document.getElementById(targetId);
      if (el) {
        e.preventDefault();
        window.setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
          try {
            history.pushState(null, '', ctaHref);
          } catch {}
        }, 60);
      }
    }
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="hh-announcement-title"
    >
      <div className={styles.modal}>
        <div className={styles.topBar}>
          <div className={styles.popupBrand}>
            <svg width="22" height="22" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M6 7V25" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M6 16H16" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M16 7V25" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M16 16H26" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M26 7V25" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
            </svg>
            <span className={styles.popupBrandName}>
              {(vi ? brandName : englishName || brandName).toUpperCase()}
            </span>
          </div>

          <button
            type="button"
            className={styles.closeIconBtn}
            data-popup-close="true"
            onClick={handleClose}
            aria-label={vi ? 'Đóng thông báo' : 'Close announcement'}
            title={vi ? 'Đóng thông báo' : 'Close announcement'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {current.mediaType === 'seasonal' ? (
          <h2
            id="hh-announcement-title"
            style={{
              position: 'absolute',
              width: '1px',
              height: '1px',
              padding: 0,
              margin: '-1px',
              overflow: 'hidden',
              clip: 'rect(0, 0, 0, 0)',
              whiteSpace: 'nowrap',
              border: 0,
            }}
          >
            {vi ? current.titleVi : current.titleEn || current.titleVi}
          </h2>
        ) : (
          <div className={styles.header}>
            {((current.badgeVi || current.badgeEn) || (current.dateBadgeVi || current.dateBadgeEn)) && (
              <div className={styles.badgesRow}>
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
            <h2 id="hh-announcement-title" className={styles.title}>
              {vi ? current.titleVi : current.titleEn || current.titleVi}
            </h2>
            {(current.descVi || current.descEn) && (
              <p className={styles.desc}>
                {vi ? current.descVi : current.descEn || current.descVi}
              </p>
            )}
          </div>
        )}

        {slides.map((slide, idx) => {
          const isActive = idx === safeIndex;
          if (slide.mediaType === 'seasonal' && slide.seasonalHolidayId) {
            return (
              <div
                key={slide.id}
                className={`${styles.videoFrame} ${styles.videoFrameDark}`}
                style={{ display: isActive ? 'block' : 'none' }}
              >
                <SeasonalPopupCard
                  holidayId={slide.seasonalHolidayId as SeasonalHolidayId}
                  displayYear={slide.seasonalYear ?? new Date().getFullYear()}
                  kicker={vi ? slide.badgeVi : slide.badgeEn || slide.badgeVi}
                  headline={vi ? slide.titleVi : slide.titleEn || slide.titleVi}
                  wish={vi ? slide.descVi : slide.descEn || slide.descVi}
                  senderName={vi ? brandName : englishName || brandName}
                />
              </div>
            );
          }
          if (slide.videoUrl) {
            const posterUrl = getVideoPosterUrl(slide.videoUrl);
            if (!isActive) {
              // Do not mount inactive <video> elements so browser never downloads multiple videos in parallel
              return null;
            }
            return (
              <div
                key={slide.id}
                className={`${styles.videoFrame} ${styles.videoFrameDark}`}
              >
                <video
                  ref={(el) => {
                    videoRefs.current[slide.id] = el;
                  }}
                  className={styles.video}
                  src={slide.videoUrl}
                  poster={posterUrl}
                  autoPlay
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
                    if (!currentlyMuted) {
                      userMutedRef.current = false;
                      updateAudioBlocked(false);
                      return;
                    }
                    if (!audioBlockedRef.current) {
                      userMutedRef.current = true;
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
                  preload="auto"
                />
                {videoBuffering && (
                  <div className={styles.videoBufferingPill} aria-live="polite">
                    <span className={styles.videoSpinner} aria-hidden="true" />
                    <span>{vi ? 'Đang tải video…' : 'Loading video…'}</span>
                  </div>
                )}
                {audioBlocked && (
                  <button
                    type="button"
                    className={styles.soundUnlockBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      userMutedRef.current = false;
                      unlockActiveAudio();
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
              </div>
            );
          }
          const resolvedImg = (vi ? slide.imageUrlVi : slide.imageUrlEn) || slide.imageUrl || slide.imageUrlVi || slide.imageUrlEn;
          if (resolvedImg) {
            return (
              <div
                key={slide.id}
                className={styles.videoFrame}
                style={{ display: isActive ? 'block' : 'none' }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={styles.video}
                  src={resolvedImg}
                  alt={vi ? slide.titleVi : slide.titleEn || slide.titleVi}
                />
              </div>
            );
          }
          return null;
        })}

        <div className={styles.footer}>
          {hasMultiple ? (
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
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`${vi ? 'Thông báo' : 'Announcement'} ${idx + 1}`}
                        >
                          {isCurrent &&
                            (isActiveVideoSlide ? (
                              <span
                                ref={videoFillRef}
                                className={styles.dotFill}
                                style={{ transform: 'scaleX(0)' }}
                              />
                            ) : (
                              <span
                                key={`dot-progress-${activeSlideId}-${safeIndex}-${safeAutoAdvanceMs}`}
                                className={styles.dotFillImage}
                                style={{ animationDuration: `${safeAutoAdvanceMs}ms` }}
                              />
                            ))}
                        </button>
                      );
                    })}
                  </div>
                  <span className={styles.mobileCounter}>
                    {safeIndex + 1} / {slides.length}
                  </span>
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
          ) : (
            <p className={styles.note}>
              {vi
                ? 'Bấm nút Đóng để tiếp tục khám phá phiên bản hiện tại.'
                : 'Click Close to continue exploring the current portfolio.'}
            </p>
          )}

          {previewMode || current.mediaType === 'seasonal' ? (
            <button type="button" className={styles.closeBtn} onClick={handleClose}>
              {ctaLabel}
            </button>
          ) : ctaHref.startsWith('https://') ? (
            <a href={ctaHref} target="_blank" rel="noreferrer" className={styles.closeBtn} onClick={handleClose}>
              {ctaLabel}
            </a>
          ) : (
            <Link href={ctaHref} className={styles.closeBtn} onClick={handleInternalCtaClick}>
              {ctaLabel}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
