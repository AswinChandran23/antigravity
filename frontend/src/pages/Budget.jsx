import { useState, useEffect } from 'react';
import { API } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Wallet, AlertTriangle, CheckCircle, DollarSign } from 'lucide-react';

export default function Budget() {
  const [budget, setBudget] = useState(null);
  const [spent, setSpent] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [exceeded, setExceeded] = useState(false);
  const [categorySpending, setCategorySpending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [editing, setEditing] = useState(false);
  const { addNotification } = useNotification();

  const fetchBudget = async () => {
    try {
      const res = await API.get('/budgets');
      setBudget(res.data.budget);
      setSpent(res.data.spent);
      setRemaining(res.data.remaining);
      setExceeded(res.data.exceeded);
      setCategorySpending(res.data.categorySpending || []);
      if (res.data.budget) setAmount(res.data.budget.amount.toString());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBudget(); }, []);

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      addNotification('Please enter a valid amount', 'error');
      return;
    }
    try {
      await API.post('/budgets', { amount: parseFloat(amount) });
      addNotification('Budget saved! 🎯', 'success');
      setEditing(false);
      fetchBudget();
    } catch (err) { addNotification('Failed to save budget', 'error'); }
  };

  const usagePercent = budget ? Math.min((spent / budget.amount) * 100, 100) : 0;
  const colors = exceeded ? { bar: 'bg-red-500', text: 'text-red-500', bg: 'bg-red-500/10' } : usagePercent > 75 ? { bar: 'bg-amber-500', text: 'text-amber-500', bg: 'bg-amber-500/10' } : { bar: 'bg-emerald-500', text: 'text-emerald-500', bg: 'bg-emerald-500/10' };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 space-y-6 page-enter">
        <div className="h-8 w-40 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
        <div className="glass-card rounded-2xl h-60 animate-pulse" />
        <div className="glass-card rounded-2xl h-40 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6 page-enter">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Budget Planner</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Set and track your monthly spending limits</p>
      </div>

      {/* Budget overview card */}
      <div className="glass-card rounded-2xl p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Monthly Budget</h3>
              <p className="text-xs text-gray-400">{new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
            </div>
          </div>
          <button onClick={() => setEditing(!editing)} className="px-4 py-2 rounded-xl text-sm font-semibold text-primary-500 hover:bg-primary-500/10 transition-colors">
            {editing ? 'Cancel' : budget ? 'Edit' : 'Set Budget'}
          </button>
        </div>

        {editing && (
          <div className="mb-6 flex gap-3 animate-fade-in">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">$</span>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white font-semibold"
                placeholder="Enter monthly budget" />
            </div>
            <button onClick={handleSave} className="px-6 py-3 rounded-xl gradient-primary text-white font-semibold btn-hover shadow-lg shadow-primary-500/25">
              Save
            </button>
          </div>
        )}

        {budget ? (
          <>
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-primary-500/5 dark:bg-primary-500/10 text-center">
                <p className="text-xs text-gray-400 mb-1">Budget</p>
                <p className="text-xl font-bold text-primary-500">${budget.amount.toFixed(2)}</p>
              </div>
              <div className={`p-4 rounded-xl ${colors.bg} text-center`}>
                <p className="text-xs text-gray-400 mb-1">Spent</p>
                <p className={`text-xl font-bold ${colors.text}`}>${spent.toFixed(2)}</p>
              </div>
              <div className="p-4 rounded-xl bg-emerald-500/5 dark:bg-emerald-500/10 text-center">
                <p className="text-xs text-gray-400 mb-1">Remaining</p>
                <p className={`text-xl font-bold ${remaining >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>${remaining.toFixed(2)}</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500 dark:text-gray-400">{usagePercent.toFixed(1)}% used</span>
                <span className={`font-semibold ${colors.text}`}>
                  {exceeded ? 'Over budget!' : `$${remaining.toFixed(2)} left`}
                </span>
              </div>
              <div className="w-full h-4 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                <div className={`h-full ${colors.bar} rounded-full transition-all duration-1000 ease-out`}
                  style={{ width: `${usagePercent}%` }} />
              </div>
            </div>

            {/* Alert */}
            {exceeded && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 animate-fade-in">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
                <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                  You've exceeded your budget by ${Math.abs(remaining).toFixed(2)}. Consider reviewing your expenses.
                </p>
              </div>
            )}
            {!exceeded && usagePercent > 75 && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-3 animate-fade-in">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                <p className="text-sm text-amber-600 dark:text-amber-400 font-medium">
                  You've used more than 75% of your budget. Spend wisely!
                </p>
              </div>
            )}
            {!exceeded && usagePercent <= 75 && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 animate-fade-in">
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                  You're on track! Great job managing your budget.
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="py-12 text-center text-gray-400">
            <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No budget set for this month. Click "Set Budget" to get started!</p>
          </div>
        )}
      </div>

      {/* Spending by category */}
      {categorySpending.length > 0 && (
        <div className="glass-card rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Spending by Category</h3>
          <div className="space-y-4">
            {categorySpending.map((cat, i) => {
              const catPercent = budget ? (cat.total / budget.amount) * 100 : 0;
              return (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700 dark:text-gray-300">{cat._id}</span>
                    <span className="text-gray-500">${cat.total.toFixed(2)}</span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-primary-500 transition-all duration-700" style={{ width: `${Math.min(catPercent, 100)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
