'use client';

import { useEffect, useRef, useState } from 'react';
import {
  getVideoPosterUrl,
  isPopupModalOpen,
  POPUP_CLOSED_EVENT,
  POPUP_OPENED_EVENT,
  shouldConserveVideoBandwidth,
} from '@/lib/video-media';

export const PROJECT_PREVIEW_VIDEOS: Record<string, string> = {
  'colorbox-event-lighting': '/videos/colorbox-card.mp4?v=1',
  'ticket-concert-agentic-rag': '/videos/ticket-concert-card.mp4?v=1',
};

export function getProjectPreviewVideo(slug: string): string | null {
  return PROJECT_PREVIEW_VIDEOS[slug] ?? null;
}

interface ProjectPreviewVideoProps {
  src: string;
  poster?: string;
  className?: string;
  ariaLabel?: string;
}

export function ProjectPreviewVideo({
  src,
  poster,
  className,
  ariaLabel,
}: ProjectPreviewVideoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const inViewRef = useRef(false);

  const [shouldLoad, setShouldLoad] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [conserveBandwidth, setConserveBandwidth] = useState(false);

  // Prefer the tiny (~30 KB) matching first-frame poster JPEG over heavy PNG covers
  const effectivePoster = getVideoPosterUrl(src) || poster;

  useEffect(() => {
    setHasError(false);
    setIsReady(false);
  }, [src]);

  useEffect(() => {
    setConserveBandwidth(shouldConserveVideoBandwidth());
    setPopupOpen(isPopupModalOpen());

    const onPopupOpened = () => setPopupOpen(true);
    const onPopupClosed = () => setPopupOpen(false);
    window.addEventListener(POPUP_OPENED_EVENT, onPopupOpened);
    window.addEventListener(POPUP_CLOSED_EVENT, onPopupClosed);
    return () => {
      window.removeEventListener(POPUP_OPENED_EVENT, onPopupOpened);
      window.removeEventListener(POPUP_CLOSED_EVENT, onPopupClosed);
    };
  }, []);

  // Observe card container: only start fetching video when card actually enters near-viewport
  useEffect(() => {
    const container = containerRef.current;
    if (!container || conserveBandwidth || hasError) return;

    if (typeof IntersectionObserver === 'undefined') {
      inViewRef.current = true;
      if (!isPopupModalOpen()) {
        setShouldLoad(true);
      }
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        inViewRef.current = visible;

        if (visible && !isPopupModalOpen()) {
          setShouldLoad(true);
        }

        const el = videoRef.current;
        if (!el) return;
        if (visible && !isPopupModalOpen() && document.visibilityState === 'visible') {
          el.defaultMuted = true;
          el.muted = true;
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: '100px 0px', threshold: 0.05 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [conserveBandwidth, hasError]);

  // React to popup open/close so card videos never compete with the modal popup video
  useEffect(() => {
    if (popupOpen) {
      videoRef.current?.pause();
      return;
    }

    if (inViewRef.current && !conserveBandwidth && !hasError) {
      setShouldLoad(true);
      const el = videoRef.current;
      if (el && document.visibilityState === 'visible') {
        el.defaultMuted = true;
        el.muted = true;
        el.play().catch(() => {});
      }
    }
  }, [popupOpen, conserveBandwidth, hasError]);

  // Manage playback lifecycle once <video> is mounted
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !shouldLoad || hasError || conserveBandwidth) return;

    el.defaultMuted = true;
    el.muted = true;
    el.playsInline = true;

    const safePlay = () => {
      if (!inViewRef.current || isPopupModalOpen() || document.visibilityState !== 'visible') {
        return;
      }
      el.defaultMuted = true;
      el.muted = true;
      el.play().catch(() => {});
    };

    const handleReady = () => {
      setIsReady(true);
      if (el.paused) {
        safePlay();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        safePlay();
      } else {
        el.pause();
      }
    };

    el.addEventListener('loadeddata', handleReady);
    el.addEventListener('canplay', handleReady);
    el.addEventListener('playing', handleReady);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (el.readyState >= 2) {
      handleReady();
    } else {
      safePlay();
    }

    return () => {
      el.removeEventListener('loadeddata', handleReady);
      el.removeEventListener('canplay', handleReady);
      el.removeEventListener('playing', handleReady);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      el.pause();
    };
  }, [shouldLoad, src, hasError, conserveBandwidth]);

  const showVideo = shouldLoad && !hasError && !conserveBandwidth;

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: '#0b1120',
      }}
    >
      {effectivePoster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={effectivePoster}
          alt={ariaLabel || ''}
          loading="lazy"
          decoding="async"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      )}

      {showVideo && (
        <video
          ref={videoRef}
          src={src}
          poster={effectivePoster}
          aria-label={ariaLabel}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          disablePictureInPicture
          controlsList="nodownload"
          onContextMenu={(e) => e.preventDefault()}
          onLoadedData={() => setIsReady(true)}
          onPlaying={() => setIsReady(true)}
          onError={() => setHasError(true)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            opacity: isReady ? 1 : 0,
            transition: 'opacity 0.35s ease',
          }}
        />
      )}
    </div>
  );
}
