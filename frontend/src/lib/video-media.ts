export const VIDEO_ASSET_VERSION = 'v3';
export const POPUP_OPENED_EVENT = 'hh:popup-opened';
export const POPUP_CLOSED_EVENT = 'hh:popup-closed';

const LOCAL_MAIN_VIDEO_PATHS = new Set([
  '/videos/colorbox-preview.mp4',
  '/videos/ticket-concert-preview.mp4',
  '/videos/portfolio-preview.mp4',
]);

const VIDEO_POSTER_BY_PATH: Record<string, string> = {
  '/videos/colorbox-preview.mp4': '/videos/colorbox-poster.jpg',
  '/videos/colorbox-card.mp4': '/videos/colorbox-poster.jpg',
  '/videos/ticket-concert-preview.mp4': '/videos/ticket-concert-poster.jpg',
  '/videos/ticket-concert-card.mp4': '/videos/ticket-concert-poster.jpg',
  '/videos/portfolio-preview.mp4': '/videos/portfolio-poster.jpg',
};

function stripQueryAndHash(url: string): string {
  const trimmed = url.trim();
  const qIndex = trimmed.indexOf('?');
  const hIndex = trimmed.indexOf('#');
  let end = trimmed.length;
  if (qIndex !== -1 && qIndex < end) end = qIndex;
  if (hIndex !== -1 && hIndex < end) end = hIndex;
  return trimmed.slice(0, end);
}

/**
 * Ensures locally hosted portfolio videos serve the latest compressed version
 * with cache-busting query string, avoiding stale multi-megabyte cached copies.
 */
export function resolveOptimizedVideoUrl(rawUrl?: string | null): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  const basePath = stripQueryAndHash(trimmed);
  if (LOCAL_MAIN_VIDEO_PATHS.has(basePath)) {
    return `${basePath}?v=${VIDEO_ASSET_VERSION}`;
  }
  return trimmed;
}

/**
 * Returns an ultra-lightweight (~25–45 KB) first-frame poster JPEG matching the video.
 */
export function getVideoPosterUrl(videoUrl?: string | null): string | undefined {
  if (!videoUrl) return undefined;
  const basePath = stripQueryAndHash(videoUrl);
  return VIDEO_POSTER_BY_PATH[basePath];
}

export function isPopupModalOpen(): boolean {
  if (typeof document === 'undefined') return false;
  return Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'));
}

interface NetworkInfoLike {
  saveData?: boolean;
  effectiveType?: string;
}

/**
 * Detects Data Saver mode or very slow 2G connections so ambient muted card videos
 * gracefully stay on their lightweight poster image instead of lagging the page.
 */
export function shouldConserveVideoBandwidth(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { connection?: NetworkInfoLike };
  const conn = nav.connection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType === 'slow-2g' || conn?.effectiveType === '2g') return true;
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  return false;
}
