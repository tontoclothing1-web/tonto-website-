import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { SHOPPABLE_LOOKS, PRODUCTS } from '../data/products';
import { useCenteredCarousel } from '../hooks/useCenteredCarousel';
import { useArchitecturalReveal } from '../hooks/useArchitecturalReveal';
import './ShoppableLooks.css';

export default function ShoppableLooks({ products = PRODUCTS, onSelectProduct, onQuickView, onOpenLook, customLooks, sectionHeading }) {
  const headingRevealRef = useArchitecturalReveal('shop-the-look');
  const rawLooks = customLooks && customLooks.length > 0 ? customLooks : SHOPPABLE_LOOKS;
  
  // Format looks with authentic Rupee formatting
  const asRupeeText = (value, fallback = '') => {
    const text = String(value || '').trim();
    if (!text) return fallback;
    if (/price on enquiry/i.test(text)) return 'Price on enquiry';
    const clean = text.replace(/^Rs\.?\s*/i, '₹').trim();
    return clean.startsWith('₹') ? clean : `₹${clean}`;
  };

  const baseLooks = useMemo(() => {
    return rawLooks.map((look, i) => {
      const defaultLook = SHOPPABLE_LOOKS.find((sl) => sl.id === look.id) || SHOPPABLE_LOOKS[i] || {};
      return {
        ...defaultLook,
        ...look,
        items: (look.items && look.items.length > 0) ? look.items : (defaultLook.items || []),
        costumePrice: asRupeeText(look.costumePrice || defaultLook.costumePrice, 'Price on enquiry'),
        originalPrice: asRupeeText(look.originalPrice || defaultLook.originalPrice),
        costumeNumericPrice: Number(look.costumeNumericPrice ?? defaultLook.costumeNumericPrice ?? 0) || 0,
      };
    });
  }, [rawLooks]);

  const totalBase = baseLooks.length;
  // 5-set buffer for completely seamless infinite looping in both directions
  const extendedLooks = useMemo(() => [
    ...baseLooks,
    ...baseLooks,
    ...baseLooks,
    ...baseLooks,
    ...baseLooks
  ], [baseLooks]);
  const totalItems = extendedLooks.length;

  // Center set is Set 2 (starts at Look 1: totalBase * 2)
  const initialIndex = totalBase * 2;

  // State
  const [isMuted, setIsMuted] = useState(true);
  const [isSectionVisible, setIsSectionVisible] = useState(true);
  const [isDocVisible, setIsDocVisible] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  const sectionRef = useRef(null);
  const videoRefs = useRef([]);
  const autoPlayTimerRef = useRef(null);

  const isPlayingHighlight = isVideoPlaying && isSectionVisible && isDocVisible;

  // Hook for native centered scroll snap & GPU continuous positioning
  const {
    containerRef,
    cardMediaRefs,
    cardWrapperRefs,
    activeIndex,
    isDragging,
    isScrolling,
    hasMoved,
    scrollToIndex,
    handleMouseDown,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleKeyDown,
    measurements
  } = useCenteredCarousel({
    totalItems,
    totalBase,
    initialIndex,
    isPaused: isHovered || !isSectionVisible || !isDocVisible,
    isCenterPlaying: isPlayingHighlight,
    activeHighlightScale: 1.0,
    sideScale: 1.0
  });

  const { cardWidth, gap, paddingLeft } = measurements;

  // Viewport IntersectionObserver to pause videos when out of view
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsSectionVisible(entry.isIntersecting);
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Browser visibility listener to pause video when tab is hidden
  useEffect(() => {
    const handleVisibility = () => {
      setIsDocVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Video playback management: play centered video, pause all side videos
  useEffect(() => {
    const shouldPlay = isSectionVisible && isDocVisible;

    let activeIsPlaying = false;

    extendedLooks.forEach((look, i) => {
      const video = videoRefs.current[i];
      if (!video) return;

      const isVideo = Boolean(look.video) || look.mediaType === 'video' || 
        (typeof look.image === 'string' && (look.image.endsWith('.mp4') || look.image.endsWith('.webm') || look.image.startsWith('data:video/')));

      if (i === activeIndex && isVideo && shouldPlay) {
        video.muted = isMuted;
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsVideoPlaying(true);
            })
            .catch(() => {
              setIsVideoPlaying(false);
            });
        }
        activeIsPlaying = true;
      } else {
        video.pause();
      }
    });

    // If the active card is an editorial image look, mark it as active showcase highlight when visible
    if (!activeIsPlaying && shouldPlay) {
      setIsVideoPlaying(true);
    } else if (!shouldPlay) {
      setIsVideoPlaying(false);
    }
  }, [activeIndex, isSectionVisible, isDocVisible, isMuted, extendedLooks]);

  // Sync mute state to all video elements
  useEffect(() => {
    videoRefs.current.forEach((video) => {
      if (video) {
        video.muted = isMuted;
      }
    });
  }, [isMuted]);

  // Autoplay rotation every 4.8 seconds when not hovered or dragged
  useEffect(() => {
    if (isHovered || isDragging || !isSectionVisible || !isDocVisible || totalBase <= 1 || measurements.isReducedMotion) {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
      return;
    }

    autoPlayTimerRef.current = setInterval(() => {
      scrollToIndex(activeIndex + 1);
    }, 4800);

    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [isHovered, isDragging, isSectionVisible, isDocVisible, totalBase, measurements.isReducedMotion, activeIndex, scrollToIndex]);

  // Handlers
  const handlePrev = useCallback(() => {
    scrollToIndex(activeIndex - 1);
  }, [activeIndex, scrollToIndex]);

  const handleNext = useCallback(() => {
    scrollToIndex(activeIndex + 1);
  }, [activeIndex, scrollToIndex]);

  const handleLookClick = useCallback((look) => {
    if (onOpenLook) {
      onOpenLook(look);
    } else {
      const catalog = products && products.length > 0 ? products : PRODUCTS;
      const product = catalog.find((p) => p.id === look.productId);
      if (product) {
        onQuickView?.(product);
      }
    }
  }, [onOpenLook, onQuickView, products]);

  const handleCardClick = (idx, look) => {
    if (hasMoved) return; // Prevent navigation if the user was dragging
    if (idx !== activeIndex) {
      scrollToIndex(idx);
    } else {
      handleLookClick(look);
    }
  };

  // Normalized active index for dots (0 to totalBase - 1)
  const normalizedActive = ((activeIndex % totalBase) + totalBase) % totalBase;

  return (
    <section 
      ref={sectionRef}
      role="region"
      aria-roledescription="carousel"
      aria-labelledby="shop-the-look-title"
      className="shoppable-looks select-none overflow-hidden content-visibility-auto"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div ref={headingRevealRef} className="home-shell shoppable-looks__header architectural-reveal__rule">
        <h2 id="shop-the-look-title" className="shoppable-looks__title architectural-reveal__title">
          {!sectionHeading || sectionHeading === 'Shop the look'
            ? <><span className="architectural-reveal__type">Shop the</span>{' '}<em className="architectural-reveal__type">look</em></>
            : <span className="architectural-reveal__type">{sectionHeading}</span>}
        </h2>

        <div className="home-rail__controls shoppable-looks__controls">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous look"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next look"
          >
            Next
          </button>
        </div>
      </div>

      {/* FULL-BLEED NATIVE SCROLL-SNAP STRIP WITH MOMENTUM DRAG */}
      <div className="relative w-full overflow-hidden">
        <div
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          role="group"
          aria-label="Browse styled outfits"
          className={`shoppable-looks__track relative w-full overflow-x-auto flex items-start no-scrollbar ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{
            scrollSnapType: isDragging ? 'none' : 'x mandatory',
            scrollBehavior: 'smooth',
            touchAction: 'pan-x pan-y',
            WebkitOverflowScrolling: 'touch',
            overscrollBehaviorX: 'contain',
            paddingLeft: `${paddingLeft}px`,
            paddingRight: `${paddingLeft}px`,
            gap: `${gap}px`
          }}
        >
          {extendedLooks.map((look, idx) => {
            const isCenter = idx === activeIndex;
            const isNearCenter = Math.abs(idx - activeIndex) <= 1;
            const normalizedIdx = ((idx % totalBase) + totalBase) % totalBase;

            const isVideo = Boolean(look.video) || look.mediaType === 'video' || 
              (typeof look.image === 'string' && (look.image.endsWith('.mp4') || look.image.endsWith('.webm') || look.image.startsWith('data:video/')));
            const videoSrc = look.video || (isVideo ? look.image : null);
            const posterImg = (look.image && !look.image.endsWith('.mp4') && !look.image.endsWith('.webm') && !look.image.startsWith('data:video/')) 
              ? look.image 
              : (look.thumbnail || '/assets/editorial/editorial-seated-camo.jpg');
            const thumbImg = look.thumbnail || posterImg;
            const itemsCount = look.items ? look.items.length : 3;

            return (
              <div
                key={`${look.id || 'look'}-${idx}`}
                ref={(el) => (cardWrapperRefs.current[idx] = el)}
                data-carousel-card="true"
                role="group"
                aria-roledescription="slide"
                aria-label={`Look ${normalizedIdx + 1} of ${totalBase}: ${look.title}`}
                onClick={() => handleCardClick(idx, look)}
                style={{
                  width: `${cardWidth}px`,
                  scrollSnapAlign: 'center',
                  flexShrink: 0,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden'
                }}
                className={`flex flex-col cursor-pointer group transition-[z-index] duration-300 ${
                  isCenter ? 'z-20' : 'z-10'
                }`}
              >
                {/* Upper Media Box - Static vertical height, center-highlighted */}
                <div
                  ref={(el) => (cardMediaRefs.current[idx] = el)}
                  data-card-media="true"
                  className={`shoppable-looks__media relative w-full overflow-hidden border transition-[box-shadow,border-color,ring-color] duration-300 ${
                    isCenter
                      ? 'border-[#142b21] ring-1 ring-[#142b21]'
                      : 'border-[var(--tonto-rule)]'
                  }`}
                >
                  {isVideo && videoSrc ? (
                    <video
                      ref={(el) => (videoRefs.current[idx] = el)}
                      src={videoSrc}
                      poster={posterImg}
                      muted={isMuted}
                      loop
                      playsInline
                      webkit-playsinline="true"
                      preload={isNearCenter ? 'auto' : 'metadata'}
                      onPlaying={() => {
                        if (idx === activeIndex) setIsVideoPlaying(true);
                      }}
                      onPause={() => {
                        if (idx === activeIndex) setIsVideoPlaying(false);
                      }}
                      className="w-full h-full object-cover object-center pointer-events-none select-none"
                    />
                  ) : (
                    <img
                      src={posterImg}
                      alt={look.title}
                      loading={isNearCenter ? 'eager' : 'lazy'}
                      decoding="async"
                      draggable={false}
                      className="w-full h-full object-cover object-center pointer-events-none select-none transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                    />
                  )}

                  {/* mnml.la Style Video Text Overlay */}
                  {look.tag && isVideo && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-4">
                      <span className="text-white text-base sm:text-lg font-black uppercase tracking-widest drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] text-center font-['Futura_PT_Book',sans-serif]">
                        {look.tag.includes('GRWM') ? look.tag : `GRWM FT. TONTO`}
                      </span>
                    </div>
                  )}

                  {/* Circular Audio Speaker Button (Bottom-Right, mnml.la signature) */}
                  {isVideo && <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMuted((prev) => !prev);
                    }}
                    className="absolute bottom-3 right-3 z-20 size-10 bg-[#142b21] hover:bg-black text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-white"
                    title={isMuted ? "Unmute audio" : "Mute audio"}
                    aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                  >
                    {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                  </button>}
                </div>

                <button
                  type="button"
                  tabIndex={isCenter ? 0 : -1}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLookClick(look);
                  }}
                  className={`shoppable-looks__caption ${isCenter ? 'shoppable-looks__caption--active' : ''}`}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <img
                      src={thumbImg}
                      alt=""
                      loading="lazy"
                      className="w-11 h-13 object-cover border border-gray-100 flex-shrink-0"
                    />
                    <div className="flex flex-col overflow-hidden text-left font-['Futura_PT_Book',sans-serif]">
                      <span className="text-sm font-bold truncate">
                        {look.shortTitle || look.title}
                      </span>
                      {look.fit && (
                        <span className="text-xs text-[#475349] truncate">
                          {look.fit}
                        </span>
                      )}
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        {look.originalPrice && (
                          <span className="text-[10px] text-gray-400 line-through font-mono">
                            {look.originalPrice}
                          </span>
                        )}
                        <span className="text-[12px] font-bold text-[#111111] font-mono">
                          {look.costumePrice || look.price || 'Price on enquiry'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="shoppable-looks__count">{itemsCount} pieces</span>
                </button>

              </div>
            );
          })}
        </div>
      </div>

      <div className="shoppable-looks__pagination" role="group" aria-label="Choose a look">
        {baseLooks.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              const currentLook = ((activeIndex % totalBase) + totalBase) % totalBase;
              let diff = i - currentLook;
              if (diff > totalBase / 2) diff -= totalBase;
              if (diff < -totalBase / 2) diff += totalBase;
              scrollToIndex(activeIndex + diff);
            }}
            aria-current={i === normalizedActive ? 'true' : undefined}
            aria-label={`Jump to look ${i + 1} of ${totalBase}`}
          />
        ))}
      </div>

    </section>
  );
}
