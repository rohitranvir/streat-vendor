import { useState } from 'react';
import api from '../lib/api';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, ArrowRight, AlertCircle, CheckCircle, Store, User, Phone, Lock, Tag, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// ── Password strength (untouched) ────────────────────────────────────────────
const getPasswordStrength = (password) => {
  let strength = 0;
  if (password.length >= 6) strength++;
  if (password.length >= 12) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[^a-zA-Z0-9]/.test(password)) strength++;
  return strength;
};

const getPasswordStrengthColor = (strength) => {
  if (strength < 2) return 'bg-red-500';
  if (strength < 3) return 'bg-yellow-500';
  if (strength < 4) return 'bg-blue-500';
  return 'bg-green-500';
};

const getPasswordStrengthLabel = (strength) => {
  if (strength < 2) return { text: 'Weak', color: 'text-red-500' };
  if (strength === 2) return { text: 'Fair', color: 'text-yellow-600' };
  if (strength === 3) return { text: 'Good', color: 'text-blue-600' };
  return { text: 'Strong', color: 'text-green-600' };
};

export default function RegisterPage() {
  // ── All logic untouched ────────────────────────────────────────────────────
  const [formData, setFormData] = useState({
    name: '',
    ownerName: '',
    phone: '',
    password: '',
    category: 'Food & Beverages',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const navigate = useNavigate();
  const { register } = useAuth();

  const validateField = (field, value) => {
    const errors = { ...fieldErrors };
    switch (field) {
      case 'name':
        if (!value.trim()) { errors.name = 'Shop name is required'; }
        else if (value.trim().length < 2) { errors.name = 'Shop name must be at least 2 characters'; }
        else { delete errors.name; }
        break;
      case 'ownerName':
        if (!value.trim()) { errors.ownerName = 'Owner name is required'; }
        else if (value.trim().length < 2) { errors.ownerName = 'Owner name must be at least 2 characters'; }
        else { delete errors.ownerName; }
        break;
      case 'phone':
        const cleanPhone = value.replace(/\D/g, '');
        if (!value) { errors.phone = 'Phone number is required'; }
        else if (cleanPhone.length < 10) { errors.phone = 'Phone number must be at least 10 digits'; }
        else { delete errors.phone; }
        break;
      case 'password':
        if (!value) { errors.password = 'Password is required'; }
        else if (value.length < 6) { errors.password = 'Password must be at least 6 characters'; }
        else { delete errors.password; }
        break;
      default:
        break;
    }
    setFieldErrors(errors);
    return !errors[field];
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    validateField(field, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const fieldsToValidate = ['name', 'ownerName', 'phone', 'password'];
    let isValid = true;
    fieldsToValidate.forEach((field) => {
      if (!validateField(field, formData[field])) isValid = false;
    });
    if (!isValid) return;
    setLoading(true);
    const payload = {
      name: formData.name.trim(),
      ownerName: formData.ownerName.trim(),
      phone: formData.phone.trim(),
      password: formData.password.trim(),
      category: formData.category || 'Food & Beverages',
    };
    try {
      await register(payload);
      navigate('/dashboard');
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Registration failed. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = getPasswordStrength(formData.password);
  const passwordStrengthColor = getPasswordStrengthColor(passwordStrength);
  const strengthLabel = getPasswordStrengthLabel(passwordStrength);
  // ──────────────────────────────────────────────────────────────────────────

  const perks = [
    { title: '100% Free Access', desc: 'No hidden charges, zero commission on sales.' },
    { title: 'Digital Menu & QR', desc: 'Upload photos and generate your shop QR code.' },
    { title: 'Live Map Visibility', desc: 'Pin your live location and get discovered.' },
  ];

  const inputClass = (field) =>
    `w-full pl-11 pr-4 py-3.5 border-2 rounded-xl text-sm font-medium transition-all duration-200 outline-none bg-white ${
      fieldErrors[field]
        ? 'border-red-300 bg-red-50/50 focus:border-red-400'
        : 'border-border focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15'
    }`;

  return (
    <div className="min-h-screen flex bg-background page-enter">

      {/* ── LEFT PANEL (desktop) ─────────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[42%] relative overflow-hidden items-center justify-center p-12"
        style={{ background: 'linear-gradient(145deg, #FF6B35 0%, #CC4A20 100%)' }}
      >
        {/* Decorative */}
        <div className="absolute top-0 left-0 w-80 h-80 rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #fff, transparent)' }} />
        <div className="absolute bottom-0 right-0 w-60 h-60 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #0F4C75, transparent)' }} />
        <div className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />

        <div className="relative z-10 max-w-sm">
          <div className="flex items-center gap-2.5 mb-12">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center border border-white/30">
              <ShoppingBag size={20} className="text-white" />
            </div>
            <span className="font-heading text-xl font-bold text-white">VendorConnect India</span>
          </div>

          <h1 className="font-heading text-4xl font-black text-white mb-4 leading-tight">
            Start Your<br />Digital Journey 🚀
          </h1>
          <p className="text-orange-100 text-base mb-10 leading-relaxed">
            Setup your free digital shop and let customers find you on the map instantly.
          </p>

          <div className="space-y-4">
            {perks.map((perk) => (
              <div key={perk.title} className="flex items-start gap-3 bg-white/12 border border-white/20 rounded-xl px-4 py-4 backdrop-blur-sm">
                <div className="w-6 h-6 rounded-full bg-white/20 border border-white/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle size={14} className="text-white" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">{perk.title}</p>
                  <p className="text-orange-100 text-xs mt-0.5 leading-relaxed">{perk.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL / MOBILE FULL ─────────────────────────────────────── */}
      <div className="w-full lg:w-[58%] flex items-start justify-center px-6 py-10 sm:px-12 overflow-y-auto">
        <div className="w-full max-w-lg">

          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-6 lg:hidden">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#FF6B35,#E55A2B)' }}>
              <ShoppingBag size={15} className="text-white" />
            </div>
            <span className="font-heading font-bold text-navy-500">VendorConnect <span className="text-primary-500">India</span></span>
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl shadow-card border border-border p-8 sm:p-10">
            <div className="mb-8">
              <h2 className="font-heading text-3xl font-black text-navy-500 mb-1.5">Create Your Shop</h2>
              <p className="text-text-secondary text-sm">Register your business in 60 seconds — completely free</p>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3.5 rounded-xl animate-fade-in">
                <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Shop Name + Owner Name row */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-2">Shop Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Store size={17} className={fieldErrors.name ? 'text-red-400' : formData.name ? 'text-primary-500' : 'text-text-muted'} />
                    </div>
                    <input
                      type="text" id="name" required
                      placeholder="e.g. Ramesh Chaat"
                      className={inputClass('name')}
                      value={formData.name}
                      onChange={handleChange('name')}
                      disabled={loading}
                    />
                  </div>
                  {fieldErrors.name && <p className="mt-1.5 text-xs font-semibold text-red-500 flex items-center gap-1"><AlertCircle size={12} />{fieldErrors.name}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-2">Owner Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User size={17} className={fieldErrors.ownerName ? 'text-red-400' : formData.ownerName ? 'text-primary-500' : 'text-text-muted'} />
                    </div>
                    <input
                      type="text" id="ownerName" required
                      placeholder="Full name"
                      className={inputClass('ownerName')}
                      value={formData.ownerName}
                      onChange={handleChange('ownerName')}
                      disabled={loading}
                    />
                  </div>
                  {fieldErrors.ownerName && <p className="mt-1.5 text-xs font-semibold text-red-500 flex items-center gap-1"><AlertCircle size={12} />{fieldErrors.ownerName}</p>}
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-2">Phone Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Phone size={17} className={fieldErrors.phone ? 'text-red-400' : formData.phone ? 'text-primary-500' : 'text-text-muted'} />
                  </div>
                  <input
                    type="tel" id="phone" required
                    placeholder="10-digit mobile number"
                    className={inputClass('phone')}
                    value={formData.phone}
                    onChange={handleChange('phone')}
                    disabled={loading}
                  />
                </div>
                {fieldErrors.phone && <p className="mt-1.5 text-xs font-semibold text-red-500 flex items-center gap-1"><AlertCircle size={12} />{fieldErrors.phone}</p>}
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-2">Business Category</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                    <Tag size={17} className="text-primary-500" />
                  </div>
                  <select
                    id="category"
                    className="w-full pl-11 pr-10 py-3.5 border-2 border-border rounded-xl text-sm font-medium transition-all duration-200 outline-none bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15 appearance-none text-text-primary"
                    value={formData.category}
                    onChange={handleChange('category')}
                    disabled={loading}
                  >
                    <option value="Food & Beverages">🍛 Food & Beverages</option>
                    <option value="Fresh Vegetables">🥬 Fresh Vegetables</option>
                    <option value="Agriculture & Grains">🌾 Agriculture & Grains</option>
                    <option value="Clothes & Textiles">👕 Clothes & Textiles</option>
                    <option value="Electronics & Mobile">📱 Electronics & Mobile</option>
                    <option value="Home & Kitchen">🏠 Home & Kitchen</option>
                    <option value="Beauty & Personal Care">💄 Beauty & Personal Care</option>
                    <option value="Books & Stationery">📚 Books & Stationery</option>
                    <option value="Toys & Games">🧸 Toys & Games</option>
                    <option value="Jewellery & Accessories">💎 Jewellery & Accessories</option>
                    <option value="Hardware & Tools">🔧 Hardware & Tools</option>
                    <option value="Herbs & Ayurveda">🌿 Herbs & Ayurveda</option>
                    <option value="Dairy Products">🐄 Dairy Products</option>
                    <option value="Bakery & Sweets">🍰 Bakery & Sweets</option>
                    <option value="Art & Handicrafts">🎨 Art & Handicrafts</option>
                    <option value="General Store">🛒 General Store</option>
                    <option value="Auto Parts">🚗 Auto Parts</option>
                    <option value="Flowers & Plants">🌺 Flowers & Plants</option>
                    <option value="Footwear">👟 Footwear</option>
                    <option value="Music & Instruments">🎵 Music & Instruments</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-2">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock size={17} className={fieldErrors.password ? 'text-red-400' : formData.password ? 'text-primary-500' : 'text-text-muted'} />
                  </div>
                  <input
                    type="password" id="password" required
                    placeholder="Create a strong password"
                    className={inputClass('password')}
                    value={formData.password}
                    onChange={handleChange('password')}
                    disabled={loading}
                  />
                </div>
                {fieldErrors.password && <p className="mt-1.5 text-xs font-semibold text-red-500 flex items-center gap-1"><AlertCircle size={12} />{fieldErrors.password}</p>}

                {/* Password strength */}
                {formData.password && (
                  <div className="mt-2.5 px-1">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${passwordStrengthColor} rounded-full transition-all duration-400`}
                          style={{ width: `${(passwordStrength / 5) * 100}%` }}
                        />
                      </div>
                      <span className={`text-xs font-bold ${strengthLabel.color}`}>{strengthLabel.text}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || Object.keys(fieldErrors).length > 0}
                className="w-full mt-2 flex items-center justify-center gap-2 text-white font-heading font-bold py-4 rounded-xl transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                style={{ background: 'linear-gradient(135deg,#FF6B35,#E55A2B)', boxShadow: '0 4px 15px rgba(255,107,53,0.30)' }}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Creating Shop...</span>
                  </>
                ) : (
                  <><span>Create Free Shop</span><ArrowRight size={20} /></>
                )}
              </button>
            </form>

            <div className="mt-8 text-center pt-6 border-t border-border">
              <p className="text-text-secondary text-sm">
                Already registered?{' '}
                <Link to="/login" className="text-primary-500 font-bold hover:text-primary-600 hover:underline transition-colors">
                  Login here →
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}