export default function LookbookBanner({ onExploreLookbook, lookbookMedia }) {
  const image = lookbookMedia?.image || '/assets/lookbook-banner-clean.jpg';
  const kicker = lookbookMedia?.kicker || 'Designed in Coimbatore';
  const headline = lookbookMedia?.headline || 'TONTO MADE';

  return (
    <section id="lookbook-section" className="home-campaign home-campaign--lookbook">
      <img src={image} alt="TONTO Made studio campaign" className="home-campaign__image" loading="lazy" decoding="async" />
      <div className="home-campaign__text">
        <p className="store-kicker">{kicker}</p>
        <h2 className="home-heading">{headline === 'TONTO MADE' ? 'TONTO Made' : headline}</h2>
        <button type="button" onClick={onExploreLookbook} className="store-button store-button--inverse">
          {lookbookMedia?.buttonText || 'Explore the lookbook'}
        </button>
      </div>
    </section>
  );
}
