import { INTEGRATION_CONFIG } from '../config/integrationConfig';
import { getAuthToken } from './authService';

export const POLICY_VERSION = '2026-12-18';
export const CONSENT_VERSION = '1.0.0';
export const TERMS_VERSION = '2026-12-18';

export const CONSENT_STORAGE_KEY = 'lax360_cookie_consent_v1';
export const CONSENT_SESSION_KEY = 'lax360_cookie_consent_session';
export const CONSENT_ID_KEY = 'lax360_consent_visitor_id';
export const CONSENT_COOKIE_NAME = 'lax360_cookie_consent';

export const DEFAULT_CATEGORIES = {
  necessary: true,
  functional: false,
  analytics: false,
  marketing: false,
};

export const COOKIE_CATEGORY_META = [
  {
    id: 'necessary',
    label: 'Strictly Necessary Cookies',
    required: true,
    description:
      'Essential for authentication, security, session management, and core site functionality. Always enabled.',
  },
  {
    id: 'functional',
    label: 'Functional Cookies',
    required: false,
    description:
      'Remembering optional interface preferences and enhanced website functionality. Disabled by default.',
  },
  {
    id: 'analytics',
    label: 'Analytics Cookies',
    required: false,
    description:
      'Website usage statistics, page visits, traffic analysis, and performance monitoring. Disabled by default.',
  },
  {
    id: 'marketing',
    label: 'Marketing & Advertising Cookies',
    required: false,
    description:
      'Advertising and marketing campaign tracking, if used. Disabled by default until consent is provided.',
  },
];

function safeGet(storage, key) {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(storage, key, val) {
  try {
    storage.setItem(key, val);
  } catch {
    // Ignore storage errors
  }
}

function safeRemove(storage, key) {
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function getOrCreateConsentId() {
  if (typeof window === 'undefined') return 'cid_ssr';
  const existing = safeGet(window.localStorage, CONSENT_ID_KEY);
  if (existing) return existing;
  const created = `cid_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
  safeSet(window.localStorage, CONSENT_ID_KEY, created);
  return created;
}

function setFirstPartyConsentCookie(record) {
  if (typeof document === 'undefined') return;
  const maxAge = 365 * 24 * 60 * 60;
  const secure = window.location?.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${CONSENT_COOKIE_NAME}=${encodeURIComponent(
    JSON.stringify({
      consentId: record.consentId,
      status: record.status,
      categories: record.categories,
      consentVersion: record.consentVersion,
      policyVersion: record.policyVersion,
      timestamp: record.timestamp,
    })
  )}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

function clearFirstPartyConsentCookie() {
  if (typeof document === 'undefined') return;
  const secure = window.location?.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${CONSENT_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}

function normalizeCategories(raw = {}) {
  return {
    necessary: true,
    functional: Boolean(raw.functional),
    analytics: Boolean(raw.analytics),
    marketing: Boolean(raw.marketing),
  };
}

function hasAnyOptional(categories) {
  return Boolean(categories.functional || categories.analytics || categories.marketing);
}

function syncTrackingProtection(state) {
  if (typeof window === 'undefined') return;
  const granted = state.status === 'accepted' || state.status === 'partial';
  const canTrack = {
    necessary: true,
    functional: granted && Boolean(state.categories.functional),
    analytics: granted && Boolean(state.categories.analytics),
    marketing: granted && Boolean(state.categories.marketing),
  };

  window.__LAX360_CONSENT__ = {
    consentId: state.consentId,
    status: state.status,
    categories: { ...state.categories },
    consentVersion: state.consentVersion,
    policyVersion: state.policyVersion,
    timestamp: state.timestamp,
    canTrack,
  };

  if (typeof document !== 'undefined') {
    ['functional', 'analytics', 'marketing'].forEach((cat) => {
      if (!canTrack[cat]) {
        document
          .querySelectorAll(`script[data-consent-category="${cat}"]`)
          .forEach((node) => node.remove());
      }
    });
  }

  window.dispatchEvent(
    new CustomEvent('lax360:consent-updated', { detail: window.__LAX360_CONSENT__ })
  );
}

async function postConsentToBackend(action, categories, consentId, source = 'banner') {
  if (typeof fetch === 'undefined') return;
  try {
    const token = getAuthToken();
    await fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/consent`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        action,
        consentId,
        categories,
        source,
      }),
    });
  } catch {
    // Offline fallback
  }
}

