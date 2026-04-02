import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../lib/api';
import { QRCodeSVG } from 'qrcode.react';
import {
  Star, MapPin, Phone, Info, Clock, CheckCircle, XCircle,
  Send, Plus, Minus, Check, Map, Download, ShoppingBag, ArrowRight, Store
} from 'lucide-react';

export default function ShopPage() {
  // ── All logic untouched ────────────────────────────────────────────────────
  const { id } = useParams();
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewerName, setReviewerName] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [cart, setCart] = useState([]);
  const [showQR, setShowQR] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [activeTxn, setActiveTxn] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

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
    if (!comment.trim() || !reviewerName.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await api.post(`/api/vendors/${id}/reviews`, { 
        rating, 
        comment, 
        customerName: reviewerName 
      });
      setVendor({ ...vendor, reviews: res.data.data.reviews, avgRating: res.data.data.avgRating });
      setComment('');
      setReviewerName('');
      setRating(5);
      alert("Review submitted successfully!");
    } catch (err) {
      alert("Could not submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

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
      if (c._id === itemId) return { ...c, quantity: Math.max(0, c.quantity + delta) };
      return c;
    }).filter(c => c.quantity > 0));
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckoutInit = async () => {
    setIsProcessing(true);
    try {
      const formattedItems = cart.map(c => ({ name: c.name, price: c.price, quantity: c.quantity, itemId: c._id }));
      const res = await api.post('/api/payment/initiate', {
        vendorId: id,
        items: formattedItems,
        totalAmount
      });
      
      const orderData = res.data.data;
      
      if (orderData.isMock) {
        alert("Razorpay API Keys missing in backend .env! Simulating a successful payment locally.");
        try {
          const verifyRes = await api.post('/api/payment/verify', {
            razorpay_order_id: orderData.orderId,
            isMock: true
          });
          const finalOrder = verifyRes.data.data;
          setReceipt({
            vendorName: vendor.name,
            items: [...cart],
            totalAmount,
            date: new Date(finalOrder.updatedAt).toLocaleString(),
            transactionId: finalOrder.razorpayOrderId
          });
          setCart([]);
        } catch (verifyErr) {
          alert("Mock Simulation Failed");
        }
        setIsProcessing(false);
        return;
      }
      
      const options = {
        key: orderData.razorpayKeyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: orderData.vendorName,
        description: "VendorConnect Digital Order",
        order_id: orderData.orderId,
        handler: async function (response) {
          try {
            const verifyRes = await api.post('/api/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            const finalOrder = verifyRes.data.data;
            setReceipt({
              vendorName: vendor.name,
              items: [...cart],
              totalAmount,
              date: new Date(finalOrder.updatedAt).toLocaleString(),
              transactionId: finalOrder.razorpayOrderId
            });
            setCart([]);
          } catch (verifyErr) {
            alert(verifyErr.response?.data?.error || "Payment signature failed verification.");
          }
        },
        prefill: {
          name: "Customer",
          contact: "9999999999"
        },
        theme: {
          color: "#FF6B35"
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response){
        alert("Payment Failed: " + response.error.description);
      });
      rzp.open();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to initiate Razorpay checkout");
    } finally {
      setIsProcessing(false);
    }
  };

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
  // ──────────────────────────────────────────────────────────────────────────

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="relative mb-5">
        <div className="h-16 w-16 rounded-full border-4 border-primary-100 border-t-primary-500 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Store size={22} className="text-primary-500" />
        </div>
      </div>
      <p className="font-heading font-bold text-navy-500 text-lg">Loading Shop Details...</p>
    </div>
  );

  if (!vendor) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
      <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-6">
        <Store size={40} className="text-red-300" />
      </div>
      <h2 className="font-heading text-2xl font-black text-navy-500 mb-2">Shop Not Found</h2>
      <p className="text-text-secondary text-center max-w-sm">This shop may have been removed or the link is broken.</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-28 page-enter">

      {/* ── HERO BANNER ────────────────────────────────────────────────────── */}
      <div className="relative text-white overflow-hidden bg-gradient-to-r from-primary-600 to-primary-500">
        {/* Decorative */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-24 -right-12 w-72 h-72 bg-primary-500/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-24 left-1/3 w-48 h-48 bg-white/5 rounded-full blur-2xl" />
          <div className="absolute inset-0 opacity-[0.04]"
            style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-10 md:py-14">
          {/* Status badges row */}
          <div className="flex items-center justify-between mb-8">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide border ${
              vendor.isOpen
                ? 'bg-green-500/15 border-green-400/30 text-green-300'
                : 'bg-red-500/15 border-red-400/30 text-red-300'
            }`}>
              {vendor.isOpen ? <><Clock size={12} /> Open Now</> : <><XCircle size={12} /> Closed</>}
            </div>
            {vendor.avgRating > 0 && (
              <div className="flex items-center gap-1.5 bg-white text-primary-500 font-bold px-4 py-1.5 rounded-full shadow-sm relative z-20">
                <div className="flex items-center gap-0.5">
                  {[1,2,3,4,5].map((star) => (
                    <svg key={star} className={`w-3.5 h-3.5 ${
                      star <= Math.round(vendor.avgRating)
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-gray-200 fill-gray-200'
                    }`} viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                  ))}
                </div>
                <span className="font-heading font-bold text-sm ml-1">{Number(vendor.avgRating).toFixed(1)}</span>
                <span className="text-primary-400 text-xs font-normal">({vendor.totalReviews || vendor.reviews?.length || 0} reviews)</span>
              </div>
            )}
          </div>

          {/* Shop info */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div>
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-black tracking-tight mb-3 leading-tight text-white">
                {vendor?.name?.length > 2 ? vendor.name : (vendor?.name ? vendor.name + ' (Setup pending)' : 'Shop Name')}
              </h1>
              <p className="text-white/80 flex items-center gap-2 mb-5 text-sm md:text-base">
                <MapPin size={16} className="text-white" /> {vendor.city}, {vendor.state}
              </p>
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2 bg-white/20 text-white rounded-full px-4 py-1.5 text-sm backdrop-blur-sm">
                  <Phone size={15} className="text-white" />
                  <span className="font-semibold">{vendor.phone}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/20 text-white rounded-full px-4 py-1.5 text-sm backdrop-blur-sm">
                  <span className="text-lg leading-none">{getCategoryEmoji(vendor.category)}</span>
                  <span className="font-semibold capitalize text-white">{vendor.category}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/20 text-white rounded-full px-4 py-1.5 text-sm backdrop-blur-sm">
                  <ShoppingBag size={15} className="text-white" />
                  <span className="font-semibold">{vendor.totalOrders || 0} Orders</span>
                </div>
                {vendor.reviews?.length > 0 && (
                  <div className="flex items-center gap-1.5 bg-green-500/20 backdrop-blur-sm px-4 py-1.5 rounded-full border border-green-400/30 text-green-100 text-sm font-bold">
                    <CheckCircle size={15} /> Verified
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={openRoute}
              className="flex items-center justify-center gap-2 bg-white text-primary-500 px-8 py-4 rounded-2xl font-heading font-bold hover:bg-gray-50 active:scale-95 transition-all shadow-xl lg:flex-shrink-0"
            >
              <Map size={20} />
              Navigate to Shop
            </button>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ─────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="grid lg:grid-cols-12 gap-8">

          {/* ── MENU + REVIEWS ── */}
          <div className="lg:col-span-8 space-y-10">

            {/* Menu */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-heading text-2xl font-black text-primary-500">Live Menu</h2>
                <span className="badge bg-navy-50 text-navy-500 border border-navy-100">
                  {vendor.menuItems?.length || 0} Items
                </span>
              </div>

              {(!vendor.menuItems || vendor.menuItems.length === 0) ? (
                <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border-2 border-dashed border-border text-center">
                  <ShoppingBag size={40} className="text-gray-200 mb-3" />
                  <p className="font-heading font-bold text-navy-400 text-lg">Menu coming soon</p>
                  <p className="text-text-muted text-sm mt-1">Check back once the vendor updates their shop.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {vendor.menuItems.map((item) => {
                    const inCart = cart.find(c => c._id === item._id);
                    return (
                      <div key={item._id} className="bg-white rounded-2xl border border-border shadow-soft hover:shadow-card hover:-translate-y-0.5 hover:border-primary-200 transition-all duration-200 overflow-hidden group flex flex-col">
                        {/* Image */}
                        <div className="relative h-44 overflow-hidden bg-gray-50">
                          <img
                            src={item.photoUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            alt={item.name}
                          />
                          {!item.isAvailable && (
                            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                              <span className="text-white font-heading font-black text-sm border-2 border-white/50 px-4 py-1.5 rounded-full uppercase tracking-widest">
                                Sold Out
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="p-4 flex-1 flex flex-col">
                          <h3 className="font-heading font-bold text-navy-500 text-lg mb-1 line-clamp-1">{item.name}</h3>
                          <div className="mt-auto flex items-center justify-between pt-3">
                            <p className="font-heading font-black text-2xl text-primary-500">₹{item.price}</p>

                            {item.isAvailable ? (
                              inCart ? (
                                <div className="flex items-center gap-2 bg-gray-50 border border-border rounded-xl p-1">
                                  <button onClick={() => updateQuantity(item._id, -1)}
                                    className="w-8 h-8 rounded-lg bg-white shadow-soft flex items-center justify-center text-text-secondary hover:text-red-500 hover:bg-red-50 active:scale-95 transition-all">
                                    <Minus size={15} />
                                  </button>
                                  <span className="font-bold text-navy-500 min-w-[20px] text-center">{inCart.quantity}</span>
                                  <button onClick={() => updateQuantity(item._id, 1)}
                                    className="w-8 h-8 rounded-lg bg-white shadow-soft flex items-center justify-center text-text-secondary hover:text-green-500 hover:bg-green-50 active:scale-95 transition-all">
                                    <Plus size={15} />
                                  </button>
                                </div>
                              ) : (
                                <button onClick={() => addToCart(item)}
                                  className="text-sm font-bold px-5 py-2.5 rounded-xl transition-all duration-200 active:scale-95 bg-primary-500 text-white hover:bg-primary-600 border-none shadow-glow">
                                  Add
                                </button>
                              )
                            ) : (
                              <span className="text-xs font-bold text-text-muted bg-gray-100 px-3 py-1.5 rounded-full flex items-center gap-1">
                                <XCircle size={12} /> Unavailable
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-2xl border border-border shadow-soft p-6 md:p-8">
              <h2 className="font-heading text-2xl font-black text-primary-500 mb-6">Customer Reviews</h2>

              {/* Review form */}
              <form onSubmit={submitReview} className="mb-8 bg-gray-50 rounded-xl p-5 border border-border">
                <p className="text-xs font-bold uppercase tracking-wider text-text-muted mb-4">Leave a Review</p>
                <div className="flex items-center gap-2 mb-4">
                  {[1,2,3,4,5].map(num => (
                    <button type="button" key={num} onClick={() => setRating(num)}
                      className="focus:outline-none transition-transform hover:scale-110 active:scale-90">
                      <Star size={26} className={num <= rating ? "text-yellow-400 fill-yellow-400 drop-shadow-sm" : "text-gray-200"} />
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-3">
                  <input
                    type="text"
                    value={reviewerName}
                    onChange={e => setReviewerName(e.target.value)}
                    placeholder="Your Name (required)"
                    className="w-full px-4 py-3 bg-white rounded-xl border border-border outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15 text-sm font-medium transition-all"
                    required
                  />
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      placeholder="How was the food and service?"
                      className="flex-1 px-4 py-3 bg-white rounded-xl border border-border outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15 text-sm font-medium transition-all"
                      required
                    />
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="flex items-center justify-center gap-2 text-white px-6 py-3 rounded-xl font-bold text-sm active:scale-95 disabled:opacity-50 transition-all sm:w-auto w-full bg-primary-500 hover:bg-primary-600 shadow-glow"
                    >
                      {submittingReview ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Send size={16} /> Submit</>}
                    </button>
                  </div>
                </div>
              </form>

              {/* Review list */}
              <div className="space-y-4 max-h-[380px] overflow-y-auto no-scrollbar">
                {vendor.reviews?.length > 0 ? vendor.reviews.map((rev, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 border border-border rounded-xl">
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} className={i < rev.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200"} />
                      ))}
                    </div>
                    <p className="text-text-secondary text-sm leading-relaxed">"{rev.comment}"</p>
                  </div>
                )) : (
                  <div className="text-center py-8">
                    <Star size={36} className="mx-auto text-gray-200 mb-3" />
                    <p className="text-text-muted text-sm font-medium">No reviews yet. Be the first to share your experience!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── CART / QR / RECEIPT SIDEBAR ── */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 self-start">
            <div className="bg-white rounded-2xl border border-border shadow-card overflow-hidden">

              {/* Receipt */}
              {receipt ? (
                <div className="p-6 text-center animate-fade-in">
                  <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-5 ring-4 ring-green-100">
                    <CheckCircle size={40} className="text-green-500" />
                  </div>
                  <h3 className="font-heading font-black text-2xl text-navy-500 mb-1">Payment Done!</h3>
                  <p className="text-xs font-bold text-text-muted mb-6 tracking-widest uppercase">{receipt.transactionId}</p>

                  <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left border border-border">
                    <p className="text-xs text-text-muted font-bold mb-3">{receipt.date}</p>
                    <div className="space-y-2 mb-4 max-h-44 overflow-y-auto no-scrollbar">
                      {receipt.items.map(item => (
                        <div key={item._id} className="flex justify-between text-sm">
                          <span className="text-text-secondary"><span className="text-primary-500 font-bold">{item.quantity}x</span> {item.name}</span>
                          <span className="font-bold text-navy-500">₹{item.price * item.quantity}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-dashed border-border pt-3 flex justify-between">
                      <span className="font-bold text-navy-500">Total Paid</span>
                      <span className="font-black text-green-600 text-lg">₹{receipt.totalAmount}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <button onClick={() => window.print()}
                      className="w-full py-3.5 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all active:scale-95 bg-primary-500 hover:bg-primary-600 shadow-glow">
                      <Download size={17} /> Download Receipt
                    </button>
                    <button onClick={() => setReceipt(null)}
                      className="w-full py-3.5 rounded-xl font-bold text-text-secondary bg-gray-100 hover:bg-gray-200 transition-colors active:scale-95">
                      Order More
                    </button>
                  </div>
                </div>

              ) : (
                <div className="flex flex-col">
                  {/* Cart header */}
                  <div className="flex items-center justify-between px-5 py-4 border-b border-primary-600 bg-primary-500">
                    <h3 className="font-heading font-bold text-white text-lg">Your Basket</h3>
                    {cart.length > 0 && (
                      <span className="bg-primary-500 text-white text-xs font-black px-2.5 py-1 rounded-full shadow-glow">
                        {cart.length} item{cart.length !== 1 && 's'}
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex flex-col flex-1 min-h-[320px]">
                    {cart.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-3 border-2 border-dashed border-border">
                          <ShoppingBag size={28} className="text-gray-300" />
                        </div>
                        <p className="font-heading font-bold text-navy-400 text-base">Cart is empty</p>
                        <p className="text-text-muted text-xs mt-1">Add items from the menu above</p>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-2.5 max-h-[280px] overflow-y-auto no-scrollbar mb-4">
                          {cart.map(item => (
                            <div key={item._id} className="flex items-center justify-between bg-gray-50 rounded-xl p-3 border border-border">
                              <div className="min-w-0 pr-3">
                                <p className="font-bold text-navy-500 text-sm truncate">{item.name}</p>
                                <p className="text-primary-500 font-bold text-sm">₹{item.price}</p>
                              </div>
                              <div className="flex items-center gap-1.5 bg-white border border-border rounded-lg p-1 flex-shrink-0">
                                <button onClick={() => updateQuantity(item._id, -1)}
                                  className="w-7 h-7 flex items-center justify-center text-text-secondary hover:text-red-500 hover:bg-red-50 rounded transition-all active:scale-95">
                                  <Minus size={13} />
                                </button>
                                <span className="text-xs font-black text-navy-500 w-5 text-center">{item.quantity}</span>
                                <button onClick={() => updateQuantity(item._id, 1)}
                                  className="w-7 h-7 flex items-center justify-center text-text-secondary hover:text-green-500 hover:bg-green-50 rounded transition-all active:scale-95">
                                  <Plus size={13} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Totals */}
                        <div className="bg-gray-50 rounded-xl p-4 border border-border mb-4">
                          <div className="flex justify-between text-sm text-text-secondary mb-1.5">
                            <span>Subtotal</span><span>₹{totalAmount}</span>
                          </div>
                          <div className="flex justify-between text-sm text-green-600 font-semibold mb-3 pb-3 border-b border-dashed border-border">
                            <span>Platform Fee</span><span>₹0</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-navy-500">Total Pay</span>
                            <span className="font-black text-primary-500 text-2xl">₹{totalAmount}</span>
                          </div>
                        </div>

                        {vendor.upiId ? (
                          <button onClick={handleCheckoutInit} disabled={isProcessing}
                            className="w-full py-4 rounded-xl font-heading font-bold text-white text-lg flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50"
                            style={{ background: 'linear-gradient(135deg,#FF6B35,#E55A2B)', boxShadow: '0 4px 15px rgba(255,107,53,0.35)' }}>
                            {isProcessing ? 'Processing...' : 'Secure Checkout'} {isProcessing ? null : <ArrowRight size={20} />}
                          </button>
                        ) : (
                          <button disabled className="w-full py-4 rounded-xl font-bold text-text-muted bg-gray-100 cursor-not-allowed">
                            UPI Not Setup by Vendor
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}