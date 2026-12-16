import { useEffect } from 'react';
import { Package, Globe, FolderTree, ClipboardList } from 'lucide-react';
import { cmsStore, useCmsVersion } from '../../services/cmsStore';

export default function AdminDashboard() {
  useCmsVersion();
  useEffect(() => {
    cmsStore.hydrateFromServer();
    cmsStore.hydrateLogsFromServer();
  }, []);
  const products = cmsStore.getProducts();
  const demos = cmsStore.getFeaturedDemos();
  const categories = cmsStore.getCategories();
  const requests = cmsStore.getDemoRequests();
  const logs = cmsStore.getActivityLogs();

  const cards = [
    { label: 'Total Software Products', value: products.length, icon: Package },
    { label: 'Featured Live Web Demos', value: demos.length, icon: Globe },
    { label: 'Industry Categories', value: categories.length, icon: FolderTree },
    { label: 'Demo Requests', value: requests.length, icon: ClipboardList },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-3xl text-[#141413]">Admin Dashboard</h1>
        <p className="mt-1 text-xs text-[#57544F]">
          Manage all Live Web Showcases, Software Solutions, Categories, Homepage Copy, and Demo
          Requests. Changes persist to the production database and reflect across all devices.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl border border-[#E5E2DA] bg-white p-5 shadow-[0_1px_4px_rgba(20,20,19,0.03)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#57544F]">{c.label}</span>
                <Icon className="h-4 w-4 text-[#1B4332]" />
              </div>
              <div className="mt-3 font-editorial text-4xl text-[#141413] tabular-nums">
                {c.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[#E5E2DA] bg-white p-6">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1B4332]">
          Recent Admin Activity
        </h2>
        <div className="mt-4 space-y-3">
          {logs.length === 0 ? (
            <p className="text-xs text-[#8A867E] py-6 text-center">
              No admin actions recorded yet. Add, update, or delete any item to see logs here.
            </p>
          ) : (
            logs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F0EDE6] bg-[#FAF9F6] px-4 py-3 text-xs"
              >
                <div>
                  <span className="font-mono text-[10px] font-semibold text-[#1B4332] mr-2">
                    {log.action}
                  </span>
                  <span className="font-medium text-[#141413]">{log.affectedRecord}</span>
                  {log.details && <span className="text-[#57544F] ml-2">({log.details})</span>}
                </div>
                <span className="font-mono text-[10px] text-[#8A867E]">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
