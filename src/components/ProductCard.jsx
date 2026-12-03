import React, { useState, useRef, memo } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, Scan } from 'lucide-react';
import './ProductCard.css';

function ProductCard({
  product,
  isSaved,
  onToggleSave,
  onQuickView,
  onOpenProduct,
  priority = false
}) {
  const images = (product.images && product.images.length > 0)
    ? product.images
    : (product.image ? [product.image] : ['/assets/products/extra-wide-denim.jpg']);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const dragStartX = useRef(0);
  const hasMovedRef = useRef(false);
  const activePhotoRef = useRef(null);

  const hasAltImage = images.length > 1;
  const isSoldOut = product.inStock === false || product.stock === 0;
  const badge = product.badge || (product.isTrending ? 'Back in stock' : product.isNew ? 'New arrival' : '');

  const handleNextImage = (e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = (e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  // Touch Swipe Handlers (Mobile & Tablets)
  const handleTouchStart = (e) => {
    if (images.length <= 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    hasMovedRef.current = false;
    setDragOffset(0);
    setIsDragging(true);
  };

  const handleTouchMove = (e) => {
    if (!isDragging || images.length <= 1) return;
    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    const diffX = currentX - touchStartX.current;
    const diffY = currentY - touchStartY.current;

    // Detect horizontal swipe vs vertical scroll
    if (Math.abs(diffX) > 8 && Math.abs(diffX) > Math.abs(diffY)) {
      hasMovedRef.current = true;
      setDragOffset(diffX);
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const threshold = 35;
    if (dragOffset < -threshold) {
      handleNextImage();
    } else if (dragOffset > threshold) {
      handlePrevImage();
    }
    setDragOffset(0);
    setTimeout(() => {
      hasMovedRef.current = false;
    }, 80);
  };

  // Mouse Drag Handlers (Desktop Swiping)
  const handleMouseDown = (e) => {
    if (e.target.closest('[data-no-swipe]')) return;
    if (images.length <= 1) return;
    dragStartX.current = e.clientX;
    hasMovedRef.current = false;
    setIsDragging(true);
    setDragOffset(0);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || images.length <= 1) return;
    const diffX = e.clientX - dragStartX.current;
    if (Math.abs(diffX) > 6) {
      hasMovedRef.current = true;
      setDragOffset(diffX);
    }
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const threshold = 35;
    if (dragOffset < -threshold) {
      handleNextImage();
    } else if (dragOffset > threshold) {
      handlePrevImage();
    }
    setDragOffset(0);
    setTimeout(() => {
      hasMovedRef.current = false;
    }, 80);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (isDragging) {
      setIsDragging(false);
      setDragOffset(0);
      setTimeout(() => {
        hasMovedRef.current = false;
      }, 80);
    }
  };

  const openProduct = () => {
    if (onOpenProduct) {
      onOpenProduct(product, { photo: activePhotoRef.current, url: images[currentIndex] });
    } else {
      onQuickView?.(product);
    }
  };

  const handleCardClick = (e) => {
    if (hasMovedRef.current) return;
    if (
      e.target.closest('[data-no-swipe]') ||
      e.target.closest('button[data-save-btn]') ||
      e.target.closest('button[data-qv-btn]') ||
      e.target.closest('[data-swatch-btn]')
    ) {
      return;
    }
    openProduct();
  };

  return (
    <div
      data-product-card={product.id}
      className="tonto-product-card group relative flex flex-col cursor-pointer select-none text-left"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={handleCardClick}
    >
      {/* Image Container with precise streetwear aspect ratio */}
      <div
        className="tonto-product-card__image relative w-full overflow-hidden select-none touch-pan-y"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {isSoldOut ? (
          <span className="tonto-product-card__badge tonto-product-card__badge--sold-out">
            SOLD OUT
          </span>
        ) : badge && (
          <span className="tonto-product-card__badge">{badge}</span>
        )}

        {/* Sliding Carousel Track */}
        <div
          className="flex h-full w-full will-change-transform"
          style={{
            transform: `translateX(calc(-${currentIndex * 100}% + ${dragOffset}px))`,
            transition: isDragging ? 'none' : 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          {images.map((img, i) => {
            const shouldLoad = i === 0 || i === currentIndex || isHovered || isDragging;
            return (
              <div key={i} className="min-w-full h-full relative shrink-0">
                {shouldLoad ? (
                  <img
                    ref={i === currentIndex ? activePhotoRef : null}
                    src={img}
                    alt={`${product.alt || product.title} - view ${i + 1}`}
                    className="w-full h-full object-cover object-center pointer-events-none select-none"
                    // First view is the one the shopper actually sees (and the LCP
                    // candidate); the alternates wait until they are needed.
                    loading={i === 0 && priority ? 'eager' : 'lazy'}
                    fetchPriority={i === 0 && priority ? 'high' : 'auto'}
                    decoding="async"
                    draggable={false}
                  />
                ) : (
                  <div className="w-full h-full bg-[#F5F5F5]" />
                )}
              </div>
            );
          })}
        </div>

        {/* Swipe Left Arrow (Prev Image) */}
        {hasAltImage && (
          <button
            type="button"
            data-no-swipe="true"
            onClick={handlePrevImage}
            aria-label="Previous product image"
            className="tonto-product-card__image-nav left-2"
          >
            <ChevronLeft size={16} strokeWidth={2.2} />
          </button>
        )}

        {/* Swipe Right Arrow (Next Image) */}
        {hasAltImage && (
          <button
            type="button"
            data-no-swipe="true"
            onClick={handleNextImage}
            aria-label="Next product image"
            className="tonto-product-card__image-nav right-2"
          >
            <ChevronRight size={16} strokeWidth={2.2} />
          </button>
        )}

        {/* Dots Pagination Indicators */}
        {hasAltImage && (
          <div
            data-no-swipe="true"
            className="tonto-product-card__pagination"
          >
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                data-no-swipe="true"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(idx);
                }}
                aria-label={`Go to slide ${idx + 1}`}
                aria-current={idx === currentIndex ? 'true' : undefined}
                className={`h-1 py-1.5 -my-1.5 rounded-full transition-all duration-200 pointer-events-auto cursor-pointer ${
                  idx === currentIndex
                    ? 'w-4 bg-[#003F25]'
                    : 'w-1.5 bg-black/25 hover:bg-black/50'
                }`}
              />
            ))}
          </div>
        )}

        {/* Save / Bookmark Button on Top-Right */}
        <button
          data-save-btn="true"
          data-no-swipe="true"
          aria-label={isSaved ? `Remove ${product.title} from saved items` : `Save ${product.title} to wishlist`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(product);
          }}
          className="tonto-product-card__save"
          aria-pressed={isSaved}
        >
          <Bookmark
            size={16}
            strokeWidth={1.8}
            className={`transition-transform duration-150 active:scale-75 ${
              isSaved ? 'fill-white stroke-white' : 'stroke-current'
            }`}
          />
        </button>

        {/* Quick View Bar - slides up into the image area */}
        <button
          type="button"
          data-qv-btn="true"
          data-no-swipe="true"
          aria-label={`Quick view ${product.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onQuickView(product);
          }}
          className="tonto-product-card__quick"
        >
          <span>Quick view</span>
          <Scan size={14} aria-hidden="true" />
        </button>
      </div>

      {/* Swatches Thumbnail Row */}
      {hasAltImage && (
        <div className="tonto-product-card__swatches" data-no-swipe="true">
          {images.slice(0, 4).map((img, i) => {
            const isCurrent = i === currentIndex;
            return (
              <button
                key={i}
                type="button"
                data-swatch-btn="true"
                data-no-swipe="true"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(i);
                }}
                className="tonto-product-card__swatch"
                aria-pressed={isCurrent}
                aria-label={`View ${product.title} photo ${i + 1}`}
              >
                <img
                  src={img}
                  alt={`${product.title} color swatch ${i + 1}`}
                  width="21"
                  height="25"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover pointer-events-none"
                />
              </button>
            );
          })}
          {images.length > 4 && (
            <button
              type="button"
              data-swatch-btn="true"
              data-no-swipe="true"
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              className="text-[11px] text-[#111111] hover:text-black underline decoration-[1px] cursor-pointer ml-1 font-normal font-['Futura_PT_Book',sans-serif]"
            >
              +{images.length - 4}
            </button>
          )}
        </div>
      )}

      {/* Product Metadata underneath card */}
      <div className={`${hasAltImage ? 'pt-1' : 'pt-2'} pb-1 flex flex-col font-['Futura_PT_Book',sans-serif]`}>
        {/* Title */}
        <h3 className="tonto-product-card__title">
          <button type="button" onClick={(event) => {
            event.stopPropagation();
            openProduct();
          }}>
            {product.title}
          </button>
        </h3>

        {/* Color / Variant Subtitle */}
        {product.colour && <p className="tonto-product-card__colour">{product.colour}</p>}

        {/* Price */}
        <p className="tonto-product-card__price">
          {product.price}
        </p>
      </div>
    </div>
  );
}

export default memo(ProductCard);
