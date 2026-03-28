import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Mail, Lock, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LoginPage() {
  const [formData, setFormData] = useState({ phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(formData.phone, formData.password);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="min-h-[80vh] flex items-center justify-center p-6"
    >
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
            <Mail className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input type="text" placeholder="Phone Number" required 
              className="w-full pl-11 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition"
              onChange={(e) => setFormData({...formData, phone: e.target.value})} />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input type="password" placeholder="Password" required 
              className="w-full pl-11 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition"
              onChange={(e) => setFormData({...formData, password: e.target.value})} />
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-primary text-white p-4 rounded-xl font-bold hover:bg-opacity-90 flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95">
            {loading ? 'Logging in...' : 'Sign In'} <ArrowRight size={20} />
          </button>
        </form>
        <p className="mt-6 text-center text-gray-600">
          New vendor? <Link to="/register" className="text-accent font-semibold hover:underline">Create your shop</Link>
        </p>
      </div>
    </motion.div>
  );
}