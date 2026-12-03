import { useLayoutEffect, useRef } from 'react';
import '../components/ArchitecturalReveal.css';

const revealedSections = new Set();

export function useArchitecturalReveal(sectionKey) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const section = ref.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!section || revealedSections.has(sectionKey)) return;

    const restoredTop = window.history.state?.tontoProductOrigin?.top;
    const sectionTop = section.getBoundingClientRect().top;
    const viewportBottom = window.innerHeight + Math.max(0, (restoredTop ?? window.scrollY) - window.scrollY);
    if (reduced.matches || typeof IntersectionObserver !== 'function' || sectionTop < viewportBottom) {
      revealedSections.add(sectionKey);
      return;
    }

    let cleanupTimer;
    const showImmediately = () => {
      revealedSections.add(sectionKey);
      observer.disconnect();
      document.removeEventListener('scrollend', settlePassedSection);
      window.clearTimeout(cleanupTimer);
      section.removeAttribute('data-architectural-reveal');
    };
    const settlePassedSection = () => {
      if (section.getBoundingClientRect().bottom <= 0) showImmediately();
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || entry.intersectionRatio < 0.15) return;
      revealedSections.add(sectionKey);
      observer.unobserve(section);
      document.removeEventListener('scrollend', settlePassedSection);
      section.setAttribute('data-architectural-reveal', 'playing');
      // Release temporary masks after the longest beat (60ms + 650ms).
      cleanupTimer = window.setTimeout(showImmediately, 750);
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    const handleMotionPreference = (event) => {
      if (event.matches) showImmediately();
    };

    section.addEventListener('focusin', showImmediately);
    document.addEventListener('scrollend', settlePassedSection);
    reduced.addEventListener('change', handleMotionPreference);
    section.setAttribute('data-architectural-reveal', 'pending');
    observer.observe(section);

    return () => {
      observer.disconnect();
      document.removeEventListener('scrollend', settlePassedSection);
      window.clearTimeout(cleanupTimer);
      section.removeEventListener('focusin', showImmediately);
      reduced.removeEventListener('change', handleMotionPreference);
      section.removeAttribute('data-architectural-reveal');
    };
  }, [sectionKey]);

  return ref;
}
