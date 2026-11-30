import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { lockScroll, unlockScroll } from '../lib/scrollLock';
import './FilterDrawer.css';

const categories = [
  { label: 'All categories', value: 'All' },
  { label: 'New arrivals', value: 'New Arrivals' },
  { label: 'Denim', value: 'Denim' },
  { label: 'Tops', value: 'Tops' },
  { label: 'Outerwear', value: 'Outerwear' },
  { label: 'Sweatpants', value: 'Sweatpants' },
  { label: 'Accessories', value: 'Accessories' },
];

const sortOptions = [
  { label: 'Featured', value: 'featured' },
  { label: 'Newest first', value: 'newest' },
  { label: 'Price: Low to high', value: 'price-low' },
  { label: 'Price: High to low', value: 'price-high' },
  { label: 'Title: A to Z', value: 'alpha' },
];

const colors = [
  { label: 'All colours', value: 'All' },
  { label: 'Washed blue', value: 'washed blue' },
  { label: 'Black', value: 'black' },
  { label: 'Cream', value: 'cream' },
  { label: 'Burgundy', value: 'burgundy' },
  { label: 'Dusty pink', value: 'pink' },
  { label: 'Camo', value: 'camo' },
  { label: 'Royal blue', value: 'blue' },
];

const sizes = ['All', '28', '30', '32', '34', '36', 'M', 'L', 'XL'];

function FilterOptions({ title, name, options, selection, onSelect }) {
  return (
    <fieldset>
      <legend>{title}</legend>
      <div className="catalog-drawer__options">
        {options.map(({ label, value }) => (
          <label key={value}>
            <input
              type="radio"
              name={name}
              value={value}
              checked={selection === value}
              onChange={() => onSelect(value)}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function FilterDrawer({
  isOpen,
  onClose,
  selectedCategory,
  onSelectCategory,
  selectedSort,
  onSelectSort,
  selectedColor,
  onSelectColor,
  selectedSize = 'All',
  onSelectSize,
  selectedAvailability = 'All',
  onSelectAvailability,
  onClearFilters,
  resultCount,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    const closeButton = dialog.querySelector('button');
    const useNativeDialog = typeof dialog.showModal === 'function';
    lockScroll();
    if (useNativeDialog) {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
      closeButton.focus({ preventScroll: true });
    }

    return () => {
      if (useNativeDialog) dialog.close();
      unlockScroll();
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="catalog-drawer__overlay">
      <div className="catalog-drawer__backdrop" aria-hidden="true" onClick={onClose} />
      <dialog
        className="catalog-drawer"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="catalog-filter-title"
        onCancel={(event) => {
          event.preventDefault();
          onClose();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && typeof event.currentTarget.showModal !== 'function') onClose();
        }}
      >
        <div className="catalog-drawer__panel">
          <div className="catalog-drawer__header">
            <h2 id="catalog-filter-title">Filter &amp; sort</h2>
            <button type="button" onClick={onClose} aria-label="Close filters">
              <X size={21} aria-hidden="true" />
            </button>
          </div>

          <div className="catalog-drawer__body">
            <FilterOptions title="Category" name="category" options={categories} selection={selectedCategory} onSelect={onSelectCategory} />
            <FilterOptions title="Sort by" name="sort" options={sortOptions} selection={selectedSort} onSelect={onSelectSort} />
            <FilterOptions title="Colour" name="colour" options={colors} selection={selectedColor} onSelect={onSelectColor} />

            <fieldset>
              <legend>Size</legend>
              <div className="catalog-drawer__sizes">
                {sizes.map((size) => (
                  <label key={size}>
                    <input
                      type="radio"
                      name="size"
                      value={size}
                      checked={selectedSize === size}
                      onChange={() => onSelectSize(size)}
                    />
                    <span>{size}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>Availability</legend>
              <div className="catalog-drawer__options">
                <label>
                  <input
                    type="checkbox"
                    checked={selectedAvailability === 'coimbatore'}
                    onChange={(event) => onSelectAvailability(event.target.checked ? 'coimbatore' : 'All')}
                  />
                  <span>In stock in Coimbatore</span>
                </label>
              </div>
            </fieldset>
          </div>

          <div className="catalog-drawer__actions">
            <button type="button" onClick={onClearFilters}>Reset filters</button>
            <button type="button" onClick={onClose}>
              Show {resultCount} {resultCount === 1 ? 'piece' : 'pieces'}
            </button>
          </div>
        </div>
      </dialog>
    </div>,
    document.body
  );
}
