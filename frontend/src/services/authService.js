import { INTEGRATION_CONFIG } from '../config/integrationConfig';

export const BACKEND_OFFLINE_ERROR =
  'Unable to connect to the authentication server. Please start the backend and try again.';

const AUTH_BASE = INTEGRATION_CONFIG.authEndpoint.replace(/\/$/, '');
let inMemoryToken = null;

export function getAuthToken() {
  return inMemoryToken;
}

function extractErrorMessage(data, fallback = 'Authentication request failed.') {
  if (!data) return fallback;
  if (typeof data.detail === 'string' && data.detail.trim()) return data.detail;
  if (Array.isArray(data.detail) && data.detail.length > 0) {
    return data.detail.map((item) => item?.msg || String(item)).join(', ');
  }
  if (typeof data.message === 'string' && data.message.trim()) return data.message;
  return fallback;
}

async function authFetch(path, options = {}) {
  let res;
  const authHeaders = inMemoryToken ? { Authorization: `Bearer ${inMemoryToken}` } : {};
  try {
    res = await fetch(`${AUTH_BASE}${path}`, {
      credentials: 'include',
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error(BACKEND_OFFLINE_ERROR);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  // Vite dev proxy returns 500/502/503/504 without JSON `detail` when backend is offline
  if ((res.status >= 500 || res.status === 502 || res.status === 503 || res.status === 504) && !data?.detail) {
    throw new Error(BACKEND_OFFLINE_ERROR);
  }

  if (!res.ok) {
    const err = new Error(extractErrorMessage(data));
    err.status = res.status;
    throw err;
  }

  return data;
}

export const authService = {
  async login({ email, password }) {
    const data = await authFetch('/login', {
      method: 'POST',
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
    });
    inMemoryToken = data.access_token || null;
    return data.user;
  },

  async register({ fullName, email, mobile, password, profileData }) {
    const data = await authFetch('/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobile: (mobile || '').trim(),
        password,
        profileData: profileData || {},
      }),
    });
    inMemoryToken = data.access_token || null;
    return data.user;
  },

  async getCurrentUser() {
    try {
      const data = await authFetch('/me', { method: 'GET' });
      return data.user || null;
    } catch {
      return null;
    }
  },

  async verifyAdminSession() {
    const data = await authFetch('/admin-check', { method: 'GET' });
    return data.user;
  },

  async logout() {
    try {
      await authFetch('/logout', { method: 'POST' });
    } catch {
      // Clear client state even if backend is unreachable during logout
    } finally {
      inMemoryToken = null;
    }
  },

  async requestPasswordReset(email) {
    return authFetch('/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });
  },
};
