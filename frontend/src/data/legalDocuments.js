import { COMPANY_INFO } from '../data/company';
import { POLICY_VERSION, TERMS_VERSION } from '../services/cookieConsentService';

export const LEGAL_DOCUMENTS = {
  'privacy-policy': {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    version: POLICY_VERSION,
    effectiveDate: '2026-12-18',
    lastUpdated: '2026-12-18',
    summary: `How ${COMPANY_INFO.legalName} (${COMPANY_INFO.name}) collects, uses, protects, and governs personal data under India's Digital Personal Data Protection Act, 2023 and DPDP Rules, 2025.`,
    sections: [
      {
        heading: '1. Company Identity & Contact Information',
        body: `${COMPANY_INFO.legalName} ("${COMPANY_INFO.name}", "we", "us") operates ${COMPANY_INFO.website} from Salem (HQ: ${COMPANY_INFO.offices[0].address}), Bangalore, and Mumbai. Privacy Contact Email: ${COMPANY_INFO.email}. [Management Confirmation Required: Confirm Corporate Identification Number (CIN) and dedicated privacy alias.]`,
      },
      {
        heading: '2. Personal Data Collected',
        body: 'We collect only data you voluntarily provide through our actual website forms: (a) Account registration: full name, email, mobile number, password (stored as a bcrypt hash), and optional student/professional profile fields; (b) Contact & Demo requests: name, email, phone, company name, selected software/service, preferred date/contact method, and message; (c) Privacy & consent records: cookie preferences, policy acceptances, and DPDP data rights/grievance submissions.',
      },
      {
        heading: '3. Purpose of Data Collection & Legal Grounds',
        body: 'Personal data is processed strictly for: account authentication and session security (legitimate/contractual service delivery), responding to contact enquiries and scheduling software demos (consent / pre-contractual request), and maintaining verifiable DPDP compliance records (legal obligation & consent under Sections 4–6 of the DPDP Act, 2023).',
      },
      {
        heading: '4. Consent Management & Withdrawal',
        body: 'Where consent is the legal basis, it is obtained through clear, standalone, unchecked affirmative actions. You can withdraw optional cookie or marketing consent at any time via Privacy Settings (/privacy-settings) or Cookie Settings in the footer without affecting essential authentication.',
      },
      {
        heading: '5. Data Storage, Retention & Third-Party Service Providers',
        body: 'Data is stored in our configured backend database (SQLite in local development or Supabase PostgreSQL in production), hosted on configurable cloud infrastructure (e.g., Vercel for frontend, Render for API). We do not sell personal data. [Management Confirmation Required: Confirm approved retention periods per data category.]',
      },
      {
        heading: '6. Data Sharing, Disclosure & International Transfers',
        body: 'Access is restricted to authorized LAX360 personnel on a least-privilege basis or infrastructure processors under confidentiality obligations. Where cloud infrastructure operates across regions, transfers follow applicable Indian legal safeguards. [Management Confirmation Required: Confirm specific Supabase/hosting region.]',
      },
      {
        heading: '7. User Privacy Rights, Correction, Erasure & Grievance Redressal',
        body: 'Under Sections 11–14 of the DPDP Act, 2023, you may request access to personal data processing summaries, correction/updating of inaccurate data, erasure of eligible data (subject to statutory retention), nomination rights, and grievance redressal via /privacy-settings or /privacy-request.',
      },
      {
        heading: '8. Children’s Personal Data Protection',
        body: 'We do not knowingly process personal data of children under 18 without verifiable parental or lawful guardian consent (Section 9, DPDP Act, 2023). Student registration includes an age-confirmation and guardian-consent safeguard, and we prohibit tracking, behavioural monitoring, or targeted advertising for minors.',
      },
      {
        heading: '9. Security Measures',
        body: 'Safeguards include bcrypt password hashing, HttpOnly/SameSite/Secure session cookies, server-side RBAC, rate limiting, input validation, audit logging, and Supabase Row Level Security (RLS).',
      },
    ],
  },
  terms: {
    slug: 'terms',
    title: 'Terms and Conditions',
    version: TERMS_VERSION,
    effectiveDate: '2026-12-18',
    lastUpdated: '2026-12-18',
    summary: `Terms governing access to ${COMPANY_INFO.legalName} (${COMPANY_INFO.name}) digital platforms, customer accounts, and software demonstration services.`,
    sections: [
      {
        heading: '1. Acceptance & Account Responsibility',
        body: `By creating an account or submitting enquiries on ${COMPANY_INFO.name}, you agree to provide accurate information, protect your login credentials, and comply with applicable Indian laws.`,
      },
      {
        heading: '2. Intellectual Property',
        body: `All software showcases, product descriptions, graphics, and brand assets remain the intellectual property of ${COMPANY_INFO.legalName}.`,
      },
      {
        heading: '3. Privacy, Retention & Governing Law',
        body: `Personal data is governed by our Privacy Policy (/privacy-policy) and the Digital Personal Data Protection Act, 2023. [Management Confirmation Required: Confirm governing court jurisdiction and commercial SLA terms.]`,
      },
    ],
  },
  'cookie-policy': {
    slug: 'cookie-policy',
    title: 'Cookie Policy',
    version: POLICY_VERSION,
    effectiveDate: '2026-12-18',
    lastUpdated: '2026-12-18',
    summary: 'Detailed explanation of essential and optional cookie categories, durations, and how to manage or withdraw cookie consent.',
    sections: [
      {
        heading: '1. What Are Cookies & Why We Use Them',
        body: 'Cookies are small browser files used to maintain secure login sessions, protect forms, and—only with your explicit consent—remember optional preferences or measure site performance.',
      },
      {
        heading: '2. Cookie Categories & Duration',
        body: 'Strictly Necessary (`lax360_access_token` 24h; `lax360_cookie_consent` 365d when accepted) remain active for security. Functional, Analytics, and Marketing cookies are disabled by default and blocked until you explicitly consent. Rejecting non-essential cookies is stored only for the current browsing session.',
      },
      {
        heading: '3. Third-Party Cookies & Managing Preferences',
        body: 'No third-party advertising or analytics trackers are loaded by default. Use the "Manage Cookie Preferences" button below or in the footer at any time to modify or withdraw consent.',
      },
    ],
  },
  'data-protection': {
    slug: 'data-protection',
    title: 'Data Protection and Privacy Rights',
    version: POLICY_VERSION,
    effectiveDate: '2026-12-18',
    lastUpdated: '2026-12-18',
    summary: 'Your statutory rights as a Data Principal under Sections 11–14 of India’s DPDP Act, 2023 and how to exercise them.',
    sections: [
      {
        heading: '1. Right to Access Information',
        body: 'Obtain a summary of personal data being processed and the identities of processors with whom it is shared.',
      },
      {
        heading: '2. Right to Correction, Completion & Erasure',
        body: 'Request correction of inaccurate personal data or erasure of data no longer necessary for its original purpose, subject to statutory retention obligations.',
      },
      {
        heading: '3. Right to Consent Withdrawal & Nomination',
        body: 'Withdraw consent at any time via Privacy Settings, or nominate an individual to exercise your rights in the event of death or incapacity (Section 14, DPDP Act, 2023).',
      },
    ],
  },
  disclaimer: {
    slug: 'disclaimer',
    title: 'Disclaimer',
    version: POLICY_VERSION,
    effectiveDate: '2026-12-18',
    lastUpdated: '2026-12-18',
    summary: `General informational disclaimer for ${COMPANY_INFO.legalName} (${COMPANY_INFO.name}) software catalogues and live demonstrations.`,
    sections: [
      {
        heading: '1. Informational Purpose',
        body: 'Product descriptions, sector suites, and live web showcases are provided for demonstration and evaluation purposes. Final commercial deployments are governed by signed client agreements.',
      },
      {
        heading: '2. AI Chatbot Notice',
        body: 'Our website assistant provides automated navigation guidance only. Do not share passwords, financial credentials, or confidential personal data in chat messages.',
      },
    ],
  },
  'grievance-redressal': {
    slug: 'grievance-redressal',
    title: 'Grievance Redressal',
    version: POLICY_VERSION,
    effectiveDate: '2026-12-18',
    lastUpdated: '2026-12-18',
    summary: 'Dedicated mechanism to submit and track privacy or data-protection grievances under Section 13 of the DPDP Act, 2023.',
    sections: [
      {
        heading: '1. Grievance Officer Contact',
        body: `Company: ${COMPANY_INFO.legalName} | Email: ${COMPANY_INFO.email} | Address: ${COMPANY_INFO.offices[0].address}. [Management Confirmation Required: Confirm named Grievance Officer / Data Protection Officer and statutory turnaround SLA.]`,
      },
      {
        heading: '2. Escalation & Tracking',
        body: 'Every submitted grievance receives a unique reference number (LX-GRV-XXXXXX) and is tracked through our Compliance Grievance Management workflow.',
      },
    ],
  },
  'refund-policy': {
    slug: 'refund-policy',
    title: 'Refund and Cancellation Policy',
    version: POLICY_VERSION,
    effectiveDate: '2026-12-18',
    lastUpdated: '2026-12-18',
    summary: `Refund and cancellation terms applicable to paid services or software engagements with ${COMPANY_INFO.legalName}.`,
    sections: [
      {
        heading: '1. Applicability',
        body: 'This website currently provides software catalogues, account registration, and free demonstration requests without online payment checkout. Paid software, cloud, or consulting engagements are governed by executed Statements of Work (SOW). [Management Confirmation Required: Confirm standard commercial refund/cancellation terms if online payments are added.]',
      },
    ],
  },
  'acceptable-use': {
    slug: 'acceptable-use',
    title: 'Acceptable Use Policy',
    version: POLICY_VERSION,
    effectiveDate: '2026-12-18',
    lastUpdated: '2026-12-18',
    summary: 'Permitted and prohibited uses of LAX360 Ventures accounts, demo sandboxes, and APIs.',
    sections: [
      {
        heading: '1. Prohibited Activities',
        body: 'Users must not attempt unauthorized access, credential stuffing, automated scraping, rate-limit circumvention, or submission of unlawful/malicious payloads through any form or demo environment.',
      },
    ],
  },
};
