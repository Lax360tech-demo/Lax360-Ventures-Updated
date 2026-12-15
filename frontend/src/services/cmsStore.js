import { useSyncExternalStore } from 'react';
import { FEATURED_DEMOS } from '../data/featuredDemos';
import { PRODUCTS, PRODUCT_CATEGORIES } from '../data/products';
import { COMPANY_INFO } from '../data/company';
import { getSafeDemoUrl } from '../utils/demoLauncher';
import { INTEGRATION_CONFIG } from '../config/integrationConfig';
import { getAuthToken } from './authService';

const CMS_BASE = INTEGRATION_CONFIG.cmsEndpoint.replace(/\/$/, '');

const KEYS = {
  demos: 'lax360_cms_featured_demos',
  products: 'lax360_cms_products',
  categories: 'lax360_cms_categories',
  homepage: 'lax360_cms_homepage',
  demoRequests: 'lax360_ventures_mock_demo_requests',
  logs: 'lax360_cms_activity_logs',
};

const SERVER_KEY_MAP = {
  featured_demos: KEYS.demos,
  products: KEYS.products,
  categories: KEYS.categories,
  homepage: KEYS.homepage,
};

const DEFAULT_HOMEPAGE = {
  heroBadge: `LAX360 Ventures · ${COMPANY_INFO.tagline}`,
  heroHeading: 'Purpose-built software systems for modern enterprises.',
  heroSubtitle: COMPANY_INFO.description,
  heroPrimaryCta: 'Explore Products',
  heroSecondaryCta: 'Request a Demo',
  aboutHeading: 'Software, AI, and digital growth under one accountable team.',
  aboutBody: COMPANY_INFO.extendedOverview,
};

let version = 0;
const listeners = new Set();
let hydratePromise = null;

function notifyListeners() {
  version += 1;
  listeners.forEach((fn) => fn());
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
  notifyListeners();
}

async function syncKeyToServer(serverKey, value) {
  try {
    const token = getAuthToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    await fetch(`${CMS_BASE}/state/${serverKey}`, {
      method: 'PUT',
      credentials: 'include',
      headers,
      body: JSON.stringify({ value }),
    });
  } catch {
    // Keep local cache even if server sync fails
  }
}

function addLog(adminEmail, action, affectedRecord, details = '') {
  const logs = readJson(KEYS.logs, []);
  const entry = {
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    adminEmail: adminEmail || 'admin@lax360.in',
    action,
    affectedRecord,
    details,
    createdAt: new Date().toISOString(),
  };
  const nextLogs = [entry, ...logs].slice(0, 150);
  writeJson(KEYS.logs, nextLogs);
  syncKeyToServer('activity_logs', nextLogs);
}

