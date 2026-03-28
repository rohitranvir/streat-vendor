import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { QRCodeSVG } from 'qrcode.react';
import { Save, Package, MapPin, Store, Smartphone, Plus, Trash2, Camera, Image as ImageIcon, Navigation, Search } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import { useMap } from 'react-leaflet';

function LocationPicker({ position, setPosition }) {
  const map = useMap();
  
  useEffect(() => {
    if(position && position[0] && position[1]) {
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
  const { user } = useAuth();
  
  const [shopData, setShopData] = useState({
    name: '', category: 'food', description: '', upiId: '',
    city: '', state: '', isOpen: true, latitude: 20.5937, longitude: 78.9629
  });
  const [position, setPosition] = useState([20.5937, 78.9629]);
  const [menuItems, setMenuItems] = useState([]);
  const [newItem, setNewItem] = useState({ name: '', price: '', photo: null, photoPreview: '' });
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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

    // Remove empty strings or undefined so we don't accidentally overwrite with blanks
    Object.keys(payload).forEach(k => {
      if (payload[k] === undefined || payload[k] === '') {
        delete payload[k];
      }
    });

    try {
      if (!payload.latitude || !payload.longitude) {
        throw new Error("Please click on the map to set your Shop Location.");
      }
      if (!payload.name) {
        throw new Error("Shop Name is required.");
      }
      
      await api.put('/api/vendors/profile', payload);
      alert("Shop Profile Updated! 🚀");
    } catch (err) { 
      alert(err.response?.data?.error || err.message || "Update failed. Check all fields."); 
    }
  };

  const handleLiveLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setPosition([pos.coords.latitude, pos.coords.longitude]);
      }, () => alert("Could not get live location. Please allow permissions."));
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
      const res = await api.post('/api/menu', formData);
      setMenuItems([res.data.data.menuItem, ...menuItems]);
      setNewItem({ name: '', price: '', photo: null, photoPreview: '' });
    } catch (err) { 
      alert(err.response?.data?.error || "Could not add item."); 
    }
  };

  const deleteItem = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      await api.delete(`/api/menu/${id}`);
      setMenuItems(menuItems.filter(item => item._id !== id));
    } catch (err) { 
      alert("Delete failed"); 
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl pb-20">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
          <Store /> My Digital Shop
        </h1>
        <div className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm border">
          <span className="font-medium text-sm">{shopData.isOpen ? "Shop is Open" : "Shop is Closed"}</span>
          <button 
            type="button"
            onClick={() => setShopData({...shopData, isOpen: !shopData.isOpen})}
            className={`w-12 h-6 rounded-full transition-colors relative ${shopData.isOpen ? 'bg-green-500' : 'bg-gray-300'}`}
          >
            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${shopData.isOpen ? 'right-1' : 'left-1'}`} />
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4 h-fit">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary"><Smartphone size={20}/> Basic Details</h2>
          <input type="text" placeholder="Shop Name" className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-primary/20" value={shopData.name || ''} onChange={e => setShopData({...shopData, name: e.target.value})} />
          <select className="w-full p-3 border rounded-xl outline-none" value={shopData.category} onChange={e => setShopData({...shopData, category: e.target.value})}>
            <option value="food">Street Food / Snacks</option>
            <option value="vegetables">Fruits & Vegetables</option>
            <option value="beverages">Tea & Beverages</option>
            <option value="other">Other</option>
          </select>
          <textarea placeholder="Tell customers about your shop..." className="w-full p-3 border rounded-xl h-24 outline-none focus:ring-2 focus:ring-primary/20" value={shopData.description || ''} onChange={e => setShopData({...shopData, description: e.target.value})} />
          <input type="text" placeholder="UPI ID (e.g. vendor@okaxis)" className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-primary/20" value={shopData.upiId || ''} onChange={e => setShopData({...shopData, upiId: e.target.value})} />
          
          <div className="flex items-center gap-4 p-4 border rounded-xl bg-gray-50">
            <div className="w-16 h-16 rounded-lg bg-gray-200 overflow-hidden border">
              {shopData.photoUrl ? (
                <img src={shopData.photoUrl} alt="Shop" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <ImageIcon size={24} />
                </div>
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-gray-700 mb-1">Shop Cover Photo</p>
              <label className="cursor-pointer text-sm bg-white border px-3 py-1.5 rounded-lg font-medium hover:bg-gray-50 transition inline-block">
                {uploading ? "Uploading..." : "Upload Photo"}
                <input type="file" className="hidden" onChange={handleShopPhotoUpload} accept="image/*" disabled={uploading} />
              </label>
            </div>
          </div>
          
          <div className="flex justify-between items-center mt-6 mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2 text-primary"><MapPin size={20}/> Shop Location</h2>
            <button type="button" onClick={handleLiveLocation} className="text-sm bg-accent/10 text-accent px-3 py-1.5 rounded-lg font-bold flex items-center gap-2 hover:bg-accent/20">
              <Navigation size={16} /> Live Location
            </button>
          </div>
          <div className="flex gap-2 mb-2">
            <input type="text" placeholder="Search City or Area" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="flex-1 p-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-primary/20" />
            <button type="button" onClick={handleLocationSearch} className="bg-gray-100 p-2 rounded-lg hover:bg-gray-200">
              <Search size={20} className="text-gray-600"/>
            </button>
          </div>
          <div className="rounded-xl overflow-hidden border h-[300px] z-0">
            <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%', zIndex: 0 }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <LocationPicker position={position} setPosition={setPosition} />
            </MapContainer>
          </div>
          
          <button type="submit" className="w-full bg-primary text-white p-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-opacity-90 transition">
            <Save size={20}/> Save Shop Profile
          </button>
        </form>

        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
            <h2 className="text-xl font-bold mb-4 text-primary">Payment QR</h2>
            <div className="bg-gray-50 p-6 rounded-xl inline-block border-2 border-dashed border-gray-200">
              {shopData.upiId ? (
                <QRCodeSVG value={`upi://pay?pa=${shopData.upiId}&pn=${shopData.name}&cu=INR`} size={180} />
              ) : (
                <div className="w-[180px] h-[180px] flex items-center justify-center text-gray-400 text-sm">Add UPI ID to see QR</div>
              )}
            </div>
            <p className="mt-4 text-sm text-gray-600">Scan with GPay or PhonePe.</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold mb-6 text-primary flex items-center gap-2"><Package size={22} /> Digital Menu</h2>
            <div className="space-y-4 p-4 bg-gray-50 rounded-xl border border-gray-200 mb-6">
              <div className="flex gap-4 items-center">
                <div className="relative w-20 h-20 bg-gray-200 rounded-lg overflow-hidden border">
                  {newItem.photoPreview ? (
                    <img src={newItem.photoPreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <label className="cursor-pointer h-full flex flex-col items-center justify-center text-gray-500 hover:bg-gray-300 transition">
                      <Camera size={20} />
                      <input type="file" className="hidden" onChange={handleMenuPhotoSelect} accept="image/*" />
                    </label>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <input type="text" placeholder="Item Name" className="w-full p-2 border rounded-lg text-sm" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} />
                  <input type="number" placeholder="Price (₹)" className="w-full p-2 border rounded-lg text-sm" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} />
                </div>
              </div>
              <button type="button" onClick={addMenuItem} className="w-full bg-accent text-white p-2 rounded-lg font-bold text-sm">
                <Plus size={18} className="inline mr-2" /> Add Item
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 max-h-[400px] overflow-y-auto">
              {menuItems.map((item) => (
                <div key={item._id} className="border rounded-xl p-2 relative group bg-white shadow-sm">
                  <img src={item.photoUrl || 'https://via.placeholder.com/150'} className="w-full h-24 object-cover rounded-lg mb-2" />
                  <h3 className="font-bold text-sm text-primary truncate">{item.name}</h3>
                  <p className="text-accent font-bold text-sm">₹{item.price}</p>
                  <button onClick={() => deleteItem(item._id)} className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition">
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
