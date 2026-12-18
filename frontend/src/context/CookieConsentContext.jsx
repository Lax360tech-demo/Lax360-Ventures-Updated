import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  loadConsentState,
  acceptAllConsent,
  rejectNonEssentialConsent,
  saveCustomConsent,
  withdrawOptionalConsent,
  hasConsentFor,
  runWithConsent,
  CONSENT_STORAGE_KEY,
} from '../services/cookieConsentService';

const CookieConsentContext = createContext(null);

export function CookieConsentProvider({ children }) {
  const [consentState, setConsentState] = useState(() => loadConsentState());
  const [isBannerOpen, setIsBannerOpen] = useState(() => consentState.shouldShowBanner);
  const [isCustomizing, setIsCustomizing] = useState(false);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === CONSENT_STORAGE_KEY) {
        const synced = loadConsentState();
        setConsentState(synced);
        setIsBannerOpen(synced.shouldShowBanner);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const acceptAll = useCallback((source = 'banner') => {
    const next = acceptAllConsent(source);
    setConsentState(next);
    setIsBannerOpen(false);
    setIsCustomizing(false);
  }, []);

  const rejectNonEssential = useCallback((source = 'banner') => {
    const next = rejectNonEssentialConsent(source);
    setConsentState(next);
    setIsBannerOpen(false);
    setIsCustomizing(false);
  }, []);

  const savePreferences = useCallback((categories, source = 'preferences') => {
    const next = saveCustomConsent(categories, source);
    setConsentState(next);
    setIsBannerOpen(false);
    setIsCustomizing(false);
  }, []);

  const withdrawConsent = useCallback(() => {
    const next = withdrawOptionalConsent();
    setConsentState(next);
    setIsBannerOpen(false);
    setIsCustomizing(false);
  }, []);

  const openPreferences = useCallback(() => {
    setIsCustomizing(true);
    setIsBannerOpen(true);
  }, []);

  const closePreferences = useCallback(() => {
    setIsBannerOpen(false);
    setIsCustomizing(false);
  }, []);

  return (
    <CookieConsentContext.Provider
      value={{
        consentState,
        isBannerOpen,
        isCustomizing,
        setIsCustomizing,
        acceptAll,
        rejectNonEssential,
        savePreferences,
        withdrawConsent,
        openPreferences,
        closePreferences,
        hasConsentFor,
        runWithConsent,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error('useCookieConsent must be used within CookieConsentProvider');
  }
  return ctx;
}
