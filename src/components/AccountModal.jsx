import React, { useEffect } from 'react';
import { lockScroll, unlockScroll } from '../lib/scrollLock';
import { X, Lock, Bookmark, RefreshCw, AlertCircle } from 'lucide-react';
import { BRAND_INFO } from '../data/products';
import { submitWaitlist, mirror } from '../lib/capture';
import './StoreFlow.css';

export default function AccountModal({ isOpen, onClose, onOpenSaved, onNavigateAccount }) {
  const [emailOrPhone, setEmailOrPhone] = React.useState('');
  const [subscribed, setSubscribed] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [subscribeError, setSubscribeError] = React.useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      lockScroll();
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      unlockScroll();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const value = emailOrPhone.trim();
    if (!value || isSubmitting) return;

    const isEmail = value.includes('@');
    if (isEmail && !/^\S+@\S+\.\S+$/.test(value)) {
      setSubscribeError('Enter a valid email address.');
      return;
    }
    if (!isEmail && value.replace(/\D/g, '').length < 8) {
      setSubscribeError('Enter a reachable email or phone number.');
      return;
    }

    setIsSubmitting(true);
    setSubscribeError('');

    // POST /api/leads/waitlist accepts either an email or a phone, which is what
    // this field offers. Without it the address only ever lived in this browser.
    const result = await submitWaitlist({
      dropName: 'Coimbatore Drop Alerts',
      email: isEmail ? value : undefined,
      phone: isEmail ? undefined : value
    });

    if (result.rejected) {
      setIsSubmitting(false);
      setSubscribeError(result.error || 'Could not add that address to the alert list.');
      return;
    }

    mirror('tonto_admin_leads', {
      id: `LEAD-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      name: isEmail ? value.split('@')[0] : 'Store Shopper',
      phone: isEmail ? '' : value,
      email: isEmail ? value : '',
      source: 'Account Modal Drop Alerts',
      interest: 'Coimbatore Showroom Drop Notifications',
      stage: 'New',
      date: new Date().toISOString().split('T')[0],
      notes: 'Joined drop alerts from the account modal.'
    });

    setIsSubmitting(false);
    setSubscribed(true);
    setEmailOrPhone('');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity z-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="store-flow-panel relative w-full max-w-lg shadow-2xl z-10 p-6 sm:p-8 text-left animate-scale-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-dialog-title"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#003F25] hover:opacity-70 transition-opacity rounded-full focus:outline-none cursor-pointer"
          aria-label="Close account dialog"
        >
          <X size={18} strokeWidth={2} />
        </button>

        <div className="w-10 h-10 bg-[var(--tonto-paper)] text-[#17231b] flex items-center justify-center mb-5">
          <Lock size={18} />
        </div>

        <h2 id="account-dialog-title" className="store-flow-panel__title font-extrabold mb-3">
          Account & drops
        </h2>

        <p className="text-base text-[#535e52] leading-snug mb-5">
          Track order holds, save your measurements, and sign up for showroom drop alerts.
        </p>

        {/* Drop Notification Signup Form */}
        <div className="store-flow__form p-4 bg-[#ffffff] border border-[var(--tonto-rule)] mb-5">
          <p className="text-sm text-[#17231b] font-bold uppercase tracking-wide mb-2">
            Get Coimbatore Drop Alerts
          </p>
          {subscribed ? (
            <div className="p-2.5 bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] text-[12px] rounded-xs font-semibold">
              ✓ You are on the private TONTO drop notification list.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={emailOrPhone}
                  onChange={(e) => {
                    setEmailOrPhone(e.target.value);
                    if (subscribeError) setSubscribeError('');
                  }}
                  placeholder="Email or phone number"
                  aria-label="Email or phone number"
                  className="min-w-0 flex-1 px-3 py-2 border border-[var(--tonto-rule)] focus:border-[#142b21]"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-3.5 py-2 bg-[#003F25] text-white text-[11px] font-bold uppercase tracking-wider hover:bg-[#002e1b] transition-colors rounded-xs cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center gap-1.5"
                >
                  {isSubmitting && <RefreshCw size={12} className="animate-spin" />}
                  <span>{isSubmitting ? 'Joining' : 'Join'}</span>
                </button>
              </div>
              {subscribeError && (
                <p className="text-[11px] text-red-600 flex items-center gap-1.5">
                  <AlertCircle size={12} className="shrink-0" />
                  <span>{subscribeError}</span>
                </p>
              )}
            </form>
          )}
        </div>

        <div className="space-y-2.5">
          {onNavigateAccount && (
            <button
              onClick={() => {
                onClose();
                onNavigateAccount();
              }}
              className="store-flow__primary w-full py-3.5 font-bold tracking-wide uppercase transition-colors cursor-pointer"
            >
              Open my account
            </button>
          )}

          <button
            onClick={() => {
              onClose();
              onOpenSaved();
            }}
            className="w-full py-2.5 border border-gray-300 hover:border-[#003F25] text-[#003F25] text-[12px] font-bold tracking-wider uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Bookmark size={14} />
            <span>View Saved Shortlist</span>
          </button>
        </div>
      </div>
    </div>
  );
}
