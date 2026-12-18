import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Globe,
  Package,
  FolderTree,
  LayoutTemplate,
  ClipboardList,
  History,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Live Web Showcases', to: '/admin/demos', icon: Globe },
  { label: 'Software Products', to: '/admin/software', icon: Package },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Homepage Content', to: '/admin/homepage', icon: LayoutTemplate },
  { label: 'Demo Requests', to: '/admin/requests', icon: ClipboardList },
  { label: 'Privacy & Compliance', to: '/admin/privacy', icon: ShieldCheck },
  { label: 'Activity Logs', to: '/admin/logs', icon: History },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3200);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413] flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-[#E5E2DA] bg-white transition-all duration-300 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E5E2DA] px-4">
          {!collapsed && (
            <Link to="/admin">
              <BrandLogo showSub={false} />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
            className="rounded-lg border border-[#E5E2DA] bg-[#FAF9F6] p-1.5 text-[#57544F] hover:text-[#141413]"
          >
            <ChevronLeft
              className={`h-4 w-4 transition-transform ${collapsed ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
                    isActive
                      ? 'bg-[#1B4332] text-white'
                      : 'text-[#57544F] hover:bg-[#FAF9F6] hover:text-[#141413]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#E5E2DA] p-3 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs text-[#57544F] hover:bg-[#FAF9F6] hover:text-[#141413]"
          >
            <ArrowUpRight className="h-4 w-4 shrink-0" />
            {!collapsed && <span>View Public Site</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs text-red-700 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5E2DA] bg-white/90 px-5 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              className="lg:hidden rounded-lg border border-[#E5E2DA] bg-[#FAF9F6] p-2 text-[#141413]"
              aria-label="Toggle admin menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1B4332]">
              LAX360 Admin Panel (Frontend CMS)
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="hidden sm:inline text-[#57544F]">{user?.email}</span>
            <span className="rounded-full bg-[#EAF1ED] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[#1B4332]">
              {user?.role === 'super_admin' ? 'Super Admin' : 'Admin'}
            </span>
          </div>
        </header>

        {mobileOpen && (
          <div className="lg:hidden border-b border-[#E5E2DA] bg-white p-3 space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium ${
                      isActive ? 'bg-[#1B4332] text-white' : 'text-[#57544F] hover:bg-[#FAF9F6]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs text-red-700"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-[#E5E2DA] bg-white px-4 py-3 text-xs text-[#141413] shadow-lg">
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 text-red-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-[#1B4332]" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 overflow-x-hidden">
          <Outlet context={{ notify, adminEmail: user?.email }} />
        </main>
      </div>
    </div>
  );
}
