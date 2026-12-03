const motionReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function productEntryMode(photo, url) {
  if (motionReduced()) return undefined;
  if (!url || !photo?.isConnected || !photo.complete || !photo.naturalWidth || !document.startViewTransition) return 'fade';
  const bounds = photo.getBoundingClientRect();
  const frame = photo.closest('.tonto-product-card__image')?.getBoundingClientRect();
  const headerBottom = document.querySelector('.tonto-header')?.getBoundingClientRect().bottom ?? 0;
  const visibleHeight = Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, headerBottom);
  return frame && Math.abs(bounds.left - frame.left) < 2 && visibleHeight >= bounds.height / 2 ? 'morph' : 'fade';
}

export function startProductMorph(photo, update) {
  const root = document.documentElement;
  root.setAttribute('data-product-morph', '');
  photo.style.viewTransitionName = 'active-product-morph';
  const clean = () => {
    photo.style.removeProperty('view-transition-name');
    root.removeAttribute('data-product-morph');
  };

  try {
    const transition = document.startViewTransition(() => {
      photo.style.removeProperty('view-transition-name');
      update();
    });
    // An animation may be skipped while the DOM update still succeeds.
    transition.ready.catch(() => {});
    transition.finished.then(clean, clean);
    return transition;
  } catch {
    clean();
    update();
    return null;
  }
}
