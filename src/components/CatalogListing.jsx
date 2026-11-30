import { useCallback, useState } from 'react';
import { Columns2, Grid2x2, SlidersHorizontal, X } from 'lucide-react';
import FilterDrawer from './FilterDrawer';
import ProductCard from './ProductCard';
import './CatalogListing.css';

export default function CatalogListing({
  title,
  description,
  image,
  breadcrumb,
  categories,
  products,
  savedIds,
  onToggleSave,
  onQuickView,
  onOpenProduct,
  onNavigateHome,
  filters,
  onSelectCategory,
  onSelectColor,
  onSelectSize,
  onSelectAvailability,
  onSelectSort,
  onClearFilters,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [gridColumns, setGridColumns] = useState(4);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const { category, color, size, availability, sort } = filters;
  const activeFilters = [
    { value: category, label: category, clear: onSelectCategory },
    { value: color, label: `Colour: ${color}`, clear: onSelectColor },
    { value: size, label: `Size: ${size}`, clear: onSelectSize },
    { value: availability, label: 'In stock in Coimbatore', clear: onSelectAvailability },
  ].filter((filter) => filter.value !== 'All');
  const resultText = `${products.length} ${products.length === 1 ? 'piece' : 'pieces'}`;

  return (
    <div className="catalog-listing">
      <nav className="catalog-breadcrumb catalog-gutter" aria-label="Breadcrumb">
        <ol itemScope itemType="https://schema.org/BreadcrumbList">
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <button onClick={onNavigateHome} itemProp="item">
              <span itemProp="name">Home</span>
            </button>
            <meta itemProp="position" content="1" />
          </li>
          <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
            <span itemProp="name">{breadcrumb}</span>
            <meta itemProp="position" content="2" />
          </li>
          {category !== 'All' && (
            <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
              <span itemProp="name">{category}</span>
              <meta itemProp="position" content="3" />
            </li>
          )}
        </ol>
      </nav>

      <header className="catalog-intro catalog-gutter">
        <div className="catalog-intro__content">
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="catalog-intro__image" aria-hidden="true">
          <img src={image} alt="" loading="eager" decoding="async" />
        </div>
      </header>

      <div className="catalog-categories catalog-gutter" role="group" aria-label="Shop by category">
        {categories.map(({ label, filter }) => {
          const isActive = category.toLowerCase() === filter.toLowerCase();
          return (
            <button
              key={filter}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectCategory(isActive ? 'All' : filter)}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="catalog-toolbar">
        <div className="catalog-toolbar__inner catalog-gutter">
          <button
            className="catalog-filter-button"
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            aria-haspopup="dialog"
          >
            <SlidersHorizontal size={16} />
            Filter &amp; sort
            {activeFilters.length > 0 && <span>{activeFilters.length}</span>}
          </button>
          <div className="catalog-toolbar__controls">
            <p aria-live="polite">{resultText}</p>
            <div className="catalog-layout" role="group" aria-label="Product grid layout">
              <button
                type="button"
                aria-label="2 columns"
                aria-pressed={gridColumns === 2}
                onClick={() => setGridColumns(2)}
              >
                <Columns2 size={17} />
              </button>
              <button
                type="button"
                aria-label="4 columns"
                aria-pressed={gridColumns === 4}
                onClick={() => setGridColumns(4)}
              >
                <Grid2x2 size={17} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="catalog-active-filters catalog-gutter" role="group" aria-label="Active filters">
          {activeFilters.map(({ label, clear }) => (
            <button key={label} type="button" onClick={() => clear('All')} aria-label={`Remove ${label} filter`}>
              {label} <X size={13} />
            </button>
          ))}
          <button className="catalog-clear" type="button" onClick={onClearFilters}>Clear all</button>
        </div>
      )}

      <div className="catalog-gutter">
        {products.length > 0 ? (
          <div className="catalog-grid" data-columns={gridColumns}>
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                isSaved={savedIds.includes(product.id)}
                onToggleSave={onToggleSave}
                onQuickView={onQuickView}
                onOpenProduct={onOpenProduct}
                priority={index === 0}
              />
            ))}
          </div>
        ) : (
          <div className="catalog-empty">
            <h2>No matching pieces</h2>
            <p>Try a different category, size or colour.</p>
            <button type="button" onClick={onClearFilters}>Reset filters</button>
          </div>
        )}
      </div>

      <FilterDrawer
        isOpen={drawerOpen}
        onClose={closeDrawer}
        selectedCategory={category}
        onSelectCategory={onSelectCategory}
        selectedSort={sort}
        onSelectSort={onSelectSort}
        selectedColor={color}
        onSelectColor={onSelectColor}
        selectedSize={size}
        onSelectSize={onSelectSize}
        selectedAvailability={availability}
        onSelectAvailability={onSelectAvailability}
        onClearFilters={onClearFilters}
        resultCount={products.length}
      />
    </div>
  );
}
