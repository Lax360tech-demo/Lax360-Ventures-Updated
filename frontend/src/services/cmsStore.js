import { useSyncExternalStore } from 'react';
import { FEATURED_DEMOS } from '../data/featuredDemos';
import { PRODUCTS, PRODUCT_CATEGORIES } from '../data/products';
import { COMPANY_INFO } from '../data/company';
import { getSafeDemoUrl } from '../utils/demoLauncher';
import { INTEGRATION_CONFIG } from '../config/integrationConfig';
import { getAuthToken } from './authService';

const CMS_BASE = INTEGRATION_CONFIG.cmsEndpoint.replace(/\/$/, '');

const DEFAULT_PRODUCTS = PRODUCTS.map((p) => ({
  ...p,
  demoUrl: p.contentStatus === 'authentic' ? `/live-demo/${p.id}` : '',
  demoAvailable: p.contentStatus === 'authentic',
}));

const DEFAULT_CATEGORIES = PRODUCT_CATEGORIES.filter((c) => c !== 'All Categories');

export const DEFAULT_HOMEPAGE = {
  heroBadge: `LAX360 Pvt Ltd · ${COMPANY_INFO.tagline}`,
  heroHeading: 'Purpose-built software systems and IT solutions for modern businesses.',
  heroSubtitle: COMPANY_INFO.description,
  heroQuote: 'Build. Automate. Grow. — Software, AI, and Digital Transformation under one accountable IT team.',
  heroPrimaryCta: 'Explore Solutions',
  heroPrimaryCtaUrl: '/products',
  heroSecondaryCta: 'Request a Demo',
  heroSecondaryCtaUrl: '/request-demo',
  aboutHeading: 'Software development, AI automation, and IT consulting under one accountable team.',
  aboutBody: COMPANY_INFO.extendedOverview,
  liveWebTitle: 'Experience Our Web Systems. Live.',
  liveWebDescription:
    'Select any featured showcase below to inspect its architecture and launch its dedicated live website in a new browser tab.',
  servicesTitle: 'Integrated Technology & Digital Services',
  servicesDescription:
    'Software development, AI & automation solutions, cloud architecture, and IT consulting delivered by our engineering teams.',
  finalCtaBadge: 'Ready to modernize operations?',
  finalCtaTitle: 'Explore our software solutions or schedule a guided technology consultation.',
  finalCtaDescription:
    'Speak directly with the LAX360 engineering and IT consulting team across Salem, Bangalore, and Mumbai.',
};

// In-memory store hydrated from FastAPI + Supabase (single source of truth)
const state = {
  featured_demos: FEATURED_DEMOS,
  products: DEFAULT_PRODUCTS,
  categories: DEFAULT_CATEGORIES,
  homepage: { ...DEFAULT_HOMEPAGE },
  activity_logs: [],
  demo_requests: [],
  hydrated: false,
  hydrating: false,
  lastSyncError: null,
};

let version = 0;
const listeners = new Set();
let hydratePromise = null;

function notifyListeners() {
  version += 1;
  listeners.forEach((fn) => fn());
}

async function parseJsonResponse(res) {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Backend API returned an unexpected non-JSON response. Please verify VITE_API_BASE_URL points to the deployed FastAPI server.'
    );
  }
  return res.json();
}

async function syncKeyToServer(serverKey, value) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  let res;
  try {
    res = await fetch(`${CMS_BASE}/state/${serverKey}`, {
      method: 'PUT',
      credentials: 'include',
      headers,
      body: JSON.stringify({ value }),
    });
  } catch {
    throw new Error('Unable to reach the backend server. Changes were not saved.');
  }

  let data = null;
  try {
    data = await parseJsonResponse(res);
  } catch (err) {
    if (!res.ok) {
      throw new Error(`Server error (${res.status}). Changes were not saved.`);
    }
    throw err;
  }

  if (!res.ok) {
    const detail =
      typeof data?.detail === 'string'
        ? data.detail
        : Array.isArray(data?.detail)
          ? data.detail.map((d) => d?.msg || String(d)).join(', ')
          : `Failed to save ${serverKey} (${res.status}).`;
    throw new Error(detail);
  }

  return data;
}

async function addLog(adminEmail, action, affectedRecord, details = '') {
  const entry = {
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    adminEmail: adminEmail || 'admin@lax360.in',
    action,
    affectedRecord,
    details,
    createdAt: new Date().toISOString(),
  };
  const nextLogs = [entry, ...state.activity_logs].slice(0, 150);
  state.activity_logs = nextLogs;
  notifyListeners();
  try {
    await syncKeyToServer('activity_logs', nextLogs);
  } catch {
    // Non-blocking for audit log persistence
  }
}

