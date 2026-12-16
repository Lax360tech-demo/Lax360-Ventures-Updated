/**
 * Integration & Notification Configuration
 * ----------------------------------------
 * Uses environment variables (VITE_API_BASE_URL or endpoint-specific overrides).
 * When unset in development, relative `/api/...` paths are proxied by Vite.
 */
const RAW_API_BASE =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';
const API_BASE = RAW_API_BASE.replace(/\/$/, '');

export const INTEGRATION_CONFIG = {
  apiBaseUrl: API_BASE,
  demoRequestEndpoint: import.meta.env.VITE_DEMO_REQUEST_API_URL || `${API_BASE}/api/demo-requests`,
  contactEnquiryEndpoint: import.meta.env.VITE_CONTACT_API_URL || `${API_BASE}/api/contact`,
  authEndpoint: import.meta.env.VITE_AUTH_API_URL || `${API_BASE}/api/auth`,
  cmsEndpoint: import.meta.env.VITE_CMS_API_URL || `${API_BASE}/api/cms`,

  // Public routing identifier only — backend maps this to the verified admin inbox
  adminNotificationChannel: 'LAX360_VENTURES_ADMIN_INBOX',
  publicContactEmail: 'admin@lax360.in',
};
