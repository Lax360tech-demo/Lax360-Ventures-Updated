import { useState, useEffect, useCallback } from 'react';
import { Download, ShieldCheck, Loader2, RefreshCw, Plus } from 'lucide-react';
import { INTEGRATION_CONFIG } from '../../config/integrationConfig';
import { getAuthToken } from '../../services/authService';

const SUBMODULES = [
  { id: 'dashboard', label: 'Compliance Dashboard' },
  { id: 'policies', label: 'Legal Policies' },
  { id: 'consents', label: 'Consent Management' },
  { id: 'cookies', label: 'Cookie Management' },
  { id: 'requests', label: 'Privacy Requests' },
  { id: 'retention', label: 'Data Retention' },
  { id: 'grievances', label: 'Grievances' },
  { id: 'breaches', label: 'Data Breaches' },
  { id: 'settings', label: 'Compliance Settings' },
];

const REQ_STATUSES = [
  'submitted',
  'identity_verification_pending',
  'under_review',
  'in_progress',
  'completed',
  'rejected',
];

export default function AdminPrivacy() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('dashboard');
  const [consentFilter, setConsentFilter] = useState('all');

  // Policy draft form
  const [polSlug, setPolSlug] = useState('privacy-policy');
  const [polTitle, setPolTitle] = useState('Privacy Policy');
  const [polVersion, setPolVersion] = useState('2026-12-18');
  const [polStatus, setPolStatus] = useState('draft');

  // Breach form
  const [breachTitle, setBreachTitle] = useState('');
  const [breachSeverity, setBreachSeverity] = useState('medium');
  const [breachImpact, setBreachImpact] = useState('');

  // Compliance settings form
  const [companyEmail, setCompanyEmail] = useState('admin@lax360.in');
  const [dpoName, setDpoName] = useState('[Management Confirmation Required]');

  const [draftReq, setDraftReq] = useState({});
  const [savingId, setSavingId] = useState(null);

  const authHeaders = () => {
    const token = getAuthToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/admin/overview`, {
        credentials: 'include',
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setOverview(data);
        const map = {};
        (data.requests || []).forEach((r) => {
          map[r.id] = {
            status: r.status,
            assignedTo: r.assigned_to || '',
            resolutionDetails: r.resolution_details || '',
            internalNotes: r.internal_notes || '',
          };
        });
        setDraftReq(map);
        if (data.settings?.company_profile?.privacyEmail) {
          setCompanyEmail(data.settings.company_profile.privacyEmail);
        }
        if (data.settings?.company_profile?.dpoName) {
          setDpoName(data.settings.company_profile.dpoName);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleExport = async (format) => {
    const res = await fetch(
      `${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/admin/export?format=${format}`,
      { credentials: 'include', headers: authHeaders() }
    );
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lax360-dpdp-compliance.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSavePolicy = async (e) => {
    e.preventDefault();
    await fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/admin/policies`, {
      method: 'POST',
      credentials: 'include',
      headers: authHeaders(),
      body: JSON.stringify({
        slug: polSlug,
        title: polTitle,
        version: polVersion,
        status: polStatus,
        effective_date: new Date().toISOString().slice(0, 10),
      }),
    });
    await loadOverview();
  };

  const handleUpdateRequest = async (id) => {
    setSavingId(id);
    try {
      await fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/admin/requests/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: authHeaders(),
        body: JSON.stringify(draftReq[id] || { status: 'under_review' }),
      });
      await loadOverview();
    } finally {
      setSavingId(null);
    }
  };

  const handleUpdateGrievance = async (id, status) => {
    await fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/admin/grievances/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    await loadOverview();
  };

  const handleCreateBreach = async (e) => {
    e.preventDefault();
    if (!breachTitle.trim()) return;
    await fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/admin/breaches`, {
      method: 'POST',
      credentials: 'include',
      headers: authHeaders(),
      body: JSON.stringify({
        title: breachTitle.trim(),
        severity: breachSeverity,
        impact_assessment: breachImpact.trim(),
      }),
    });
    setBreachTitle('');
    setBreachImpact('');
    await loadOverview();
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await fetch(`${INTEGRATION_CONFIG.apiBaseUrl}/api/privacy/admin/settings`, {
      method: 'PUT',
      credentials: 'include',
      headers: authHeaders(),
      body: JSON.stringify({
        key: 'company_profile',
        value: { privacyEmail: companyEmail, dpoName },
      }),
    });
    await loadOverview();
  };

  const stats = overview?.stats || {};
  const filteredConsents = (overview?.consents || []).filter((c) =>
    consentFilter === 'all' ? true : c.consent_status === consentFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#1B4332]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>DPDP Act 2023 · Policy v{overview?.policyVersion || '2026-12-18'}</span>
          </div>
          <h1 className="mt-1 font-editorial text-2xl sm:text-3xl text-[#141413]">
            Privacy &amp; Compliance
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D2C9] bg-white px-3.5 py-2 text-xs font-medium hover:border-[#141413]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D2C9] bg-white px-3.5 py-2 text-xs font-medium hover:border-[#141413]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport('json')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#122E22]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Submodule Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#E5E2DA] pb-3">
        {SUBMODULES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setTab(m.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              tab === m.id
                ? 'bg-[#1B4332] text-white'
                : 'border border-[#E5E2DA] bg-white text-[#57544F] hover:text-[#141413]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-xs text-[#57544F]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading compliance telemetry...</span>
        </div>
      ) : (
        <>
          {tab === 'dashboard' && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {[
                { label: 'Total Consents', value: stats.totalConsents ?? 0 },
                { label: 'Active Consents', value: stats.activeConsents ?? 0 },
                { label: 'Withdrawn Consents', value: stats.withdrawnConsents ?? 0 },
                { label: 'Pending Requests', value: stats.pendingRequests ?? 0 },
                { label: 'Correction Requests', value: stats.correctionRequests ?? 0 },
                { label: 'Erasure Requests', value: stats.erasureRequests ?? 0 },
                { label: 'Deletion Requests', value: stats.deletionRequests ?? 0 },
                { label: 'Pending Grievances', value: stats.pendingGrievances ?? 0 },
                { label: 'Rejected Optional', value: stats.rejectedConsents ?? 0 },
                { label: 'Published Policies', value: stats.publishedPolicies ?? 0 },
              ].map((card) => (
                <div key={card.label} className="rounded-xl border border-[#E5E2DA] bg-white p-4">
                  <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A867E]">
                    {card.label}
                  </div>
                  <div className="mt-1.5 font-editorial text-2xl text-[#141413] tabular-nums">
                    {card.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'policies' && (
            <div className="space-y-4">
              <form
                onSubmit={handleSavePolicy}
                className="grid grid-cols-1 gap-3 rounded-xl border border-[#E5E2DA] bg-white p-4 sm:grid-cols-5"
              >
                <input
                  value={polSlug}
                  onChange={(e) => setPolSlug(e.target.value)}
                  placeholder="Slug (e.g. privacy-policy)"
                  className="rounded-lg border border-[#D6D2C9] px-3 py-2 text-xs"
                />
                <input
                  value={polTitle}
                  onChange={(e) => setPolTitle(e.target.value)}
                  placeholder="Policy title"
                  className="rounded-lg border border-[#D6D2C9] px-3 py-2 text-xs"
                />
                <input
                  value={polVersion}
                  onChange={(e) => setPolVersion(e.target.value)}
                  placeholder="Version"
                  className="rounded-lg border border-[#D6D2C9] px-3 py-2 text-xs"
                />
                <select
                  value={polStatus}
                  onChange={(e) => setPolStatus(e.target.value)}
                  className="rounded-lg border border-[#D6D2C9] px-3 py-2 text-xs"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-medium text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Save Policy</span>
                </button>
              </form>

              <div className="space-y-2">
                {(overview?.policies || []).map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E2DA] bg-white px-4 py-3 text-xs"
                  >
                    <div>
                      <span className="font-semibold">{p.title}</span>{' '}
                      <span className="font-mono text-[11px] text-[#8A867E]">
                        ({p.slug} · v{p.version})
                      </span>
                    </div>
                    <span className="rounded-full bg-[#EAF1ED] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[#1B4332]">
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'consents' && (
            <div className="space-y-3">
              <div className="flex gap-2">
                {['all', 'accepted', 'partial', 'rejected', 'withdrawn'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setConsentFilter(st)}
                    className={`rounded-full px-3 py-1 text-xs capitalize ${
                      consentFilter === st
                        ? 'bg-[#1B4332] text-white'
                        : 'border border-[#E5E2DA] bg-white text-[#57544F]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <div className="overflow-x-auto rounded-xl border border-[#E5E2DA] bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E5E2DA] bg-[#FAF9F6] font-mono text-[10px] uppercase text-[#8A867E]">
                    <tr>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Visitor / User</th>
                      <th className="px-4 py-2.5">Source</th>
                      <th className="px-4 py-2.5">Policy</th>
                      <th className="px-4 py-2.5">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2F0EA]">
                    {filteredConsents.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-2 font-medium capitalize">{c.consent_status}</td>
                        <td className="px-4 py-2 font-mono text-[11px]">{c.user_id || c.consent_id}</td>
                        <td className="px-4 py-2 text-[#57544F]">{c.source}</td>
                        <td className="px-4 py-2 font-mono text-[11px]">{c.policy_version}</td>
                        <td className="px-4 py-2 text-[#8A867E]">
                          {new Date(c.updated_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'cookies' && (
            <div className="overflow-x-auto rounded-xl border border-[#E5E2DA] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E5E2DA] bg-[#FAF9F6] font-mono text-[10px] uppercase text-[#8A867E]">
                  <tr>
                    <th className="px-4 py-2.5">Cookie Name</th>
                    <th className="px-4 py-2.5">Category</th>
                    <th className="px-4 py-2.5">Provider</th>
                    <th className="px-4 py-2.5">Duration</th>
                    <th className="px-4 py-2.5">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F0EA]">
                  {(overview?.cookies || []).map((ck) => (
                    <tr key={ck.id}>
                      <td className="px-4 py-2.5 font-mono text-[11px]">{ck.name}</td>
                      <td className="px-4 py-2.5 capitalize">{ck.category}</td>
                      <td className="px-4 py-2.5 text-[#57544F]">{ck.provider}</td>
                      <td className="px-4 py-2.5">{ck.duration}</td>
                      <td className="px-4 py-2.5 text-[#57544F]">{ck.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'requests' && (
            <div className="space-y-3">
              {(overview?.requests || []).map((r) => (
                <div key={r.id} className="rounded-xl border border-[#E5E2DA] bg-white p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold capitalize">
                        {String(r.request_type).replace(/_/g, ' ')}
                      </span>
                      <span className="ml-2 font-mono text-[10px] text-[#8A867E]">
                        {r.reference_id} · {r.requester_email || r.user_id}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#8A867E]">
                      {new Date(r.submitted_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-[#57544F]">{r.description}</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                    <select
                      value={draftReq[r.id]?.status || r.status}
                      onChange={(e) =>
                        setDraftReq((p) => ({
                          ...p,
                          [r.id]: { ...p[r.id], status: e.target.value },
                        }))
                      }
                      className="rounded-lg border border-[#D6D2C9] bg-[#FAF9F6] px-3 py-2 text-xs"
                    >
                      {REQ_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <input
                      value={draftReq[r.id]?.assignedTo ?? ''}
                      onChange={(e) =>
                        setDraftReq((p) => ({
                          ...p,
                          [r.id]: { ...p[r.id], assignedTo: e.target.value },
                        }))
                      }
                      placeholder="Assigned employee"
                      className="rounded-lg border border-[#D6D2C9] bg-[#FAF9F6] px-3 py-2 text-xs"
                    />
                    <input
                      value={draftReq[r.id]?.resolutionDetails ?? ''}
                      onChange={(e) =>
                        setDraftReq((p) => ({
                          ...p,
                          [r.id]: { ...p[r.id], resolutionDetails: e.target.value },
                        }))
                      }
                      placeholder="Resolution notes"
                      className="rounded-lg border border-[#D6D2C9] bg-[#FAF9F6] px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={savingId === r.id}
                      onClick={() => handleUpdateRequest(r.id)}
                      className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-medium text-white"
                    >
                      {savingId === r.id ? 'Saving...' : 'Update'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'retention' && (
            <div className="overflow-x-auto rounded-xl border border-[#E5E2DA] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E5E2DA] bg-[#FAF9F6] font-mono text-[10px] uppercase text-[#8A867E]">
                  <tr>
                    <th className="px-4 py-2.5">Data Category</th>
                    <th className="px-4 py-2.5">Retention (Days)</th>
                    <th className="px-4 py-2.5">Auto Purge</th>
                    <th className="px-4 py-2.5">Legal Basis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F0EA]">
                  {(overview?.retention || []).map((ret) => (
                    <tr key={ret.id}>
                      <td className="px-4 py-2.5 font-medium capitalize">
                        {String(ret.data_category).replace(/_/g, ' ')}
                      </td>
                      <td className="px-4 py-2.5 font-mono">{ret.retention_days}</td>
                      <td className="px-4 py-2.5">Disabled (Manual Approval Required)</td>
                      <td className="px-4 py-2.5 text-[#57544F]">{ret.legal_basis}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'grievances' && (
            <div className="space-y-3">
              {(overview?.grievances || []).map((g) => (
                <div key={g.id} className="rounded-xl border border-[#E5E2DA] bg-white p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold">
                      {g.reference_number} · {g.category} ({g.priority})
                    </span>
                    <select
                      value={g.status}
                      onChange={(e) => handleUpdateGrievance(g.id, e.target.value)}
                      className="rounded-lg border border-[#D6D2C9] px-2.5 py-1 text-xs"
                    >
                      {['submitted', 'under_review', 'in_progress', 'resolved', 'closed'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-xs text-[#57544F]">{g.description}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'breaches' && (
            <div className="space-y-4">
              <form
                onSubmit={handleCreateBreach}
                className="grid grid-cols-1 gap-3 rounded-xl border border-[#E5E2DA] bg-white p-4 sm:grid-cols-4"
              >
                <input
                  value={breachTitle}
                  onChange={(e) => setBreachTitle(e.target.value)}
                  placeholder="Incident title *"
                  className="rounded-lg border border-[#D6D2C9] px-3 py-2 text-xs"
                />
                <select
                  value={breachSeverity}
                  onChange={(e) => setBreachSeverity(e.target.value)}
                  className="rounded-lg border border-[#D6D2C9] px-3 py-2 text-xs"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
                <input
                  value={breachImpact}
                  onChange={(e) => setBreachImpact(e.target.value)}
                  placeholder="Impact assessment"
                  className="rounded-lg border border-[#D6D2C9] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-medium text-white"
                >
                  Log Incident
                </button>
              </form>
              <div className="space-y-2">
                {(overview?.breaches || []).map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl border border-[#E5E2DA] bg-white px-4 py-3 text-xs"
                  >
                    <div className="font-semibold">
                      {b.incident_ref} — {b.title} ({b.severity})
                    </div>
                    <div className="mt-1 text-[#57544F]">{b.impact_assessment}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="max-w-xl space-y-4 rounded-xl border border-[#E5E2DA] bg-white p-5"
            >
              <div>
                <label className="mb-1 block text-xs font-medium">Privacy Contact Email</label>
                <input
                  value={companyEmail}
                  onChange={(e) => setCompanyEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#D6D2C9] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Responsible Privacy / Grievance Officer
                </label>
                <input
                  value={dpoName}
                  onChange={(e) => setDpoName(e.target.value)}
                  className="w-full rounded-lg border border-[#D6D2C9] px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#1B4332] px-5 py-2 text-xs font-medium text-white"
              >
                Save Compliance Settings
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
