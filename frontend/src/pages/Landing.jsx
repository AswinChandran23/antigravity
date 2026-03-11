import { Link } from 'react-router-dom';
import { ArrowRight, Shield, BarChart3, Wallet, Target, Sparkles, DollarSign, TrendingUp, PiggyBank } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

const features = [
  { icon: <Wallet className="w-6 h-6" />, title: 'Track Income & Expenses', desc: 'Monitor every penny with smart categorization and real-time tracking.', gradient: 'gradient-primary' },
  { icon: <BarChart3 className="w-6 h-6" />, title: 'Visual Analytics', desc: 'Beautiful charts and graphs to understand your spending patterns.', gradient: 'gradient-info' },
  { icon: <Target className="w-6 h-6" />, title: 'Savings Goals', desc: 'Set targets, track progress, and achieve your financial dreams.', gradient: 'gradient-success' },
  { icon: <Shield className="w-6 h-6" />, title: 'Budget Planner', desc: 'Set monthly budgets and get alerts before overspending.', gradient: 'gradient-warning' },
  { icon: <TrendingUp className="w-6 h-6" />, title: 'Smart Insights', desc: 'AI-powered suggestions to optimize your financial health.', gradient: 'from-pink-500 to-rose-500 bg-gradient-to-br' },
  { icon: <PiggyBank className="w-6 h-6" />, title: 'Export Reports', desc: 'Download detailed PDF and CSV reports for your records.', gradient: 'from-cyan-500 to-teal-500 bg-gradient-to-br' },
];

export default function Landing() {
  const { dark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50 dark:from-dark-950 dark:via-dark-900 dark:to-dark-950">
      {/* Decorative blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-400/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-48 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 right-1/3 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 lg:px-16 py-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary-500/25">
            <DollarSign className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">SmartMoney</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
            {dark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-gray-500" />}
          </button>
          <Link to="/login" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors">Login</Link>
          <Link to="/register" className="px-5 py-2.5 rounded-xl gradient-primary text-white text-sm font-semibold btn-hover shadow-lg shadow-primary-500/25">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-20 pb-32 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 text-primary-600 dark:text-primary-400 text-sm font-semibold mb-8 animate-fade-in">
          <Sparkles className="w-4 h-4" /> Your Personal Finance Companion
        </div>
        <h1 className="text-5xl lg:text-7xl font-black text-gray-900 dark:text-white leading-tight mb-6 animate-slide-up">
          Master Your
          <span className="block bg-gradient-to-r from-primary-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Money
          </span>
        </h1>
        <p className="text-lg lg:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '100ms' }}>
          Track income, manage expenses, set budgets, and achieve your savings goals — all in one beautiful, intelligent dashboard.
        </p>
        <div className="flex items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
          <Link to="/register"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl gradient-primary text-white font-bold text-lg btn-hover shadow-xl shadow-primary-500/25">
            Start Free <ArrowRight className="w-5 h-5" />
          </Link>
          <Link to="/login"
            className="px-8 py-4 rounded-2xl glass-card font-bold text-gray-700 dark:text-gray-200 text-lg hover:shadow-xl transition-all">
            Sign In
          </Link>
        </div>

        {/* Dashboard preview mockup */}
        <div className="mt-20 relative">
          <div className="glass-card rounded-3xl p-4 lg:p-8 max-w-4xl mx-auto shadow-2xl animate-slide-up" style={{ animationDelay: '300ms' }}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-4">
              {[
                { label: 'Balance', value: '$24,563', color: 'from-primary-500 to-purple-500' },
                { label: 'Income', value: '$8,420', color: 'from-emerald-500 to-teal-500' },
                { label: 'Expenses', value: '$3,842', color: 'from-red-500 to-pink-500' },
                { label: 'Savings', value: '$4,578', color: 'from-amber-500 to-orange-500' },
              ].map(({ label, value, color }, i) => (
                <div key={i} className="p-4 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5">
                  <p className="text-xs text-gray-400 font-medium mb-1">{label}</p>
                  <p className={`text-lg lg:text-xl font-bold bg-gradient-to-r ${color} bg-clip-text text-transparent`}>{value}</p>
                </div>
              ))}
            </div>
            <div className="h-40 lg:h-56 rounded-xl bg-gradient-to-br from-primary-500/5 to-purple-500/5 dark:from-primary-500/10 dark:to-purple-500/10 border border-gray-100 dark:border-white/5 flex items-center justify-center">
              <BarChart3 className="w-16 h-16 text-primary-300 dark:text-primary-600" />
            </div>
          </div>
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-3/4 h-16 bg-primary-500/10 blur-3xl rounded-full" />
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pb-32">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">Everything You Need</h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">Powerful tools to take full control of your finances.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon, title, desc, gradient }, i) => (
            <div key={i} className="glass-card rounded-2xl p-6 hover:shadow-xl transition-all duration-300 group animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
              <div className={`w-14 h-14 rounded-xl ${gradient} flex items-center justify-center text-white mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                {icon}
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-gray-200/50 dark:border-white/5 py-8 text-center">
        <p className="text-sm text-gray-400">© 2026 SmartMoney Manager. Built with ❤️</p>
      </footer>
    </div>
  );
}
