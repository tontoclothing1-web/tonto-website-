import { useLayoutEffect, useRef } from 'react';
import LocomotiveScroll from 'locomotive-scroll';
import 'locomotive-scroll/locomotive-scroll.css';
import HeroBanner from './HeroBanner';
import './HeroStory.css';

const defaultFlatLay = '/assets/products/tonto-studios-waffle-black-concrete.jpg';
const defaultDetailPhoto = '/assets/products/tonto-studios-waffle-black-front.jpg';

function progressBetween(value, start, end) {
  const progress = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return progress * progress * (3 - 2 * progress);
}

export default function HeroStory({ heroMedia, storyMedia, onShopNow, featuredProduct, onOpenProduct }) {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const featureRef = useRef(null);
  const hasFeaturedProduct = Boolean(featuredProduct);

  useLayoutEffect(() => {
    if (!hasFeaturedProduct) return;

    const track = trackRef.current;
    const stage = stageRef.current;
    const feature = featureRef.current;
    const header = document.querySelector('header');
    const desktop = window.matchMedia('(min-width: 900px) and (min-height: 600px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let scroll;
    let trackTop = 0;
    let travel = 1;
    let headerHeight = 0;
    let lastProgress;

    function render() {
      if (!scroll || document.body.style.position === 'fixed') return;

      const viewportH = document.documentElement.clientHeight || window.innerHeight;
      const isSticky = getComputedStyle(stage).position === 'sticky';
      const progress = isSticky
        ? Math.min(1, Math.max(0, (window.scrollY - trackTop + headerHeight) / travel))
        : progressBetween(viewportH - feature.getBoundingClientRect().top, 0, viewportH * 0.5);

      if (progress === lastProgress) return;
      lastProgress = progress;
      track.toggleAttribute('data-story-campaign-visible', progress < 0.33);
      track.toggleAttribute('data-story-product-visible', progress > 0.65);
      track.style.setProperty('--frame-progress', progressBetween(progress, 0.02, 0.89));
      track.style.setProperty('--photo-fade', progressBetween(progress, 0.32, 0.79));
      track.style.setProperty('--copy-fade', progressBetween(progress, 0.09, 0.37));
      track.style.setProperty('--lift-progress', progressBetween(progress, 0.13, 0.82));
      track.style.setProperty('--detail-progress', progressBetween(progress, 0.50, 0.92));
    }

    function measure() {
      if (document.body.style.position === 'fixed') return;

      headerHeight = header?.offsetHeight ?? 0;
      track.style.setProperty('--story-header', `${headerHeight}px`);
      trackTop = track.getBoundingClientRect().top + window.scrollY;
      travel = Math.max(1, track.offsetHeight - stage.offsetHeight);
      render();
    }

    function configure() {
      scroll?.destroy();
      scroll = undefined;
      lastProgress = undefined;
      track.toggleAttribute('data-story-motion', !reducedMotion.matches);
      if (!reducedMotion.matches) {
        scroll = new LocomotiveScroll({
          lenisOptions: {
            smoothWheel: false,
            syncTouch: false,
          },
          scrollCallback: render,
        });
      }
      measure();
    }

    const resize = new ResizeObserver(measure);
    if (header) resize.observe(header);
    resize.observe(track);
    desktop.addEventListener('change', measure);
    reducedMotion.addEventListener('change', configure);
    configure();

    return () => {
      resize.disconnect();
      desktop.removeEventListener('change', measure);
      reducedMotion.removeEventListener('change', configure);
      scroll?.destroy();
    };
  }, [hasFeaturedProduct]);

  if (!featuredProduct) return <HeroBanner heroMedia={heroMedia} onShopNow={onShopNow} />;

  function discoverFeaturedPiece() {
    const track = trackRef.current;
    const stage = stageRef.current;
    const feature = featureRef.current;
    const reduced = !track.hasAttribute('data-story-motion');
    feature.focus({ preventScroll: true });
    if (!reduced && getComputedStyle(stage).position === 'sticky') {
      const sceneStart = track.getBoundingClientRect().top + window.scrollY;
      const travel = track.offsetHeight - stage.offsetHeight;
      const stageInset = parseFloat(getComputedStyle(stage).top);
      window.scrollTo({ top: sceneStart - stageInset + travel * 0.94, behavior: 'smooth' });
    } else {
      feature.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
    }
  }

  const productImages = Array.isArray(featuredProduct.images) ? featuredProduct.images.filter(Boolean) : [];
  const flatLay = storyMedia?.flatLayImage || productImages[0] || featuredProduct.image || defaultFlatLay;
  const detailPhoto = storyMedia?.detailImage || productImages[1] || productImages[0] || featuredProduct.image || defaultDetailPhoto;
  const storyLabel = storyMedia?.label || featuredProduct.verifiedBrand || featuredProduct.brand || 'TONTO MADE';
  const storyTitle = storyMedia?.title || featuredProduct.title || featuredProduct.name || 'Waffle Longsleeve';
  const storyDescription = storyMedia?.description || featuredProduct.description || 'Heavyweight waffle knit. Woodland camo sleeves. TONTO Studios embroidery.';
  const storyButtonText = storyMedia?.buttonText || `View ${storyTitle}`;

  return (
    <div className="hero-story" ref={trackRef}>
      <div className="hero-story__stage" ref={stageRef}>
        <div className="hero-story__campaign">
          <HeroBanner heroMedia={heroMedia} onShopNow={onShopNow} onDiscover={discoverFeaturedPiece} />
        </div>
        <section className="hero-story__feature" aria-label={`Featured ${storyTitle}`} tabIndex={-1} ref={featureRef}>
          <div className="hero-story__lift">
            <span className="hero-story__cord" aria-hidden="true" />
            <div className="hero-story__garment">
              <img src={flatLay} alt={storyTitle} width="2340" height="4160" decoding="async" />
            </div>
          </div>
          <div className="hero-story__details">
            <div className="hero-story__swatch" aria-hidden="true">
              <img src={detailPhoto} alt="" width="2268" height="4032" decoding="async" />
            </div>
            <p className="hero-story__label">{storyLabel}</p>
            <h2>{storyTitle}</h2>
            <p className="hero-story__description">{storyDescription}</p>
            <button className="hero-story__product-link" onClick={() => onOpenProduct(featuredProduct)}>
              {storyButtonText}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
