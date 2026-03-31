import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, MapPin, LayoutDashboard, LogIn, UserPlus, LogOut, ShoppingBag } from 'lucide-react';

export default function Navbar() {
  // ── Logic untouched ────────────────────────────────────────────────────────
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };
  // ──────────────────────────────────────────────────────────────────────────

  // ── UI-only state: scroll shadow + mobile drawer ───────────────────────────
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path;
  // ──────────────────────────────────────────────────────────────────────────

  const isHome = location.pathname === '/';
  const transparentMode = isHome && !scrolled && !mobileOpen;

  return (
    <>
      {/* ── Main nav bar ── */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          transparentMode
            ? 'bg-transparent shadow-none border-transparent'
            : 'bg-white shadow-soft border-b border-neutral-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

          {/* ── Logo ── */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
            <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center shadow-soft group-hover:shadow-glow transition-all duration-200 group-hover:scale-105">
              <ShoppingBag size={15} className="text-white" />
            </div>
            <span className="font-heading text-[17px] font-bold tracking-tight">
              <span className={transparentMode ? 'text-white' : 'text-secondary-500'}>VendorConnect</span>
              <span className="text-primary-500"> India</span>
            </span>
          </Link>

          {/* ── Desktop links ── */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              to="/map"
              className={`flex items-center gap-1.5 text-sm font-semibold transition-colors duration-200 ${
                isActive('/map')
                  ? 'text-primary-500'
                  : transparentMode ? 'text-white/90 hover:text-white' : 'text-neutral-600 hover:text-secondary-500'
              }`}
            >
              <MapPin size={15} />
              Find Vendors
            </Link>

            {token ? (
              <>
                <Link
                  to="/dashboard"
                  className={`flex items-center gap-1.5 text-sm font-semibold transition-colors duration-200 ${
                    isActive('/dashboard')
                      ? 'text-primary-500'
                      : transparentMode ? 'text-white/90 hover:text-white' : 'text-neutral-600 hover:text-secondary-500'
                  }`}
                >
                  <LayoutDashboard size={15} />
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className={`flex items-center gap-1.5 text-sm font-semibold border px-4 py-2 rounded-lg transition-all duration-200 active:scale-95 ${
                    transparentMode
                      ? 'text-white border-white/30 hover:bg-white/10 hover:border-white/50'
                      : 'text-neutral-600 border-neutral-200 hover:text-red-500 hover:border-red-200 hover:bg-red-50'
                  }`}
                >
                  <LogOut size={15} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`flex items-center gap-1.5 text-sm font-semibold transition-colors duration-200 ${
                    transparentMode ? 'text-white/90 hover:text-white' : 'text-neutral-600 hover:text-secondary-500'
                  }`}
                >
                  <LogIn size={15} />
                  Login
                </Link>
                <Link
                  to="/register"
                  className="flex items-center gap-1.5 text-sm font-semibold bg-primary-500 text-white px-5 py-2.5 rounded-lg hover:bg-primary-600 hover:shadow-brand-sm active:scale-95 transition-all duration-200"
                >
                  <UserPlus size={15} />
                  Register Free
                </Link>
              </>
            )}
          </div>

          {/* ── Mobile hamburger ── */}
          <button
            className={`md:hidden p-2 rounded-lg transition-colors ${
              transparentMode
                ? 'text-white hover:bg-white/10'
                : 'text-neutral-600 hover:text-secondary-500 hover:bg-neutral-50'
            }`}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* ── Mobile overlay ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/25 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Mobile slide drawer (always white) ── */}
      <div
        className={`fixed top-0 right-0 bottom-0 z-50 w-[280px] bg-white shadow-modal flex flex-col transform transition-transform duration-300 ease-out md:hidden ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-neutral-100">
          <Link to="/" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
            <div className="w-7 h-7 rounded-md bg-primary-500 flex items-center justify-center">
              <ShoppingBag size={13} className="text-white" />
            </div>
            <span className="font-heading text-sm font-bold">
              <span className="text-secondary-500">VendorConnect</span>
              <span className="text-primary-500"> India</span>
            </span>
          </Link>
          <button
            className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-50 transition-colors"
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {/* Drawer links */}
        <div className="flex-1 px-4 py-5 flex flex-col gap-1">
          <Link
            to="/map"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-colors ${
              isActive('/map')
                ? 'bg-primary-50 text-primary-500'
                : 'text-neutral-600 hover:bg-neutral-50 hover:text-secondary-500'
            }`}
          >
            <MapPin size={17} />
            Find Vendors
          </Link>

          {token ? (
            <>
              <Link
                to="/dashboard"
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-colors ${
                  isActive('/dashboard')
                    ? 'bg-primary-50 text-primary-500'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-secondary-500'
                }`}
              >
                <LayoutDashboard size={17} />
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-red-500 hover:bg-red-50 transition-colors text-left"
              >
                <LogOut size={17} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-neutral-600 hover:bg-neutral-50 hover:text-secondary-500 transition-colors"
              >
                <LogIn size={17} />
                Login
              </Link>
              <Link
                to="/register"
                className="flex items-center justify-center gap-2 mt-3 py-3.5 rounded-xl font-semibold text-sm bg-primary-500 text-white hover:bg-primary-600 transition-colors shadow-brand-sm"
              >
                <UserPlus size={17} />
                Create Shop — Free
              </Link>
            </>
          )}
        </div>

        {/* Drawer footer */}
        <div className="px-6 py-5 border-t border-neutral-100">
          <p className="text-neutral-400 text-xs">VendorConnect India · v2.0</p>
        </div>
      </div>

      {/* ── Height spacer (only when NOT transparent on home) ── */}
      {!isHome && <div className="h-16" />}
    </>
  );
}