function normalizeDemoItem(d, idx = 0) {
  const fallback = FEATURED_DEMOS[idx] || FEATURED_DEMOS[0];
  const hasOldLaxUrl = !d.demoUrl || String(d.demoUrl).includes('lax360.in');
  return {
    ...fallback,
    ...d,
    imageUrl: d.imageUrl || '',
    demoUrl: hasOldLaxUrl ? `/live-demo/${d.id || fallback.id}` : d.demoUrl,
  };
}

export const cmsStore = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getVersion() {
    return version;
  },
  isHydrated() {
    return state.hydrated;
  },
  isHydrating() {
    return state.hydrating;
  },
  getLastSyncError() {
    return state.lastSyncError;
  },

  /**
   * Fetch persisted CMS state from the backend database so all devices
   * (laptops, mobiles, all browsers) stay synchronized with admin updates.
   */
  async hydrateFromServer({ force = false } = {}) {
    if (hydratePromise && !force) return hydratePromise;
    state.hydrating = true;
    state.lastSyncError = null;
    notifyListeners();

    hydratePromise = (async () => {
      try {
        const res = await fetch(`${CMS_BASE}/state`, {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
        });
        if (!res.ok) {
          throw new Error(`Failed to fetch CMS state (${res.status})`);
        }
        const data = await parseJsonResponse(res);

        if (Array.isArray(data?.featured_demos)) {
          state.featured_demos = data.featured_demos.map((d, idx) => normalizeDemoItem(d, idx));
        }
        if (Array.isArray(data?.products)) {
          state.products = data.products;
        }
        if (Array.isArray(data?.categories)) {
          state.categories = data.categories;
        }
        if (data?.homepage && typeof data.homepage === 'object') {
          state.homepage = { ...DEFAULT_HOMEPAGE, ...data.homepage };
        }

        state.hydrated = true;
        state.lastSyncError = null;
        return true;
      } catch (err) {
        state.lastSyncError = err?.message || 'Unable to synchronize with server.';
        return false;
      } finally {
        state.hydrating = false;
        hydratePromise = null;
        notifyListeners();
      }
    })();

    return hydratePromise;
  },

  async hydrateLogsFromServer() {
    try {
      const token = getAuthToken();
      const res = await fetch(`${CMS_BASE}/logs`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) return;
      const data = await parseJsonResponse(res);
      if (Array.isArray(data?.logs)) {
        state.activity_logs = data.logs;
        notifyListeners();
      }
    } catch {
      // Ignore if unauthenticated or offline
    }
  },

  // Featured Live Web Showcases (Home Page)
  getFeaturedDemos() {
    return state.featured_demos;
  },
  async addFeaturedDemo(demo, adminEmail) {
    const safe = getSafeDemoUrl(demo.demoUrl);
    if (!safe) throw new Error('Please enter a valid Demo URL (/live-demo/... or https://...)');
    const list = this.getFeaturedDemos();
    const newItem = {
      ...demo,
      id: `${demo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
      demoUrl: safe,
      imageUrl: (demo.imageUrl || '').trim(),
      highlights: Array.isArray(demo.highlights) ? demo.highlights : [],
    };
    const next = [...list, newItem];
    await syncKeyToServer('featured_demos', next);
    state.featured_demos = next;
    notifyListeners();
    await addLog(adminEmail, 'LIVE_DEMO_ADDED', newItem.name, `URL: ${safe}`);
    return newItem;
  },
  async updateFeaturedDemo(id, updates, adminEmail) {
    const safe = getSafeDemoUrl(updates.demoUrl);
    if (!safe) throw new Error('Please enter a valid Demo URL (/live-demo/... or https://...)');
    const list = this.getFeaturedDemos();
    const updated = list.map((d) =>
      d.id === id
        ? {
            ...d,
            ...updates,
            demoUrl: safe,
            imageUrl: (updates.imageUrl !== undefined ? updates.imageUrl : d.imageUrl || '').trim(),
          }
        : d
    );
    await syncKeyToServer('featured_demos', updated);
    state.featured_demos = updated;
    notifyListeners();
    await addLog(adminEmail, 'LIVE_DEMO_UPDATED', updates.name || id, `URL: ${safe}`);
  },
  async deleteFeaturedDemo(id, adminEmail) {
    const list = this.getFeaturedDemos();
    const target = list.find((d) => d.id === id);
    const next = list.filter((d) => d.id !== id);
    await syncKeyToServer('featured_demos', next);
    state.featured_demos = next;
    notifyListeners();
    await addLog(adminEmail, 'LIVE_DEMO_DELETED', target?.name || id);
  },

  // Software Products & Solutions
  getProducts() {
    return state.products;
  },
  async addProduct(prod, adminEmail) {
    if (prod.demoUrl && !getSafeDemoUrl(prod.demoUrl)) {
      throw new Error('Invalid Demo URL');
    }
    const list = this.getProducts();
    const id = `${prod.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const newItem = {
      ...prod,
      id,
      tone: prod.tone || '#1B4332',
      contentStatus: 'authentic',
      benefits: prod.benefits || ['Streamlines daily operations', 'Built for scalability'],
      suitableFor: prod.suitableFor || ['SMEs', 'Growing Businesses'],
    };
    const next = [newItem, ...list];
    await syncKeyToServer('products', next);
    state.products = next;
    notifyListeners();
    await addLog(adminEmail, 'SOFTWARE_ADDED', `${newItem.code} (${newItem.name})`, newItem.category);
    return newItem;
  },
  async updateProduct(id, updates, adminEmail) {
    if (updates.demoUrl && !getSafeDemoUrl(updates.demoUrl)) {
      throw new Error('Invalid Demo URL');
    }
    const list = this.getProducts();
    const updated = list.map((p) => (p.id === id ? { ...p, ...updates } : p));
    await syncKeyToServer('products', updated);
    state.products = updated;
    notifyListeners();
    await addLog(adminEmail, 'SOFTWARE_UPDATED', updates.name || id, updates.category || '');
  },
  async deleteProduct(id, adminEmail) {
    const list = this.getProducts();
    const target = list.find((p) => p.id === id);
    const next = list.filter((p) => p.id !== id);
    await syncKeyToServer('products', next);
    state.products = next;
    notifyListeners();
    await addLog(adminEmail, 'SOFTWARE_DELETED', target ? `${target.code} (${target.name})` : id);
  },

  // Categories
  getCategories() {
    return state.categories;
  },
  async addCategory(name, adminEmail) {
    const trimmed = name.trim();
    if (!trimmed) throw new Error('Category name is required');
    const list = this.getCategories();
    if (list.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      throw new Error('Category already exists');
    }
    const next = [...list, trimmed];
    await syncKeyToServer('categories', next);
    state.categories = next;
    notifyListeners();
    await addLog(adminEmail, 'CATEGORY_ADDED', trimmed);
  },
  async updateCategory(oldName, newName, adminEmail) {
    const trimmed = newName.trim();
    if (!trimmed) throw new Error('Category name is required');
    const list = this.getCategories().map((c) => (c === oldName ? trimmed : c));
    const prods = this.getProducts().map((p) =>
      p.category === oldName ? { ...p, category: trimmed } : p
    );
    await syncKeyToServer('categories', list);
    await syncKeyToServer('products', prods);
    state.categories = list;
    state.products = prods;
    notifyListeners();
    await addLog(adminEmail, 'CATEGORY_UPDATED', trimmed, `Renamed from "${oldName}"`);
  },
  async deleteCategory(name, adminEmail) {
    const prods = this.getProducts();
    const count = prods.filter((p) => p.category === name).length;
    if (count > 0) {
      throw new Error(`Cannot delete "${name}" while ${count} products are assigned to it.`);
    }
    const next = this.getCategories().filter((c) => c !== name);
    await syncKeyToServer('categories', next);
    state.categories = next;
    notifyListeners();
    await addLog(adminEmail, 'CATEGORY_DELETED', name);
  },

  // Homepage Content
  getHomepage() {
    return state.homepage;
  },
  async updateHomepage(updates, adminEmail) {
    const next = { ...this.getHomepage(), ...updates };
    const result = await syncKeyToServer('homepage', next);
    state.homepage = { ...DEFAULT_HOMEPAGE, ...(result?.value || next) };
    notifyListeners();
    await addLog(adminEmail, 'HOMEPAGE_UPDATED', 'Homepage Hero, Quotes & Sections');
    return state.homepage;
  },

  // Demo Requests (legacy local fallback + state)
  getDemoRequests() {
    try {
      const raw = localStorage.getItem('lax360_ventures_mock_demo_requests');
      return raw ? JSON.parse(raw) : state.demo_requests;
    } catch {
      return state.demo_requests;
    }
  },
  updateDemoRequestStatus(referenceId, status, adminEmail) {
    const list = this.getDemoRequests().map((r) =>
      r.referenceId === referenceId ? { ...r, status } : r
    );
    state.demo_requests = list;
    try {
      localStorage.setItem('lax360_ventures_mock_demo_requests', JSON.stringify(list));
    } catch {
      // Ignore storage errors
    }
    notifyListeners();
    addLog(adminEmail, 'DEMO_REQUEST_UPDATED', referenceId, `Status → ${status}`);
  },
  deleteDemoRequest(referenceId, adminEmail) {
    const list = this.getDemoRequests().filter((r) => r.referenceId !== referenceId);
    state.demo_requests = list;
    try {
      localStorage.setItem('lax360_ventures_mock_demo_requests', JSON.stringify(list));
    } catch {
      // Ignore storage errors
    }
    notifyListeners();
    addLog(adminEmail, 'DEMO_REQUEST_DELETED', referenceId);
  },

  // Activity Logs
  getActivityLogs() {
    return state.activity_logs;
  },
};

export function useCmsVersion() {
  return useSyncExternalStore(cmsStore.subscribe, cmsStore.getVersion);
}
