import React, { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import './StoreFlow.css';

export default function SearchDialog({ isOpen, onClose, onQuickView, onOpenProduct, products = PRODUCTS }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const focusTimer = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 50);
    document.body.style.overflow = 'hidden';

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const catalog = (products && products.length > 0) ? products : PRODUCTS;

  const results = query.trim()
    ? catalog.filter((p) => {
        const q = query.toLowerCase();
        const title = (p.title || '').toLowerCase();
        const category = (p.category || '').toLowerCase();
        const colour = (p.colour || '').toLowerCase();
        const fit = (p.fit || '').toLowerCase();
        const description = (p.description || '').toLowerCase();
        return (
          title.includes(q) ||
          category.includes(q) ||
          colour.includes(q) ||
          fit.includes(q) ||
          description.includes(q)
        );
      })
    : catalog.slice(0, 4); // Suggested initial items

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-16 sm:pt-24 p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity z-0"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Search Modal */}
      <div className="store-flow-panel relative w-full max-w-2xl shadow-2xl z-10 text-left animate-scale-in" role="dialog" aria-modal="true" aria-labelledby="catalog-search-title">
        <div className="store-flow-panel__header flex items-center justify-between">
          <h2 id="catalog-search-title" className="font-extrabold">Search the archive</h2>
          <button type="button" aria-label="Close search" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          <div className="store-flow-panel__search flex items-center gap-3">
            <Search size={20} className="shrink-0" strokeWidth={1.7} aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              aria-label="Search catalog"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Denim, tees, shirts…"
              className="w-full min-w-0 py-2 font-medium text-[#17231b] placeholder:text-[#535e52] bg-transparent"
            />
          </div>

          {/* Results List */}
          <div className="mt-4 max-h-[58svh] overscroll-contain overflow-y-auto">
            <p aria-live="polite" className="text-sm font-bold text-[#535e52] uppercase tracking-wide mb-2">
              {query.trim() ? `${results.length} ${results.length === 1 ? 'result' : 'results'}` : 'Suggested pieces'}
            </p>

            {results.length > 0 ? (
              results.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenProduct) {
                      onOpenProduct(p);
                    } else {
                      onQuickView(p);
                    }
                  }}
                  className="store-flow-panel__row w-full flex items-center gap-3 p-2.5 text-left cursor-pointer group transition-colors"
                >
                  <img
                    src={p.images?.[0]}
                    alt=""
                    className="w-13 h-16 object-cover bg-[var(--tonto-wash)] shrink-0"
                  />
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] leading-tight font-bold text-[#17231b] group-hover:underline">
                      {p.title}
                    </span>
                    <span className="block text-sm leading-tight text-[#535e52] capitalize mt-1">
                      {p.colour} • {p.fit}
                    </span>
                    <span className="block sm:hidden text-sm mt-1 font-medium text-[#17231b]">{p.price}</span>
                  </span>
                  <span className="hidden sm:block text-sm font-medium text-[#17231b] text-right">{p.price}</span>
                </button>
              ))
            ) : (
              <div className="py-10 text-center text-[#535e52] text-base">
                No pieces match "{query}". Try searching "denim", "oversized", or "shirt".
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
