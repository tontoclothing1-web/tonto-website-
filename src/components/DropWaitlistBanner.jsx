import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { submitWaitlist, mirror } from '../lib/capture';
import { useArchitecturalReveal } from '../hooks/useArchitecturalReveal';

const DEFAULT_DROP_NAME = 'TONTO Drop 01';

export default function DropWaitlistBanner({ onOpenOffer, waitlistMedia }) {
  const revealRef = useArchitecturalReveal('drop-waitlist');
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const image = waitlistMedia?.image || '/assets/editorial/editorial-seated-camo.jpg';
  const caption = waitlistMedia?.caption || 'TONTO Made waffle knit';
  const kicker = waitlistMedia?.kicker || 'First access';
  const headline = waitlistMedia?.headline || 'Drop 01.';
  const description = waitlistMedia?.description || 'Get lookbook previews and early access to our first in-house capsule.';
  const dropName = waitlistMedia?.dropName || DEFAULT_DROP_NAME;
  const buttonText = waitlistMedia?.buttonText || 'Join the waitlist';
  const offerLinkText = waitlistMedia?.offerLinkText || 'Claim 15% off your first order';

  const handleWaitlistSubmit = async (e) => {
    e.preventDefault();
    const email = waitlistEmail.trim().toLowerCase();
    if (!email || isSubmitting) return;
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setFormError('Enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    // POST /api/leads/waitlist is the drop register the owner actually reads.
    const result = await submitWaitlist({
      dropName,
      name: email.split('@')[0].replace(/[._-]/g, ' '),
      email
    });

    if (result.rejected) {
      setIsSubmitting(false);
      setFormError(result.error || 'Could not add that address to the register.');
      return;
    }

    // Device mirror so the Admin Dashboard CRM and Waitlist register update instantly
    const waitlistEntry = {
      id: `WAIT-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      name: email.split('@')[0].replace(/[._-]/g, ' '),
      phone: 'Awaiting WhatsApp',
      email,
      dropName,
      source: `TONTO MADE Waitlist (${dropName})`,
      sourceToken: 'waitlist',
      interest: 'In-House Debut Capsule (Waffle & Washed Denim)',
      priority: '1-Hour Priority Early Access',
      size: 'M',
      estimatedValue: 4500,
      stage: 'New',
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      notes: 'Submitted email directly from storefront Drop 01 waitlist banner.'
    };

    mirror('tonto_admin_leads', waitlistEntry);
    mirror('tonto_admin_subscribers', {
      id: waitlistEntry.id,
      name: waitlistEntry.name,
      email: waitlistEntry.email,
      phone: waitlistEntry.phone,
      dropName,
      size: waitlistEntry.size,
      source: waitlistEntry.source,
      priority: waitlistEntry.priority,
      date: waitlistEntry.date,
      createdAt: waitlistEntry.createdAt
    });
    mirror('tonto_admin_waitlist', waitlistEntry);

    setIsSubmitting(false);
    setIsJoined(true);
  };

  return (
    <section ref={revealRef} className="home-waitlist architectural-reveal__rule" aria-labelledby="drop-title">
      <div className="home-shell home-waitlist__layout">
        <figure className="home-waitlist__photo">
          <img
            src={image}
            alt={caption}
            width="2268"
            height="4032"
            loading="lazy"
            decoding="async"
          />
          <figcaption>{caption}</figcaption>
        </figure>
        <div className="home-waitlist__body">
          <p className="store-kicker">{kicker}</p>
          <h2 id="drop-title" className="architectural-reveal__title">
            {headline === 'Drop 01.'
              ? <><span className="architectural-reveal__type">Drop</span>{' '}<em className="architectural-reveal__type">01.</em></>
              : <span className="architectural-reveal__type">{headline}</span>}
          </h2>
          <p className="home-waitlist__description">{description}</p>
          {isJoined ? (
            <p role="status" className="flex items-center gap-2 text-base font-bold">
              <Check size={20} aria-hidden="true" /> You’re on the list for {dropName}.
            </p>
          ) : (
            <form onSubmit={handleWaitlistSubmit} className="home-waitlist__form">
              <label htmlFor="drop-waitlist-email" className="store-kicker">Email address</label>
              <div className="home-waitlist__fields">
                <input
                  id="drop-waitlist-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={waitlistEmail}
                  onChange={(event) => {
                    setWaitlistEmail(event.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="you@example.com"
                />
                <button type="submit" disabled={isSubmitting} className="store-button store-button--inverse disabled:opacity-60">
                  {isSubmitting ? 'Joining…' : buttonText}
                </button>
              </div>
              {formError && <p role="alert" className="home-waitlist__error">{formError}</p>}
            </form>
          )}
          {onOpenOffer && (
            <button type="button" onClick={() => onOpenOffer('offer')} className="store-text-link home-waitlist__offer">
              {offerLinkText}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
