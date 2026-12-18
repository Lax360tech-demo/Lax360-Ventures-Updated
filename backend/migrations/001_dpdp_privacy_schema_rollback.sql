-- ============================================================================
-- Rollback Script for 001_dpdp_privacy_schema.sql
-- Use ONLY if reverting DPDP privacy & compliance tables.
-- ============================================================================

DROP TABLE IF EXISTS public.privacy_audit_logs CASCADE;
DROP TABLE IF EXISTS public.compliance_settings CASCADE;
DROP TABLE IF EXISTS public.retention_policies CASCADE;
DROP TABLE IF EXISTS public.data_breaches CASCADE;
DROP TABLE IF EXISTS public.privacy_grievances CASCADE;
DROP TABLE IF EXISTS public.privacy_requests CASCADE;
DROP TABLE IF EXISTS public.cookie_inventory CASCADE;
DROP TABLE IF EXISTS public.legal_policies CASCADE;
DROP TABLE IF EXISTS public.privacy_acceptances CASCADE;
DROP TABLE IF EXISTS public.cookie_consents CASCADE;

ALTER TABLE public.users DROP COLUMN IF EXISTS permissions_json;
ALTER TABLE public.users DROP COLUMN IF EXISTS age_verified_status;
