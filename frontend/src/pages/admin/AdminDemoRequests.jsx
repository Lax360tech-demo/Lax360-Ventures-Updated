import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Building2,
  Calendar,
  Eye,
  Mail,
  MessageSquare,
  Package,
  Phone,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { cmsStore } from '../../services/cmsStore';

const STATUSES = ['Pending', 'Contacted', 'Approved', 'Rejected', 'Completed'];

export default function AdminDemoRequests() {
  const { notify, adminEmail } = useOutletContext();
  const [requests, setRequests] = useState(() => cmsStore.getDemoRequests());
  const [apiConnected, setApiConnected] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    let active = true;
    fetch('/api/demo-requests', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('API unavailable'))))
      .then((remote) => {
        if (!active || !Array.isArray(remote)) return;
        setApiConnected(true);
        const local = cmsStore.getDemoRequests();
        const mergedMap = new Map();
        for (const item of [...remote, ...local]) {
          if (item?.referenceId && !mergedMap.has(item.referenceId)) {
            mergedMap.set(item.referenceId, item);
          }
        }
        setRequests(Array.from(mergedMap.values()));
      })
      .catch(() => {
        if (active) setApiConnected(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const reload = () => {
    const updated = cmsStore.getDemoRequests();
    setRequests(updated);
    if (selectedRequest) {
      const refreshed = updated.find((r) => r.referenceId === selectedRequest.referenceId);
      setSelectedRequest(refreshed || null);
    }
  };

  const handleStatus = async (refId, status) => {
    if (apiConnected) {
      try {
        await fetch(`/api/demo-requests/${encodeURIComponent(refId)}/status`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        });
      } catch {
        // Ignore and still update local store
      }
    }
    cmsStore.updateDemoRequestStatus(refId, status, adminEmail);
    setRequests((prev) =>
      prev.map((r) => (r.referenceId === refId ? { ...r, status } : r))
    );
    if (selectedRequest?.referenceId === refId) {
      setSelectedRequest((prev) => (prev ? { ...prev, status } : null));
    }
    notify(`Request ${refId} → ${status}`);
  };

  const handleDelete = async (refId) => {
    if (apiConnected) {
      try {
        await fetch(`/api/demo-requests/${encodeURIComponent(refId)}`, {
          method: 'DELETE',
        });
      } catch {
        // Ignore and still delete from local store
      }
    }
    cmsStore.deleteDemoRequest(refId, adminEmail);
    setRequests((prev) => prev.filter((r) => r.referenceId !== refId));
    if (selectedRequest?.referenceId === refId) setSelectedRequest(null);
    notify(`Deleted ${refId}`);
  };

  const filteredRequests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter((r) => {
      const statusMatch = statusFilter === 'All' || (r.status || 'Pending') === statusFilter;
      if (!statusMatch) return false;
      if (!q) return true;
      return (
        (r.referenceId || '').toLowerCase().includes(q) ||
        (r.fullName || '').toLowerCase().includes(q) ||
        (r.email || '').toLowerCase().includes(q) ||
        (r.mobile || '').toLowerCase().includes(q) ||
        (r.companyName || '').toLowerCase().includes(q) ||
        (r.selectedProduct || '').toLowerCase().includes(q) ||
        (r.businessType || '').toLowerCase().includes(q)
      );
    });
  }, [requests, query, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-3xl text-[#141413]">Demo Requests</h1>
          <p className="mt-1 text-xs text-[#57544F]">
            Review customer contact details, requested software, schedule preferences, and update
            request status.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10.5px] ${
              apiConnected
                ? 'bg-[#EAF1ED] text-[#1B4332]'
                : 'bg-[#FAF9F6] border border-[#E5E2DA] text-[#8A867E]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                apiConnected ? 'bg-[#1B4332]' : 'bg-[#8A867E]'
              }`}
            />
            {apiConnected ? 'Python API Connected' : 'Local Cache Mode'}
          </span>
          <span className="font-mono text-xs text-[#57544F]">
            {filteredRequests.length} of {requests.length} requests
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E5E2DA] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A867E]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by customer, mobile, email, company, or software"
            className="w-full rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] py-2 pl-10 pr-8 text-xs text-[#141413] placeholder:text-[#8A867E] focus:border-[#1B4332] focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A867E] hover:text-[#141413]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#141413] focus:border-[#1B4332] focus:outline-none"
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E5E2DA] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E2DA] bg-[#FAF9F6] font-mono text-[10px] uppercase text-[#8A867E]">
            <tr>
              <th className="px-4 py-3.5">Ref ID</th>
              <th className="px-4 py-3.5">Customer &amp; Contact</th>
              <th className="px-4 py-3.5">Requested Software</th>
              <th className="px-4 py-3.5">Schedule</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EDE6]">
            {filteredRequests.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-[#8A867E]">
                  {requests.length === 0
                    ? 'No demo requests submitted yet. Submit one from /request-demo to test.'
                    : 'No demo requests match your current search or filter.'}
                </td>
              </tr>
            ) : (
              filteredRequests.map((r) => (
                <tr key={r.referenceId} className="align-top hover:bg-[#FAF9F6]">
                  <td className="px-4 py-3.5">
                    <div className="font-mono font-medium text-[#141413]">{r.referenceId}</div>
                    {r.submittedAt && (
                      <div className="mt-0.5 font-mono text-[10px] text-[#8A867E]">
                        {new Date(r.submittedAt).toLocaleDateString()}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3.5 space-y-1">
                    <div className="font-medium text-[#141413]">{r.fullName || '—'}</div>
                    {r.companyName && (
                      <div className="flex items-center gap-1.5 text-[11px] text-[#57544F]">
                        <Building2 className="h-3 w-3 shrink-0 text-[#8A867E]" />
                        <span>{r.companyName}</span>
                      </div>
                    )}
                    {r.mobile && (
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#1B4332]">
                        <Phone className="h-3 w-3 shrink-0" />
                        <a href={`tel:${r.mobile}`} className="hover:underline">
                          {r.mobile}
                        </a>
                      </div>
                    )}
                    {r.email && (
                      <div className="flex items-center gap-1.5 text-[11px] text-[#57544F]">
                        <Mail className="h-3 w-3 shrink-0 text-[#8A867E]" />
                        <a href={`mailto:${r.email}`} className="hover:underline">
                          {r.email}
                        </a>
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3.5 space-y-1 max-w-[240px]">
                    <div className="font-medium text-[#141413]">{r.selectedProduct || '—'}</div>
                    {r.businessType && (
                      <div className="text-[11px] text-[#57544F]">{r.businessType}</div>
                    )}
                    {r.message && (
                      <p className="line-clamp-2 text-[11px] text-[#8A867E]">{r.message}</p>
                    )}
                  </td>

                  <td className="px-4 py-3.5 space-y-1">
                    <div className="font-mono text-[#141413]">{r.preferredDate || '—'}</div>
                    {r.preferredContactMethod && (
                      <div className="inline-block rounded-full bg-[#EAF1ED] px-2 py-0.5 font-mono text-[10px] text-[#1B4332]">
                        {r.preferredContactMethod}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <select
                      value={r.status || 'Pending'}
                      onChange={(e) => handleStatus(r.referenceId, e.target.value)}
                      className="rounded-lg border border-[#D6D2C9] bg-white px-2.5 py-1 text-[11px] font-medium text-[#141413]"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedRequest(r)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#141413] hover:border-[#1B4332] hover:text-[#1B4332]"
                      >
                        <Eye className="h-3 w-3" /> View
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(r.referenceId)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-[11px] text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Full Details Modal */}
      {selectedRequest && (
        <div
          onClick={() => setSelectedRequest(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl rounded-2xl border border-[#E5E2DA] bg-white p-6 sm:p-7 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedRequest(null)}
              aria-label="Close request details"
              className="absolute right-5 top-5 rounded-full border border-[#E5E2DA] bg-[#FAF9F6] p-1.5 text-[#57544F] hover:text-[#141413]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1B4332]">
              {selectedRequest.referenceId}
            </div>
            <h2 className="mt-1 font-editorial text-2xl text-[#141413]">
              {selectedRequest.fullName}
            </h2>
            <p className="mt-0.5 text-xs text-[#57544F]">
              Submitted{' '}
              {selectedRequest.submittedAt
                ? new Date(selectedRequest.submittedAt).toLocaleString()
                : 'Recently'}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A867E]">
                  <Phone className="h-3 w-3 text-[#1B4332]" /> Mobile Number
                </div>
                <div className="mt-1 text-sm font-medium text-[#141413]">
                  {selectedRequest.mobile || '—'}
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A867E]">
                  <Mail className="h-3 w-3 text-[#1B4332]" /> Email Address
                </div>
                <div className="mt-1 text-sm font-medium text-[#141413] break-all">
                  {selectedRequest.email || '—'}
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A867E]">
                  <Building2 className="h-3 w-3 text-[#1B4332]" /> Company / Business
                </div>
                <div className="mt-1 text-sm font-medium text-[#141413]">
                  {selectedRequest.companyName || '—'}
                </div>
                {selectedRequest.businessType && (
                  <div className="mt-0.5 text-[11px] text-[#57544F]">
                    {selectedRequest.businessType}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A867E]">
                  <Calendar className="h-3 w-3 text-[#1B4332]" /> Preferred Demo Schedule
                </div>
                <div className="mt-1 text-sm font-medium text-[#141413]">
                  {selectedRequest.preferredDate || '—'}
                </div>
                {selectedRequest.preferredContactMethod && (
                  <div className="mt-0.5 text-[11px] text-[#1B4332]">
                    Via {selectedRequest.preferredContactMethod}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-[#1B4332]/20 bg-[#EAF1ED]/60 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#1B4332]">
                <Package className="h-3 w-3" /> Requested Software / Service
              </div>
              <div className="mt-1 text-sm font-semibold text-[#141413]">
                {selectedRequest.selectedProduct || '—'}
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A867E]">
                <MessageSquare className="h-3 w-3 text-[#1B4332]" /> Requirements / Notes
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#262523] whitespace-pre-wrap">
                {selectedRequest.message || 'No additional notes provided.'}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#E5E2DA] pt-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-[#57544F]">Status:</span>
                <select
                  value={selectedRequest.status || 'Pending'}
                  onChange={(e) => handleStatus(selectedRequest.referenceId, e.target.value)}
                  className="rounded-lg border border-[#D6D2C9] bg-white px-3 py-1.5 text-xs font-medium text-[#141413]"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="rounded-full bg-[#1B4332] px-5 py-2 text-xs font-medium text-white hover:bg-[#122E22]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
