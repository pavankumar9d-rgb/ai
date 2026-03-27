import { NavLink } from 'react-router-dom';
import { Home, Edit3, FolderHeart, Settings, LogOut } from 'lucide-react';
import { cn } from '../lib/utils';

export function Sidebar() {
  const links = [
    { name: 'Dashboard', path: '/', icon: Home },
    { name: 'Create AI Media', path: '/editor', icon: Edit3 },
    { name: 'My Library', path: '/library', icon: FolderHeart },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-card border-r border-slate-800 h-screen flex flex-col shrink-0">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
          <span>🎬</span> ToonifyAI
        </h1>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-colors",
                  isActive 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                )
              }
            >
              <Icon size={20} />
              {link.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={() => {
            localStorage.removeItem('auth-token');
            sessionStorage.removeItem('auth-token');
            window.location.href = '/login';
          }}
          className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 w-full rounded-xl transition-colors"
        >
          <LogOut size={20} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
