import { Link, useLocation } from 'react-router-dom';
import { Home, Map, Store, User } from 'lucide-react';

const navItems = [
  { to: '/',          icon: Home,  label: 'Home'    },
  { to: '/map',       icon: Map,   label: 'Map'     },
  { to: '/dashboard', icon: Store, label: 'My Shop' },
];

export default function BottomNav() {
  const location = useLocation();
  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
      <div className="flex items-center justify-around py-2 px-4 max-w-md mx-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            className={`flex flex-col items-center gap-1 px-5 py-2 rounded-xl transition-all duration-200 ${
              isActive(to)
                ? 'text-primary-500'
                : 'text-text-muted hover:text-navy-500'
            }`}
          >
            <Icon
              size={22}
              className={`transition-all duration-200 ${isActive(to) ? 'fill-primary-100' : ''}`}
              strokeWidth={isActive(to) ? 2.5 : 2}
            />
            <span className={`text-[10px] font-semibold leading-none ${isActive(to) ? 'text-primary-500' : 'text-text-muted'}`}>
              {label}
            </span>
            {isActive(to) && (
              <span className="absolute bottom-1 block w-1 h-1 bg-primary-500 rounded-full" />
            )}
          </Link>
        ))}
      </div>
    </nav>
  );
}
