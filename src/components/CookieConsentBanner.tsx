import React, { useEffect, useState } from 'react';

const CONSENT_KEY = 'vatx_cookie_consent';

export const CookieConsentBanner: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(CONSENT_KEY)) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const handleChoice = (choice: 'all' | 'essential') => {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
      const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
      if (typeof gtag === 'function') {
        gtag('consent', 'update', {
          analytics_storage: choice === 'all' ? 'granted' : 'denied',
          ad_storage: choice === 'all' ? 'granted' : 'denied',
        });
      }
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie Consent"
      className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 rounded-2xl border border-zinc-700 bg-zinc-900/95 p-4 text-zinc-100 shadow-2xl"
    >
      <p className="text-xs leading-relaxed text-zinc-200">
        VATX.BD আপনার ভাষা পছন্দ মনে রাখতে এবং সাইট বিশ্লেষণে কুকি ব্যবহার করে।{' '}
        <a href="/cookies/" className="font-semibold text-emerald-400 underline hover:text-emerald-300">
          Cookie Policy
        </a>
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => handleChoice('essential')}
          className="cursor-pointer rounded-lg border border-zinc-600 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => handleChoice('all')}
          className="cursor-pointer rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
        >
          Accept All
        </button>
      </div>
    </div>
  );
};
