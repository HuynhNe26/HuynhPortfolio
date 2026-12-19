'use client';

import { useEffect } from 'react';

const VISIT_STORAGE_KEY = 'hh_portfolio_visit_session_v1';

/**
 * Counts one visit per browser session on public portfolio pages.
 * Reloading or navigating within the site does NOT increment the counter,
 * and logged-in admin sessions are ignored server-side.
 */
export function VisitTracker() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname.startsWith('/admin')) return;

    try {
      if (window.sessionStorage.getItem(VISIT_STORAGE_KEY)) {
        return;
      }

      const visitId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

      window.sessionStorage.setItem(VISIT_STORAGE_KEY, visitId);

      void fetch('/api/visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitId,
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
