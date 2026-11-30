import { useState, useMemo } from 'react';
import CatalogListing from './CatalogListing';
import { PRODUCTS } from '../data/products';
import { displayPrice } from '../data/priceFallbacks';

const SAMPLE_BADGE_MAP = {
  'tonto-studios-waffle-black': 'just dropped',
  'tonto-waffle-white-blue': 'new arrival',
  'distressed-chain-print-denim': 'limited drop',
  'couch-vintage-fade-flare': 'new drop',
  'epsten-selvedge-black-denim': 'exclusive',
  'sportswear-archive-sweatshirt-navy': 'just dropped',
  'sportswear-archive-sweatshirt-cream': 'limited',
  'pinstripe-crewneck-sweatshirt': 'new arrival',
  'leopard-print-button-shirt': 'just dropped',
  'hardwood-classic-basketball-jerseys': 'curated',
  'heavy-olive-army-utility-shirt': 'new arrival',
  'sun-faded-denim-workshirt': 'new drop',
  'slate-shadow-stripe-shirt': 'new arrival',
  'khaki-pinstripe-oxford-shirt': 'just dropped',
  'charcoal-wrangler-denim-shirt': 'exclusive',
  'y2k-heavy-hardware-statement-belts': 'accessory drop',
  'tonto-archive-brand-hangtags': 'archive pack',
  'extra-wide-denim': 'new arrival',
  'wide-leg-denim-black': 'just dropped',
  'relaxed-fit-trousers-cream': 'new drop',
  'oversized-graphic-tee-black': 'limited drop',
  'embroidered-shirt-burgundy': 'just dropped',
  'dusty-pink-long-sleeve': 'new arrival',
  'camo-layered-tee': 'new drop',
  'layered-graphic-tee-blue': 'just dropped'
};

