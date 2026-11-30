export default function GraphicBanner({ onShopGraphic, graphicMedia }) {
  const image = graphicMedia?.image || '/assets/campaign-graphic-clean-orig.jpg';
  const subtitle = graphicMedia?.subtitle || 'Oversized fits. Everyday style.';
  const headline = graphicMedia?.headline || 'The Graphic Edit';

  return (
    <section className="home-campaign home-campaign--graphic">
      <img src={image} alt="TONTO oversized graphic T-shirt campaign" className="home-campaign__image" loading="lazy" decoding="async" />
      <div className="home-campaign__text">
        <p className="store-kicker">{subtitle}</p>
        <h2 className="home-heading">{headline === 'THE GRAPHIC EDIT' ? 'The graphic edit' : headline}</h2>
        <button type="button" onClick={onShopGraphic} className="store-button">{graphicMedia?.buttonText || 'Shop graphic tees'}</button>
      </div>
    </section>
  );
}
