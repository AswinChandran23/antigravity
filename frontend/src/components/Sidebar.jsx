import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, ArrowLeftRight, BarChart3, Wallet, Target, Settings, LogOut, ChevronLeft, ChevronRight, DollarSign } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/budget', icon: Wallet, label: 'Budget' },
  { to: '/goals', icon: Target, label: 'Goals' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { logout } = useAuth();
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      <div className={`lg:hidden fixed inset-0 bg-black/50 z-40 transition-opacity ${collapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        onClick={() => setCollapsed(true)} />

      <aside className={`sidebar-transition fixed lg:relative z-50 h-screen flex flex-col
        bg-white/80 dark:bg-dark-900/95 backdrop-blur-xl border-r border-gray-200/50 dark:border-white/5
        ${collapsed ? 'w-20' : 'w-64'} 
        ${collapsed ? '-translate-x-full lg:translate-x-0' : 'translate-x-0'}`}>

        {/* Logo */}
        <div className={`flex items-center gap-3 px-5 py-6 border-b border-gray-100 dark:border-white/5 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary-500/25">
            <DollarSign className="w-6 h-6 text-white" />
          </div>
          {!collapsed && (
            <div className="animate-fade-in">
              <h1 className="text-lg font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">SmartMoney</h1>
              <p className="text-[10px] text-gray-400 font-medium tracking-wider uppercase">Manager</p>
            </div>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => {
            const active = location.pathname === to;
            return (
              <NavLink key={to} to={to}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                  ${active
                    ? 'bg-primary-500/10 text-primary-600 dark:text-primary-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                  } ${collapsed ? 'justify-center' : ''}`}>
                <Icon className={`w-5 h-5 shrink-0 transition-colors ${active ? 'text-primary-500' : 'group-hover:text-primary-500'}`} />
                {!collapsed && <span className="animate-fade-in">{label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <div className="px-3 pb-2">
          <button onClick={() => setCollapsed(!collapsed)}
            className="w-full hidden lg:flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 transition-all">
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /><span>Collapse</span></>}
          </button>
        </div>

        {/* Logout */}
        <div className="px-3 pb-4">
          <button onClick={logout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all ${collapsed ? 'justify-center' : ''}`}>
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile toggle button */}
      <button onClick={() => setCollapsed(!collapsed)}
        className="lg:hidden fixed top-4 left-4 z-30 p-2 rounded-xl glass-card shadow-lg">
        {collapsed ? <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-300" /> : <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />}
      </button>
    </>
  );
}
