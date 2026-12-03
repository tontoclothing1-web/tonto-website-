import { useState } from 'react';
import Logo from './Logo';
import { BRAND_INFO } from '../data/products';
import { submitNewsletter } from '../lib/capture';
import './StorefrontChrome.css';

const exploreLinks = [
  ['New Arrivals', '/#/new-arrivals'],
  ['Featured Styles', '/#/featured'],
  ['The Full Collection', '/#/collection'],
  ['Washed & Wide Denim', '/#/collection?category=Denim'],
  ['TONTO Made', '/#/tonto-made'],
  ['About TONTO', '/#/about'],
];

const careLinks = [
  ['Sign In / Member Access', '/#/account'],
  ['Coimbatore Location & Map', '/#/visit'],
  ['Shipping & Dispatch', '/#/policy/shipping'],
  ['Returns & Exchanges', '/#/policy/returns'],
  ['Garment Measuring Guide', '/#/policy/size-guide'],
  ['Privacy Policy', '/#/policy/privacy'],
  ['Terms of Service', '/#/policy/terms'],
];

function scrollOnSamePage(event) {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (event.currentTarget.href === window.location.href) {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

export default function Footer() {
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

    const result = await submitNewsletter({ email });
    setNewsletterBusy(false);

    if (!result.ok || result.data?.success !== true) {
      setNewsletterNote(result.rejected ? result.error : 'Could not join the list right now. Please try again.');
      return;
    }

    setNewsletterSubscribed(true);
    setNewsletterEmail('');
  }

  function renderLinks(links) {
    return links.map(([label, href]) => (
      <li key={label}>
        <a href={href} onClick={scrollOnSamePage}>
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
                  maxLength={160}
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

        <a href="/#/" className="tonto-footer__wordmark" onClick={scrollOnSamePage} aria-label="Return to TONTO homepage">
          <Logo variant="wordmark" alt="" aria-hidden="true" />
        </a>

        <div className="tonto-footer__base">
          <p>© {new Date().getFullYear()} TONTO Clothing. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
