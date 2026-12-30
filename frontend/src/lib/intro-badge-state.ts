export const INTRO_COMPLETE_EVENT = 'hh:intro-complete';
export const INTRO_SESSION_KEY = 'hh_intro_badge_seen_v2';

let introActiveInMemory = false;
let introCompletedThisLoad = false;

export type IntroSlotKey =
  | 'logo'
  | 'photo'
  | 'nameFirst'
  | 'nameRest'
  | 'metrics';

const SLOT_DATASET_MAP: Record<IntroSlotKey, string> = {
  logo: 'hhIntroLogoDocked',
  photo: 'hhIntroPhotoDocked',
  nameFirst: 'hhIntroNameFirstDocked',
  nameRest: 'hhIntroNameRestDocked',
  metrics: 'hhIntroMetricsDocked',
};

export function hasSeenIntroInSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function hasIntroCompletedThisLoad(): boolean {
  return introCompletedThisLoad;
}

export function isIntroCurrentlyActive(): boolean {
  return introActiveInMemory;
}

/**
 * Used by AnnouncementPopup & SeasonalAtmosphere to decide whether to wait
 * for the intro badge sequence to complete before showing.
 */
export function shouldWaitForIntro(enableIntroBadge?: boolean, pathname?: string | null): boolean {
  if (enableIntroBadge === false) return false;
  if (pathname !== '/') return false;
  if (introCompletedThisLoad) return false;
  if (introActiveInMemory) return true;
  if (typeof window === 'undefined') return true;
  if (window.location.hash && window.location.hash !== '#home' && window.location.hash !== '#top') return false;
  if (window.scrollY > 120) return false;
  if (hasSeenIntroInSession()) return false;
  return true;
}

export function markIntroStarted(): void {
  introActiveInMemory = true;
  introCompletedThisLoad = false;
  if (typeof window !== 'undefined') {
    try {
      // Mark immediately in sessionStorage so any F5 reload won't replay the intro
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }
  if (typeof document === 'undefined') return;
  delete document.documentElement.dataset.hhIntroDone;
  document.documentElement.dataset.hhIntroActive = 'true';
  delete document.documentElement.dataset.hhIntroMetricStep;
  for (const attr of Object.values(SLOT_DATASET_MAP)) {
    delete document.documentElement.dataset[attr];
  }
}

export function markIntroSlotDocked(slot: IntroSlotKey): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset[SLOT_DATASET_MAP[slot]] = 'true';
}

export function markIntroMetricStep(step: 1 | 2 | 3 | 4): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.hhIntroMetricStep = String(step);
}

export function markIntroCompleted(): void {
  const wasActive = introActiveInMemory;
  introActiveInMemory = false;
  introCompletedThisLoad = true;
  if (typeof document === 'undefined') return;
  if (wasActive) {
    document.documentElement.dataset.hhIntroDone = 'true';
  }
  delete document.documentElement.dataset.hhIntroActive;
  delete document.documentElement.dataset.hhIntroMetricStep;
  for (const attr of Object.values(SLOT_DATASET_MAP)) {
    delete document.documentElement.dataset[attr];
  }
  window.dispatchEvent(new CustomEvent(INTRO_COMPLETE_EVENT));
}
