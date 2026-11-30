import React from 'react';
import { ArrowLeft, Bookmark, ShoppingBag, Trash2 } from 'lucide-react';
import ProductCard from './ProductCard';
import { PRODUCTS } from '../data/products';
import './StoreFlow.css';

export default function SavedItemsPage({
  products,
  savedIds,
  onToggleSave,
  onRemoveSaved,
  onQuickView,
  onOpenProduct,
  onAddToCart,
  onOpenEnquiry,
  onNavigateHome,
  onNavigateCollection
}) {
  // Live catalogue first (the store's real stock list); the shipped constant is
  // only the offline fallback, so a piece the owner added never looks unsavable.
  const catalog = products && products.length > 0 ? products : PRODUCTS;
  const savedProducts = catalog.filter((p) => savedIds.includes(p.id));

  const handleEnquireAll = () => {
    if (savedProducts.length === 0) return;
    const firstImg = savedProducts[0]?.images?.[0] || savedProducts[0]?.image || '/assets/products/extra-wide-denim.jpg';
    const combinedPiece = {
      id: 'saved-shortlist',
      title: `Shortlist Enquiry (${savedProducts.length} pieces)`,
      colour: savedProducts.map(p => p.colour || 'Standard').join(', '),
      fit: 'Various',
      price: 'Price on enquiry',
      images: [firstImg],
      variants: ['Standard']
    };
    onOpenEnquiry?.(combinedPiece);
  };

  return (
    <div className="store-flow w-full pb-24">
      
      {/* Breadcrumb Navigation */}
      <div className="store-flow__breadcrumbs max-w-[1600px] mx-auto px-5 sm:px-8 py-4 text-[#535e52] flex items-center justify-between border-b border-[var(--tonto-rule)]">
        <div className="flex items-center gap-1.5">
          <button
            onClick={onNavigateHome}
            className="hover:text-[#003F25] transition-colors cursor-pointer flex items-center gap-1"
          >
            <ArrowLeft size={14} />
            <span>home</span>
          </button>
          <span className="text-[#D1D5DB]">/</span>
          <span className="text-[#003F25] font-semibold">saved shortlist</span>
        </div>

        <button
          onClick={onNavigateCollection}
          className="hover:text-[#003F25] transition-colors text-[12px] underline cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>

      <div className="max-w-[1600px] mx-auto px-5 sm:px-8 pt-10">
        
        {/* Header Bar */}
        <div className="store-flow__masthead">
          <h1>Saved pieces <span className="store-flow__count">{savedProducts.length}</span></h1>
          {savedProducts.length > 0 && (
            <button
              onClick={handleEnquireAll}
              className="store-flow__primary justify-self-start px-5 py-2.5 font-bold uppercase tracking-wide transition-colors cursor-pointer"
            >
              Enquire about {savedProducts.length === 1 ? 'this piece' : `all ${savedProducts.length} pieces`}
            </button>
          )}
        </div>

        {/* Saved Grid */}
        {savedProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-10">
            {savedProducts.map((product) => (
              <div key={product.id} className="relative group">
                <ProductCard
                  product={product}
                  isSaved={true}
                  onToggleSave={onToggleSave}
                  onQuickView={onQuickView}
                  onOpenProduct={onOpenProduct}
                  showBrandSubtitle={true}
                />
                
                {/* Secondary quick action bar */}
                <div className="pt-2 flex justify-between items-center text-[12px] border-t border-gray-100 mt-2">
                  <button
                    onClick={() => onAddToCart && onAddToCart(product, product.variants?.[0])}
                    className="text-[#003F25] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <ShoppingBag size={13} />
                    <span>Add to Bag</span>
                  </button>
                  <button
                    onClick={() => onRemoveSaved(product.id)}
                    className="text-[#79867D] hover:text-red-600 transition-colors flex items-center gap-0.5 cursor-pointer text-[11px]"
                  >
                    <Trash2 size={12} />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="store-flow__empty">
            <Bookmark size={32} strokeWidth={1.5} />
            <h2 className="font-extrabold">
              {savedIds.length > 0 ? 'Saved pieces are unavailable' : 'Your shortlist is empty'}
            </h2>
            <p>
              {savedIds.length > 0
                ? `${savedIds.length} ${savedIds.length === 1 ? 'piece is' : 'pieces are'} on your list but no longer in the collection. Remove ${savedIds.length === 1 ? 'it' : 'them'} and the shortlist is clean again.`
                : 'Use the bookmark on any piece to save it here.'}
            </p>
            <button
              onClick={onNavigateCollection}
              className="store-flow__primary mt-2 px-6 py-3.5 font-bold uppercase tracking-wide transition-colors cursor-pointer"
            >
              Explore Collection
            </button>
          </div>
        )}

      </div>

    </div>
  );
}
