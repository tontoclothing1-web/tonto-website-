import { useState, useEffect, useMemo } from 'react';
import CatalogListing from './CatalogListing';
import { displayPrice } from '../data/priceFallbacks';

export default function CollectionView({
  products = [],
  initialCategory = 'All',
  savedIds = [],
  onToggleSave,
  onQuickView,
  onOpenProduct,
  onNavigateHome
}) {
  const getInitialFilters = () => {
    try {
      const hash = window.location.hash || '';
      const [, queryString] = hash.split('?');
      const params = new URLSearchParams(queryString || '');
      return {
        category: params.get('category') || initialCategory || 'All',
        color: params.get('color') || 'All',
        size: params.get('size') || 'All',
        sort: params.get('sort') || 'featured',
        availability: params.get('availability') || 'All'
      };
    } catch {
      return {
        category: initialCategory || 'All',
        color: 'All',
        size: 'All',
        sort: 'featured',
        availability: 'All'
      };
    }
  };

  const initialFilters = getInitialFilters();
  const [selectedCategory, setSelectedCategory] = useState(initialFilters.category);
  const [selectedSort, setSelectedSort] = useState(initialFilters.sort);
  const [selectedColor, setSelectedColor] = useState(initialFilters.color);
  const [selectedSize, setSelectedSize] = useState(initialFilters.size);
  const [selectedAvailability, setSelectedAvailability] = useState(initialFilters.availability);

  // Show the store's price for each piece; unpriced pieces stay "on enquiry"
  const catalog = useMemo(() => {
    return (products || []).map((p) => ({
      ...p,
      price: displayPrice(p)
    }));
  }, [products]);

  // Keep state synced with URL query parameters
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory && selectedCategory !== 'All') params.set('category', selectedCategory);
    if (selectedColor && selectedColor !== 'All') params.set('color', selectedColor);
    if (selectedSize && selectedSize !== 'All') params.set('size', selectedSize);
    if (selectedSort && selectedSort !== 'featured') params.set('sort', selectedSort);
    if (selectedAvailability && selectedAvailability !== 'All') params.set('availability', selectedAvailability);

    const query = params.toString();
    const newHash = query ? `#/collection?${query}` : '#/collection';
    if (window.location.hash.startsWith('#/collection') && window.location.hash !== newHash) {
      window.history.replaceState(null, '', newHash);
    }
  }, [selectedCategory, selectedColor, selectedSize, selectedSort, selectedAvailability]);

  // Filter & Sort Logic with verified real data
  const filteredProducts = useMemo(() => {
    let result = [...catalog];

    // Category filter matching MNML categories
    if (selectedCategory && selectedCategory !== 'All') {
      const catLower = selectedCategory.toLowerCase();
      if (catLower === 'new arrivals') {
        result = result.filter((p) => p.isTrending || (p.id || '').includes('waffle') || (p.id || '').includes('denim') || (p.id || '').includes('shirt'));
      } else if (catLower === 'tops') {
        result = result.filter((p) => {
          const c = (p.category || '').toLowerCase();
          return c === 'tops' || c === 'tees' || c === 'shirts';
        });
      } else if (catLower === 'outerwear') {
        result = result.filter((p) => {
          const c = (p.category || '').toLowerCase();
          return c === 'outerwear' || c === 'layers' || (p.id || '').includes('sweatshirt') || (p.id || '').includes('jacket');
        });
      } else if (catLower === 'sweatpants' || catLower === 'bottoms') {
        result = result.filter((p) => {
          const c = (p.category || '').toLowerCase();
          return c === 'sweatpants' || c === 'bottoms' || (p.id || '').includes('trousers') || (p.id || '').includes('wide');
        });
      } else if (catLower === 'accessories') {
        result = result.filter((p) => {
          const c = (p.category || '').toLowerCase();
          return c === 'accessories' || (p.id || '').includes('belt') || (p.id || '').includes('tag');
        });
      } else {
        result = result.filter(
          (p) => (p.category || '').toLowerCase() === catLower
        );
      }
    }

    // Color filter
    if (selectedColor && selectedColor !== 'All') {
      result = result.filter(
        (p) => (p.colour || '').toLowerCase().includes(selectedColor.toLowerCase())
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

    // Sort
    if (selectedSort === 'newest') {
      result.sort((a, b) => new Date(b.createdDate || 0) - new Date(a.createdDate || 0));
    } else if (selectedSort === 'alpha') {
      result.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else if (selectedSort === 'price-low') {
      result.sort((a, b) => {
        const pa = Number(a.numericPrice) || parseInt(String(a.price || '').replace(/\D/g, ''), 10) || 0;
        const pb = Number(b.numericPrice) || parseInt(String(b.price || '').replace(/\D/g, ''), 10) || 0;
        return pa - pb;
      });
    } else if (selectedSort === 'price-high') {
      result.sort((a, b) => {
        const pa = Number(a.numericPrice) || parseInt(String(a.price || '').replace(/\D/g, ''), 10) || 0;
        const pb = Number(b.numericPrice) || parseInt(String(b.price || '').replace(/\D/g, ''), 10) || 0;
        return pb - pa;
      });
    }

    return result;
  }, [catalog, selectedCategory, selectedSort, selectedColor, selectedSize, selectedAvailability]);

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSelectedSort('featured');
    setSelectedColor('All');
    setSelectedSize('All');
    setSelectedAvailability('All');
  };

  const categoryBoxes = [
    { label: 'all', filter: 'All' },
    { label: 'denim', filter: 'Denim' },
    { label: 'bottoms', filter: 'Bottoms' },
    { label: 'shorts', filter: 'Shorts' },
    { label: 'tees', filter: 'Tees' },
    { label: 'tops', filter: 'Tops' },
    { label: 'outerwear', filter: 'Outerwear' },
    { label: 'loungewear', filter: 'Loungewear' },
    { label: 'accessories', filter: 'Accessories' }
  ];

  return (
    <CatalogListing
      title={selectedCategory !== 'All' ? selectedCategory : 'The Collection'}
      description="Curated thrift, imported surplus and washed denim from Coimbatore."
      image="/assets/collection-banner-clean.jpg"
      breadcrumb="Collection"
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
