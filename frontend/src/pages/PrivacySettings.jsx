import { useState, useEffect, useCallback } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Cookie,
  FileText,
  UserCheck,
  AlertTriangle,
  Loader2,
  SlidersHorizontal,
  CheckCircle2,
} from 'lucide-react';
import { PageShell, FadeUp } from '../components/common/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { useCookieConsent } from '../context/CookieConsentContext';
import { INTEGRATION_CONFIG } from '../config/integrationConfig';
import { getAuthToken } from '../services/authService';

const REQUEST_TYPES = [
  { value: 'access', label: 'Request Information About Personal Data Processing' },
  { value: 'correction', label: 'Request Data Correction or Updating' },
  { value: 'erasure', label: 'Request Personal Data Erasure' },
  { value: 'withdraw_consent', label: 'Withdraw Consent Record' },
  { value: 'nomination', label: 'Exercise Nomination Rights (Section 14, DPDP Act)' },
];

const STATUS_BADGE = {
  submitted: 'bg-[#F2F0EA] text-[#57544F] border-[#E5E2DA]',
  identity_verification_pending: 'bg-amber-50 text-amber-800 border-amber-200',
  under_review: 'bg-amber-50 text-amber-800 border-amber-200',
  in_progress: 'bg-blue-50 text-blue-800 border-blue-200',
  completed: 'bg-[#EAF1ED] text-[#1B4332] border-[#1B4332]/25',
  rejected: 'bg-red-50 text-red-700 border-red-200',
};

