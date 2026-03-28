    import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-primary text-white p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold tracking-tight">
          VendorConnect <span className="text-accent">India</span>
        </Link>
        <div className="space-x-4 flex items-center">
          <Link to="/map" className="hover:text-accent transition">Find Vendors</Link>
          {token ? (
            <>
              <Link to="/dashboard" className="hover:text-accent transition">Dashboard</Link>
              <button onClick={handleLogout} className="bg-accent px-4 py-1 rounded font-medium">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-accent transition">Login</Link>
              <Link to="/register" className="border border-accent px-4 py-1 rounded text-accent hover:bg-accent hover:text-white transition">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}