async function postWithdrawToBackend() {
  if (typeof fetch === 'undefined') return;
  try {
    const token = getAuthToken();
    await fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/consent/withdraw`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    // Offline fallback
  }
}

export function loadConsentState() {
  if (typeof window === 'undefined') {
    return {
      consentId: 'cid_ssr',
      status: 'undecided',
      categories: { ...DEFAULT_CATEGORIES },
      consentVersion: CONSENT_VERSION,
      policyVersion: POLICY_VERSION,
      timestamp: null,
      shouldShowBanner: true,
    };
  }

  const consentId = getOrCreateConsentId();
  const rawPersistent = safeGet(window.localStorage, CONSENT_STORAGE_KEY);
  if (rawPersistent) {
    try {
      const parsed = JSON.parse(rawPersistent);
      const categories = normalizeCategories(parsed.categories);
      const valid =
        parsed.policyVersion === POLICY_VERSION &&
        parsed.consentVersion === CONSENT_VERSION &&
        (parsed.status === 'accepted' || parsed.status === 'partial') &&
        hasAnyOptional(categories);

      if (valid) {
        const state = {
          consentId: parsed.consentId || consentId,
          status: parsed.status,
          categories,
          consentVersion: parsed.consentVersion,
          policyVersion: parsed.policyVersion,
          timestamp: parsed.timestamp || null,
          shouldShowBanner: false,
        };
        syncTrackingProtection(state);
        return state;
      }
    } catch {
      // Clear malformed record
    }
    safeRemove(window.localStorage, CONSENT_STORAGE_KEY);
    clearFirstPartyConsentCookie();
  }

  const rawSession = safeGet(window.sessionStorage, CONSENT_SESSION_KEY);
  if (rawSession) {
    try {
      const parsed = JSON.parse(rawSession);
      if (
        parsed.policyVersion === POLICY_VERSION &&
        (parsed.status === 'rejected' || parsed.status === 'withdrawn')
      ) {
        const state = {
          consentId: parsed.consentId || consentId,
          status: parsed.status,
          categories: { ...DEFAULT_CATEGORIES },
          consentVersion: CONSENT_VERSION,
          policyVersion: POLICY_VERSION,
          timestamp: parsed.timestamp || null,
          shouldShowBanner: false,
        };
        syncTrackingProtection(state);
        return state;
      }
    } catch {
      safeRemove(window.sessionStorage, CONSENT_SESSION_KEY);
    }
  }

  const undecided = {
    consentId,
    status: 'undecided',
    categories: { ...DEFAULT_CATEGORIES },
    consentVersion: CONSENT_VERSION,
    policyVersion: POLICY_VERSION,
    timestamp: null,
    shouldShowBanner: true,
  };
  syncTrackingProtection(undecided);
  return undecided;
}

export function acceptAllConsent(source = 'banner') {
  const consentId = getOrCreateConsentId();
  const record = {
    consentId,
    status: 'accepted',
    categories: { necessary: true, functional: true, analytics: true, marketing: true },
    consentVersion: CONSENT_VERSION,
    policyVersion: POLICY_VERSION,
    timestamp: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    safeSet(window.localStorage, CONSENT_STORAGE_KEY, JSON.stringify(record));
    safeRemove(window.sessionStorage, CONSENT_SESSION_KEY);
    setFirstPartyConsentCookie(record);
  }

  const next = { ...record, shouldShowBanner: false };
  syncTrackingProtection(next);
  postConsentToBackend('accept_all', record.categories, consentId, source);
  return next;
}

export function rejectNonEssentialConsent(source = 'banner') {
  const consentId = getOrCreateConsentId();
  const record = {
    consentId,
    status: 'rejected',
    categories: { ...DEFAULT_CATEGORIES },
    consentVersion: CONSENT_VERSION,
    policyVersion: POLICY_VERSION,
    timestamp: new Date().toISOString(),
  };

  // Rejection is session-only; prompts again on next new browsing session
  if (typeof window !== 'undefined') {
    safeRemove(window.localStorage, CONSENT_STORAGE_KEY);
    clearFirstPartyConsentCookie();
    safeSet(window.sessionStorage, CONSENT_SESSION_KEY, JSON.stringify(record));
  }

  const next = { ...record, shouldShowBanner: false };
  syncTrackingProtection(next);
  postConsentToBackend('reject_non_essential', record.categories, consentId, source);
  return next;
}

export function saveCustomConsent(rawCategories, source = 'preferences') {
  const categories = normalizeCategories(rawCategories);
  if (!hasAnyOptional(categories)) {
    return rejectNonEssentialConsent(source);
  }

  const consentId = getOrCreateConsentId();
  const record = {
    consentId,
    status: 'partial',
    categories,
    consentVersion: CONSENT_VERSION,
    policyVersion: POLICY_VERSION,
    timestamp: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    safeSet(window.localStorage, CONSENT_STORAGE_KEY, JSON.stringify(record));
    safeRemove(window.sessionStorage, CONSENT_SESSION_KEY);
    setFirstPartyConsentCookie(record);
  }

  const next = { ...record, shouldShowBanner: false };
  syncTrackingProtection(next);
  postConsentToBackend('save_preferences', record.categories, consentId, source);
  return next;
}

export function withdrawOptionalConsent() {
  const consentId = getOrCreateConsentId();
  const record = {
    consentId,
    status: 'withdrawn',
    categories: { ...DEFAULT_CATEGORIES },
    consentVersion: CONSENT_VERSION,
    policyVersion: POLICY_VERSION,
    timestamp: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    safeRemove(window.localStorage, CONSENT_STORAGE_KEY);
    clearFirstPartyConsentCookie();
    safeSet(window.sessionStorage, CONSENT_SESSION_KEY, JSON.stringify(record));
  }

  const next = { ...record, shouldShowBanner: false };
  syncTrackingProtection(next);
  postWithdrawToBackend();
  return next;
}

export function hasConsentFor(category) {
  if (category === 'necessary') return true;
  const current = loadConsentState();
  if (current.status !== 'accepted' && current.status !== 'partial') {
    return false;
  }
  return Boolean(current.categories[category]);
}

export function runWithConsent(category, callback) {
  if (!hasConsentFor(category)) return false;
  if (typeof callback === 'function') callback();
  return true;
}
