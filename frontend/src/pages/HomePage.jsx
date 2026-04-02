import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin, ShoppingBag, Languages, QrCode,
  ArrowRight, Star, CheckCircle, Zap, Shield,
  ChevronDown
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../lib/api';

export default function HomePage() {
  // ── Logic untouched ────────────────────────────────────────────────────────
  const features = [
    { icon: <MapPin />, title: "Live Map", desc: "Customers find you nearby instantly." },
    { icon: <Languages />, title: "Multilingual", desc: "Use the app in your local language." },
    { icon: <QrCode />, title: "UPI Ready", desc: "Auto-generate your business QR code." },
    { icon: <ShoppingBag />, title: "Digital Menu", desc: "Showcase your food with photos." }
  ];
  // ──────────────────────────────────────────────────────────────────────────

  // ──────────────────────────────────────────────────────────────────────────

  const navigate = useNavigate();

  // ── Hero: real vendor rotation (UI-only, additive) ────────────────────────
  const [heroVendors, setHeroVendors] = useState([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroVisible, setHeroVisible] = useState(true);
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => console.log('Location denied')
      );
    }
  }, []);

  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    if (!lat1 || !lat2) return null;
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a =
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) *
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const d = R * c;
    return d < 1 ? `${Math.round(d * 1000)}m away` : `${d.toFixed(1)}km away`;
  };

  useEffect(() => {
    const fetchHeroVendors = async () => {
      try {
        const res = await api.get('/api/vendors?isOpen=true');
        const list = res.data?.data?.vendors || [];
        if (list.length > 0) setHeroVendors(list);
      } catch {
        // silent — fallback skeleton shown
      }
    };
    fetchHeroVendors();
  }, []);

  useEffect(() => {
    if (heroVendors.length <= 1) return;
    const interval = setInterval(() => {
      setHeroVisible(false);
      setTimeout(() => {
        setHeroIndex(prev => (prev + 1) % heroVendors.length);
        setHeroVisible(true);
      }, 600);
    }, 5000);
    return () => clearInterval(interval);
  }, [heroVendors]);

  const currentVendor = heroVendors[heroIndex] || null;
  const distance = userLocation && currentVendor
    ? calculateDistance(
        userLocation.lat, userLocation.lng,
        currentVendor.latitude, currentVendor.longitude
      )
    : null;

  const getCategoryEmoji = (category) => {
    const map = {
      'Food & Beverages': '🍛',
      'Fresh Vegetables': '🥬',
      'Agriculture & Grains': '🌾',
      'Clothes & Textiles': '👕',
      'Electronics & Mobile': '📱',
      'Home & Kitchen': '🏠',
      'Beauty & Personal Care': '💄',
      'Books & Stationery': '📚',
      'Toys & Games': '🧸',
      'Jewellery & Accessories': '💎',
      'Hardware & Tools': '🔧',
      'Herbs & Ayurveda': '🌿',
      'Dairy Products': '🐄',
      'Bakery & Sweets': '🍰',
      'Art & Handicrafts': '🎨',
      'General Store': '🛒',
      'Auto Parts': '🚗',
      'Flowers & Plants': '🌺',
      'Footwear': '👟',
      'Music & Instruments': '🎵',
      'Food': '🍛',
      'Clothes': '👕',
      'Electronics': '📱',
    };
    return map[category] || '🏪';
  };

  const heroTotal = (currentVendor?.menu || currentVendor?.menuItems || []).slice(0, 2).reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  // ──────────────────────────────────────────────────────────────────────────

  const steps = [
    {
      num: '01',
      title: 'Create Your Shop',
      desc: 'Register in 60 seconds. No documents needed.',
      icon: '🏪',
    },
    {
      num: '02',
      title: 'Add Your Products',
      desc: 'Upload photos, set prices, go live instantly.',
      icon: '📸',
    },
    {
      num: '03',
      title: 'Start Earning',
      desc: 'Customers find you on the map and order directly.',
      icon: '💰',
    },
  ];

  const stats = [
    { number: '500+', label: 'Active Vendors' },
    { number: '10,000+', label: 'Happy Customers' },
    { number: '50+', label: 'Cities Covered' },
  ];

  const extraFeatures = [
    { icon: '💳', title: 'UPI Payments', desc: 'Accept GPay, PhonePe, Paytm instantly.' },
    { icon: '📍', title: 'Live Map', desc: 'Customers find your exact location on the map.' },
    { icon: '⭐', title: 'Customer Reviews', desc: 'Build trust with verified ratings.' },
    { icon: '📋', title: 'Digital Menu', desc: 'Beautiful photo menu for every item.' },
    { icon: '⚡', title: 'Quick Setup', desc: 'Go live in under 2 minutes, no tech skills.' },
    { icon: '🎁', title: 'Free Forever', desc: 'Zero fees, zero commission, no hidden charges.' },
  ];

  return (
    <div className="overflow-x-hidden font-body bg-white">
      
      {/* SECTION 1 — HERO (Zomato style dark hero) */}
      <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-neutral-900 to-neutral-800 overflow-hidden">
        
        {/* Floating Decorative Elements */}
        {/* Orange circle */}
        <div className="absolute top-20 left-10 w-96 h-96 bg-primary-500/20 blur-3xl animate-glow rounded-full pointer-events-none" />
        {/* Secondary circle */}
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-primary-300/10 blur-2xl animate-glow rounded-full pointer-events-none" style={{ animationDelay: '1.5s' }} />

        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 w-full flex flex-col items-center text-center mt-10 md:mt-0">
          
          <div className="inline-flex items-center gap-2 text-white border border-white/20 px-4 py-1.5 rounded-full text-sm font-semibold mb-6 bg-white/5 backdrop-blur-sm animate-fade-in shadow-glow hover:bg-white/10 transition-colors">
            🚀 <span>India's Fastest Growing Vendor Platform</span>
          </div>

          <h1 className="font-heading font-black leading-none tracking-tight mb-6 animate-slide-up">
            <span className="block text-6xl md:text-8xl text-white">India's Street</span>
            <span className="block text-6xl md:text-8xl text-white">Vendors, Now</span>
            <span className="block text-6xl md:text-8xl text-primary-500">Digital.</span>
          </h1>

          <p className="text-white/70 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Create your digital shop in 2 minutes.<br className="hidden md:block"/>
            Accept UPI. Get discovered by thousands.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center w-full sm:w-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link
              to="/map"
              className="inline-flex items-center justify-center bg-white text-neutral-900 px-8 py-4 rounded-full font-bold text-lg hover:bg-primary-500 hover:text-white transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-glow active:scale-95"
            >
              Find Vendors Near Me <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center bg-transparent border-2 border-white/30 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white hover:text-neutral-900 transition-all duration-300 active:scale-95"
            >
              Register Free
            </Link>
          </div>

          {/* Mobile-only stats row — replaces the broken right-side card on small screens */}
          <div className="flex sm:hidden gap-3 mt-8 justify-center flex-wrap animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl px-5 py-3 text-center">
              <p className="text-2xl font-black text-white leading-tight">500+</p>
              <p className="text-white/60 text-xs font-semibold mt-0.5">Vendors</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl px-5 py-3 text-center">
              <p className="text-2xl font-black text-white leading-tight">UPI</p>
              <p className="text-white/60 text-xs font-semibold mt-0.5">Ready</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl px-5 py-3 text-center">
              <p className="text-2xl font-black text-white leading-tight">Free</p>
              <p className="text-white/60 text-xs font-semibold mt-0.5">Forever</p>
            </div>
          </div>

          {/* Floating Category Icons — hidden on mobile to keep hero clean */}
          <div className="hidden sm:flex flex-wrap items-center justify-center gap-3 mt-12 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            {[
              { e: '🍛', l: 'Food', c: 'animate-float' },
              { e: '🥬', l: 'Vegetables', c: 'animate-float-delay' },
              { e: '👕', l: 'Clothes', c: 'animate-float-delay-2' },
              { e: '📱', l: 'Electronics', c: 'animate-float' },
              { e: '🎨', l: 'Handicrafts', c: 'animate-float-delay' }
            ].map((cat, i) => (
              <div key={i} className={`flex items-center gap-1.5 bg-white/10 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-sm font-medium border border-white/5 ${cat.c}`}>
                <span>{cat.e}</span> {cat.l}
              </div>
            ))}
          </div>

        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/50 animate-bounce">
          <span className="text-xs font-semibold tracking-widest uppercase">Scroll Down</span>
          <ChevronDown size={18} />
        </div>
      </section>

      {/* SECTION 2 — STATS BAR (clean white) */}
      <section className="bg-white border-y border-neutral-100 py-8 px-4 relative z-20">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 md:gap-0">
          
          <div className="flex-1 text-center w-full">
            <p className="font-heading font-black text-4xl md:text-5xl text-primary-500 mb-1">500+</p>
            <p className="text-neutral-400 text-xs md:text-sm font-bold uppercase tracking-wide">Vendors</p>
          </div>
          
          <div className="hidden md:block w-px h-12 bg-neutral-200" />
          
          <div className="flex-1 text-center border-t md:border-t-0 border-neutral-100 pt-6 md:pt-0 w-full">
            <p className="font-heading font-black text-4xl md:text-5xl text-primary-500 mb-1">10,000+</p>
            <p className="text-neutral-400 text-xs md:text-sm font-bold uppercase tracking-wide">Customers</p>
          </div>
          
          <div className="hidden md:block w-px h-12 bg-neutral-200" />
          
          <div className="flex-1 text-center border-t md:border-t-0 border-neutral-100 pt-6 md:pt-0 w-full">
            <p className="font-heading font-black text-4xl md:text-5xl text-primary-500 mb-1">50+</p>
            <p className="text-neutral-400 text-xs md:text-sm font-bold uppercase tracking-wide">Cities</p>
          </div>

        </div>
      </section>

      {/* SECTION 3 — Better reach for more vendors */}
      <section className="py-24 bg-white overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center gap-16">
          
          {/* Left Side: Text */}
          <div className="flex-1">
            <h2 className="font-heading font-black text-5xl md:text-7xl leading-[1.1] text-neutral-900 tracking-tight">
              <span className="block">Better reach</span>
              <span className="block text-neutral-400">for more vendors</span>
            </h2>
            <p className="text-neutral-500 text-lg md:text-xl mt-6 max-w-md leading-relaxed">
              We've helped thousands of street vendors build their digital presence, reach new customers, and earn more than ever before.
            </p>
            
            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                  <CheckCircle size={14} className="fill-current" />
                </div>
                <span className="font-semibold text-neutral-700 text-lg">Go digital in under 2 minutes</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                  <CheckCircle size={14} className="fill-current" />
                </div>
                <span className="font-semibold text-neutral-700 text-lg">Accept UPI payments instantly</span>
              </div>
            </div>
          </div>

          {/* Right Side: Floating Emoji Abstract */}
          <div className="flex-1 relative h-[400px] w-full bg-neutral-50/50 rounded-3xl border border-neutral-100 overflow-hidden hidden md:block">
            <div className="absolute left-[15%] top-[15%] text-[80px] animate-float drop-shadow-xl" style={{ animationDelay: '0s' }}>🍛</div>
            <div className="absolute right-[15%] top-[25%] text-[60px] animate-float-delay drop-shadow-xl" style={{ animationDelay: '1s' }}>👕</div>
            <div className="absolute left-[25%] bottom-[20%] text-[70px] animate-float-reverse drop-shadow-xl" style={{ animationDelay: '0.5s' }}>📱</div>
            <div className="absolute right-[25%] bottom-[15%] text-[80px] animate-float-delay-2 drop-shadow-xl" style={{ animationDelay: '1.5s' }}>🥬</div>
            {/* Decorative connection lines */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-dashed border-neutral-200 rounded-full animate-[spin_20s_linear_infinite]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-dashed border-primary-200 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
          </div>

        </div>
      </section>

      {/* SECTION 4 — What's waiting for you? (Phone mockup) */}
      <section className="py-24 bg-primary-50 relative overflow-hidden">
        <div className="text-center mb-16 px-4">
          <h2 className="font-heading font-black text-5xl md:text-6xl text-neutral-900 tracking-tight">
            <span className="block">What's waiting</span>
            <span className="block text-primary-500">for vendors?</span>
          </h2>
        </div>

        <div className="max-w-5xl mx-auto relative flex justify-center px-4 h-[600px] md:h-[550px]">
          
          {/* Central Phone Mockup Grid */}
          <div className="relative z-20 w-72 h-[550px] bg-neutral-900 rounded-[40px] border-8 border-neutral-800 shadow-[0_20px_50px_rgba(0,0,0,0.3)] mx-auto flex flex-col overflow-hidden">
            {/* Notch */}
            <div className="w-28 h-6 bg-neutral-800 rounded-b-xl mx-auto absolute top-0 left-1/2 -translate-x-1/2 z-30" />
            
            {/* Screen Content */}
            <div 
              className="flex-1 bg-neutral-50 p-4 pt-10 flex flex-col gap-3"
              style={{ transition: 'all 0.6s ease', opacity: heroVisible ? 1 : 0 }}
            >
              {/* Header */}
              <div className="bg-primary-500 rounded-2xl p-4 text-white shadow-soft">
                <p className="text-xs font-bold uppercase tracking-wider opacity-80 mb-1">Your Shop</p>
                <h3 className="font-heading font-black text-lg leading-tight truncate">
                  {currentVendor?.name?.length > 20 
                    ? currentVendor.name.substring(0, 20) + '...'
                    : currentVendor?.name || 'satyam naashta'}
                </h3>
                <div className="flex items-center gap-1 mt-2 bg-black/20 w-max px-2 py-0.5 rounded-full text-[10px] font-bold">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" /> OPEN
                </div>
              </div>
              
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest pl-1 mt-2">Menu Setup</p>
              <div className="grid grid-cols-2 gap-2">
                {(currentVendor?.menu || currentVendor?.menuItems || currentVendor?.items || []).slice(0, 2).map((item, i) => (
                  <div key={i} className="bg-white rounded-xl p-3 shadow-sm border border-neutral-100 flex flex-col gap-1 hover:border-primary-200 transition-colors">
                    {item.photo ? (
                      <img 
                        src={item.photo} 
                        alt={item.name}
                        className="w-10 h-10 rounded-lg object-cover mb-2"
                      />
                    ) : (
                      <div className="text-2xl mb-1">
                        {getCategoryEmoji(currentVendor.category)}
                      </div>
                    )}
                    <p className="font-semibold text-neutral-800 text-xs leading-tight line-clamp-1">
                      {item.name || item.itemName || 'Item'}
                    </p>
                    <p className="text-[10px] font-bold text-primary-500">
                      ₹{item.price || '0'}
                    </p>
                  </div>
                ))}
                
                {(!currentVendor?.menu?.length && !currentVendor?.menuItems?.length) && (
                  <>
                    <div className="bg-white rounded-xl p-3 shadow-sm border border-neutral-100 flex flex-col gap-1">
                      <div className="text-2xl mb-1">
                        {getCategoryEmoji(currentVendor?.category)}
                      </div>
                      <p className="font-semibold text-neutral-800 text-xs leading-tight">Fresh Items</p>
                      <p className="text-[10px] font-bold text-primary-500">Available</p>
                    </div>
                    <div className="bg-white rounded-xl p-3 shadow-sm border border-neutral-100 flex flex-col gap-1">
                      <div className="text-2xl mb-1">⚡</div>
                      <p className="font-semibold text-neutral-800 text-xs leading-tight">UPI Ready</p>
                      <p className="text-[10px] font-bold text-primary-500">Pay Now</p>
                    </div>
                  </>
                )}
              </div>

              {/* Notification bubble */}
              <div className="mt-auto bg-green-500 rounded-2xl p-4 text-white shadow-lg animate-bounce flex items-center gap-2">
                <div className="bg-white/20 p-1.5 rounded-full">
                  <CheckCircle size={16} className="text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10.5px] font-medium opacity-90 leading-tight">Payment Received</span>
                  <span className="text-sm font-black leading-tight">₹{heroTotal || 75} via UPI</span>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Feature Cards (Desktop) */}
          <div className="hidden md:block absolute top-[10%] left-[5%] bg-white p-4 rounded-2xl shadow-card border border-neutral-100 animate-float w-48 z-10">
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-2"><MapPin size={16}/></div>
            <p className="font-bold text-neutral-800 text-sm">Live Map Visibility</p>
            <p className="text-xs text-neutral-500 mt-1">Customers find your cart instantly.</p>
          </div>

          <div className="hidden md:block absolute bottom-[20%] left-[10%] bg-white p-4 rounded-2xl shadow-card border border-neutral-100 animate-float-delay w-48 z-10">
            <div className="w-8 h-8 rounded-full bg-yellow-50 text-yellow-500 flex items-center justify-center mb-2"><Star size={16}/></div>
            <p className="font-bold text-neutral-800 text-sm">Customer Reviews</p>
            <p className="text-xs text-neutral-500 mt-1">Build trust with a 5-star rating.</p>
          </div>

          <div className="hidden md:block absolute top-[25%] right-[5%] bg-white p-4 rounded-2xl shadow-card border border-neutral-100 animate-float-delay-2 w-48 z-10">
            <div className="w-8 h-8 rounded-full bg-green-50 text-green-500 flex items-center justify-center mb-2"><QrCode size={16}/></div>
            <p className="font-bold text-neutral-800 text-sm">UPI Payments</p>
            <p className="text-xs text-neutral-500 mt-1">Accept all apps with one QR.</p>
          </div>

          <div className="hidden md:block absolute bottom-[15%] right-[10%] bg-white p-4 rounded-2xl shadow-card border border-neutral-100 animate-float-reverse w-48 z-10">
            <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-500 flex items-center justify-center mb-2"><Zap size={16}/></div>
            <p className="font-bold text-neutral-800 text-sm">Smart Analytics</p>
            <p className="text-xs text-neutral-500 mt-1">Track what sells best.</p>
          </div>

        </div>
      </section>

      {/* SECTION 5 — PREMIUM DARK SECTION */}
      <section className="py-24 bg-neutral-900 relative overflow-hidden">
        {/* CSS Pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 2px, transparent 0)', backgroundSize: '32px 32px' }} />
        
        {/* Decorative Gold Circles */}
        <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 opacity-20 blur-2xl flex items-center justify-center text-4xl animate-pulse">🏪</div>
        <div className="absolute bottom-10 -right-10 w-64 h-64 rounded-full bg-gradient-to-br from-primary-600 to-yellow-600 opacity-10 blur-3xl animate-pulse" style={{ animationDelay: '1s'}} />

        <div className="max-w-4xl mx-auto px-4 relative z-10 flex flex-col items-center text-center">
          
          <p className="text-white/40 uppercase tracking-[0.2em] text-xs font-bold mb-4">VendorConnect</p>
          
          <h2 className="font-heading font-black text-5xl md:text-7xl mb-6">
            <span className="block text-white">VendorConnect</span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-500 drop-shadow-sm">PREMIUM</span>
          </h2>

          <p className="text-neutral-400 text-lg md:text-xl max-w-lg mb-16">
            The most powerful platform for India's street vendors, designed to make your daily operations effortless.
          </p>

          <div className="flex flex-col gap-6 w-full max-w-2xl text-left">
            {[
              { t: 'Zero Commission', d: 'Keep 100% of your earnings. We don\'t charge on orders.', i: '🛒' },
              { t: 'Instant Setup', d: 'Go live in under 2 minutes. No paperwork delays.', i: '⚡' },
              { t: 'Secure Ecosystem', d: 'Verified buyers and spam protection built-in.', i: '🛡️' }
            ].map((row, i) => (
              <div key={i} className="flex items-start gap-4 p-5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                <div className="w-12 h-12 flex-shrink-0 bg-gradient-to-br from-neutral-800 to-neutral-700 rounded-xl flex items-center justify-center text-2xl shadow-inner border border-white/5">
                  {row.i}
                </div>
                <div>
                  <h4 className="text-white font-bold text-xl mb-1">{row.t}</h4>
                  <p className="text-neutral-400 text-sm md:text-base leading-relaxed">{row.d}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* SECTION 6 — CTA SECTION */}
      <section className="py-24 bg-white border-b border-neutral-100">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-heading font-black text-5xl md:text-6xl text-neutral-900 mb-6 tracking-tight">
            Ready to Go Digital?
          </h2>
          <p className="text-neutral-500 text-lg md:text-xl mb-10 max-w-lg mx-auto">
            Join the movement. Start getting discovered online today. Setup is completely free.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center bg-primary-500 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-primary-600 shadow-glow hover:shadow-glow-lg transition-all duration-300 active:scale-95"
            >
              Create Free Shop <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <Link
              to="/map"
              className="w-full sm:w-auto inline-flex items-center justify-center bg-white border-2 border-neutral-200 text-neutral-700 px-8 py-4 rounded-xl font-bold text-lg hover:border-neutral-300 hover:bg-neutral-50 transition-all duration-300 active:scale-95"
            >
              Explore Map
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER (Zomato style black footer) */}
      <footer className="bg-[#0A0A0A] py-16 text-white pb-24 md:pb-16">
        <div className="max-w-7xl mx-auto px-6">
          
          <div className="mb-12">
            <Link to="/" className="inline-flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center shadow-[0_0_15px_rgba(255,87,34,0.4)] group-hover:scale-105 transition-transform">
                <ShoppingBag size={15} className="text-white" />
              </div>
              <span className="font-heading text-xl font-black tracking-tight">
                VendorConnect<span className="text-primary-500"> India</span>
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 lg:gap-8 mb-16">
            
            <div className="flex flex-col gap-3">
              <h4 className="font-bold uppercase tracking-wider text-xs text-neutral-500 mb-2">Platform</h4>
              <Link to="/" className="text-neutral-300 hover:text-white text-sm transition-colors">Home</Link>
              <Link to="/map" className="text-neutral-300 hover:text-white text-sm transition-colors">Find Vendors</Link>
              <Link to="/register" className="text-neutral-300 hover:text-white text-sm transition-colors">Register</Link>
              <Link to="/login" className="text-neutral-300 hover:text-white text-sm transition-colors">Login</Link>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="font-bold uppercase tracking-wider text-xs text-neutral-500 mb-2">For Vendors</h4>
              <Link to="/register" className="text-neutral-300 hover:text-white text-sm transition-colors">Create Shop</Link>
              <Link to="/dashboard" className="text-neutral-300 hover:text-white text-sm transition-colors">Dashboard</Link>
              <Link to="#" className="text-neutral-300 hover:text-white text-sm transition-colors">UPI Setup Guide</Link>
              <Link to="#" className="text-neutral-300 hover:text-white text-sm transition-colors">Success Stories</Link>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="font-bold uppercase tracking-wider text-xs text-neutral-500 mb-2">Learn More</h4>
              <Link to="#" className="text-neutral-300 hover:text-white text-sm transition-colors">About Us</Link>
              <Link to="#" className="text-neutral-300 hover:text-white text-sm transition-colors">How It Works</Link>
              <Link to="#" className="text-neutral-300 hover:text-white text-sm transition-colors">Privacy Policy</Link>
              <Link to="#" className="text-neutral-300 hover:text-white text-sm transition-colors">Terms of Service</Link>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="font-bold uppercase tracking-wider text-xs text-neutral-500 mb-2">Connect</h4>
              <span className="text-neutral-300 text-sm flex items-center gap-2"><MapPin size={14}/> Hyderabad, TS</span>
              <span className="text-neutral-400 text-sm italic mt-2">Made for Bharat ❤️</span>
              <div className="mt-2 text-primary-500 text-sm font-semibold flex items-center gap-1">
                <Shield size={14} /> 100% Secure Platform
              </div>
            </div>

          </div>

          <div className="pt-8 border-t border-neutral-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-neutral-600 text-xs text-center md:text-left">
              © 2026 VendorConnect India. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-neutral-600 text-xs">
               <span>v2.0 Premium Build</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}