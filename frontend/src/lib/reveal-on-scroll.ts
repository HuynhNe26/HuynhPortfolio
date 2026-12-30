let observer: IntersectionObserver | undefined;

// A callback ref runs after React commits this card, even when other Suspense
// boundaries on the page are still hydrating.
export function revealOnScroll(card: HTMLElement | null) {
  if (!card || !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Never hide content already visible on load or after scroll restoration.
  const bounds = card.getBoundingClientRect();
  if (bounds.top < window.innerHeight && bounds.bottom > 0) return;

  observer ??= new IntersectionObserver((entries, current) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('hh-revealed');
      current.unobserve(entry.target);
    }
  }, { threshold: 0.06, rootMargin: '0px 0px -40px 0px' });

  card.classList.add('hh-reveal');
  observer.observe(card);
  return () => {
    observer?.unobserve(card);
    card.classList.remove('hh-reveal', 'hh-revealed');
  };
}
