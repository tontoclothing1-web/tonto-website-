import { useArchitecturalReveal } from '../hooks/useArchitecturalReveal';

export default function LookbookBanner({ onExploreLookbook, lookbookMedia }) {
  const revealRef = useArchitecturalReveal('tonto-made-campaign');
  const image = lookbookMedia?.image || '/assets/lookbook-banner-clean.jpg';
  const kicker = lookbookMedia?.kicker || 'Designed in Coimbatore';
  const headline = lookbookMedia?.headline || 'TONTO MADE';

  return (
    <section id="lookbook-section" className="home-campaign home-campaign--lookbook">
      <img src={image} alt="TONTO Made studio campaign" className="home-campaign__image" loading="lazy" decoding="async" />
      <div ref={revealRef} className="home-campaign__text architectural-reveal__rule">
        <p className="store-kicker">{kicker}</p>
        <h2 className="home-heading architectural-reveal__title">
          <span className="architectural-reveal__type">{headline === 'TONTO MADE' ? 'TONTO Made' : headline}</span>
        </h2>
        <button type="button" onClick={onExploreLookbook} className="store-button store-button--inverse">
          {lookbookMedia?.buttonText || 'Explore the lookbook'}
        </button>
      </div>
    </section>
  );
}
