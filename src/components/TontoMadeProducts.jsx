import React from 'react';
import ProductCard from './ProductCard';

const DEFAULT_TONTO_MADE_IDS = [
  'tonto-studios-waffle-black',
  'tonto-waffle-white-blue',
  'distressed-chain-print-denim',
  'extra-wide-denim',
  'charcoal-wrangler-denim-shirt'
];

export default function TontoMadeProducts({
  products = [],
  savedIds = [],
  onToggleSave,
  onQuickView,
  onOpenProduct,
  onShopAll,
  tontoMedia
}) {
  const tontoMadeIds = Array.isArray(tontoMedia?.featuredProductIds) && tontoMedia.featuredProductIds.length > 0
    ? tontoMedia.featuredProductIds
    : DEFAULT_TONTO_MADE_IDS;

  // Match products from current store state, falling back gracefully
  const curatedProducts = tontoMadeIds
    .map(id => products.find(p => p.id === id || p.slug === id))
    .filter(Boolean);

  // If catalog was updated or has extra products, ensure we display 5 top products
  const remaining = products.filter(p => !curatedProducts.some(cp => cp.id === p.id));
  const displayProducts = [...curatedProducts, ...remaining].slice(0, 5);

  const heading = tontoMedia?.studioHeading || 'Studio signatures';
  const description = tontoMedia?.studioDescription || 'Proprietary drop-shoulder cuts, heavyweight custom-milled waffle knits, and distinct garment washes developed in Coimbatore.';
  const linkText = tontoMedia?.studioLinkText || 'Explore all pieces';

  return (
    <section id="tonto-made-products-section" className="home-section">
      <div className="home-shell">
        <div className="home-section__header">
          <div>
            <h2 className="home-heading">{heading}</h2>
            <p className="home-section__description">
              {description}
            </p>
          </div>
          <button type="button" onClick={onShopAll} className="store-text-link">{linkText}</button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-3 gap-y-7 md:gap-x-4">
          {displayProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isSaved={savedIds.includes(product.id)}
              onToggleSave={onToggleSave}
              onQuickView={onQuickView}
              onOpenProduct={onOpenProduct}
              showBrandSubtitle={false}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
