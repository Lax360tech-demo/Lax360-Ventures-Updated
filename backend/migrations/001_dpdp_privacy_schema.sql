-- ============================================================================
-- LAX360 Ventures — DPDP Act 2023 & Rules 2025 Privacy & Compliance Schema
-- Backward-compatible, idempotent migration for Supabase PostgreSQL.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.cookie_consents (
    id TEXT PRIMARY KEY,
    user_id TEXT NULL REFERENCES public.users(id) ON DELETE SET NULL,
    consent_id TEXT NOT NULL,
    consent_status TEXT NOT NULL CHECK (consent_status IN ('accepted', 'partial', 'rejected', 'withdrawn')),
    essential_cookies BOOLEAN NOT NULL DEFAULT TRUE,
    analytics_cookies BOOLEAN NOT NULL DEFAULT FALSE,
    functional_cookies BOOLEAN NOT NULL DEFAULT FALSE,
    marketing_cookies BOOLEAN NOT NULL DEFAULT FALSE,
    consent_version TEXT NOT NULL,
    policy_version TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'banner',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    withdrawn_at TIMESTAMPTZ NULL
);

CREATE INDEX IF NOT EXISTS idx_cookie_consents_user_id ON public.cookie_consents(user_id);
CREATE INDEX IF NOT EXISTS idx_cookie_consents_consent_id ON public.cookie_consents(consent_id);
CREATE INDEX IF NOT EXISTS idx_cookie_consents_status ON public.cookie_consents(consent_status);

CREATE TABLE IF NOT EXISTS public.privacy_acceptances (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    document_type TEXT NOT NULL,
    document_version TEXT NOT NULL,
    accepted BOOLEAN NOT NULL DEFAULT FALSE,
    accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    acceptance_method TEXT NOT NULL DEFAULT 'web_form'
);

CREATE INDEX IF NOT EXISTS idx_privacy_acceptances_user_id ON public.privacy_acceptances(user_id);
CREATE INDEX IF NOT EXISTS idx_privacy_acceptances_doc_type ON public.privacy_acceptances(document_type);

CREATE TABLE IF NOT EXISTS public.legal_policies (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL,
    title TEXT NOT NULL,
    version TEXT NOT NULL,
    content_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    effective_date TEXT NOT NULL DEFAULT '',
    requires_reconsent BOOLEAN NOT NULL DEFAULT FALSE,
    published_by TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_legal_policies_slug_status ON public.legal_policies(slug, status);

CREATE TABLE IF NOT EXISTS public.cookie_inventory (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('necessary', 'functional', 'analytics', 'marketing')),
    provider TEXT NOT NULL DEFAULT 'LAX360 First-Party',
    purpose TEXT NOT NULL,
    duration TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.privacy_requests (
    id TEXT PRIMARY KEY,
    reference_id TEXT NOT NULL,
    user_id TEXT NULL REFERENCES public.users(id) ON DELETE SET NULL,
    requester_email TEXT NOT NULL DEFAULT '',
    request_type TEXT NOT NULL CHECK (request_type IN ('access', 'correction', 'erasure', 'withdraw_consent', 'account_deletion', 'nomination')),
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'identity_verification_pending', 'under_review', 'in_progress', 'completed', 'rejected')),
    verification_status TEXT NOT NULL DEFAULT 'verified',
    assigned_to TEXT NOT NULL DEFAULT '',
    due_date TEXT NOT NULL DEFAULT '',
    resolution_details TEXT NOT NULL DEFAULT '',
    internal_notes TEXT NOT NULL DEFAULT '',
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_privacy_requests_user_id ON public.privacy_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_privacy_requests_status ON public.privacy_requests(status);

CREATE TABLE IF NOT EXISTS public.privacy_grievances (
    id TEXT PRIMARY KEY,
    reference_number TEXT NOT NULL,
    user_id TEXT NULL REFERENCES public.users(id) ON DELETE SET NULL,
    requester_email TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'in_progress', 'resolved', 'closed')),
    assigned_to TEXT NOT NULL DEFAULT '',
    due_date TEXT NOT NULL DEFAULT '',
    resolution_details TEXT NOT NULL DEFAULT '',
    response_history_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_privacy_grievances_user_id ON public.privacy_grievances(user_id);

CREATE TABLE IF NOT EXISTS public.data_breaches (
    id TEXT PRIMARY KEY,
    incident_ref TEXT NOT NULL,
    title TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    affected_categories_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    impact_assessment TEXT NOT NULL DEFAULT '',
    containment_actions TEXT NOT NULL DEFAULT '',
    remediation_actions TEXT NOT NULL DEFAULT '',
    notification_required BOOLEAN NOT NULL DEFAULT FALSE,
    approval_status TEXT NOT NULL DEFAULT 'pending_management_approval',
    status TEXT NOT NULL DEFAULT 'reported' CHECK (status IN ('reported', 'investigating', 'contained', 'remediated', 'closed')),
    reported_by TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.retention_policies (
    id TEXT PRIMARY KEY,
    data_category TEXT NOT NULL UNIQUE,
    retention_days INTEGER NOT NULL,
    legal_basis TEXT NOT NULL DEFAULT '',
    auto_purge_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    updated_by TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.compliance_settings (
    key TEXT PRIMARY KEY,
    value_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_by TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.privacy_audit_logs (
    id TEXT PRIMARY KEY,
    actor_user_id TEXT NULL,
    target_user_id TEXT NULL,
    event_type TEXT NOT NULL,
    consent_version TEXT NOT NULL DEFAULT '',
    policy_version TEXT NOT NULL DEFAULT '',
    metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    event_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_privacy_audit_logs_actor ON public.privacy_audit_logs(actor_user_id);
CREATE INDEX IF NOT EXISTS idx_privacy_audit_logs_event ON public.privacy_audit_logs(event_type);

-- Non-breaking user extensions for RBAC & children's safeguard
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS permissions_json JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS age_verified_status TEXT NOT NULL DEFAULT 'adult_self_declared';

-- Row Level Security (RLS)
ALTER TABLE public.cookie_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.privacy_acceptances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.privacy_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.privacy_grievances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.privacy_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users select own cookie_consents" ON public.cookie_consents;
CREATE POLICY "Users select own cookie_consents" ON public.cookie_consents FOR SELECT USING (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users select own privacy_acceptances" ON public.privacy_acceptances;
CREATE POLICY "Users select own privacy_acceptances" ON public.privacy_acceptances FOR SELECT USING (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users select own privacy_requests" ON public.privacy_requests;
CREATE POLICY "Users select own privacy_requests" ON public.privacy_requests FOR SELECT USING (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users select own privacy_grievances" ON public.privacy_grievances;
CREATE POLICY "Users select own privacy_grievances" ON public.privacy_grievances FOR SELECT USING (auth.uid()::text = user_id);
