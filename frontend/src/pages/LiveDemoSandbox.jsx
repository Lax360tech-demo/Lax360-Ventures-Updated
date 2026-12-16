import { useState } from 'react';
import { useParams, Link, Navigate, useLocation } from 'react-router-dom';
import { Activity, ArrowLeft, CheckCircle2, Layers, Loader2, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cmsStore, useCmsVersion } from '../services/cmsStore';

/**
 * Interactive Live Demo Sandbox (`/live-demo/:id`)
 * Protected route: requires login to view the live demo environment.
 */
export default function LiveDemoSandbox() {
  const { id } = useParams();
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  useCmsVersion();
  const [activeTab, setActiveTab] = useState('overview');
  const [counter, setCounter] = useState(142);

  const demoItem = cmsStore.getFeaturedDemos().find((d) => d.id === id);
  const productItem = cmsStore.getProducts().find((p) => p.id === id);
  const item = demoItem || productItem;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-[#1B4332]">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          productName: item?.name,
        }}
      />
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF9F6] text-[#141413] px-5 text-center">
        <h1 className="font-editorial text-3xl">Demo Environment Not Found</h1>
        <p className="mt-2 text-sm text-[#57544F]">
          No live demo configuration was found for "{id}".
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Return Home
        </Link>
      </div>
    );
  }

  const features = item.highlights || item.features || [];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413]">
      <header className="border-b border-[#E5E2DA] bg-white px-5 py-3.5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF1ED] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#1B4332]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1B4332] animate-pulse" />
              Live Demo Environment
            </span>
            <h1 className="text-sm sm:text-base font-semibold text-[#141413]">{item.name}</h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/products"
              className="text-xs font-medium text-[#57544F] hover:text-[#141413]"
            >
              Browse Software Solutions
            </Link>
            <Link
              to="/request-demo"
              className="rounded-full bg-[#1B4332] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#122E22]"
            >
              Request Guided Demo
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-3 rounded-2xl border border-[#E5E2DA] bg-white p-4 space-y-1.5 h-fit">
            <div className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8A867E]">
              {item.category}
            </div>
            {['overview', 'operations', 'analytics'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`w-full rounded-xl px-3.5 py-2.5 text-left text-xs font-medium capitalize transition ${
                  activeTab === tab
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#57544F] hover:bg-[#FAF9F6] hover:text-[#141413]'
                }`}
              >
                {tab} Module
              </button>
            ))}
          </aside>

          <section className="lg:col-span-9 rounded-2xl border border-[#E5E2DA] bg-white p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0EDE6] pb-5">
              <div>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#141413] capitalize">
                  {item.name} — {activeTab}
                </h2>
                <p className="mt-1 text-xs text-[#57544F]">{item.shortDescription}</p>
              </div>
              <button
                type="button"
                onClick={() => setCounter((c) => c + 1)}
                className="inline-flex items-center gap-2 rounded-full border border-[#D6D2C9] bg-[#FAF9F6] px-4 py-2 text-xs font-medium text-[#141413] hover:border-[#141413]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Simulate Activity ({counter})</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-4">
                <div className="flex items-center gap-2 text-xs text-[#57544F]">
                  <Activity className="h-4 w-4 text-[#1B4332]" />
                  <span>Live Records</span>
                </div>
                <div className="mt-2 font-editorial text-3xl text-[#141413] tabular-nums">
                  {counter}
                </div>
              </div>
              <div className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-4">
                <div className="flex items-center gap-2 text-xs text-[#57544F]">
                  <Layers className="h-4 w-4 text-blue-600" />
                  <span>Sync Uptime</span>
                </div>
                <div className="mt-2 font-editorial text-3xl text-[#1B4332]">99.9%</div>
              </div>
              <div className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-4">
                <div className="flex items-center gap-2 text-xs text-[#57544F]">
                  <CheckCircle2 className="h-4 w-4 text-purple-600" />
                  <span>Mode</span>
                </div>
                <div className="mt-2 font-editorial text-3xl text-[#141413]">Interactive</div>
              </div>
            </div>

            {features.length > 0 && (
              <div className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-5">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1B4332]">
                  Active Capabilities
                </h3>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-[#141413]">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1B4332]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
