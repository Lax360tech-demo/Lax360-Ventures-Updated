import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowLeft,
  SlidersHorizontal,
  AlertCircle,
  Send,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { PageShell, FadeUp } from '../../components/common/MotionPrimitives';
import { LEGAL_DOCUMENTS } from '../../data/legalDocuments';
import { useCookieConsent } from '../../context/CookieConsentContext';
import { useAuth } from '../../context/AuthContext';
import { INTEGRATION_CONFIG } from '../../config/integrationConfig';
import { getAuthToken } from '../../services/authService';

export default function LegalPolicyPage({ slug }) {
  const doc = LEGAL_DOCUMENTS[slug] || LEGAL_DOCUMENTS['privacy-policy'];
  const { openPreferences } = useCookieConsent();
  const { user } = useAuth();
  const [publishedOverride, setPublishedOverride] = useState(null);

  // Grievance submission state (used on grievance-redressal page)
  const [grvEmail, setGrvEmail] = useState(user?.email || '');
  const [grvCategory, setGrvCategory] = useState('consent_or_notice');
  const [grvPriority, setGrvPriority] = useState('medium');
  const [grvDesc, setGrvDesc] = useState('');
  const [grvSubmitting, setGrvSubmitting] = useState(false);
  const [grvResult, setGrvResult] = useState(null);
  const [grvError, setGrvError] = useState('');

  useEffect(() => {
    if (user?.email) setGrvEmail(user.email);
  }, [user]);

  useEffect(() => {
    let active = true;
    fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/config`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.publishedPolicies) return;
        const match = data.publishedPolicies.find((p) => p.slug === slug);
        if (match) setPublishedOverride(match);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [slug]);

  const title = publishedOverride?.title || doc.title;
  const version = publishedOverride?.version || doc.version;
  const effectiveDate = publishedOverride?.effective_date || doc.effectiveDate;
  const sections =
    Array.isArray(publishedOverride?.content_json?.sections) &&
    publishedOverride.content_json.sections.length > 0
      ? publishedOverride.content_json.sections
      : doc.sections;

  const handleGrievanceSubmit = async (e) => {
    e.preventDefault();
    if (grvSubmitting || grvDesc.trim().length < 10) return;
    setGrvSubmitting(true);
    setGrvError('');
    setGrvResult(null);
    try {
      const token = getAuthToken();
      const res = await fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/grievances`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          email: grvEmail.trim(),
          category: grvCategory,
          priority: grvPriority,
          description: grvDesc.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Unable to submit grievance.');
      setGrvResult(data.grievance);
      setGrvDesc('');
    } catch (err) {
      setGrvError(err.message || 'Unable to submit grievance.');
    } finally {
      setGrvSubmitting(false);
    }
  };

  return (
    <PageShell className="bg-[#FAF9F6] text-[#141413] py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57544F] transition hover:text-[#141413]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Home</span>
        </Link>

        <FadeUp className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E2DA] bg-white px-3.5 py-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#1B4332]" />
              <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#1B4332]">
                v{version} · Effective {effectiveDate}
              </span>
            </div>
            <h1 className="mt-4 font-editorial text-3xl sm:text-5xl font-normal text-[#141413]">
              {title}
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#57544F]">
              {doc.summary}
            </p>
          </div>

          {slug === 'cookie-policy' && (
            <button
              type="button"
              onClick={openPreferences}
              className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#122E22]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Manage Cookie Preferences</span>
            </button>
          )}
        </FadeUp>

        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[#A6864E]/40 bg-[#FEF3C7]/40 p-4 text-xs text-[#57544F]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#A6864E]" />
          <span>
            <strong className="text-[#141413]">Legal Review Notice:</strong> Items marked{' '}
            <em>[Management Confirmation Required]</em> require formal confirmation by LAX360
            management and legal counsel before final publication.
          </span>
        </div>

        <div className="mt-8 space-y-4">
          {sections.map((sec) => (
            <section
              key={sec.heading}
              className="rounded-2xl border border-[#E5E2DA] bg-white p-6 shadow-[0_1px_4px_rgba(20,20,19,0.03)]"
            >
              <h2 className="font-editorial text-xl text-[#141413]">{sec.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#57544F]">{sec.body}</p>
            </section>
          ))}
        </div>

        {slug === 'grievance-redressal' && (
          <section className="mt-8 rounded-2xl border border-[#E5E2DA] bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="font-editorial text-2xl text-[#141413]">Submit a Privacy Grievance</h2>
            <p className="mt-1 text-xs text-[#57544F]">
              File a formal DPDP privacy grievance and receive a tracking reference number.
            </p>

            {grvResult && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#1B4332]/25 bg-[#EAF1ED] p-4 text-xs text-[#1B4332]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Grievance submitted. Reference:{' '}
                  <strong className="font-mono">{grvResult.reference_number}</strong>
                </span>
              </div>
            )}
            {grvError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {grvError}
              </div>
            )}

            <form onSubmit={handleGrievanceSubmit} className="mt-5 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="email"
                  required
                  value={grvEmail}
                  onChange={(e) => setGrvEmail(e.target.value)}
                  placeholder="Your email address *"
                  className="rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-xs focus:border-[#1B4332] focus:outline-none"
                />
                <select
                  value={grvCategory}
                  onChange={(e) => setGrvCategory(e.target.value)}
                  className="rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-3.5 py-2.5 text-xs focus:border-[#1B4332] focus:outline-none"
                >
                  <option value="consent_or_notice">Consent or Privacy Notice</option>
                  <option value="data_inaccuracy">Data Inaccuracy / Correction</option>
                  <option value="erasure_delay">Data Erasure / Retention</option>
                  <option value="security_incident">Security / Unauthorized Access</option>
                  <option value="childrens_data">Children&apos;s Data Protection</option>
                </select>
                <select
                  value={grvPriority}
                  onChange={(e) => setGrvPriority(e.target.value)}
                  className="rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-3.5 py-2.5 text-xs focus:border-[#1B4332] focus:outline-none"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="critical">Critical Priority</option>
                </select>
              </div>
              <textarea
                rows={4}
                required
                minLength={10}
                value={grvDesc}
                onChange={(e) => setGrvDesc(e.target.value)}
                placeholder="Describe your privacy concern or grievance in detail (min 10 characters)..."
                className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-xs focus:border-[#1B4332] focus:outline-none"
              />
              <button
                type="submit"
                disabled={grvSubmitting || grvDesc.trim().length < 10}
                className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-2.5 text-xs font-medium text-white transition hover:bg-[#122E22] disabled:opacity-50"
              >
                {grvSubmitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>Submit Grievance</span>
              </button>
            </form>
          </section>
        )}
      </div>
    </PageShell>
  );
}
