import React, { useEffect } from 'react';
import { lockScroll, unlockScroll } from '../lib/scrollLock';
import { X, Trash2 } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import './StoreFlow.css';

export default function SavedItemsDrawer({
  isOpen,
  onClose,
  products,
  savedIds,
  onRemoveSaved,
  onQuickView,
  onOpenProduct,
  onEnquire,
  onNavigateSaved
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      lockScroll();
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      unlockScroll();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Live catalogue first; the shipped constant is only the offline fallback.
  const catalog = products && products.length > 0 ? products : PRODUCTS;
  const savedProducts = catalog.filter((p) => savedIds.includes(p.id));

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity z-0"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div className="store-flow-panel relative w-full max-w-[460px] h-full shadow-2xl z-10 flex flex-col justify-between text-left animate-slide-left" role="dialog" aria-modal="true" aria-labelledby="saved-drawer-title">
        
        {/* Top Bar */}
        <div className="store-flow-panel__header flex items-center justify-between">
          <h2 id="saved-drawer-title" className="font-extrabold">
            Saved pieces ({savedProducts.length})
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-[#003F25] hover:opacity-70 transition-opacity focus:outline-none cursor-pointer"
            aria-label="Close saved items drawer"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        {/* List of Saved Items */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {savedProducts.length > 0 ? (
            savedProducts.map((p) => (
              <div
                key={p.id}
                className="store-flow-panel__row p-3 flex gap-3.5 items-center group relative transition-colors"
              >
                <img
                  src={p.images?.[0]}
                  alt={p.title}
                  className="w-16 h-20 object-cover bg-gray-50 flex-shrink-0 cursor-pointer"
                  onClick={() => {
                    onClose();
                    onQuickView(p);
                  }}
                />

                <div className="flex-1 overflow-hidden">
                  <h3
                    onClick={() => {
                      onClose();
                      onQuickView(p);
                    }}
                    className="text-[13px] font-bold text-[#003F25] uppercase truncate cursor-pointer hover:underline"
                  >
                    {p.title}
                  </h3>
                  <p className="text-[11px] text-[#79867D] capitalize">
                    {p.colour} • {p.fit}
                  </p>
                  <p className="text-[12px] font-semibold text-[#003F25] mt-1">
                    {p.price}
                  </p>

                  <div className="flex items-center gap-3 mt-2">
                    <button
                      onClick={() => {
                        onClose();
                        onEnquire(p);
                      }}
                      className="text-[11px] font-bold text-[#003F25] uppercase hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>Enquire</span>
                    </button>
                    <button
                      onClick={() => onRemoveSaved(p.id)}
                      className="text-[11px] text-gray-400 hover:text-red-600 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 size={12} />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="store-flow__empty mt-2">
              <strong>No saved pieces yet</strong>
              <p>
                Use the bookmark on any piece to save it here.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        {savedProducts.length > 0 && (
          <div className="p-5 sm:p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] border-t border-[var(--tonto-rule)] bg-[#ffffff] space-y-3">
            <button
              type="button"
              onClick={() => {
                onClose?.();
                const firstImg = savedProducts[0]?.images?.[0] || savedProducts[0]?.image || '/assets/products/extra-wide-denim.jpg';
                const combined = {
                  id: 'saved-shortlist',
                  title: `Shortlist of ${savedProducts.length} Pieces: ${savedProducts.map(p => p.title || 'Piece').join(' | ')}`,
                  colour: savedProducts.map(p => p.colour || 'Standard').join(', '),
                  fit: 'Multiple',
                  price: 'Price on enquiry',
                  images: [firstImg],
                  variants: ['Standard']
                };
                onEnquire?.(combined);
              }}
              className="store-flow__primary w-full px-3 py-3.5 font-bold tracking-wide uppercase transition-colors cursor-pointer"
            >
              Enquire About All {savedProducts.length} Saved Pieces
            </button>

            {onNavigateSaved && (
              <button
                onClick={() => {
                  onClose();
                  onNavigateSaved();
                }}
                className="w-full text-center text-[12px] font-semibold text-[#003F25] underline hover:opacity-80 cursor-pointer"
              >
                View Full Shortlist Page ↗
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