export const cmsStore = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getVersion() {
    return version;
  },

  /**
   * Fetch persisted CMS state from the backend so all devices (desktop & mobile)
   * stay in sync with admin updates.
   */
  async hydrateFromServer() {
    if (hydratePromise) return hydratePromise;
    hydratePromise = (async () => {
      try {
        const res = await fetch(`${CMS_BASE}/state`, {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
        });
        if (!res.ok) return false;
        const data = await res.json();
        let changed = false;

        Object.entries(SERVER_KEY_MAP).forEach(([serverKey, storageKey]) => {
          if (data && data[serverKey] !== undefined && data[serverKey] !== null) {
            const incoming = JSON.stringify(data[serverKey]);
            let existing = null;
            try {
              existing = localStorage.getItem(storageKey);
            } catch {
              existing = null;
            }
            if (incoming !== existing) {
              try {
                localStorage.setItem(storageKey, incoming);
              } catch {
                // Ignore storage quota errors
              }
              changed = true;
            }
          }
        });

        if (changed) notifyListeners();
        return true;
      } catch {
        return false;
      } finally {
        hydratePromise = null;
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
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.logs) && data.logs.length > 0) {
        writeJson(KEYS.logs, data.logs);
      }
    } catch {
      // Ignore if offline
    }
  },

  // Featured Live Web Showcases (Home Page)
  getFeaturedDemos() {
    const stored = readJson(KEYS.demos, null);
    if (!Array.isArray(stored) || stored.length === 0) {
      return FEATURED_DEMOS;
    }
    return stored.map((d, idx) => {
      const fallback = FEATURED_DEMOS[idx] || FEATURED_DEMOS[0];
      const hasOldLaxUrl = !d.demoUrl || String(d.demoUrl).includes('lax360.in');
      return {
        ...fallback,
        ...d,
        demoUrl: hasOldLaxUrl ? `/live-demo/${d.id || fallback.id}` : d.demoUrl,
      };
    });
  },
  addFeaturedDemo(demo, adminEmail) {
    const safe = getSafeDemoUrl(demo.demoUrl);
    if (!safe) throw new Error('Please enter a valid Demo URL (/live-demo/... or https://...)');
    const list = this.getFeaturedDemos();
    const newItem = {
      ...demo,
      id: `${demo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
      demoUrl: safe,
      highlights: Array.isArray(demo.highlights) ? demo.highlights : [],
    };
    const next = [...list, newItem];
    writeJson(KEYS.demos, next);
    syncKeyToServer('featured_demos', next);
    addLog(adminEmail, 'LIVE_DEMO_ADDED', newItem.name, `URL: ${safe}`);
    return newItem;
  },
  updateFeaturedDemo(id, updates, adminEmail) {
    const safe = getSafeDemoUrl(updates.demoUrl);
    if (!safe) throw new Error('Please enter a valid Demo URL (/live-demo/... or https://...)');
    const list = this.getFeaturedDemos();
    const updated = list.map((d) => (d.id === id ? { ...d, ...updates, demoUrl: safe } : d));
    writeJson(KEYS.demos, updated);
    syncKeyToServer('featured_demos', updated);
    addLog(adminEmail, 'LIVE_DEMO_UPDATED', updates.name || id, `URL: ${safe}`);
  },
  deleteFeaturedDemo(id, adminEmail) {
    const list = this.getFeaturedDemos();
    const target = list.find((d) => d.id === id);
    const next = list.filter((d) => d.id !== id);
    writeJson(KEYS.demos, next);
    syncKeyToServer('featured_demos', next);
    addLog(adminEmail, 'LIVE_DEMO_DELETED', target?.name || id);
  },

  // 64 Software Products
  getProducts() {
    return readJson(
      KEYS.products,
      PRODUCTS.map((p) => ({
        ...p,
        demoUrl: p.contentStatus === 'authentic' ? `/live-demo/${p.id}` : '',
        demoAvailable: p.contentStatus === 'authentic',
      }))
    );
  },
  addProduct(prod, adminEmail) {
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
      suitableFor: prod.suitableFor || ['SMEs', 'Enterprises'],
    };
    const next = [newItem, ...list];
    writeJson(KEYS.products, next);
    syncKeyToServer('products', next);
    addLog(adminEmail, 'SOFTWARE_ADDED', `${newItem.code} (${newItem.name})`, newItem.category);
    return newItem;
  },
  updateProduct(id, updates, adminEmail) {
    if (updates.demoUrl && !getSafeDemoUrl(updates.demoUrl)) {
      throw new Error('Invalid Demo URL');
    }
    const list = this.getProducts();
    const updated = list.map((p) => (p.id === id ? { ...p, ...updates } : p));
    writeJson(KEYS.products, updated);
    syncKeyToServer('products', updated);
    addLog(adminEmail, 'SOFTWARE_UPDATED', updates.name || id, updates.category || '');
  },
  deleteProduct(id, adminEmail) {
    const list = this.getProducts();
    const target = list.find((p) => p.id === id);
    const next = list.filter((p) => p.id !== id);
    writeJson(KEYS.products, next);
    syncKeyToServer('products', next);
    addLog(adminEmail, 'SOFTWARE_DELETED', target ? `${target.code} (${target.name})` : id);
  },

  // Categories
  getCategories() {
    return readJson(
      KEYS.categories,
      PRODUCT_CATEGORIES.filter((c) => c !== 'All Categories')
    );
  },
  addCategory(name, adminEmail) {
    const trimmed = name.trim();
    if (!trimmed) throw new Error('Category name is required');
    const list = this.getCategories();
    if (list.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      throw new Error('Category already exists');
    }
    const next = [...list, trimmed];
    writeJson(KEYS.categories, next);
    syncKeyToServer('categories', next);
    addLog(adminEmail, 'CATEGORY_ADDED', trimmed);
  },
  updateCategory(oldName, newName, adminEmail) {
    const trimmed = newName.trim();
    if (!trimmed) throw new Error('Category name is required');
    const list = this.getCategories().map((c) => (c === oldName ? trimmed : c));
    writeJson(KEYS.categories, list);
    syncKeyToServer('categories', list);
    // Sync products
    const prods = this.getProducts().map((p) =>
      p.category === oldName ? { ...p, category: trimmed } : p
    );
    writeJson(KEYS.products, prods);
    syncKeyToServer('products', prods);
    addLog(adminEmail, 'CATEGORY_UPDATED', trimmed, `Renamed from "${oldName}"`);
  },
  deleteCategory(name, adminEmail) {
    const prods = this.getProducts();
    const count = prods.filter((p) => p.category === name).length;
    if (count > 0) {
      throw new Error(`Cannot delete "${name}" while ${count} products are assigned to it.`);
    }
    const next = this.getCategories().filter((c) => c !== name);
    writeJson(KEYS.categories, next);
    syncKeyToServer('categories', next);
    addLog(adminEmail, 'CATEGORY_DELETED', name);
  },

  // Homepage Content
  getHomepage() {
    return readJson(KEYS.homepage, DEFAULT_HOMEPAGE);
  },
  updateHomepage(updates, adminEmail) {
    const next = { ...this.getHomepage(), ...updates };
    writeJson(KEYS.homepage, next);
    syncKeyToServer('homepage', next);
    addLog(adminEmail, 'HOMEPAGE_UPDATED', 'Homepage Hero & About');
    return next;
  },

  // Demo Requests
  getDemoRequests() {
    return readJson(KEYS.demoRequests, []);
  },
  updateDemoRequestStatus(referenceId, status, adminEmail) {
    const list = this.getDemoRequests().map((r) =>
      r.referenceId === referenceId ? { ...r, status } : r
    );
    writeJson(KEYS.demoRequests, list);
    addLog(adminEmail, 'DEMO_REQUEST_UPDATED', referenceId, `Status → ${status}`);
  },
  deleteDemoRequest(referenceId, adminEmail) {
    const list = this.getDemoRequests().filter((r) => r.referenceId !== referenceId);
    writeJson(KEYS.demoRequests, list);
    addLog(adminEmail, 'DEMO_REQUEST_DELETED', referenceId);
  },

  // Activity Logs
  getActivityLogs() {
    return readJson(KEYS.logs, []);
  },
};

export function useCmsVersion() {
  return useSyncExternalStore(cmsStore.subscribe, cmsStore.getVersion);
}
