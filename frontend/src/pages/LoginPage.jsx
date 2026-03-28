import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config/api';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Phone, Lock, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      phone: phone.trim(),
      password: password.trim(),
    };

    // Debug: log exactly what is being sent
    console.log('LOGIN PAYLOAD:', payload);
    console.log('API_URL resolved to:', API_URL);

    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, payload);
      console.log('LOGIN SUCCESS:', res.data);

      const { token, vendor } = res.data.data;
      localStorage.setItem('token', token);
      localStorage.setItem('vendorId', vendor._id);

      navigate('/dashboard');
    } catch (err) {
      console.log('LOGIN ERROR:', err);
      console.log('SERVER RESPONSE:', err.response?.data);
      alert(err.response?.data?.error || err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100">
        <div className="flex justify-center mb-6">
          <div className="bg-primary/10 p-4 rounded-full text-primary">
            <LogIn size={32} />
          </div>
        </div>
        <h2 className="text-3xl font-bold text-primary mb-2 text-center">Welcome Back</h2>
        <p className="text-gray-500 text-center mb-8">Manage your digital shop and menu</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="relative">
            <Phone className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input
              type="tel" placeholder="Phone Number" required
              className="w-full pl-11 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input
              type="password" placeholder="Password" required
              className="w-full pl-11 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit" disabled={loading}
            className="w-full bg-primary text-white p-4 rounded-xl font-bold hover:bg-opacity-90 flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 disabled:opacity-60"
          >
            {loading ? 'Logging in...' : <><span>Sign In</span> <ArrowRight size={20} /></>}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          New vendor?{' '}
          <Link to="/register" className="text-accent font-semibold hover:underline">
            Create your shop
          </Link>
        </p>
      </div>
    </div>
  );
}