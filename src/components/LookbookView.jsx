import { SHOPPABLE_LOOKS, PRODUCTS } from '../data/products';

export default function LookbookView({ onNavigateHome, onQuickView, onNavigateProduct, onOpenLook }) {
  return (
    <div className="editorial-page">
      <nav aria-label="Breadcrumb" className="home-shell flex gap-2 py-4 border-b">
        <button type="button" onClick={onNavigateHome} className="cursor-pointer hover:underline">Home</button>
        <span aria-hidden="true">/</span>
        <span aria-current="page">TONTO Made</span>
      </nav>
      <div className="editorial-masthead editorial-masthead--forest editorial-masthead--photo">
        <img src="/assets/lookbook-banner-hd.jpg" alt="Models in the TONTO Made campaign" fetchPriority="high" decoding="async" />
        <div className="editorial-masthead__content">
          <p className="store-kicker">The Coimbatore atelier</p>
          <h1 className="editorial-title">TONTO Made</h1>
          <p className="editorial-lead">In-house silhouettes, heavyweight custom-milled textiles, and distinct garment washes.</p>
        </div>
      </div>
      <div className="home-shell space-y-14 lg:space-y-24 py-12 lg:py-20">
        {SHOPPABLE_LOOKS.map((look, index) => {
          const product = PRODUCTS.find((item) => item.id === look.productId);
          const openLook = () => {
            if (onOpenLook) onOpenLook(look);
            else if (product) onQuickView(product);
          };

          return (
            <article key={look.id} className="editorial-look-entry grid gap-5 lg:grid-cols-[1.2fr_1fr] lg:gap-14 lg:items-center">
              <button type="button" className={`editorial-look-link group ${index % 2 ? 'lg:order-2' : ''}`} onClick={openLook} aria-label={`View ${look.title}`}>
                <img src={look.image} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.035]" loading="lazy" decoding="async" />
              </button>
              <div className={`space-y-5 ${index % 2 ? 'lg:order-1' : ''}`}>
                <h2 className="editorial-story-heading">{look.title}</h2>
                {look.description && <p className="home-section__description">{look.description}</p>}
                <div className="flex flex-wrap gap-3 items-center">
                  <button type="button" onClick={openLook} className="store-button">View complete look</button>
                  {look.costumePrice && <p className="font-bold text-base">{look.costumePrice}</p>}
                </div>
                {product && (
                  <div className="border-t border-[var(--tonto-rule)] pt-4 flex items-center gap-3 sm:gap-4">
                    <img src={product.images?.[0]} alt="" className="size-16 object-cover shrink-0" loading="lazy" decoding="async" />
                    <div className="min-w-0">
                      <p className="font-bold text-base leading-tight">{product.title}</p>
                      <p className="text-sm text-[#4b594e]">{product.colour} · {product.fit}</p>
                      <div className="flex gap-3 flex-wrap">
                        <button type="button" className="store-text-link" onClick={() => onQuickView(product)}>Quick view</button>
                        <button type="button" className="store-text-link" onClick={() => onNavigateProduct(product)}>Product details</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
