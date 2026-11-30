import './Storefront.css';

const defaultHeadline = 'MADE TO BE DIFFERENT';

export default function HeroBanner({ onShopNow, onDiscover, heroMedia }) {
  const image = heroMedia?.image || '/assets/hero-banner-clean.jpg';
  const mobileImage = heroMedia?.mobileImage || (image.includes('hero-banner') ? '/assets/hero-banner-mobile.jpg' : image);
  const tagline = heroMedia?.tagline || 'THRIFT / IMPORTED / SURPLUS';
  const headline = heroMedia?.headline || defaultHeadline;
  const discoverText = heroMedia?.discoverText || 'Discover TONTO Made';

  return (
    <section className="campaign-hero" aria-label="TONTO campaign">
      <picture className="campaign-hero__photo">
        <source media="(max-width: 640px)" srcSet={mobileImage} />
        <img src={image} alt="TONTO streetwear campaign" width="1600" height="780" fetchPriority="high" decoding="async" />
      </picture>
      <div className="campaign-hero__shade" aria-hidden="true" />
      <div className="campaign-hero__copy">
        <div className="campaign-hero__body">
          <p className="store-kicker">{tagline}</p>
          <h1 className={headline === defaultHeadline ? 'campaign-hero__headline' : 'campaign-hero__headline campaign-hero__headline--custom'}>
            {headline === defaultHeadline ? <>Made to be<br /><em>different.</em></> : headline}
          </h1>
          <div className="campaign-hero__actions">
            <button type="button" className="store-button store-button--inverse" onClick={onShopNow}>
              {heroMedia?.buttonText || 'Shop new arrivals'}
            </button>
            {onDiscover && (
              <button type="button" className="campaign-hero__discover" onClick={onDiscover}>
                {discoverText}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
