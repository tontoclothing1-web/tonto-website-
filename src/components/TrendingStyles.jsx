import ProductCard from './ProductCard';

export default function TrendingStyles({
  products, savedIds, onToggleSave, onQuickView, onOpenProduct, onShopAll, sectionMedia
}) {
  const curatedIds = Array.isArray(sectionMedia?.productIds) ? sectionMedia.productIds.filter(Boolean) : [];
  const curated = curatedIds
    .map((id) => products.find((p) => p.id === id || p.slug === id))
    .filter(Boolean);
  const trendingProducts = curated.length > 0
    ? curated.slice(0, 5)
    : products.filter((product) => product.isTrending).slice(0, 5);
  const heading = sectionMedia?.heading || 'Trending styles';
  const linkText = sectionMedia?.linkText || 'Shop the collection';

  return (
    <section id="trending-section" className="home-section">
      <div className="home-shell">
        <div className="home-section__header">
          <h2 className="home-heading">{heading}</h2>
          <button type="button" onClick={onShopAll} className="store-text-link">{linkText}</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-3 gap-y-7 md:gap-x-4">
          {trendingProducts.map((product) => (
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
