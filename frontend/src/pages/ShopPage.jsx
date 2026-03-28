import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../lib/api';
import { QRCodeSVG } from 'qrcode.react';
import { Star, MapPin, Phone, Info, Clock, CheckCircle, XCircle, Send, Plus, Minus, Check, Map, Download } from 'lucide-react';

export default function ShopPage() {
  const { id } = useParams();
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Cart & Payment states
  const [cart, setCart] = useState([]);
  const [showQR, setShowQR] = useState(false);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    const fetchShop = async () => {
      try {
        const res = await api.get(`/api/vendors/${id}`);
        const { vendor, menuItems, reviews, avgRating } = res.data.data;
        setVendor({ ...vendor, menuItems, reviews, avgRating });
      } catch (err) {
        console.error("Error loading shop details");
      } finally {
        setLoading(false);
      }
    };
    fetchShop();
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await api.post(`/api/vendors/${id}/reviews`, { rating, comment });
      setVendor({
        ...vendor,
        reviews: res.data.data.reviews,
        avgRating: res.data.data.avgRating
      });
      setComment('');
      setRating(5);
    } catch (err) {
      alert("Could not submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  // Cart Logic
  const addToCart = (item) => {
    const existing = cart.find(c => c._id === item._id);
    if (existing) {
      setCart(cart.map(c => c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const updateQuantity = (itemId, delta) => {
    setCart(cart.map(c => {
      if (c._id === itemId) {
        return { ...c, quantity: Math.max(0, c.quantity + delta) };
      }
      return c;
    }).filter(c => c.quantity > 0));
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Payment Logic
  const handlePaymentComplete = () => {
    setReceipt({
      vendorName: vendor.name,
      items: [...cart],
      totalAmount,
      date: new Date().toLocaleString(),
      transactionId: 'TXN' + Math.floor(Math.random() * 1e11)
    });
    setCart([]);
    setShowQR(false);
  };

  // Maps Routing Logic
  const openRoute = () => {
    if (navigator.geolocation && vendor.latitude && vendor.longitude) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          window.open(`https://www.google.com/maps/dir/?api=1&origin=${pos.coords.latitude},${pos.coords.longitude}&destination=${vendor.latitude},${vendor.longitude}`);
        },
        () => alert("Please allow location tracking to get directions.")
      );
    } else {
      alert("Vendor location map is unavailable.");
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  );

  if (!vendor) return (
    <div className="p-20 text-center text-red-500 font-bold">
      Shop not found. It may have been removed.
    </div>
  );

  return (
    <div className="container mx-auto p-4 max-w-6xl pb-24">
      {/* Banner & Profile Info */}
      <div className="bg-primary text-white p-6 md:p-8 rounded-[2rem] shadow-2xl mb-8 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${vendor.isOpen ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]' : 'bg-red-500'}`}>
              {vendor.isOpen ? <><Clock size={14}/> Open Now</> : <><XCircle size={14}/> Closed</>}
            </div>
            <div className="flex items-center gap-1 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20">
              <Star size={18} className="text-yellow-400" fill="currentColor" />
              <span className="font-bold text-lg">{vendor.avgRating?.toFixed(1) || 'New'}</span>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-black mb-3">{vendor.name}</h1>
              <p className="text-gray-300 flex items-center gap-2 mb-6 text-sm md:text-lg">
                <MapPin size={20} className="text-accent" /> {vendor.city}, {vendor.state}
              </p>
              
              <div className="flex flex-wrap gap-4">
                <div className="bg-white/5 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/10">
                  <p className="font-bold flex items-center gap-2 text-sm"><Phone size={16} className="text-gray-400" /> {vendor.phone}</p>
                </div>
                <div className="bg-white/5 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/10">
                  <p className="font-bold flex items-center gap-2 text-sm text-accent capitalize"><Info size={16} className="text-gray-400" /> {vendor.category}</p>
                </div>
              </div>
            </div>
            {/* New Navigate Button */}
            <button 
              onClick={openRoute}
              className="mt-4 md:mt-0 bg-white text-primary px-6 py-3 rounded-xl font-bold hover:bg-gray-100 transition shadow-lg flex items-center gap-2 w-full md:w-auto justify-center"
            >
              <Map size={18} /> Navigate to Shop
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Menu & Reviews Section */}
        <div className="lg:col-span-2 space-y-10">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-black text-primary">Live Menu</h2>
              <span className="text-gray-400 font-bold bg-gray-100 px-3 py-1 rounded-full text-sm">{vendor.menuItems?.length || 0} Items</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {vendor.menuItems?.map((item) => {
                const inCart = cart.find(c => c._id === item._id);
                return (
                  <div key={item._id} className="bg-white p-3 rounded-3xl shadow-sm border border-gray-100 hover:border-accent hover:shadow-lg transition-all group overflow-hidden">
                    <div className="relative h-40 mb-3 rounded-2xl overflow-hidden">
                      <img 
                        src={item.photoUrl || 'https://via.placeholder.com/300x200?text=No+Image'} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                        alt={item.name} 
                      />
                      {!item.isAvailable && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
                          <span className="text-white font-black text-sm border-2 border-white px-4 py-1 rounded-full uppercase tracking-tighter">Sold Out</span>
                        </div>
                      )}
                    </div>
                    <div className="px-2">
                      <h3 className="font-bold text-lg text-primary truncate" title={item.name}>{item.name}</h3>
                      <div className="flex justify-between items-center mt-2">
                        <p className="text-accent font-black text-xl">₹{item.price}</p>
                        
                        {item.isAvailable ? (
                          inCart ? (
                            <div className="flex items-center gap-3 bg-gray-100 rounded-lg p-1">
                              <button onClick={() => updateQuantity(item._id, -1)} className="bg-white p-1.5 rounded-md shadow-sm active:scale-95 text-gray-700 hover:text-red-500"><Minus size={14}/></button>
                              <span className="font-bold min-w-[1.5rem] text-center">{inCart.quantity}</span>
                              <button onClick={() => updateQuantity(item._id, 1)} className="bg-white p-1.5 rounded-md shadow-sm active:scale-95 text-gray-700 hover:text-green-500"><Plus size={14}/></button>
                            </div>
                          ) : (
                            <button onClick={() => addToCart(item)} className="bg-accent/10 text-accent font-bold px-4 py-2 rounded-lg hover:bg-accent hover:text-white transition active:scale-95">
                              Add +
                            </button>
                          )
                        ) : (
                          <XCircle className="text-gray-400" size={24} />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {(!vendor.menuItems || vendor.menuItems.length === 0) && (
              <div className="bg-gray-50 p-12 rounded-3xl text-center border-2 border-dashed border-gray-200">
                <p className="text-gray-400 font-bold italic">This vendor hasn't uploaded a menu yet.</p>
              </div>
            )}
          </div>

          {/* Reviews Section */}
          <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-gray-100">
            <h2 className="text-2xl font-black text-primary mb-6">Customer Reviews</h2>
            
            <form onSubmit={submitReview} className="mb-8 bg-gray-50 p-5 rounded-2xl border border-gray-200">
              <h3 className="font-bold mb-3 text-gray-700">Write a Review</h3>
              <div className="flex items-center gap-2 mb-4">
                {[1,2,3,4,5].map(num => (
                  <button type="button" key={num} onClick={() => setRating(num)} className="focus:outline-none">
                    <Star size={24} className={num <= rating ? "text-yellow-400 fill-current" : "text-gray-300"} />
                  </button>
                ))}
              </div>
              <div className="flex gap-4">
                <input type="text" value={comment} onChange={e => setComment(e.target.value)} placeholder="How were the snacks?" className="flex-1 p-3 rounded-xl border outline-none focus:ring-2 focus:ring-primary/20" required />
                <button type="submit" disabled={submittingReview} className="bg-primary text-white px-5 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-opacity-90">
                  {submittingReview ? '...' : <><Send size={16}/> Submit</>}
                </button>
              </div>
            </form>

            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {vendor.reviews?.length > 0 ? vendor.reviews.map((rev, idx) => (
                <div key={idx} className="p-4 border border-gray-100 rounded-2xl bg-white shadow-sm flex flex-col">
                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(rev.rating)].map((_, i) => <Star key={i} size={12} className="text-yellow-400 fill-current" />)}
                  </div>
                  <p className="text-gray-700 font-medium text-sm">"{rev.comment}"</p>
                </div>
              )) : (
                <p className="text-gray-400 italic font-bold">No reviews yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic Sidebar: Cart -> Payment -> Receipt */}
        <div>
          <div className="bg-white p-6 rounded-[2.5rem] shadow-2xl border border-gray-100 sticky top-8">
            
            {/* 1. Receipt View */}
            {receipt ? (
              <div className="text-center animate-fade-in">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
                  <CheckCircle size={40} className="text-green-500" />
                </div>
                <h3 className="font-black text-2xl text-primary mb-2">Payment Confirmed</h3>
                <p className="text-sm font-bold text-gray-500 mb-6">{receipt.transactionId}</p>
                
                <div className="bg-gray-50 p-4 rounded-2xl mb-6 text-left border border-gray-100">
                  <p className="text-xs text-gray-400 font-bold mb-3">{receipt.date}</p>
                  <div className="space-y-2 mb-4">
                    {receipt.items.map(item => (
                      <div key={item._id} className="flex justify-between text-sm">
                        <span className="text-gray-700"><span className="text-accent font-bold">{item.quantity}x</span> {item.name}</span>
                        <span className="font-bold">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-dashed border-gray-300 pt-3 flex justify-between items-center text-lg">
                    <span className="font-black">Total Paid:</span>
                    <span className="font-black text-green-600">₹{receipt.totalAmount}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <button onClick={() => window.print()} className="w-full bg-primary text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2 hover:bg-opacity-90">
                    <Download size={18} /> Download Receipt
                  </button>
                  <button onClick={() => setReceipt(null)} className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200">
                    Order More
                  </button>
                </div>
              </div>

            // 2. QR Code Payment View
            ) : showQR ? (
              <div className="text-center animate-fade-in">
                <h3 className="font-black text-2xl text-primary mb-2">Scan to Pay</h3>
                <p className="text-gray-500 text-sm mb-6 font-medium">Complete payment via UPI app</p>
                
                <div className="bg-gradient-to-br from-green-50 to-white p-5 rounded-[2rem] border-2 border-dashed border-green-200 inline-block mb-6 shadow-inner relative">
                  <QRCodeSVG 
                    value={`upi://pay?pa=${vendor.upiId}&pn=${encodeURIComponent(vendor.name)}&cu=INR&am=${totalAmount}`} 
                    size={180}
                    includeMargin={true}
                    level="H"
                  />
                  <div className="absolute top-2 right-2 flex items-center justify-center pointer-events-none">
                    <span className="bg-green-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest shadow-lg">Exact Amount</span>
                  </div>
                </div>

                <div className="bg-green-50/50 p-4 rounded-2xl mb-6 text-xl border border-green-100">
                  <span className="font-black text-gray-700">Total: </span>
                  <span className="font-black text-green-600">₹{totalAmount}</span>
                </div>

                <div className="space-y-3">
                  <button onClick={handlePaymentComplete} className="w-full bg-green-500 text-white py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 hover:bg-green-600 shadow-lg shadow-green-500/30">
                    <Check size={20} /> I Have Paid
                  </button>
                  <button onClick={() => setShowQR(false)} className="w-full text-gray-500 font-bold p-2 hover:bg-gray-50 rounded-lg">
                    Cancel / Edit Cart
                  </button>
                </div>
              </div>

            // 3. Cart View
            ) : (
              <div className="flex flex-col h-full min-h-[400px]">
                <h3 className="font-black text-2xl text-primary mb-6 flex justify-between items-center">
                  Your Cart
                  {cart.length > 0 && <span className="text-sm bg-accent text-white px-3 py-1 rounded-full">{cart.length}</span>}
                </h3>
                
                {cart.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-6 border-2 border-dashed border-gray-100 rounded-3xl">
                    <div className="text-4xl mb-3 opacity-50">🛒</div>
                    <p className="font-bold">Cart is empty</p>
                    <p className="text-sm mt-1">Add some snacks!</p>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 space-y-4 max-h-[300px] overflow-y-auto mb-6 pr-2">
                      {cart.map(item => (
                        <div key={item._id} className="flex justify-between items-center bg-gray-50 p-3 rounded-2xl border border-gray-100">
                          <div className="flex-1 min-w-0 pr-2">
                            <h4 className="font-bold text-sm text-gray-800 truncate">{item.name}</h4>
                            <p className="text-accent font-bold text-sm">₹{item.price}</p>
                          </div>
                          
                          <div className="flex items-center gap-2 bg-white rounded-lg p-1 border shadow-sm">
                            <button onClick={() => updateQuantity(item._id, -1)} className="p-1 px-2 text-gray-500 hover:text-red-500 focus:outline-none font-bold">-</button>
                            <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item._id, 1)} className="p-1 px-2 text-gray-500 hover:text-green-500 focus:outline-none font-bold">+</button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-2xl bg-gray-50 p-5 border border-gray-100 mt-auto">
                      <div className="flex justify-between items-center mb-6">
                        <span className="text-gray-500 font-bold">Total Pay</span>
                        <span className="text-2xl font-black text-primary">₹{totalAmount}</span>
                      </div>
                      
                      {vendor.upiId ? (
                        <button 
                          onClick={() => setShowQR(true)}
                          className="w-full bg-primary text-white py-4 rounded-xl font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition"
                        >
                          Checkout & Pay
                        </button>
                      ) : (
                        <button disabled className="w-full bg-gray-300 text-gray-500 py-4 rounded-xl font-bold cursor-not-allowed">
                          UPI Not Available
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}