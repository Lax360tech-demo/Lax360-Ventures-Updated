import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Cookie, Lock, X } from 'lucide-react';
import { useCookieConsent } from '../../context/CookieConsentContext';
import { COOKIE_CATEGORY_META } from '../../services/cookieConsentService';

export default function CookieConsentBanner() {
  const {
    consentState,
    isBannerOpen,
    isCustomizing,
    setIsCustomizing,
    acceptAll,
    rejectNonEssential,
    savePreferences,
    closePreferences,
  } = useCookieConsent();

  const [draftCategories, setDraftCategories] = useState({
    necessary: true,
    functional: false,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    if (isBannerOpen) {
      setDraftCategories({
        necessary: true,
        functional: Boolean(consentState.categories?.functional),
        analytics: Boolean(consentState.categories?.analytics),
        marketing: Boolean(consentState.categories?.marketing),
      });
    }
  }, [isBannerOpen, consentState]);

  const toggleCategory = (id) => {
    if (id === 'necessary') return;
    setDraftCategories((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <AnimatePresence>
      {isBannerOpen && (
        <motion.aside
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.98 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="false"
          aria-label="Cookie consent preferences"
          className="fixed bottom-5 left-4 right-4 sm:left-5 sm:right-auto sm:w-[470px] z-40 rounded-2xl border border-[#E5E2DA] bg-white/95 backdrop-blur-md p-5 text-[#141413] shadow-[0_18px_50px_rgba(20,20,19,0.14)]"
        >
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF1ED] text-[#1B4332]">
              <Cookie className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#141413]">
                  Cookies on this website
                </h2>
                {isCustomizing && (
                  <button
                    type="button"
                    onClick={closePreferences}
                    aria-label="Close cookie preference centre"
                    className="rounded-lg p-1 text-[#8A867E] transition hover:bg-[#F2F0EA] hover:text-[#141413]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#57544F]">
                We use strictly necessary cookies to keep our site secure and working reliably.
                Optional cookies (functional, analytics, and marketing) remain disabled unless you
                accept.{' '}
                <Link
                  to="/privacy-policy"
                  className="font-medium text-[#141413] underline underline-offset-2 hover:text-[#1B4332]"
                >
                  Privacy Policy
                </Link>{' '}
                ·{' '}
                <Link
                  to="/cookie-policy"
                  className="font-medium text-[#141413] underline underline-offset-2 hover:text-[#1B4332]"
                >
                  Cookie Policy
                </Link>
              </p>
            </div>
          </div>

          {isCustomizing && (
            <div className="mt-4 max-h-[38vh] space-y-2 overflow-y-auto border-t border-[#E5E2DA] pt-3.5 pr-0.5">
              {COOKIE_CATEGORY_META.map((cat) => {
                const enabled = cat.required ? true : Boolean(draftCategories[cat.id]);
                return (
                  <div
                    key={cat.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium text-[#141413]">{cat.label}</span>
                        {cat.required && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1ED] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-[#1B4332]">
                            <Lock className="h-2.5 w-2.5" />
                            Always Enabled
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#57544F]">
                        {cat.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={`Toggle ${cat.label}`}
                      disabled={cat.required}
                      onClick={() => toggleCategory(cat.id)}
                      className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                        enabled ? 'bg-[#1B4332]' : 'bg-[#D6D2C9]'
                      } ${cat.required ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'}`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                          enabled ? 'translate-x-[18px]' : 'translate-x-[3px]'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Equal-accessibility actions */}
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={isCustomizing ? () => savePreferences(draftCategories) : () => acceptAll('banner')}
              className="rounded-full bg-[#1B4332] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#122E22]"
            >
              {isCustomizing ? 'Save Preferences' : 'Accept All'}
            </button>
            <button
              type="button"
              onClick={() => rejectNonEssential('banner')}
              className="rounded-full border border-[#1B4332] bg-white px-3.5 py-2 text-xs font-medium text-[#1B4332] transition hover:bg-[#EAF1ED]"
            >
              Reject Non-Essential
            </button>
            {!isCustomizing ? (
              <button
                type="button"
                onClick={() => setIsCustomizing(true)}
                className="rounded-full border border-[#D6D2C9] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#141413] transition hover:border-[#141413]/40"
              >
                Manage Preferences
              </button>
            ) : (
              <button
                type="button"
                onClick={() => acceptAll('preferences')}
                className="rounded-full border border-[#D6D2C9] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#141413] transition hover:border-[#141413]/40"
              >
                Accept All
              </button>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
