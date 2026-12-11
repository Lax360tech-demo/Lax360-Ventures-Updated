import { INTEGRATION_CONFIG } from '../config/integrationConfig';

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

const DEMO_REQUESTS_KEY = 'lax360_ventures_mock_demo_requests';
const CONTACT_ENQUIRIES_KEY = 'lax360_ventures_mock_contact_enquiries';

function saveLocal(key, payload) {
  try {
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    const deduped = existing.filter((item) => item.referenceId !== payload.referenceId);
    localStorage.setItem(key, JSON.stringify([payload, ...deduped]));
  } catch {
    // Ignore storage quota issues
  }
}

/**
 * Demo Request & Contact Submission Service
 * ---------------------------------------------------------------------------
 * Sends payloads to the Python FastAPI backend (`/api/demo-requests`, `/api/contact`)
 * and mirrors to localStorage, falling back to localStorage if the API is offline.
 */
export const mockDemoRequest = {
  async submitDemoRequest(formData, user) {
    const body = {
      ...formData,
      authenticatedUserId: user?.id || null,
    };

    try {
      const endpoint = INTEGRATION_CONFIG.demoRequestEndpoint || '/api/demo-requests';
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const record = await res.json();
        saveLocal(DEMO_REQUESTS_KEY, record);
        return record;
      }
    } catch {
      // Fall back to local storage when backend is not running
    }

    await delay(500);
    const payload = {
      referenceId: `LX-DEMO-${Math.floor(100000 + Math.random() * 900000)}`,
      submittedAt: new Date().toISOString(),
      notificationChannel: INTEGRATION_CONFIG.adminNotificationChannel,
      ...body,
    };
    saveLocal(DEMO_REQUESTS_KEY, payload);
    return payload;
  },

  async submitContactEnquiry(formData) {
    try {
      const endpoint = INTEGRATION_CONFIG.contactEnquiryEndpoint || '/api/contact';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        const record = await res.json();
        saveLocal(CONTACT_ENQUIRIES_KEY, record);
        return record;
      }
    } catch {
      // Fall back to local storage when backend is not running
    }

    await delay(450);
    const payload = {
      referenceId: `LX-ENQ-${Math.floor(100000 + Math.random() * 900000)}`,
      submittedAt: new Date().toISOString(),
      notificationChannel: INTEGRATION_CONFIG.adminNotificationChannel,
      ...formData,
    };
    saveLocal(CONTACT_ENQUIRIES_KEY, payload);
    return payload;
  },
};
