import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config/api';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    ownerName: '',
    phone: '',
    password: '',
    category: 'food',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (field) => (e) =>
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      name: formData.name.trim(),
      ownerName: formData.ownerName.trim(),
      phone: formData.phone.trim(),
      password: formData.password.trim(),
      category: formData.category || 'food',
    };

    // Debug: log exactly what is being sent
    console.log('REGISTER PAYLOAD:', payload);
    console.log('API_URL resolved to:', API_URL);

    try {
      const res = await axios.post(`${API_URL}/api/auth/register`, payload);
      console.log('REGISTER SUCCESS:', res.data);

      const { token, vendor } = res.data.data;
      localStorage.setItem('token', token);
      localStorage.setItem('vendorId', vendor._id);

      navigate('/dashboard');
    } catch (err) {
      console.log('REGISTER ERROR:', err);
      console.log('SERVER RESPONSE:', err.response?.data);
      alert(err.response?.data?.error || err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100">
        <div className="flex justify-center mb-6">
          <div className="bg-primary/10 p-4 rounded-full text-primary">
            <UserPlus size={32} />
          </div>
        </div>
        <h2 className="text-3xl font-bold text-primary mb-2 text-center">Join VendorConnect</h2>
        <p className="text-gray-500 text-center mb-8">Create your free digital shop in 60 seconds</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text" placeholder="Shop Name" required
            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition"
            value={formData.name}
            onChange={handleChange('name')}
          />
          <input
            type="text" placeholder="Owner Name" required
            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition"
            value={formData.ownerName}
            onChange={handleChange('ownerName')}
          />
          <input
            type="tel" placeholder="Phone Number (10 digits)" required
            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition"
            value={formData.phone}
            onChange={handleChange('phone')}
          />
          <input
            type="password" placeholder="Create Password" required
            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition"
            value={formData.password}
            onChange={handleChange('password')}
          />
          <select
            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition bg-white text-gray-700"
            value={formData.category}
            onChange={handleChange('category')}
          >
            <option value="food">Food</option>
            <option value="vegetables">Vegetables</option>
            <option value="snacks">Snacks</option>
            <option value="beverages">Beverages</option>
            <option value="other">Other</option>
          </select>

          <button
            type="submit" disabled={loading}
            className="w-full bg-primary text-white p-4 rounded-xl font-bold hover:bg-opacity-90 flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 disabled:opacity-60"
          >
            {loading ? 'Creating Shop...' : <><span>Create Free Shop</span> <ArrowRight size={20} /></>}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Already registered?{' '}
          <Link to="/login" className="text-accent font-semibold hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}