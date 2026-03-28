import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function RegisterPage() {
  const [formData, setFormData] = useState({ name: '', ownerName: '', password: '', phone: '', category: 'food' });
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(formData);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-[calc(100-64px)] flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h2 className="text-3xl font-bold text-primary mb-6 text-center">Join VendorConnect</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" placeholder="Shop Name" required className="w-full p-3 border rounded-lg"
            onChange={(e) => setFormData({...formData, name: e.target.value})} />
          <input type="text" placeholder="Owner Name" required className="w-full p-3 border rounded-lg"
            onChange={(e) => setFormData({...formData, ownerName: e.target.value})} />
          <input type="password" placeholder="Password" required className="w-full p-3 border rounded-lg"
            onChange={(e) => setFormData({...formData, password: e.target.value})} />
          <input type="text" placeholder="Phone (10 digits)" required className="w-full p-3 border rounded-lg"
            onChange={(e) => setFormData({...formData, phone: e.target.value})} />
          <button type="submit" className="w-full bg-primary text-white p-3 rounded-lg font-bold hover:bg-opacity-90">
            Create Free Shop
          </button>
        </form>
        <p className="mt-4 text-center text-gray-600">
          Already registered? <Link to="/login" className="text-accent font-medium">Login here</Link>
        </p>
      </div>
    </div>
  );
}