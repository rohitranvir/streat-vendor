import { useState } from 'react';
import api from '../lib/api';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Phone, Lock, ArrowRight, AlertCircle, CheckCircle, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  // ── All logic untouched ────────────────────────────────────────────────────
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const validatePhone = (value) => {
    const cleanPhone = value.replace(/\D/g, '');
    if (!value) { setPhoneError('Phone number is required'); return false; }
    if (cleanPhone.length < 10) { setPhoneError('Phone number must be at least 10 digits'); return false; }
    setPhoneError('');
    return true;
  };

  const validatePassword = (value) => {
    if (!value) { setPasswordError('Password is required'); return false; }
    if (value.length < 6) { setPasswordError('Password must be at least 6 characters'); return false; }
    setPasswordError('');
    return true;
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    setPhone(value);
    if (value) validatePhone(value);
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    if (value) validatePassword(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const isPhoneValid = validatePhone(phone);
    const isPasswordValid = validatePassword(password);
    if (!isPhoneValid || !isPasswordValid) return;
    setLoading(true);
    const payload = { phone: phone.trim(), password: password.trim() };
    try {
      await login(payload.phone, payload.password);
      navigate('/dashboard');
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Login failed. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };
  // ──────────────────────────────────────────────────────────────────────────

  const perks = [
    'Zero Commission Forever',
    'Setup in 2 Minutes',
    'Accept UPI Instantly',
  ];

  return (
    <div className="min-h-screen flex bg-background page-enter">

      {/* ── LEFT PANEL (desktop) ─────────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden items-center justify-center p-12"
        style={{ background: 'linear-gradient(145deg, #0F4C75 0%, #09314E 100%)' }}
      >
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #FF6B35, transparent)' }} />
        <div className="absolute bottom-0 left-0 w-60 h-60 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #FFB347, transparent)' }} />
        {/* Dot grid */}
        <div className="absolute inset-0 opacity-[0.05]"
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />

        <div className="relative z-10 max-w-sm">
          {/* Logo */}
          <div className="flex items-center gap-2.5 mb-12">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-glow"
              style={{ background: 'linear-gradient(135deg,#FF6B35,#E55A2B)' }}>
              <ShoppingBag size={20} className="text-white" />
            </div>
            <span className="font-heading text-xl font-bold text-white">
              VendorConnect <span className="text-primary-400">India</span>
            </span>
          </div>

          <h1 className="font-heading text-4xl font-black text-white mb-4 leading-tight">
            Welcome back,<br />
            <span className="text-primary-400">Vendor!</span>
          </h1>
          <p className="text-navy-200 text-base mb-10 leading-relaxed">
            Sign in to manage your digital shop, update your menu, and connect with customers.
          </p>

          <div className="space-y-4">
            {perks.map((perk) => (
              <div key={perk} className="flex items-center gap-3 bg-white/8 border border-white/10 rounded-xl px-4 py-3.5">
                <div className="w-6 h-6 rounded-full bg-green-500/20 border border-green-400/30 flex items-center justify-center flex-shrink-0">
                  <CheckCircle size={14} className="text-green-400" />
                </div>
                <span className="text-white font-medium text-sm">{perk}</span>
              </div>
            ))}
          </div>

          <p className="text-navy-400 text-xs mt-12">
            © 2025 VendorConnect India · Made for Bharat 🇮🇳
          </p>
        </div>
      </div>

      {/* ── RIGHT PANEL / MOBILE FULL ─────────────────────────────────────── */}
      <div className="w-full lg:w-[55%] flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#FF6B35,#E55A2B)' }}>
              <ShoppingBag size={15} className="text-white" />
            </div>
            <span className="font-heading font-bold text-navy-500">
              VendorConnect <span className="text-primary-500">India</span>
            </span>
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl shadow-card border border-border p-8 sm:p-10">
            <div className="mb-8">
              <h2 className="font-heading text-3xl font-black text-navy-500 mb-1.5">Sign In</h2>
              <p className="text-text-secondary text-sm">Enter your credentials to access your shop dashboard</p>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3.5 rounded-xl animate-fade-in">
                <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Phone */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Phone size={17} className={phoneError ? 'text-red-400' : phone ? 'text-primary-500' : 'text-text-muted'} />
                  </div>
                  <input
                    type="tel"
                    id="phone"
                    required
                    placeholder="10-digit mobile number"
                    className={`w-full pl-11 pr-4 py-3.5 border-2 rounded-xl text-sm font-medium transition-all duration-200 outline-none bg-white ${
                      phoneError
                        ? 'border-red-300 bg-red-50/50 focus:border-red-400'
                        : 'border-border focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15'
                    }`}
                    value={phone}
                    onChange={handlePhoneChange}
                    disabled={loading}
                  />
                </div>
                {phoneError && <p className="mt-1.5 text-xs font-semibold text-red-500 flex items-center gap-1"><AlertCircle size={12} />{phoneError}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock size={17} className={passwordError ? 'text-red-400' : password ? 'text-primary-500' : 'text-text-muted'} />
                  </div>
                  <input
                    type="password"
                    id="password"
                    required
                    placeholder="Your password"
                    className={`w-full pl-11 pr-4 py-3.5 border-2 rounded-xl text-sm font-medium transition-all duration-200 outline-none bg-white ${
                      passwordError
                        ? 'border-red-300 bg-red-50/50 focus:border-red-400'
                        : 'border-border focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15'
                    }`}
                    value={password}
                    onChange={handlePasswordChange}
                    disabled={loading}
                  />
                </div>
                {passwordError && <p className="mt-1.5 text-xs font-semibold text-red-500 flex items-center gap-1"><AlertCircle size={12} />{passwordError}</p>}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !!phoneError || !!passwordError}
                className="w-full mt-2 flex items-center justify-center gap-2 text-white font-heading font-bold py-4 rounded-xl transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                style={{ background: 'linear-gradient(135deg,#FF6B35,#E55A2B)', boxShadow: '0 4px 15px rgba(255,107,53,0.30)' }}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Signing In...</span>
                  </>
                ) : (
                  <><span>Sign In</span><ArrowRight size={20} /></>
                )}
              </button>
            </form>

            <div className="mt-8 text-center pt-6 border-t border-border">
              <p className="text-text-secondary text-sm">
                New vendor?{' '}
                <Link to="/register" className="text-primary-500 font-bold hover:text-primary-600 hover:underline transition-colors">
                  Create your shop for free →
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}