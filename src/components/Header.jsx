import { useLayoutEffect, useRef, useState } from 'react';
import { Bookmark, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import Logo from './Logo';
import './StorefrontChrome.css';

const navLinks = [
  { label: 'Featured', view: 'featured', href: '#/featured' },
  { label: 'New Arrivals', view: 'new-arrivals', href: '#/new-arrivals' },
  { label: 'Shop', view: 'collection', filter: 'All', href: '#/collection' },
  { label: 'TONTO Made', view: 'lookbook', href: '#/lookbook' },
  { label: 'About Us', view: 'about', href: '#/about' },
  { label: 'Visit Us', action: 'visit', href: '#/visit' },
];

export default function Header({
  activeView,
  onNavigate,
  savedCount = 0,
  bagCount = 0,
  onOpenSaved,
  onOpenSearch,
  onOpenVisit,
  onOpenAccount,
  onOpenBag,
  selectedRegion,
  onOpenRegion,
  onOpenOffer,
  storeSettings,
  onNavigateAdmin,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const menuToggleRef = useRef(null);

  useLayoutEffect(() => {
    const header = headerRef.current;
    const root = document.documentElement;
    const updateHeight = () => root.style.setProperty('--site-header-height', `${header.offsetHeight}px`);
    const observer = new ResizeObserver(updateHeight);

    updateHeight();
    observer.observe(header);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--site-header-height');
    };
  }, []);

  // Older settings stored the action labels inside the announcement itself.
  const announcement = storeSettings?.announcementText
    ?.replace(/^✦\s*/, '')
    .replace(/\s*•\s*claim code\s*\|\s*sign in\s*•?\s*$/i, '')
    .replace(/^exclusive privilege:\s*/i, '') || '15% off your first order';

  function runAction(action) {
    setMobileMenuOpen(false);
    action?.();
  }

  function renderNavLinks() {
    return navLinks.map((link) => (
      <a
        key={link.label}
        href={link.href}
        aria-current={activeView === link.view ? 'page' : undefined}
        onClick={(event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          runAction(link.action === 'visit' ? onOpenVisit : () => onNavigate(link.view, link.filter));
        }}
      >
        {link.label}
      </a>
    ));
  }

  return (
    <header
      className="tonto-header"
      ref={headerRef}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && mobileMenuOpen) {
          setMobileMenuOpen(false);
          menuToggleRef.current?.focus();
        }
      }}
    >
      <div className="tonto-header__announcement">
        <span>{announcement}</span>
        <div className="tonto-header__announcement-actions">
          <button type="button" onClick={() => runAction(() => onOpenOffer?.('offer'))}>Claim code</button>
          <button type="button" onClick={() => runAction(onOpenAccount)}>Sign in</button>
        </div>
      </div>

      <div className="tonto-header__bar">
        <button type="button" className="tonto-header__brand" onClick={() => runAction(() => onNavigate('home'))} aria-label="TONTO Clothing Home">
          <Logo variant="wordmark-green" alt="" aria-hidden="true" />
        </button>

        <nav className="tonto-header__nav" aria-label="Main Navigation">
          {renderNavLinks()}
        </nav>

        <div className="tonto-header__tools">
          <button
            type="button"
            className="tonto-header__region"
            onClick={() => runAction(onOpenRegion)}
            title={`Current store region: ${selectedRegion?.label || 'India'} (${selectedRegion?.currency || 'INR'})`}
          >
            {selectedRegion?.display || 'India'}
          </button>
          <button type="button" className="tonto-header__icon" onClick={() => runAction(onOpenAccount)} aria-label="Customer Account">
            <User size={18} strokeWidth={1.65} aria-hidden="true" />
          </button>
          <button type="button" className="tonto-header__icon" onClick={() => runAction(onOpenSaved)} aria-label={`Saved Items (${savedCount})`}>
            <Bookmark size={18} strokeWidth={1.65} aria-hidden="true" />
            {savedCount > 0 && <span className="tonto-header__count" aria-hidden="true">{savedCount}</span>}
          </button>
          <button type="button" className="tonto-header__icon" onClick={() => runAction(onOpenSearch)} aria-label="Search Catalog">
            <Search size={18} strokeWidth={1.65} aria-hidden="true" />
          </button>
          <button type="button" className="tonto-header__icon tonto-header__bag" onClick={() => runAction(onOpenBag)} aria-label={`Shopping Bag (${bagCount})`}>
            <ShoppingBag size={18} strokeWidth={1.65} aria-hidden="true" />
            <span className="tonto-header__bag-count" aria-hidden="true">{bagCount}</span>
          </button>
          <button
            type="button"
            className="tonto-header__icon tonto-header__toggle"
            ref={menuToggleRef}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="storefront-mobile-menu"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav className="tonto-header__mobile-nav" id="storefront-mobile-menu" aria-label="Mobile Navigation" hidden={!mobileMenuOpen}>
        {renderNavLinks()}
        <div className="tonto-header__mobile-tools">
          <button type="button" onClick={() => runAction(onOpenRegion)}>
            Region · {selectedRegion?.display || 'India'} ({selectedRegion?.currency || 'INR'})
          </button>
          {onNavigateAdmin && <button type="button" onClick={() => runAction(onNavigateAdmin)}>Admin Desk</button>}
        </div>
        <button type="button" className="tonto-header__mobile-offer" onClick={() => runAction(() => onOpenOffer?.('offer'))}>
          Claim 15% off first order
        </button>
      </nav>
    </header>
  );
}