export default function NewArrivalsPage({
  products = PRODUCTS,
  savedIds = [],
  onToggleSave,
  onQuickView,
  onOpenProduct,
  onNavigateHome
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSort, setSelectedSort] = useState('newest'); // New arrivals defaults to newest!
  const [selectedColor, setSelectedColor] = useState('All');
  const [selectedSize, setSelectedSize] = useState('All');
  const [selectedAvailability, setSelectedAvailability] = useState('All');

  // Store price + new-arrival ribbon for each piece
  const catalog = useMemo(() => {
    const source = (products && products.length > 0) ? products : PRODUCTS;
    return source.map((p) => ({
      ...p,
      price: displayPrice(p),
      badge: p.badge || SAMPLE_BADGE_MAP[p.id] || 'new arrival',
      isNew: true
    }));
  }, [products]);

  // Filter & Sort Logic for New Arrivals
  const filteredProducts = useMemo(() => {
    let result = [...catalog];

    // Category / capsule filter
    if (selectedCategory && selectedCategory !== 'All') {
      const catLower = selectedCategory.toLowerCase();
      if (catLower === 'tonto made') {
        result = result.filter((p) => p.verifiedBrand?.includes('TONTO') || (p.title || '').includes('TONTO'));
      } else if (catLower === 'tees' || catLower === 'tees & knits' || catLower === 'tops') {
        result = result.filter((p) => {
          const c = (p.category || '').toLowerCase();
          return c === 'tees' || c === 'tops' || c === 'shirts';
        });
      } else if (catLower === 'denim') {
        result = result.filter((p) => {
          const c = (p.category || '').toLowerCase();
          return c === 'denim' || (p.id || '').includes('denim');
        });
      } else if (catLower === 'bottoms') {
        result = result.filter((p) => {
          const c = (p.category || '').toLowerCase();
          return c === 'bottoms' || c === 'denim' || c === 'sweatpants' || (p.id || '').includes('denim') || (p.id || '').includes('trousers');
        });
      } else if (catLower === 'outerwear') {
        result = result.filter((p) => {
          const c = (p.category || '').toLowerCase();
          return c === 'outerwear' || c === 'layers' || (p.id || '').includes('sweatshirt') || (p.id || '').includes('jacket');
        });
      } else if (catLower === 'accessories') {
        result = result.filter((p) => {
          const c = (p.category || '').toLowerCase();
          return c === 'accessories' || (p.id || '').includes('belt') || (p.id || '').includes('tag');
        });
      } else {
        result = result.filter((p) => (p.category || '').toLowerCase() === catLower);
      }
    }

    // Color filter
    if (selectedColor && selectedColor !== 'All') {
      result = result.filter((p) =>
        (p.colour || '').toLowerCase().includes(selectedColor.toLowerCase())
      );
    }

    // Size filter
    if (selectedSize && selectedSize !== 'All') {
      result = result.filter((p) => {
        if (!p.variants) return false;
        if (Array.isArray(p.variants)) {
          return p.variants.some((v) => (v || '').toLowerCase() === selectedSize.toLowerCase());
        }
        return String(p.variants).toLowerCase().includes(selectedSize.toLowerCase());
      });
    }

    // Availability filter
    if (selectedAvailability === 'coimbatore') {
      result = result.filter((p) =>
        (p.availability || '').toLowerCase().includes('coimbatore')
      );
    }

    // Sort logic
    if (selectedSort === 'newest') {
      result.sort((a, b) => new Date(b.createdDate || 0) - new Date(a.createdDate || 0));
    } else if (selectedSort === 'alpha') {
      result.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else if (selectedSort === 'price-asc') {
      result.sort((a, b) => {
        const numA = parseInt(String(a.price).replace(/\D/g, ''), 10) || 0;
        const numB = parseInt(String(b.price).replace(/\D/g, ''), 10) || 0;
        return numA - numB;
      });
    } else if (selectedSort === 'price-desc') {
      result.sort((a, b) => {
        const numA = parseInt(String(a.price).replace(/\D/g, ''), 10) || 0;
        const numB = parseInt(String(b.price).replace(/\D/g, ''), 10) || 0;
        return numB - numA;
      });
    } else if (selectedSort === 'featured') {
      result.sort((a, b) => (b.isTrending ? 1 : 0) - (a.isTrending ? 1 : 0));
    }

    return result;
  }, [catalog, selectedCategory, selectedSort, selectedColor, selectedSize, selectedAvailability]);

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSelectedSort('newest');
    setSelectedColor('All');
    setSelectedSize('All');
    setSelectedAvailability('All');
  };

  const categoryBoxes = [
    { label: 'all', filter: 'All' },
    { label: 'denim', filter: 'Denim' },
    { label: 'tees & knits', filter: 'Tees' },
    { label: 'outerwear', filter: 'Outerwear' },
    { label: 'bottoms', filter: 'Bottoms' },
    { label: 'accessories', filter: 'Accessories' },
    { label: 'tonto made', filter: 'Tonto Made' }
  ];

  return (
    <CatalogListing
      title="New Arrivals"
      description="The latest handpicked archive pieces, washed denim and oversized knits."
      image="/assets/campaign-graphic-clean.jpg"
      breadcrumb="New Arrivals"
      categories={categoryBoxes}
      products={filteredProducts}
      savedIds={savedIds}
      onToggleSave={onToggleSave}
      onQuickView={onQuickView}
      onOpenProduct={onOpenProduct}
      onNavigateHome={onNavigateHome}
      filters={{
        category: selectedCategory,
        color: selectedColor,
        size: selectedSize,
        availability: selectedAvailability,
        sort: selectedSort,
      }}
      onSelectCategory={setSelectedCategory}
      onSelectColor={setSelectedColor}
      onSelectSize={setSelectedSize}
      onSelectAvailability={setSelectedAvailability}
      onSelectSort={setSelectedSort}
      onClearFilters={handleClearFilters}
    />
  );
}
