import { useLayoutEffect, useRef, useState } from 'react';
import { CATEGORIES } from '../data/products';

export default function CategoryCarousel({ onSelectCategory, customCategories, sectionHeading }) {
  const railRef = useRef(null);
  const [bounds, setBounds] = useState({ previous: false, next: true });
  const categories = customCategories?.length ? customCategories : CATEGORIES;

  useLayoutEffect(() => {
    const rail = railRef.current;
    const checkBounds = () => {
      const previous = rail.scrollLeft > 2;
      const next = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 2;
      setBounds((current) => current.previous === previous && current.next === next ? current : { previous, next });
    };

    const resize = new ResizeObserver(checkBounds);
    resize.observe(rail);
    checkBounds();
    rail.addEventListener('scroll', checkBounds, { passive: true });
    return () => {
      resize.disconnect();
      rail.removeEventListener('scroll', checkBounds);
    };
  }, [categories.length]);

  function slide(direction) {
    const rail = railRef.current;
    const nextCard = rail.children[1];
    if (!nextCard) return;
    const spacing = nextCard.offsetLeft - rail.children[0].offsetLeft;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollBy({ left: direction * spacing, behavior: reducedMotion ? 'instant' : 'smooth' });
  }

  return (
    <section id="categories-section" className="home-section home-section--line">
      <div className="home-shell">
        <div className="home-section__header">
          <h2 className="home-heading">{sectionHeading || 'Shop by category'}</h2>
          <div className="home-rail__controls" aria-label="Browse categories">
            <button type="button" onClick={() => slide(-1)} disabled={!bounds.previous} aria-label="Previous categories">Prev</button>
            <button type="button" onClick={() => slide(1)} disabled={!bounds.next} aria-label="Next categories">Next</button>
          </div>
        </div>
        <div ref={railRef} className="home-rail">
          {categories.map((category) => (
            <button type="button" className="home-category" key={category.id} onClick={() => onSelectCategory(category.categoryFilter)}>
              <span className="home-category__image">
                <img src={category.image} alt="" loading="lazy" decoding="async" draggable={false} />
              </span>
              <span className="home-category__caption">
                <span className="home-category__title">{category.title}</span>
                {category.subtitle && <span className="home-category__description">{category.subtitle}</span>}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
