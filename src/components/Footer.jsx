import { useState } from 'react';
import Logo from './Logo';
import { BRAND_INFO } from '../data/products';
import { submitNewsletter, mirror, readList } from '../lib/capture';
import './StorefrontChrome.css';

const exploreLinks = [
  { label: 'New Arrivals', view: 'new-arrivals' },
  { label: 'Featured Styles', view: 'featured' },
  { label: 'The Full Collection', view: 'collection', value: 'All' },
  { label: 'Washed & Wide Denim', view: 'collection', value: 'Denim', href: '#/collection?category=Denim' },
  { label: 'TONTO Made', view: 'lookbook' },
  { label: 'About TONTO', view: 'about' },
];

const careLinks = [
  { label: 'Sign In / Member Access', view: 'account' },
  { label: 'Coimbatore Location & Map', view: 'visit' },
  { label: 'Shipping & Dispatch', view: 'policy', value: 'shipping' },
  { label: 'Returns & Exchanges', view: 'policy', value: 'returns' },
  { label: 'Garment Measuring Guide', view: 'policy', value: 'size-guide' },
  { label: 'Privacy & Terms', view: 'policy', value: 'privacy' },
];

export default function Footer({ onNavigate, onOpenAccount, onNavigateAdmin }) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [newsletterBusy, setNewsletterBusy] = useState(false);
  const [newsletterNote, setNewsletterNote] = useState('');

  async function handleNewsletterSubmit(event) {
    event.preventDefault();
    const email = newsletterEmail.trim().toLowerCase();
    if (!email || newsletterBusy) return;
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setNewsletterNote('Enter a valid email address.');
      return;
    }

    setNewsletterBusy(true);
    setNewsletterNote('');

    // Submit to the owner's CRM, then update the local dashboard's mirrors.
    const name = email.split('@')[0].replace(/[._-]/g, ' ');
    const result = await submitNewsletter({ email, name, source: 'Footer Drop Alerts' });

    if (result.rejected) {
      setNewsletterBusy(false);
      setNewsletterNote(result.error || 'Could not subscribe that address.');
      return;
    }

    const date = new Date().toISOString().split('T')[0];
    const subscribers = readList('tonto_admin_subscribers');
    if (!subscribers.some((subscriber) => String(subscriber?.email).toLowerCase() === email)) {
      mirror('tonto_admin_subscribers', { email, source: 'Footer Drop Alerts', date }, { append: true, max: 500, match: 'email' });
    }

    mirror('tonto_admin_leads', {
      id: `LEAD-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      name,
      phone: '',
      email,
      source: 'TONTO Made Drop Waitlist',
      interest: 'Coimbatore Drop Alert Notifications',
      estimatedValue: 4000,
      stage: 'New',
      date,
      notes: 'Subscribed to drop alerts from storefront footer.',
    });

    setNewsletterBusy(false);
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
  }

  function renderLinks(links) {
    return links.map(({ label, view, value, href }) => (
      <li key={label}>
        <a
          href={href || (view === 'policy' ? `#/policy/${value}` : `#/${view}`)}
          onClick={(event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (view === 'account' && onOpenAccount) onOpenAccount();
            else onNavigate(view, value);
          }}
        >
          {label}
        </a>
      </li>
    ));
  }

  return (
    <footer className="tonto-footer">
      <div className="tonto-footer__inner">
        <section className="tonto-footer__signup" aria-labelledby="footer-signup-title">
          <div>
            <h2 id="footer-signup-title">Get drop alerts.</h2>
            <p>New denim, thrift finds, and TONTO Made releases in your inbox.</p>
          </div>

          {newsletterSubscribed ? (
            <p className="tonto-footer__success" role="status">You’re subscribed to TONTO drop alerts.</p>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="tonto-footer__form">
              <label htmlFor="footer-newsletter-email">Email address</label>
              <div className="tonto-footer__form-controls">
                <input
                  id="footer-newsletter-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={newsletterEmail}
                  onChange={(event) => setNewsletterEmail(event.target.value)}
                  placeholder="you@example.com"
                  aria-describedby={newsletterNote ? 'footer-newsletter-note' : undefined}
                />
                <button type="submit" disabled={newsletterBusy}>{newsletterBusy ? 'Joining…' : 'Join the list'}</button>
              </div>
              {newsletterNote && <p id="footer-newsletter-note" className="tonto-footer__note" role="status">{newsletterNote}</p>}
            </form>
          )}
        </section>

        <div className="tonto-footer__grid">
          <section className="tonto-footer__studio">
            <h2>Coimbatore, India</h2>
            <p>Curated unisex streetwear, washed denim, oversized graphics, and surplus finds from TONTO’s studio in Tamil Nadu.</p>
            <a href={BRAND_INFO.instagramUrl} target="_blank" rel="noopener noreferrer">@{BRAND_INFO.instagram} on Instagram</a>
          </section>
          <nav aria-labelledby="footer-explore-title">
            <h2 id="footer-explore-title">Explore</h2>
            <ul>{renderLinks(exploreLinks)}</ul>
          </nav>
          <nav aria-labelledby="footer-care-title">
            <h2 id="footer-care-title">Showroom & Client Care</h2>
            <ul>{renderLinks(careLinks)}</ul>
          </nav>
        </div>

        <button type="button" className="tonto-footer__wordmark" onClick={() => onNavigate('home')} aria-label="Return to TONTO homepage">
          <Logo variant="wordmark" alt="" aria-hidden="true" />
        </button>

        <div className="tonto-footer__base">
          <p>© {new Date().getFullYear()} TONTO Clothing. All rights reserved.</p>
          {onNavigateAdmin && <button type="button" onClick={onNavigateAdmin}>Admin Desk</button>}
        </div>
      </div>
    </footer>
  );
}
