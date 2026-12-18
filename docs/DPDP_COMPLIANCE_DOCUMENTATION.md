# LAX360 Ventures — DPDP Act, 2023 & DPDP Rules, 2025 Compliance Documentation

> **Disclaimer:** Technical privacy, consent, security, and governance controls are implemented below. Full legal compliance requires formal review and confirmation of company-specific legal items by qualified legal counsel and LAX360 management.

## 1. DPDP Requirements Mapping
- **Sections 4–6 (Notice & Consent):** Standalone privacy notices and unchecked affirmative checkboxes on `Register`, `Contact`, `RequestDemo`, and `GuestPrivacyRequest`; cookie banner with equal-prominence `Accept All`, `Reject Non-Essential`, and `Manage Preferences`; easy consent withdrawal via Privacy Settings and Cookie Settings.
- **Section 8 (Data Fiduciary Safeguards):** Bcrypt password hashing, `HttpOnly`/`SameSite`/`Secure` JWT session cookies, rate limiting (`core/rate_limit.py`), server-side RBAC, Supabase Row Level Security (RLS), audit logging, and password-verified account deletion/anonymization.
- **Section 9 (Children's Data Protection):** Student registration includes an age-confirmation toggle (`isUnder18`) and mandatory verifiable parental/guardian consent checkbox (`parentalConsentConfirmed`) with prohibition on behavioural tracking.
- **Sections 11–14 (Data Principal Rights):** User Data Privacy Centre (`/privacy-settings`), Non-Registered Visitor Request (`/privacy-request`), Grievance Redressal (`/grievance-redressal`), and Nomination request type.
- **DPDP Rules, 2025 (G.S.R. 846(E), Nov 2025):** Phased alignment with Rule 3 standalone notice clarity, security safeguards, breach incident register, and retention governance.

## 2. Personal Data, Cookie & Third-Party Inventory
- **Personal Data Collected:**
  - *Registration:* `fullName`, `email`, `mobile`, `password` (hashed), `profileData` (student/professional/other), consent acceptances.
  - *Contact & Demo Forms:* `fullName`, `email`, `phone`/`mobile`, `companyName`, `selectedProduct`, `subject`, `message`, `consentAccepted`, `policyVersion`.
  - *AI Chatbot:* Runs locally in-browser (`HelpChatbot.jsx`); no external AI API transmission or backend transcript storage.
- **Cookie Inventory:**
  - `lax360_access_token` (Strictly Necessary, HttpOnly, 24h)
  - `lax360_cookie_consent` (Strictly Necessary preference record when accepted/partial, 365d; deleted on reject/withdraw)
  - Optional categories (`functional`, `analytics`, `marketing`): Disabled by default; gated via `hasConsentFor()` / `runWithConsent()`.
- **Third-Party Infrastructure:** Configurable frontend hosting (e.g., Vercel), backend API hosting (e.g., Render), and database (SQLite local / Supabase PostgreSQL). No third-party ad/analytics trackers active by default.

## 3. Database Migration & Rollback
- **Apply Migration (Supabase):** Run `backend/migrations/001_dpdp_privacy_schema.sql` in Supabase SQL Editor (idempotent `CREATE TABLE IF NOT EXISTS` + RLS policies).
- **Rollback (if required):** Run `backend/migrations/001_dpdp_privacy_schema_rollback.sql`.
- **Local SQLite:** Automatically initialized on backend startup via `init_privacy_tables()` in `backend/app/privacy_db.py`.

## 4. Operational Procedures
- **Privacy Requests & Grievances:** Manage via Admin Panel → **Privacy & Compliance** (`/admin/privacy`), assign owner, update workflow status (`submitted` → `identity_verification_pending` → `under_review` → `in_progress` → `completed` / `rejected`), and record resolution details.
- **Legal Policy Publishing:** Draft, preview, and publish versioned policies under **Legal Policies**; set `requires_reconsent` for material changes.
- **Data Retention & Breach Register:** `auto_purge_enabled` is `false` by default (no automatic deletion without explicit management approval). Data breaches are logged under **Data Breaches** with `pending_management_approval` before any external notification.

## 5. Pending Management & Legal Approvals
1. Confirm legal entity (`LAX360 Private Limited` vs `LAX360 Ventures`), CIN, and registered office.
2. Designate named Data Protection / Grievance Officer and dedicated privacy email/phone.
3. Approve exact retention durations (days) per data category in `retention_policies`.
4. Confirm commercial Refund & Cancellation terms if online payments are introduced.
5. Confirm hosting/database geographic region disclosures.

## 6. Production Deployment Checklist
- Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (backend only — never expose to frontend), `JWT_SECRET_KEY`, `COOKIE_SECURE=true`, `COOKIE_SAMESITE=none` (for cross-origin Vercel/Render), `CORS_ORIGINS`, and `VITE_API_BASE_URL`.
- Apply `backend/migrations/001_dpdp_privacy_schema.sql` to production Supabase after backup and approval.
