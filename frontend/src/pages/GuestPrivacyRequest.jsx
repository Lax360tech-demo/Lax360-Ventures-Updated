import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, CheckCircle2, Loader2, Send } from 'lucide-react';
import { PageShell, FadeUp } from '../components/common/MotionPrimitives';
import { INTEGRATION_CONFIG } from '../config/integrationConfig';

export default function GuestPrivacyRequest() {
  const [email, setEmail] = useState('');
  const [requestType, setRequestType] = useState('access');
  const [description, setDescription] = useState('');
  const [acceptNotice, setAcceptNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!acceptNotice) {
      setError('Please tick the confirmation box before submitting.');
      return;
    }
    setSubmitting(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/guest-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          requestType,
          description: description.trim(),
          acceptPrivacyPolicy: acceptNotice,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Unable to submit request.');
      setResult(data.request);
      setDescription('');
      setAcceptNotice(false);
    } catch (err) {
      setError(err.message || 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell className="bg-[#FAF9F6] text-[#141413] py-14 sm:py-20">
      <div className="mx-auto max-w-2xl px-5 sm:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57544F] hover:text-[#141413]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Home</span>
        </Link>

        <FadeUp className="mt-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E2DA] bg-white px-3.5 py-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1B4332]" />
            <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#1B4332]">
              Non-Registered Visitor Data Rights
            </span>
          </div>
          <h1 className="mt-4 font-editorial text-3xl sm:text-4xl text-[#141413]">
            Submit a Privacy Request
          </h1>
          <p className="mt-2 text-sm text-[#57544F]">
            Do not have a registered account? Submit an access, correction, erasure, withdrawal, or
            nomination request below. Identity verification will be completed via your email before
            processing.
          </p>
        </FadeUp>

        <div className="mt-8 rounded-2xl border border-[#E5E2DA] bg-white p-6 sm:p-8 shadow-sm">
          {result && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-[#1B4332]/25 bg-[#EAF1ED] p-4 text-xs text-[#1B4332]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Request submitted (Ref: <strong className="font-mono">{result.reference_id}</strong>).
                Status: <strong>Identity Verification Pending</strong>.
              </span>
            </div>
          )}
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#141413]">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#141413]">
                Request Type *
              </label>
              <select
                value={requestType}
                onChange={(e) => setRequestType(e.target.value)}
                className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:outline-none"
              >
                <option value="access">Access Personal Data Summary</option>
                <option value="correction">Correct Inaccurate Personal Data</option>
                <option value="erasure">Erase Personal Data</option>
                <option value="withdraw_consent">Withdraw Consent</option>
                <option value="nomination">Exercise Nomination Rights</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#141413]">
                Request Details *
              </label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide details so we can locate and verify your records..."
                className="w-full rounded-xl border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer select-none rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-3.5">
              <input
                type="checkbox"
                checked={acceptNotice}
                onChange={(e) => setAcceptNotice(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#C5C0B6] accent-[#1B4332]"
              />
              <span className="text-xs text-[#57544F]">
                I confirm the{' '}
                <Link to="/privacy-policy" className="font-medium text-[#1B4332] underline">
                  Privacy Policy
                </Link>{' '}
                notice for processing this verification request. *
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-xs font-medium text-white hover:bg-[#122E22] disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>Submit Verification Request</span>
            </button>
          </form>
        </div>
      </div>
    </PageShell>
  );
}
