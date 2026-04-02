import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { QRCodeSVG } from 'qrcode.react';
import {
  Save, Package, MapPin, Store, Smartphone, Plus, Trash2,
  Camera, Image as ImageIcon, Navigation, Search, Info,
  Map as MapIcon, QrCode, ToggleLeft, ToggleRight, CheckCircle
} from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import { useMap } from 'react-leaflet';

// ── LocationPicker logic (untouched) ─────────────────────────────────────────
function LocationPicker({ position, setPosition }) {
  const map = useMap();

  useEffect(() => {
    if (position && position[0] && position[1]) {
      map.flyTo(position, 15);
    }
  }, [position, map]);

  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });
  return position ? <Marker position={position} /> : null;
}

export default function VendorDashboard() {
  // ── All logic untouched ────────────────────────────────────────────────────
  const { user } = useAuth();

  const [shopData, setShopData] = useState({
    name: '', category: 'Food & Beverages', description: '', upiId: '',
    city: '', state: '', isOpen: true, latitude: 20.5937, longitude: 78.9629
  });
  const [position, setPosition] = useState([20.5937, 78.9629]);
  const [menuItems, setMenuItems] = useState([]);
  const [newItem, setNewItem] = useState({ name: '', price: '', photo: null, photoPreview: '' });
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  // ── UI-only: mobile tab for dashboard ───────────────────────────────
  const [activeTab, setActiveTab] = useState('Profile');

  useEffect(() => {
    if (user) {
      setShopData(user);
      if (user.latitude && user.longitude) {
        setPosition([user.latitude, user.longitude]);
      }
      fetchMenu();
    }
  }, [user]);

  const fetchMenu = async () => {
    try {
      const res = await api.get(`/api/vendors/${user._id}`);
      setMenuItems(res.data.data.menuItems || []);
    } catch (err) {
      console.error("Could not fetch menu");
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const payload = {
      name: shopData.name,
      ownerName: shopData.ownerName,
      description: shopData.description,
      upiId: shopData.upiId,
      city: shopData.city,
      state: shopData.state,
      latitude: position ? Number(position[0]) : undefined,
      longitude: position ? Number(position[1]) : undefined,
      isOpen: Boolean(shopData.isOpen),
      category: shopData.category,
    };
    Object.keys(payload).forEach(k => {
      if (payload[k] === undefined || payload[k] === '') delete payload[k];
    });
    try {
      if (!payload.latitude || !payload.longitude) throw new Error("Please click on the map to set your Shop Location.");
      if (!payload.name) throw new Error("Shop Name is required.");
      await api.put('/api/vendors/profile', payload);
      alert("Shop Profile Updated! 🚀");
    } catch (err) {
      alert(err.response?.data?.error || err.message || "Update failed. Check all fields.");
    }
  };

  const handleLiveLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setPosition([pos.coords.latitude, pos.coords.longitude]),
        () => alert("Could not get live location. Please allow permissions.")
      );
    }
  };

  const handleLocationSearch = async () => {
    if (!searchQuery) return;
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        setPosition([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
      } else {
        alert("Location not found.");
      }
    } catch (err) {
      alert("Failed to search location.");
    }
  };

  const handleShopPhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("photo", file);
    try {
      const res = await api.post('/api/vendors/profile/photo', formData);
      setShopData({ ...shopData, photoUrl: res.data.data.photoUrl });
      alert("Shop Photo updated!");
    } catch (err) {
      alert(err.response?.data?.error || "Photo upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleMenuPhotoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setNewItem({ ...newItem, photo: file, photoPreview: URL.createObjectURL(file) });
  };

  const addMenuItem = async () => {
    if (!newItem.name || !newItem.price) return alert("Fill in name and price");
    const formData = new FormData();
    formData.append("name", newItem.name);
    formData.append("price", String(newItem.price));
    formData.append("isAvailable", "true");
    if (newItem.photo) formData.append("photo", newItem.photo);
    try {
      const res = await api.post(`/api/vendors/${shopData._id}/menu`, formData);
      setMenuItems([res.data.data.menuItem, ...menuItems]);
      setNewItem({ name: '', price: '', photo: null, photoPreview: '' });
    } catch (err) {
      alert(err.response?.data?.error || "Could not add item.");
    }
  };

  const deleteItem = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      await api.delete(`/api/vendors/${shopData._id}/menu/${id}`);
      setMenuItems(menuItems.filter(item => item._id !== id));
    } catch (err) {
      alert("Delete failed");
    }
  };
  // ──────────────────────────────────────────────────────────────────────────

  const inputLabel = "block text-xs font-bold uppercase tracking-wider text-text-secondary mb-2";
  const inputBase = "w-full px-4 py-3 border border-border rounded-xl bg-white text-sm font-medium outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15 transition-all duration-200 placeholder:text-text-muted text-text-primary";

  return (
    <div className="min-h-screen bg-background page-enter pb-24">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">

        {/* ── HEADER ────────────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-glow flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,#FF6B35,#E55A2B)' }}>
              <Store size={26} className="text-white" />
            </div>
            <div>
              <h1 className="font-heading text-2xl md:text-3xl font-black text-navy-500 break-words max-w-full">{shopData.name || 'My Digital Shop'}</h1>
              <p className="text-text-secondary text-sm mt-0.5">Manage your shop details, menu &amp; location</p>
            </div>
          </div>

          {/* Open/Closed toggle */}
          <div className="flex items-center gap-4 bg-white border border-border rounded-2xl px-5 py-3.5 shadow-soft">
            <div>
              <p className="font-bold text-sm text-navy-500">Shop Status</p>
              <p className={`text-xs font-semibold mt-0.5 ${shopData.isOpen ? 'text-green-600' : 'text-text-muted'}`}>
                {shopData.isOpen ? '● Accepting Orders' : '● Currently Closed'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShopData({ ...shopData, isOpen: !shopData.isOpen })}
              className={`w-14 h-8 rounded-full transition-colors duration-300 relative shadow-inner flex items-center flex-shrink-0 ${shopData.isOpen ? 'bg-green-500' : 'bg-gray-300'}`}
            >
              <div className={`w-6 h-6 bg-white rounded-full shadow-md absolute transition-transform duration-300 ${shopData.isOpen ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>

        {/* ── MOBILE TAB BAR (hidden on lg+) ── */}
        <div className="flex lg:hidden overflow-x-auto no-scrollbar gap-2 p-2 bg-white border border-border rounded-2xl shadow-soft mb-6 sticky top-0 z-10">
          {['Profile', 'Menu', 'Location', 'QR'].map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab
                  ? 'bg-primary-500 text-white shadow-soft'
                  : 'bg-primary-50 text-neutral-600 hover:bg-primary-100'
              }`}
            >
              {tab === 'Profile' && <Store size={14} className="inline mr-1.5 mb-0.5" />}
              {tab === 'Menu' && <Package size={14} className="inline mr-1.5 mb-0.5" />}
              {tab === 'Location' && <MapPin size={14} className="inline mr-1.5 mb-0.5" />}
              {tab === 'QR' && <QrCode size={14} className="inline mr-1.5 mb-0.5" />}
              {tab}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-7">

          {/* ── LEFT: Profile form ──────────────────────────────────────── */}
          <form onSubmit={handleSaveProfile} className={`lg:col-span-7 space-y-6 flex flex-col`}>

            {/* Shop Information Card */}
            <div className={`bg-white rounded-2xl border border-border shadow-soft p-6 md:p-7 ${activeTab === 'Profile' ? 'block' : 'hidden'} lg:block`}>
              <h2 className="font-heading font-bold text-navy-500 text-lg flex items-center gap-2 mb-6 pb-4 border-b border-border">
                <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
                  <Info size={16} className="text-primary-500" />
                </div>
                Shop Information
              </h2>

              <div className="space-y-5">
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className={inputLabel}>Shop Name</label>
                    <input type="text" placeholder="e.g. Ramesh Chaat" className={inputBase}
                      value={shopData.name || ''} onChange={e => setShopData({ ...shopData, name: e.target.value })} />
                  </div>
                  <div>
                    <label className={inputLabel}>Category</label>
                    <select className={`${inputBase} appearance-none`}
                      value={shopData.category} onChange={e => setShopData({ ...shopData, category: e.target.value })}>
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
                  </div>
                </div>

                <div>
                  <label className={inputLabel}>Description</label>
                  <textarea placeholder="Tell customers what makes your shop special..." rows={3}
                    className={`${inputBase} resize-none`}
                    value={shopData.description || ''} onChange={e => setShopData({ ...shopData, description: e.target.value })} />
                </div>

                <div>
                  <label className={inputLabel}>UPI ID for Payments</label>
                  <input type="text" placeholder="e.g. 9876543210@okaxis" className={inputBase}
                    value={shopData.upiId || ''} onChange={e => setShopData({ ...shopData, upiId: e.target.value })} />
                </div>

                {/* Cover photo */}
                <div>
                  <label className={inputLabel}>Shop Cover Photo</label>
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-border">
                    <div className="w-20 h-20 rounded-xl overflow-hidden border border-gray-200 flex-shrink-0 bg-white">
                      {shopData.photoUrl
                        ? <img src={shopData.photoUrl} alt="Shop" className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-text-muted"><ImageIcon size={26} /></div>
                      }
                    </div>
                    <div>
                      <p className="text-sm text-text-secondary mb-3">Upload a high quality photo to attract customers.</p>
                      <label className="cursor-pointer inline-flex items-center gap-2 text-sm bg-white border border-border px-4 py-2 rounded-lg font-bold text-navy-500 hover:bg-gray-50 hover:text-primary-500 transition-colors shadow-soft">
                        {uploading
                          ? <span className="flex items-center gap-2"><div className="w-4 h-4 rounded-full border-2 border-primary-500 border-t-transparent animate-spin" /> Uploading...</span>
                          : <><Camera size={15} /> Upload Photo</>
                        }
                        <input type="file" className="hidden" onChange={handleShopPhotoUpload} accept="image/*" disabled={uploading} />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Location Card */}
            <div className={`bg-white rounded-2xl border border-border shadow-soft p-6 md:p-7 ${activeTab === 'Location' ? 'block' : 'hidden'} lg:block`}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6 pb-4 border-b border-border">
                <h2 className="font-heading font-bold text-navy-500 text-lg flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
                    <MapIcon size={16} className="text-primary-500" />
                  </div>
                  Shop Location
                </h2>
                <button type="button" onClick={handleLiveLocation}
                  className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl transition-all active:scale-95 text-primary-500 bg-primary-50 hover:bg-primary-500 hover:text-white border border-primary-100 hover:border-primary-500">
                  <Navigation size={14} /> Use Live Location
                </button>
              </div>

              {/* Search */}
              <div className="flex gap-2 mb-4">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={16} className="text-text-muted" />
                  </div>
                  <input type="text" placeholder="Search City, Area, or Landmark"
                    value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white border border-border rounded-xl text-sm font-medium outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15 transition-all" />
                </div>
                <button type="button" onClick={handleLocationSearch}
                  className="px-5 py-3 rounded-xl font-bold text-sm text-white transition-all active:scale-95"
                  style={{ background: 'linear-gradient(135deg,#0F4C75,#09314E)' }}>
                  Search
                </button>
              </div>

              {/* Map */}
              <div className="rounded-xl overflow-hidden border border-border h-[320px] relative" style={{ zIndex: 0 }}>
                <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%', zIndex: 0 }}>
                  <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
                  <LocationPicker position={position} setPosition={setPosition} />
                </MapContainer>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur px-4 py-1.5 rounded-full text-xs font-bold text-navy-500 shadow-card border border-border pointer-events-none z-[400]">
                  Click map to move pin
                </div>
              </div>
            </div>

            {/* Save button */}
            <button type="submit"
              className={`w-full py-4 rounded-xl font-heading font-bold text-white text-lg items-center justify-center gap-2 transition-all active:scale-[0.98] ${['Profile', 'Location'].includes(activeTab) ? 'flex' : 'hidden'} lg:flex`}
              style={{ background: 'linear-gradient(135deg,#FF6B35,#E55A2B)', boxShadow: '0 4px 20px rgba(255,107,53,0.35)' }}>
              <Save size={20} /> Save All Changes
            </button>
          </form>

          {/* ── RIGHT: QR + Menu builder ───────────────────────────────── */}
          <div className="lg:col-span-5 space-y-6 flex flex-col">

            {/* QR Code Card */}
            <div className={`rounded-2xl p-6 text-center text-white relative overflow-hidden shadow-card ${activeTab === 'QR' ? 'block' : 'hidden'} lg:block`}
              style={{ background: 'linear-gradient(135deg,#0F4C75,#09314E)' }}>
              <div className="absolute top-0 right-0 p-4 opacity-10"><QrCode size={80} /></div>
              <div className="absolute bottom-0 left-0 w-40 h-40 rounded-full opacity-10"
                style={{ background: 'radial-gradient(circle, #FF6B35, transparent)' }} />

              <h2 className="font-heading font-bold text-lg mb-5 flex items-center justify-center gap-2 relative z-10">
                <QrCode size={20} /> Your Payment QR
              </h2>

              <div className="bg-white p-4 rounded-2xl inline-block shadow-modal relative z-10 mb-4">
                {shopData.upiId
                  ? <QRCodeSVG value={`upi://pay?pa=${shopData.upiId}&pn=${shopData.name}&cu=INR`} size={150} level="H" />
                  : (
                    <div className="w-[150px] h-[150px] flex flex-col items-center justify-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 px-4">
                      <Smartphone size={28} className="text-gray-300 mb-2" />
                      <span className="text-gray-400 text-[10px] font-bold uppercase text-center leading-tight">Add UPI ID to generate QR</span>
                    </div>
                  )
                }
              </div>

              <p className="text-navy-200 text-sm relative z-10 leading-relaxed">
                Print & display this QR for instant UPI payments
              </p>
            </div>

            {/* Digital Menu Builder */}
            <div className={`bg-white rounded-2xl border border-border shadow-soft p-6 ${activeTab === 'Menu' ? 'block' : 'hidden'} lg:block`}>
              <h2 className="font-heading font-bold text-navy-500 text-lg flex items-center gap-2 mb-5 pb-3 border-b border-border">
                <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
                  <Package size={16} className="text-primary-500" />
                </div>
                Digital Menu
              </h2>

              {/* Add item form */}
              <div className="bg-gray-50 rounded-xl p-4 border border-border mb-5">
                <div className="flex flex-col sm:flex-row gap-3 mb-3">
                  {/* Photo box */}
                  <div className="relative w-full sm:w-24 h-24 bg-white rounded-xl overflow-hidden border border-gray-200 shadow-soft flex-shrink-0">
                    {newItem.photoPreview ? (
                      <img src={newItem.photoPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <label className="cursor-pointer w-full h-full flex flex-col items-center justify-center text-text-muted hover:bg-primary-50 hover:text-primary-500 transition-colors">
                        <Camera size={22} className="mb-1" />
                        <span className="text-[10px] font-bold uppercase">Photo</span>
                        <input type="file" className="hidden" onChange={handleMenuPhotoSelect} accept="image/*" />
                      </label>
                    )}
                  </div>
                  {/* Text inputs */}
                  <div className="flex-1 flex flex-col gap-2.5 justify-center">
                    <input type="text" placeholder="Item Name (e.g. Samosa)"
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15"
                      value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} />
                    <input type="number" placeholder="Price (₹)"
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15"
                      value={newItem.price} onChange={e => setNewItem({ ...newItem, price: e.target.value })} />
                  </div>
                </div>
                <button type="button" onClick={addMenuItem}
                  className="w-full py-2.5 rounded-xl font-bold text-sm transition-all active:scale-95 flex items-center justify-center gap-2 text-primary-500 bg-primary-50 border border-primary-100 hover:bg-primary-500 hover:text-white hover:border-primary-500 hover:shadow-glow">
                  <Plus size={17} /> Add to Menu
                </button>
              </div>

              {/* Menu items grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto no-scrollbar">
                {menuItems.length === 0 ? (
                  <div className="col-span-full py-10 text-center border-2 border-dashed border-gray-200 rounded-xl">
                    <Package size={28} className="text-gray-200 mx-auto mb-2" />
                    <p className="text-sm font-bold text-text-muted">No items yet</p>
                  </div>
                ) : menuItems.map((item) => (
                  <div key={item._id} className="border border-border rounded-xl p-2 relative group bg-white shadow-soft hover:border-primary-200 transition-colors">
                    <img
                      src={item.photoUrl || 'https://via.placeholder.com/300x200?text=Food'}
                      className="w-full h-20 object-cover rounded-lg mb-2 bg-gray-100"
                      alt={item.name}
                    />
                    <p className="font-bold text-sm text-navy-500 truncate px-1">{item.name}</p>
                    <p className="text-primary-500 font-black text-sm px-1 mb-1">₹{item.price}</p>
                    <button
                      onClick={() => deleteItem(item._id)}
                      className="absolute top-2 right-2 w-7 h-7 bg-black/50 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 flex items-center justify-center active:scale-95"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
