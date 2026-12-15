'use client';

import { useEffect } from 'react';

/**
 * ScrollRevealProvider
 * High-performance IntersectionObserver orchestrator that manages
 * progressive scroll reveal animations across all sections.
 * Defers DOM class updates until after React hydration completes to avoid hydration mismatches.
 */
export function ScrollRevealProvider() {
  useEffect(() => {
    let cancelled = false;
    let observer: IntersectionObserver | null = null;

    const timer = window.setTimeout(() => {
      if (cancelled) return;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll('.hh-reveal').forEach((el) => el.classList.add('hh-revealed'));
        return;
      }

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('hh-revealed');
              observer?.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.06,
          rootMargin: '0px 0px -40px 0px',
        }
      );

      const elements = document.querySelectorAll(
        '.hh-reveal, .hh-about-card, .hh-project-card, .hh-skills-card, .hh-edu-card, .hh-cert-card, .hh-contact-card, .hh-section-heading'
      );

      const viewportHeight = window.innerHeight || 900;
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < viewportHeight * 0.95 && rect.bottom > 0) {
          // Already visible in viewport: don't flash-hide it
          el.classList.add('hh-revealed');
        } else {
          el.classList.add('hh-reveal');
          observer?.observe(el);
        }
      });
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, []);

  return null;
}
