import { useState, useEffect } from 'react';
import { API } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import StatCard from '../components/StatCard';
import TransactionModal from '../components/TransactionModal';
import { DollarSign, TrendingUp, TrendingDown, PiggyBank, Plus, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981', '#3b82f6', '#06b6d4'];

const categoryIcons = { Food: '🍔', Travel: '✈️', Bills: '📄', Shopping: '🛍️', Health: '🏥', Education: '📚', Other: '📦', Salary: '💼', Freelance: '💻', Business: '🏢', Investment: '📈', Rental: '🏠' };

export default function Dashboard() {
  const [summary, setSummary] = useState({ totalBalance: 0, monthlyIncome: 0, monthlyExpense: 0, savings: 0 });
  const [recentTxns, setRecentTxns] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { addNotification } = useNotification();

  const fetchData = async () => {
    try {
      const [sumRes, txnRes, monthRes, catRes] = await Promise.all([
        API.get('/transactions/summary'),
        API.get('/transactions?limit=5'),
        API.get('/transactions/monthly-chart'),
        API.get('/transactions/category-chart'),
      ]);
      setSummary(sumRes.data);
      setRecentTxns(txnRes.data.transactions);

      // Transform monthly chart data
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const grouped = {};
      monthRes.data.forEach(item => {
        const key = `${months[item._id.month - 1]} ${item._id.year}`;
        if (!grouped[key]) grouped[key] = { name: months[item._id.month - 1], income: 0, expense: 0 };
        grouped[key][item._id.type] = item.total;
      });
      setMonthlyData(Object.values(grouped));

      setCategoryData(catRes.data.map(c => ({ name: c._id, value: c.total })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddTransaction = async (data) => {
    try {
      await API.post('/transactions', data);
      addNotification('Transaction added! 💰', 'success');
      fetchData();
    } catch (err) {
      addNotification('Failed to add transaction', 'error');
    }
  };

  const fmt = (n) => {
    if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `$${(n / 1000).toFixed(1)}K`;
    return `$${n.toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 space-y-6 page-enter">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass-card rounded-2xl p-5 animate-pulse">
              <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-white/10 mb-4" />
              <div className="h-3 w-20 bg-gray-200 dark:bg-white/10 rounded mb-2" />
              <div className="h-7 w-28 bg-gray-200 dark:bg-white/10 rounded" />
            </div>
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-card rounded-2xl p-6 h-80 animate-pulse" />
          <div className="glass-card rounded-2xl p-6 h-80 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Your financial overview at a glance</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-white font-semibold text-sm btn-hover shadow-lg shadow-primary-500/25">
          <Plus className="w-5 h-5" /> Add Transaction
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard icon={<DollarSign className="w-6 h-6 text-white" />} label="Total Balance" value={fmt(summary.totalBalance)} gradient="gradient-primary" trend={12} trendUp={true} delay={0} />
        <StatCard icon={<TrendingUp className="w-6 h-6 text-white" />} label="Monthly Income" value={fmt(summary.monthlyIncome)} gradient="gradient-success" trend={8} trendUp={true} delay={100} />
        <StatCard icon={<TrendingDown className="w-6 h-6 text-white" />} label="Monthly Expenses" value={fmt(summary.monthlyExpense)} gradient="gradient-danger" trend={5} trendUp={false} delay={200} />
        <StatCard icon={<PiggyBank className="w-6 h-6 text-white" />} label="Total Savings" value={fmt(summary.savings)} gradient="gradient-warning" trend={15} trendUp={true} delay={300} />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Income vs Expense chart */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Income vs Expenses</h3>
          <p className="text-xs text-gray-400 mb-4">Last 6 months overview</p>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: 'rgba(30,41,59,0.95)', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '13px' }} />
                <Area type="monotone" dataKey="income" stroke="#10b981" fill="url(#incomeGrad)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="expense" stroke="#ef4444" fill="url(#expenseGrad)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-gray-400">
              <div className="text-center">
                <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No data yet. Add some transactions!</p>
              </div>
            </div>
          )}
        </div>

        {/* Category pie chart */}
        <div className="glass-card rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '300ms' }}>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Expenses by Category</h3>
          <p className="text-xs text-gray-400 mb-4">This month's breakdown</p>
          {categoryData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'rgba(30,41,59,0.95)', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '13px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {categoryData.slice(0, 4).map((c, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-xs text-gray-600 dark:text-gray-400">{c.name}</span>
                    </div>
                    <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">${c.value.toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-gray-400">
              <div className="text-center">
                <PiggyBank className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No expenses this month</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="glass-card rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '400ms' }}>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Recent Transactions</h3>
        {recentTxns.length > 0 ? (
          <div className="space-y-3">
            {recentTxns.map((txn) => (
              <div key={txn._id} className="flex items-center justify-between py-3 px-4 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${txn.type === 'income' ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                    {categoryIcons[txn.category] || '💰'}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{txn.description || txn.category}</p>
                    <p className="text-xs text-gray-400">{txn.category} · {new Date(txn.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold ${txn.type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}>
                    {txn.type === 'income' ? '+' : '-'}${txn.amount.toFixed(2)}
                  </span>
                  {txn.type === 'income'
                    ? <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                    : <ArrowDownRight className="w-4 h-4 text-red-500" />}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-gray-400">
            <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No transactions yet. Tap "Add Transaction" to get started!</p>
          </div>
        )}
      </div>

      <TransactionModal isOpen={showModal} onClose={() => setShowModal(false)} onSubmit={handleAddTransaction} />
    </div>
  );
}