export default function PrivacySettings() {
  const { isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const { consentState, acceptAll, rejectNonEssential, withdrawConsent, openPreferences } =
    useCookieConsent();
  const navigate = useNavigate();

  const [myData, setMyData] = useState({
    acceptances: [],
    requests: [],
    consents: [],
    grievances: [],
    auditLogs: [],
  });
  const [loadingData, setLoadingData] = useState(true);
  const [requestType, setRequestType] = useState('access');
  const [description, setDescription] = useState('');
  const [submittingReq, setSubmittingReq] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [deletePassword, setDeletePassword] = useState('');
  const [deleteReason, setDeleteReason] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  const authHeaders = () => {
    const token = getAuthToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const fetchMyData = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/my-data`, {
        credentials: 'include',
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setMyData(data);
      }
    } catch {
      // Handled gracefully
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchMyData();
    }
  }, [isAuthenticated, fetchMyData]);

  if (!authLoading && !isAuthenticated) {
    return <Navigate to="/login" state={{ from: '/privacy-settings' }} replace />;
  }

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (description.trim().length < 5 || submittingReq) return;
    setSubmittingReq(true);
    setFeedback('');
    setErrorMsg('');
    try {
      const res = await fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/requests`, {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders(),
        body: JSON.stringify({ requestType, description: description.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Unable to submit request.');
      setDescription('');
      setFeedback(`Privacy request recorded (${data.request?.reference_id || 'submitted'}).`);
      await fetchMyData();
    } catch (err) {
      setErrorMsg(err.message || 'Unable to submit privacy request.');
    } finally {
      setSubmittingReq(false);
    }
  };

  const handleAccountDeletion = async (e) => {
    e.preventDefault();
    if (!deletePassword || deletingAccount) return;
    setDeletingAccount(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/account/delete`, {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders(),
        body: JSON.stringify({
          password: deletePassword,
          reason: deleteReason.trim() || 'User requested account deletion',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Account deletion failed.');
      await logout();
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Account deletion failed.');
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <PageShell className="bg-[#FAF9F6] text-[#141413] py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-5 sm:px-8 space-y-8">
        <FadeUp>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E2DA] bg-white px-3.5 py-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1B4332]" />
            <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#1B4332]">
              User Data Privacy Centre
            </span>
          </div>
          <h1 className="mt-4 font-editorial text-3xl sm:text-4xl font-normal text-[#141413]">
            Privacy Centre &amp; Data Rights
          </h1>
          <p className="mt-2 text-sm text-[#57544F]">
            Manage your cookie &amp; marketing preferences, view consent history, submit DPDP data
            rights requests, or file a privacy grievance.
          </p>
        </FadeUp>

        {feedback && (
          <div className="flex items-center gap-2 rounded-xl border border-[#1B4332]/25 bg-[#EAF1ED] px-4 py-3 text-xs text-[#1B4332]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        {/* Cookie Preferences */}
        <section className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Cookie className="h-4 w-4 text-[#1B4332]" />
              <h2 className="font-editorial text-xl text-[#141413]">Cookie Preferences</h2>
            </div>
            <span className="rounded-full border border-[#E5E2DA] bg-[#FAF9F6] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em]">
              Status: {consentState.status}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Object.entries(consentState.categories || {}).map(([key, enabled]) => (
              <div key={key} className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A867E]">
                  {key}
                </div>
                <div
                  className={`mt-1 text-xs font-semibold ${
                    enabled ? 'text-[#1B4332]' : 'text-[#57544F]'
                  }`}
                >
                  {enabled ? 'Enabled' : 'Disabled'}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={openPreferences}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2 text-xs font-medium text-[#141413] hover:border-[#141413]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Manage Cookie Preferences</span>
            </button>
            <button
              type="button"
              onClick={() => acceptAll('privacy_centre')}
              className="rounded-full bg-[#1B4332] px-4 py-2 text-xs font-medium text-white hover:bg-[#122E22]"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={() => rejectNonEssential('privacy_centre')}
              className="rounded-full border border-[#D6D2C9] bg-white px-4 py-2 text-xs font-medium text-[#57544F] hover:text-[#141413]"
            >
              Reject Non-Essential
            </button>
            <button
              type="button"
              onClick={withdrawConsent}
              className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700 hover:bg-red-100"
            >
              Withdraw Optional Consent
            </button>
          </div>
        </section>

        {/* Privacy Information & Consent History */}
        <section className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <FileText className="h-4 w-4 text-[#1B4332]" />
              <h2 className="font-editorial text-xl text-[#141413]">
                Privacy Documents &amp; Consent History
              </h2>
            </div>
            <Link
              to="/grievance-redressal"
              className="text-xs font-medium text-[#1B4332] underline underline-offset-4"
            >
              Submit Privacy Grievance
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5 text-xs">
            <Link
              to="/privacy-policy"
              className="rounded-full border border-[#E5E2DA] bg-[#FAF9F6] px-4 py-2 font-medium text-[#1B4332] hover:border-[#1B4332]"
            >
              Privacy Policy
            </Link>
            <Link
              to="/cookie-policy"
              className="rounded-full border border-[#E5E2DA] bg-[#FAF9F6] px-4 py-2 font-medium text-[#1B4332] hover:border-[#1B4332]"
            >
              Cookie Policy
            </Link>
            <Link
              to="/terms"
              className="rounded-full border border-[#E5E2DA] bg-[#FAF9F6] px-4 py-2 font-medium text-[#1B4332] hover:border-[#1B4332]"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              to="/data-protection"
              className="rounded-full border border-[#E5E2DA] bg-[#FAF9F6] px-4 py-2 font-medium text-[#1B4332] hover:border-[#1B4332]"
            >
              Data Protection Rights
            </Link>
          </div>

          {!loadingData && myData.acceptances?.length > 0 && (
            <div className="mt-4 space-y-2">
              {myData.acceptances.map((acc) => (
                <div
                  key={acc.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F2F0EA] bg-[#FAF9F6] px-3.5 py-2 text-xs"
                >
                  <span className="font-medium capitalize text-[#141413]">
                    {String(acc.document_type).replace(/_/g, ' ')}
                  </span>
                  <span className="font-mono text-[11px] text-[#57544F]">
                    v{acc.document_version} · {new Date(acc.accepted_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Personal Data Rights */}
        <section className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2.5">
            <UserCheck className="h-4 w-4 text-[#1B4332]" />
            <h2 className="font-editorial text-xl text-[#141413]">Personal Data Rights Requests</h2>
          </div>

          <form onSubmit={handleSubmitRequest} className="mt-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                value={requestType}
                onChange={(e) => setRequestType(e.target.value)}
                className="rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-3.5 py-2.5 text-xs text-[#141413] focus:border-[#1B4332] focus:outline-none"
              >
                {REQUEST_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                minLength={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your request (e.g. fields to correct, erasure scope, or nominee details)..."
                className="sm:col-span-2 rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-xs text-[#141413] focus:border-[#1B4332] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submittingReq || description.trim().length < 5}
              className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#122E22] disabled:opacity-50"
            >
              {submittingReq && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Submit Privacy Request</span>
            </button>
          </form>

          <div className="mt-5 space-y-2.5">
            {loadingData ? (
              <p className="text-xs text-[#8A867E]">Loading your requests...</p>
            ) : myData.requests?.length === 0 ? (
              <p className="text-xs text-[#8A867E]">No privacy requests submitted yet.</p>
            ) : (
              myData.requests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold capitalize text-[#141413]">
                        {String(req.request_type).replace(/_/g, ' ')}
                      </span>
                      <span className="ml-2 font-mono text-[10px] text-[#8A867E]">
                        {req.reference_id}
                      </span>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] ${
                        STATUS_BADGE[req.status] || STATUS_BADGE.submitted
                      }`}
                    >
                      {String(req.status).replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[#57544F]">{req.description}</p>
                  {req.resolution_details && (
                    <p className="mt-1.5 rounded-lg border border-[#E5E2DA] bg-white px-3 py-2 text-[11px] text-[#1B4332]">
                      Resolution: {req.resolution_details}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* Account Deletion */}
        <section className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2.5 text-red-700">
            <AlertTriangle className="h-4 w-4" />
            <h2 className="font-editorial text-xl text-[#141413]">Account Deletion</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#57544F]">
            Deleting your account requires password verification, immediately revokes all active
            sessions, and anonymizes eligible profile data while retaining legally mandated audit
            records.
          </p>

          <form onSubmit={handleAccountDeletion} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="password"
              required
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Confirm your password *"
              className="rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-xs focus:border-red-500 focus:outline-none"
            />
            <input
              type="text"
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="Optional reason"
              className="rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-xs focus:border-red-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!deletePassword || deletingAccount}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-red-700 px-5 py-2.5 text-xs font-medium text-white transition hover:bg-red-800 disabled:opacity-50"
            >
              {deletingAccount && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Verify &amp; Delete Account</span>
            </button>
          </form>
        </section>
      </div>
    </PageShell>
  );
}
