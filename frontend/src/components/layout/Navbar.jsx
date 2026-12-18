import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, LogOut, ChevronRight, ArrowUpRight, Shield } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { EASE_LUSION } from '../common/MotionPrimitives';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'Services', to: '/services' },
  { label: 'Contact Us', to: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const headerRef = useRef(null);
  const accountMenuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setAccountMenuOpen(false);
      }
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setMobileOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    setAccountMenuOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 backdrop-blur-md transition-all duration-300 ${
        scrolled
          ? 'glass-nav border-b border-[#E5E2DA]/90 shadow-[0_1px_12px_rgba(20,20,19,0.04)]'
          : 'bg-[#FAF9F6]/90 border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <div className="flex flex-1 items-center justify-start">
          <Link to="/" className="focus:outline-none" onClick={() => setMobileOpen(false)}>
            <BrandLogo />
          </Link>
        </div>

        <nav className="hidden md:flex items-center justify-center gap-8" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-[14px] font-medium tracking-[-0.01em] transition-colors ${
                  isActive ? 'text-[#141413]' : 'text-[#57544F] hover:text-[#141413]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      transition={{ duration: 0.35, ease: EASE_LUSION }}
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#1B4332]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex flex-1 items-center justify-end gap-3">
          {isAuthenticated ? (
            <div ref={accountMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-full border border-[#E5E2DA] bg-white px-3.5 py-2 text-[13px] font-medium text-[#141413] transition hover:border-[#1B4332]/40"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1B4332] text-[10px] font-semibold text-white uppercase">
                  {user?.fullName?.charAt(0) || 'U'}
                </span>
                <span className="max-w-[120px] truncate capitalize">{user?.fullName}</span>
              </button>

              <AnimatePresence>
                {accountMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.2, ease: EASE_LUSION }}
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-[#E5E2DA] bg-white p-2 shadow-lg"
                  >
                    <div className="px-3 py-2 border-b border-[#F2F0EA]">
                      <p className="text-xs font-medium text-[#141413] truncate capitalize">
                        {user?.fullName}
                      </p>
                      <p className="text-[11px] text-[#8A867E] truncate">{user?.email}</p>
                    </div>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountMenuOpen(false)}
                        className="mt-1 flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium text-[#1B4332] hover:bg-[#EAF1ED]"
                      >
                        <span className="flex items-center gap-1.5">
                          <Shield className="w-3.5 h-3.5" />
                          Admin Panel
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                    <Link
                      to="/privacy-settings"
                      onClick={() => setAccountMenuOpen(false)}
                      className="mt-1 flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium text-[#141413] hover:bg-[#FAF9F6]"
                    >
                      <span className="flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-[#1B4332]" />
                        Privacy Centre
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-red-700 hover:bg-red-50/70"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DA] bg-white px-4 py-2 text-[13px] font-medium text-[#141413] transition hover:border-[#141413]/30"
            >
              <User className="h-3.5 w-3.5 text-[#57544F]" />
              <span>Login</span>
            </Link>
          )}

          <Link
            to="/request-demo"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-4 py-2 text-[13px] font-medium text-white transition hover:bg-[#122E22]"
          >
            <span>Request Demo</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex md:hidden items-center justify-center rounded-lg border border-[#E5E2DA] bg-white p-2 text-[#141413]"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: EASE_LUSION }}
            className="md:hidden overflow-hidden border-t border-[#E5E2DA] bg-[#FAF9F6]"
          >
            <div className="space-y-1 px-5 py-5">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2.5 text-[15px] font-medium ${
                      isActive
                        ? 'bg-[#EAF1ED] text-[#1B4332]'
                        : 'text-[#141413] hover:bg-[#F2F0EA]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <div className="pt-4 mt-3 border-t border-[#E5E2DA] flex flex-col gap-2.5">
                {isAuthenticated ? (
                  <>
                    <div className="px-3 py-1.5 text-xs text-[#57544F]">
                      Signed in as <span className="font-medium text-[#141413]">{user?.email}</span>
                    </div>
                    <Link
                      to="/privacy-settings"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center gap-2 rounded-full border border-[#E5E2DA] bg-white px-4 py-2.5 text-sm font-medium text-[#141413]"
                    >
                      <Shield className="h-4 w-4 text-[#1B4332]" />
                      Privacy Centre
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center justify-center gap-2 rounded-full border border-[#E5E2DA] bg-white px-4 py-2.5 text-sm font-medium text-red-700"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-full border border-[#E5E2DA] bg-white px-4 py-2.5 text-sm font-medium text-[#141413]"
                  >
                    <User className="h-4 w-4" />
                    Login / Account
                  </Link>
                )}

                <Link
                  to="/request-demo"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full bg-[#1B4332] px-4 py-2.5 text-sm font-medium text-white"
                >
                  Request Software Demo
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
