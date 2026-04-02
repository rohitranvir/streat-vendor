import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [vendorId, setVendorId] = useState(localStorage.getItem('vendorId'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      api.get('/api/auth/me')
        .then(res => {
          setUser(res.data.data.vendor);
          setVendorId(res.data.data.vendor._id);
        })
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (phone, password) => {
    const res = await api.post('/api/auth/login', { phone, password });
    const { token, vendor } = res.data.data;
    localStorage.setItem('token', token);
    localStorage.setItem('vendorId', vendor._id);
    setToken(token);
    setVendorId(vendor._id);
    setUser(vendor);
    return res.data;
  };

  const register = async (data) => {
    const res = await api.post('/api/auth/register', data);
    const { token, vendor } = res.data.data;
    localStorage.setItem('token', token);
    localStorage.setItem('vendorId', vendor._id);
    setToken(token);
    setVendorId(vendor._id);
    setUser(vendor);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('vendorId');
    setToken(null);
    setVendorId(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      login, register, logout,
      isAuthenticated: !!token
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
