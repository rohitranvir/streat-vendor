import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { Search, Navigation, MapPin } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Haversine formula
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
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

export default function MapPage() {
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [userPos, setUserPos] = useState([20.5937, 78.9629]); 
  const [loading, setLoading] = useState(true);
  const [activeVendorPos, setActiveVendorPos] = useState(null);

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

  const filteredVendors = vendors
    .filter(v => v.latitude && v.longitude) 
    .filter(v => v.name?.toLowerCase().includes(search.toLowerCase()))
    .map(v => ({
      ...v,
      distance: getDistance(userPos[0], userPos[1], v.latitude, v.longitude)
    }))
    .filter(v => v.distance < 5) // Within 5km radius
    .sort((a, b) => a.distance - b.distance); 

  if (loading || !userPos || userPos.length < 2) return <div className="h-screen flex items-center justify-center font-bold text-primary">Finding your location...</div>;

  return (
    <div className="h-[calc(100vh-64px)] w-full flex flex-col md:flex-row relative bg-white overflow-hidden">
      
      {/* Sidebar: Nearby Vendors */}
      <div className="w-full md:w-[350px] lg:w-[400px] bg-white shadow-[4px_0_24px_rgba(0,0,0,0.05)] z-[1000] flex flex-col h-[45vh] md:h-full shrink-0">
        <div className="p-5 border-b space-y-4 shrink-0 bg-gray-50/50">
          <h2 className="text-xl font-black text-primary flex items-center gap-2"><MapPin/> Vendors Near Me</h2>
          
          <div className="bg-white rounded-xl shadow-sm flex items-center p-2 border focus-within:ring-2 focus-within:ring-accent/20 transition">
            <Search className="ml-2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search local shops..." 
              className="flex-1 p-2 outline-none text-sm font-medium"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {['', 'food', 'vegetables', 'beverages', 'snacks', 'other'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`whitespace-nowrap px-4 py-1.5 rounded-lg text-[11px] font-bold transition shadow-sm border ${
                  category === cat ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {cat === '' ? 'ALL' : cat.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/30">
          {filteredVendors.length === 0 ? (
            <div className="text-center text-gray-400 text-sm mt-10 p-6">
              <MapPin size={40} className="mx-auto mb-3 opacity-20" />
              <p className="font-bold mb-1">No vendors found nearby</p>
              <p className="text-xs">Try increasing your search area or checking categories</p>
            </div>
          ) : (
            filteredVendors.map((vendor) => (
              <div 
                key={vendor._id} 
                onClick={() => setActiveVendorPos([vendor.latitude, vendor.longitude])}
                className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 hover:border-accent hover:shadow-md cursor-pointer flex justify-between items-center transition group"
              >
                <div className="flex-1 min-w-0 pr-3">
                  <h3 className="font-bold text-gray-900 text-sm truncate group-hover:text-accent transition">{vendor.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-2 py-0.5 rounded capitalize">{vendor.category}</span>
                    <span className="text-[11px] font-medium text-accent">{(vendor.distance).toFixed(1)} km</span>
                  </div>
                </div>
                <Link 
                  to={`/shop/${vendor._id}`} 
                  onClick={(e) => e.stopPropagation()}
                  className="bg-accent/10 text-accent px-4 py-2 rounded-xl text-xs font-bold hover:bg-accent hover:text-white transition shrink-0"
                >
                  View
                </Link>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-1 w-full relative z-0 h-[55vh] md:h-full bg-gray-200">
        <MapContainer 
          center={userPos} 
          zoom={14} 
          style={{ height: '100%', width: '100%' }}
          className="h-full w-full"
          scrollWheelZoom={true}
        >
          <TileLayer 
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" 
          />
          <ChangeView center={activeVendorPos || userPos} />
          
          <Marker position={userPos}>
            <Popup><span className="font-bold text-accent">You are here</span></Popup>
          </Marker>

          {filteredVendors.map((vendor) => (
            <Marker key={vendor._id} position={[vendor.latitude, vendor.longitude]}>
              <Popup className="custom-popup">
                <div className="p-1 min-w-[150px]">
                  <h3 className="font-bold text-gray-900 text-sm mb-1">{vendor.name}</h3>
                  <p className="text-xs text-accent font-bold mb-3">{vendor.distance.toFixed(1)} km away</p>
                  <Link 
                    to={`/shop/${vendor._id}`} 
                    className="block w-full bg-primary text-white text-center py-2 rounded-xl text-xs font-bold hover:bg-primary/90 transition shadow-sm"
                  >
                    Open Menu
                  </Link>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        <button 
          title="Recenter Map"
          type="button"
          onClick={() => {
            setActiveVendorPos(null);
            if (navigator.geolocation) {
               navigator.geolocation.getCurrentPosition(p => setUserPos([p.coords.latitude, p.coords.longitude]));
            }
          }}
          className="absolute bottom-6 right-6 z-[1000] bg-white p-3.5 rounded-full shadow-xl text-primary border border-gray-100 active:scale-95 hover:bg-gray-50 transition"
        >
          <Navigation size={22} fill="currentColor" className="text-accent" />
        </button>
      </div>
    </div>
  );
}