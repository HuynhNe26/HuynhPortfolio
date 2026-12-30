'use client';

import { useEffect } from 'react';

const VISIT_SESSION_KEY = 'hh_portfolio_visit_session_v2';
const VISIT_DATE_KEY = 'hh_portfolio_visit_date_v2';
const VISITOR_ID_KEY = 'hh_portfolio_visitor_id_v2';

function getVietnamToday(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function isPageReload(): boolean {
  try {
    const entries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (entries[0]?.type === 'reload') return true;
  } catch {
    // ignore
  }
  return false;
}

/**
 * Counts at most one visit per visitor per day (Vietnam time).
 * Reloading (F5 / Ctrl+R / Ctrl+Shift+R), navigating within the site,
 * opening additional tabs, or logged-in admin sessions do NOT increment the counter.
 */
export function VisitTracker() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname.startsWith('/admin')) return;

    // Never count browser reloads
    if (isPageReload()) return;

    const todayVn = getVietnamToday();

    try {
      // Already counted in this tab or in this browser today
      if (
        window.sessionStorage.getItem(VISIT_SESSION_KEY) === todayVn ||
        window.localStorage.getItem(VISIT_DATE_KEY) === todayVn
      ) {
        return;
      }

      let visitorId = window.localStorage.getItem(VISITOR_ID_KEY);
      if (!visitorId || visitorId.length < 8) {
        visitorId =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
        window.localStorage.setItem(VISITOR_ID_KEY, visitorId);
      }

      // Mark immediately so concurrent/fast reloads never double-fire
      window.sessionStorage.setItem(VISIT_SESSION_KEY, todayVn);
      window.localStorage.setItem(VISIT_DATE_KEY, todayVn);

      void fetch('/api/visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitId: visitorId,
          path: window.location.pathname || '/',
        }),
        keepalive: true,
      }).catch(() => {
        // Non-blocking analytics
      });
    } catch {
      // Ignore restricted storage contexts
    }
  }, []);

  return null;
}
