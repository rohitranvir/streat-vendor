import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { Search, Navigation, MapPin, Store, ArrowRight, Compass, Loader2, SlidersHorizontal, X } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// ── Custom orange marker icon ───────────────────────────────────────────────
const orangeIcon = new L.DivIcon({
  className: '',
  html: `<div style="
    width:32px;height:40px;position:relative;
    display:flex;flex-direction:column;align-items:center;
  ">
    <div style="
      width:32px;height:32px;background:#FF6B35;border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);border:3px solid #fff;
      box-shadow:0 3px 12px rgba(255,107,53,0.5);
    "></div>
  </div>`,
  iconSize: [32, 40],
  iconAnchor: [16, 40],
  popupAnchor: [0, -40],
});

const userIcon = new L.DivIcon({
  className: '',
  html: `<div style="
    width:20px;height:20px;background:#0F4C75;border-radius:50%;
    border:3px solid #fff;box-shadow:0 2px 8px rgba(15,76,117,0.5);
  "></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -12],
});

// ── Haversine formula (untouched) ────────────────────────────────────────────
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function ChangeView({ center }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 14);
  }, [center, map]);
  return null;
}

const categoryMapping = {
  'All': [],
  'Food': ['Food & Beverages', 'Food', 'food',
           'Bakery & Sweets', 'Dairy Products',
           'food & beverages', 'FOOD'],
  'Vegetables': ['Fresh Vegetables', 'vegetables',
                 'Agriculture & Grains'],
  'Agriculture': ['Agriculture & Grains',
                  'Fresh Vegetables'],
  'Clothes': ['Clothes & Textiles', 'Clothes',
              'Footwear'],
  'Electronics': ['Electronics & Mobile',
                  'Electronics'],
  'Home': ['Home & Kitchen', 'Hardware & Tools'],
  'Beauty': ['Beauty & Personal Care',
             'Herbs & Ayurveda'],
  'General': ['General Store', 'Auto Parts'],
  'Handicrafts': ['Art & Handicrafts',
                  'Jewellery & Accessories',
                  'Music & Instruments',
                  'Flowers & Plants',
                  'Toys & Games',
                  'Books & Stationery'],
};

const filterVendors = (vendors, activeFilter) => {
  if (!activeFilter || activeFilter === 'All')
    return vendors;
  const allowed = categoryMapping[activeFilter] || [];
  return vendors.filter(v => {
    if (!v.category) return false;
    const cat = v.category.trim();
    return allowed.some(a =>
      cat.toLowerCase() === a.toLowerCase()
    ) || cat.toLowerCase().includes(
      activeFilter.toLowerCase()
    );
  });
};

const getCategoryEmoji = (category) => {
  if (!category) return '🏪';
  const c = category.toLowerCase();
  if (c.includes('food') || c.includes('beverage')
      || c.includes('snack') || c.includes('chai'))
    return '🍛';
  if (c.includes('vegetable') || c.includes('veggie'))
    return '🥬';
  if (c.includes('agriculture') || c.includes('grain'))
    return '🌾';
  if (c.includes('cloth') || c.includes('textile'))
    return '👕';
  if (c.includes('electron') || c.includes('mobile'))
    return '📱';
  if (c.includes('home') || c.includes('kitchen'))
    return '🏠';
  if (c.includes('beauty') || c.includes('personal'))
    return '💄';
  if (c.includes('book') || c.includes('station'))
    return '📚';
  if (c.includes('toy') || c.includes('game'))
    return '🧸';
  if (c.includes('jewel') || c.includes('accessor'))
    return '💎';
  if (c.includes('hardware') || c.includes('tool'))
    return '🔧';
  if (c.includes('herb') || c.includes('ayur'))
    return '🌿';
  if (c.includes('dairy') || c.includes('milk'))
    return '🐄';
  if (c.includes('baker') || c.includes('sweet'))
    return '🍰';
  if (c.includes('art') || c.includes('craft'))
    return '🎨';
  if (c.includes('flower') || c.includes('plant'))
    return '🌺';
  if (c.includes('footwear') || c.includes('shoe'))
    return '👟';
  if (c.includes('music') || c.includes('instrument'))
    return '🎵';
  if (c.includes('auto') || c.includes('car'))
    return '🚗';
  return '🏪';
};

export default function MapPage() {
  // ── Existing logic — untouched ────────────────────────────────────────────
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [userPos, setUserPos] = useState([20.5937, 78.9629]);
  const [loading, setLoading] = useState(true);
  const [activeVendorPos, setActiveVendorPos] = useState(null);
  // ── UI-only: mobile map/list toggle ──────────────────────────────────────
  const [mobileView, setMobileView] = useState('list');

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserPos([pos.coords.latitude, pos.coords.longitude]);
          setLoading(false);
        },
        (error) => {
          console.error("Location error:", error);
          setLoading(false);
        }
      );
    } else {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVendors();
  }, [category]);

  const fetchVendors = async () => {
    try {
      const res = await api.get(`/api/vendors?isOpen=true&category=${category}`);
      setVendors(res.data.data.vendors || []);
    } catch (err) {
      console.error("Backend fetch failed", err);
      setVendors([]);
    }
  };

  const filteredVendors = filterVendors(vendors, category)
    .filter(v => v.latitude && v.longitude)
    .filter(v => v.name?.toLowerCase().includes(search.toLowerCase()))
    .map(v => ({
      ...v,
      distance: getDistance(userPos[0], userPos[1], v.latitude, v.longitude)
    }))
    .sort((a, b) => a.distance - b.distance);
  // ──────────────────────────────────────────────────────────────────────────

  // ── UI-only: location search suggestions ──────────────────────────────────
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [locationSearch, setLocationSearch] = useState('');
  const suggestionsRef = useRef(null);
  const debounceRef = useRef(null);

  const handleLocationInput = (val) => {
    setLocationSearch(val);
    setShowSuggestions(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!val.trim() || val.length < 3) {
      setSuggestions([]);
      return;
    }
    setSuggestionsLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5&countrycodes=in`
        );
        const data = await res.json();
        setSuggestions(data);
      } catch {
        setSuggestions([]);
      } finally {
        setSuggestionsLoading(false);
      }
    }, 350);
  };

  const handleSuggestionClick = (s) => {
    setLocationSearch(s.display_name.split(',')[0]);
    setUserPos([parseFloat(s.lat), parseFloat(s.lon)]);
    setActiveVendorPos([parseFloat(s.lat), parseFloat(s.lon)]);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  // Close suggestions on outside click
  useEffect(() => {
    const handler = (e) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);
  // ──────────────────────────────────────────────────────────────────────────

  // categoryMapping moved above filteredVendors (see Bug 3 fix above)

  const categories = [
    { val: 'All', label: 'All' },
    { val: 'Food', label: '🍛 Food' },
    { val: 'Vegetables', label: '🥬 Vegetables' },
    { val: 'Agriculture', label: '🌾 Agriculture' },
    { val: 'Clothes', label: '👕 Clothes' },
    { val: 'Electronics', label: '📱 Electronics' },
    { val: 'Home', label: '🏠 Home' },
    { val: 'Beauty', label: '💄 Beauty' },
    { val: 'Books', label: '📚 Books' },
    { val: 'Toys', label: '🧸 Toys' },
    { val: 'Jewellery', label: '💎 Jewellery' },
    { val: 'Hardware', label: '🔧 Hardware' },
    { val: 'Herbs', label: '🌿 Herbs' },
    { val: 'Dairy', label: '🐄 Dairy' },
    { val: 'Bakery', label: '🍰 Bakery' },
    { val: 'Handicrafts', label: '🎨 Handicrafts' },
    { val: 'General', label: '🛒 General' },
    { val: 'Auto', label: '🚗 Auto' },
    { val: 'Flowers', label: '🌺 Flowers' },
    { val: 'Footwear', label: '👟 Footwear' },
    { val: 'Music', label: '🎵 Music' }
  ];

  if (loading) return (
    <div className="h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-background">
      <div className="relative mb-5">
        <div className="h-16 w-16 rounded-full border-4 border-primary-100 border-t-primary-500 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <MapPin size={22} className="text-primary-500" />
        </div>
      </div>
      <p className="font-heading font-bold text-navy-500 text-lg">Locating you...</p>
      <p className="text-text-muted text-sm mt-1">Please allow location access</p>
    </div>
  );

  return (
    <div className="flex flex-col h-screen pb-16 md:pb-0 overflow-hidden page-enter bg-background">

      {/* ── TOP SECTION (search + filters) ── */}
      <div className="flex-shrink-0 bg-white shadow-sm z-[1001] px-4 py-3 space-y-3">
        {/* Search bar fix */}
        <div className="flex gap-2 relative" ref={suggestionsRef}>
          <div className="flex-1 relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 text-sm">📍</span>
            <input
              className="w-full pl-9 pr-4 py-2.5 bg-neutral-100 rounded-xl text-sm border border-transparent focus:border-primary-500 focus:bg-white focus:outline-none transition-all"
              placeholder="Search location (e.g. Connaught Place)..."
              value={locationSearch}
              onChange={(e) => handleLocationInput(e.target.value)}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            />
            {locationSearch && (
              <button
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-700"
                onClick={() => { setLocationSearch(''); setSuggestions([]); setShowSuggestions(false); }}
              >
                <X size={16} />
              </button>
            )}
          </div>
          <button
            title="Use my location"
            onClick={() => {
              setActiveVendorPos(null);
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(p => setUserPos([p.coords.latitude, p.coords.longitude]));
              }
            }}
            className="bg-primary-500 hover:bg-primary-600 text-white w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center shadow-brand-sm transition-colors active:scale-95"
          >
            <Navigation size={18} />
          </button>

          {/* ── Suggestions Dropdown ── */}
          {showSuggestions && (locationSearch.length >= 3) && (
            <div className="absolute left-0 right-0 top-[calc(100%+6px)] bg-white border border-neutral-100 rounded-xl shadow-xl z-[2000] overflow-hidden">
              {suggestionsLoading ? (
                <div className="flex items-center gap-3 px-4 py-4 text-neutral-500 text-sm">
                  <Loader2 size={16} className="animate-spin text-primary-500" />
                  Searching locations...
                </div>
              ) : suggestions.length > 0 ? (
                suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => handleSuggestionClick(s)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-neutral-50 transition-colors text-left border-b border-neutral-100 last:border-0"
                  >
                    <MapPin size={15} className="text-primary-500 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-900 truncate">
                        {s.display_name.split(',')[0]}
                      </p>
                      <p className="text-xs text-neutral-500 truncate mt-0.5">
                        {s.display_name.split(',').slice(1, 3).join(',')}
                      </p>
                    </div>
                  </button>
                ))
              ) : (
                <div className="px-4 py-4 text-sm text-neutral-500">No locations found</div>
              )}
            </div>
          )}
        </div>

        {/* Filter chips fix */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              key={cat.val}
              onClick={() => setCategory(cat.val)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all whitespace-nowrap active:scale-95 ${
                category === cat.val
                  ? 'bg-primary-500 text-white border-primary-500 shadow-brand-sm'
                  : 'bg-white text-neutral-600 border-neutral-200 hover:border-primary-300'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── MOBILE MAP / LIST TOGGLE ── */}
      <div className="flex md:hidden flex-shrink-0 bg-white border-b border-neutral-100 z-20">
        <button
          onClick={() => setMobileView('list')}
          className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-all border-b-2 ${
            mobileView === 'list'
              ? 'text-primary-500 border-primary-500 bg-primary-50'
              : 'text-neutral-500 border-transparent'
          }`}
        >
          🏪 Shops ({filteredVendors.length})
        </button>
        <button
          onClick={() => setMobileView('map')}
          className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-all border-b-2 ${
            mobileView === 'map'
              ? 'text-primary-500 border-primary-500 bg-primary-50'
              : 'text-neutral-500 border-transparent'
          }`}
        >
          🗺️ Map
        </button>
      </div>

      {/* ── MAIN CONTENT AREA ── */}
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden relative">

        {/* MAP SECTION */}
        <div className={`flex-shrink-0 md:flex-1 md:order-2 relative z-0 ${
          mobileView === 'map' ? 'block h-[calc(100vh-200px)]' : 'hidden md:block md:h-full'
        }`}>
          <MapContainer
            center={userPos}
            zoom={14}
            style={{ height: '100%', width: '100%' }}
            scrollWheelZoom={true}
          >
            {/* ESRI Satellite tiles */}
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution="Tiles &copy; Esri"
              maxZoom={19}
            />
            {/* Road labels overlay */}
            <TileLayer
              url="https://stamen-tiles.a.ssl.fastly.net/toner-labels/{z}/{x}/{y}.png"
              attribution='Labels by <a href="http://stamen.com">Stamen Design</a>'
              maxZoom={20}
              opacity={0.6}
            />

            <ChangeView center={activeVendorPos || userPos} />

            {/* User position marker */}
            <Marker position={userPos} icon={userIcon}>
              <Popup className="custom-popup">
                <div className="px-3 py-2 flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-secondary-500 animate-pulse" />
                  <span className="font-bold text-secondary-500 text-sm">You are here</span>
                </div>
              </Popup>
            </Marker>

            {/* Vendor markers */}
            {filteredVendors.map((vendor) => (
              <Marker key={vendor._id} position={[vendor.latitude, vendor.longitude]} icon={orangeIcon}>
                <Popup className="custom-popup">
                  <div className="p-3 min-w-[170px]">
                    <h3 className="font-heading font-bold text-secondary-500 text-sm mb-1">{vendor.name}</h3>
                    <p className="text-xs text-neutral-500 flex items-center gap-1 mb-3">
                      <MapPin size={11} className="text-primary-500" />
                      {vendor.distance.toFixed(1)} km away
                    </p>
                    <Link
                      to={`/shop/${vendor._id}`}
                      className="flex items-center justify-center gap-1.5 w-full bg-primary-500 text-white py-2 rounded-lg text-xs font-bold hover:bg-primary-600 transition-colors active:scale-95 shadow-brand-sm"
                    >
                      Open Menu <ArrowRight size={12} />
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* VENDOR LIST SECTION */}
        <div className={`flex-1 md:flex-none overflow-y-auto md:w-[20%] min-w-[280px] md:flex-shrink-0 md:order-1 md:border-r md:border-neutral-100 bg-neutral-50 relative z-[10] scroll-smooth-ios ${
          mobileView === 'list' ? 'block' : 'hidden md:block'
        }`}>
          
          {/* Vendor count header */}
          <div className="sticky top-0 bg-white px-4 py-3 border-b border-neutral-100 flex items-center justify-between z-10 shadow-sm">
            <h2 className="font-bold text-secondary-500 flex items-center gap-2">
              <Compass size={18} className="text-primary-500" />
              Nearby Vendors
            </h2>
            <span className="text-xs font-semibold text-neutral-600 bg-neutral-100 px-2 py-1 rounded-md">
              {filteredVendors.length} found
            </span>
          </div>

          {/* Scrollable vendor cards */}
          <div className="p-3 space-y-3">
            
            {/* Mobile search specifically for shops */}
            <div className="relative mb-2">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={16} className="text-neutral-400" />
              </div>
              <input
                type="text"
                placeholder="Search shops..."
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-sm font-medium outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {filteredVendors.length === 0 ? (
               <div className="flex flex-col items-center justify-center p-8 text-center bg-white rounded-xl border border-neutral-100 shadow-sm mt-4">
                 <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mb-3">
                   <MapPin size={24} className="text-neutral-400" />
                 </div>
                 <h3 className="font-bold text-secondary-500 text-sm mb-1">No vendors found</h3>
                 <p className="text-neutral-500 text-xs mb-4">Try removing filters or searching elsewhere</p>
                 <button onClick={() => { setCategory(''); setSearch(''); }} className="bg-primary-50 hover:bg-primary-100 text-primary-700 px-4 py-2 rounded-lg text-xs font-bold transition-colors">
                   Clear Filters
                 </button>
               </div>
            ) : (
                filteredVendors.map((vendor) => (
                  <div 
                    key={vendor._id} 
                    onClick={() => setActiveVendorPos([vendor.latitude, vendor.longitude])} 
                    className="bg-white rounded-xl shadow-soft border border-neutral-100 overflow-hidden cursor-pointer active:scale-95 transition-all hover:shadow-card hover:-translate-y-1"
                  >
                    {/* Banner - shorter on mobile */}
                    <div className="h-28 md:h-20 relative bg-gradient-brand flex items-center justify-center overflow-hidden">
                      {vendor.photoUrl ? (
                        <img src={vendor.photoUrl} className="w-full h-full object-cover opacity-90 transition-transform duration-500 hover:scale-105" alt={vendor.name} />
                      ) : (
                        <span className="text-5xl drop-shadow-md">
                          {getCategoryEmoji(vendor.category)}
                        </span>
                      )}
                      <span className={`absolute top-2 right-2 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wide text-white shadow-sm ${vendor.isOpen !== false ? 'bg-success' : 'bg-error'}`}>
                        {vendor.isOpen !== false ? '● Open' : '● Closed'}
                      </span>
                    </div>

                    {/* Card content - compact */}
                    <div className="p-3">
                      <h3 className="font-bold text-secondary-500 text-sm mb-1 truncate" title={vendor.name}>
                        {vendor.name.length > 28 ? vendor.name.slice(0, 26).trimEnd() + '…' : vendor.name}
                      </h3>
                      
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] bg-primary-50 text-primary-700 border border-primary-100 px-2 py-0.5 rounded-full font-bold uppercase truncate max-w-[120px]">
                          {vendor.category || 'Shop'}
                        </span>
                        <span className="text-[10px] sm:text-xs text-neutral-500 font-medium flex items-center gap-1 flex-shrink-0">
                          📍 {vendor.distance < 1 ? (vendor.distance * 1000).toFixed(0) + ' m' : vendor.distance.toFixed(1) + ' km'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 mb-3">
                        {[1,2,3,4,5].map(s => (
                          <span key={s} className={`text-[11px] sm:text-xs ${
                            s <= Math.round(vendor.avgRating || 0) 
                              ? 'text-gold' 
                              : 'text-neutral-200'
                          }`}>★</span>
                        ))}
                        <span className="text-[10px] sm:text-xs text-neutral-500 font-medium ml-1">
                          ({vendor.totalReviews || vendor.reviews?.length || 0})
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <button 
                          className="flex-[1] bg-secondary-50 hover:bg-secondary-100 text-secondary-700 text-xs font-bold py-2.5 md:py-2 rounded-lg transition-colors border border-secondary-200"
                          onClick={(e) => { e.stopPropagation(); setActiveVendorPos([vendor.latitude, vendor.longitude]); }}
                        >Locate</button>
                        <Link 
                          to={`/shop/${vendor._id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="flex-[2] btn-primary py-2.5 md:py-2 rounded-lg text-xs gap-1 shadow-brand-sm"
                        >
                          View Shop <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}