import { Sun, Moon, Bell, Search } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { dark, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 bg-white/70 dark:bg-dark-900/70 backdrop-blur-xl border-b border-gray-200/50 dark:border-white/5">
      <div className="flex items-center justify-between px-4 lg:px-8 py-3">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 bg-gray-100 dark:bg-white/5 rounded-xl px-4 py-2.5 w-80 border border-transparent focus-within:border-primary-500/30 transition-all">
          <Search className="w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Search transactions, budgets..."
            className="bg-transparent text-sm text-gray-700 dark:text-gray-300 placeholder-gray-400 w-full border-none focus:ring-0 focus:outline-none" />
        </div>
        <div className="md:hidden" />

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          {/* Theme toggle */}
          <button onClick={toggleTheme}
            className="p-2.5 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-all group">
            {dark
              ? <Sun className="w-5 h-5 text-amber-400 group-hover:rotate-45 transition-transform" />
              : <Moon className="w-5 h-5 text-gray-500 group-hover:-rotate-12 transition-transform" />
            }
          </button>

          {/* Notifications */}
          <button className="p-2.5 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-all relative">
            <Bell className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          </button>

          {/* User avatar */}
          <div className="flex items-center gap-3 ml-2 pl-4 border-l border-gray-200 dark:border-white/10">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center text-white font-semibold text-sm shadow-lg shadow-primary-500/20">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-400">{user?.email || ''}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
