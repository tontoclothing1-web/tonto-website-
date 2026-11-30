import { useState, useMemo } from 'react';
import CatalogListing from './CatalogListing';
import { PRODUCTS } from '../data/products';
import { displayPrice } from '../data/priceFallbacks';

export default function FeaturedPage({
  products = PRODUCTS,
  savedIds = [],
  onToggleSave,
  onQuickView,
  onOpenProduct,
  onNavigateHome
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSort, setSelectedSort] = useState('featured');
  const [selectedColor, setSelectedColor] = useState('All');
  const [selectedSize, setSelectedSize] = useState('All');
  const [selectedAvailability, setSelectedAvailability] = useState('All');

  // Show the store's price for each piece; unpriced pieces stay "on enquiry"
  const catalog = useMemo(() => {
    const source = (products && products.length > 0) ? products : PRODUCTS;
    return source.map((p) => ({
      ...p,
      price: displayPrice(p),
      badge: p.badge || (p.isTrending ? 'trending' : 'featured')
    }));
  }, [products]);

  // Filter products by featured / trending / category
  const filteredProducts = useMemo(() => {
    // Base set of featured/curated items
    let result = catalog.filter(
      (p) => p.isTrending || p.verifiedBrand?.includes('TONTO') || p.category === 'Tees' || p.category === 'Denim' || p.category === 'Outerwear'
    );

    // If result is empty or small, fallback to all catalog
    if (result.length === 0) {
      result = [...catalog];
    }

    // Category / capsule filter
    if (selectedCategory && selectedCategory !== 'All') {
      const catLower = selectedCategory.toLowerCase();
      if (catLower === 'trending') {
        result = result.filter((p) => p.isTrending);
      } else if (catLower === 'tonto made') {
        result = result.filter((p) => p.verifiedBrand?.includes('TONTO') || (p.title || '').includes('TONTO'));
      } else if (catLower === 'tees' || catLower === 'tops') {
        result = result.filter((p) => {
          const c = (p.category || '').toLowerCase();
          return c === 'tees' || c === 'tops' || c === 'shirts';
        });
      } else if (catLower === 'denim' || catLower === 'bottoms') {
        result = result.filter((p) => {
          const c = (p.category || '').toLowerCase();
          return c === 'denim' || c === 'bottoms' || c === 'sweatpants' || (p.id || '').includes('denim');
        });
      } else if (catLower === 'outerwear') {
        result = result.filter((p) => {
          const c = (p.category || '').toLowerCase();
          return c === 'outerwear' || c === 'layers' || (p.id || '').includes('sweatshirt') || (p.id || '').includes('jacket');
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
    }

    return result;
  }, [products, selectedCategory, selectedSort, selectedColor, selectedSize, selectedAvailability]);

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSelectedSort('featured');
    setSelectedColor('All');
    setSelectedSize('All');
    setSelectedAvailability('All');
  };

  const categoryBoxes = [
    { label: 'all', filter: 'All' },
    { label: 'trending', filter: 'Trending' },
    { label: 'denim', filter: 'Denim' },
    { label: 'tees', filter: 'Tees' },
    { label: 'outerwear', filter: 'Outerwear' },
    { label: 'tonto made', filter: 'Tonto Made' }
  ];

  return (
    <CatalogListing
      title="Featured Pieces"
      description="Signature waffle knits, chain-graffiti denim and pieces handcrafted in Coimbatore."
      image="/assets/lookbook-banner-clean.jpg"
      breadcrumb="Featured"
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
