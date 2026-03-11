import { useState, useEffect } from 'react';
import { API } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Target, Plus, Trash2, X, DollarSign } from 'lucide-react';

const emojis = ['🎯', '🏠', '🚗', '✈️', '💻', '📚', '💍', '🎓', '🏥', '🎉'];
const goalColors = ['#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#06b6d4', '#f43f5e'];

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [contributeGoal, setContributeGoal] = useState(null);
  const [contributeAmount, setContributeAmount] = useState('');
  const [form, setForm] = useState({ title: '', targetAmount: '', deadline: '', icon: '🎯', color: '#6366f1' });
  const { addNotification } = useNotification();

  const fetchGoals = async () => {
    try {
      const res = await API.get('/goals');
      setGoals(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchGoals(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await API.post('/goals', { ...form, targetAmount: parseFloat(form.targetAmount) });
      addNotification('Goal created! 🎯', 'success');
      setShowAdd(false);
      setForm({ title: '', targetAmount: '', deadline: '', icon: '🎯', color: '#6366f1' });
      fetchGoals();
    } catch (err) { addNotification('Failed to create goal', 'error'); }
  };

  const handleContribute = async () => {
    if (!contributeAmount || parseFloat(contributeAmount) <= 0) return;
    try {
      await API.patch(`/goals/${contributeGoal._id}/contribute`, { amount: parseFloat(contributeAmount) });
      addNotification('Contribution added! 💰', 'success');
      setContributeGoal(null);
      setContributeAmount('');
      fetchGoals();
    } catch (err) { addNotification('Failed to contribute', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this goal?')) return;
    try {
      await API.delete(`/goals/${id}`);
      addNotification('Goal deleted', 'info');
      fetchGoals();
    } catch (err) { addNotification('Failed to delete', 'error'); }
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 space-y-6 page-enter">
        <div className="h-8 w-40 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => <div key={i} className="glass-card rounded-2xl h-52 animate-pulse" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Savings Goals</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Track your progress toward financial goals</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-white font-semibold text-sm btn-hover shadow-lg shadow-primary-500/25">
          <Plus className="w-5 h-5" /> New Goal
        </button>
      </div>

      {/* Goals grid */}
      {goals.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal, i) => {
            const percent = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
            const completed = percent >= 100;
            return (
              <div key={goal._id} className="glass-card rounded-2xl p-6 animate-slide-up group hover:shadow-xl transition-all" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: `${goal.color || '#6366f1'}20` }}>
                      {goal.icon || '🎯'}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white">{goal.title}</h3>
                      {goal.deadline && <p className="text-xs text-gray-400">Due {new Date(goal.deadline).toLocaleDateString()}</p>}
                    </div>
                  </div>
                  <button onClick={() => handleDelete(goal._id)}
                    className="p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 dark:hover:bg-red-500/10 text-gray-400 hover:text-red-500 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Progress */}
                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-500 dark:text-gray-400">${goal.currentAmount.toFixed(0)} / ${goal.targetAmount.toFixed(0)}</span>
                    <span className={`font-bold ${completed ? 'text-emerald-500' : 'text-primary-500'}`}>{percent.toFixed(0)}%</span>
                  </div>
                  <div className="w-full h-3 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-1000 ${completed ? 'bg-emerald-500' : ''}`}
                      style={{ width: `${percent}%`, background: completed ? undefined : goal.color || '#6366f1' }} />
                  </div>
                </div>

                {completed ? (
                  <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 text-center">
                    <p className="text-sm font-semibold text-emerald-500">🎉 Goal Completed!</p>
                  </div>
                ) : (
                  <button onClick={() => setContributeGoal(goal)}
                    className="mt-4 w-full py-2.5 rounded-xl text-sm font-semibold text-primary-500 border border-primary-500/30 hover:bg-primary-500/10 transition-colors">
                    Add Contribution
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-card rounded-2xl py-16 text-center animate-slide-up">
          <Target className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No Goals Yet</h3>
          <p className="text-sm text-gray-400 mb-6">Create your first savings goal and start building your future!</p>
          <button onClick={() => setShowAdd(true)} className="px-6 py-3 rounded-xl gradient-primary text-white font-semibold btn-hover shadow-lg shadow-primary-500/25">
            Create First Goal
          </button>
        </div>
      )}

      {/* Add Goal Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAdd(false)} />
          <div className="relative glass-card rounded-2xl p-6 w-full max-w-md animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">New Savings Goal</h2>
              <button onClick={() => setShowAdd(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Goal Name</label>
                <input type="text" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  className="w-full mt-1.5 px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white"
                  placeholder="e.g., Emergency Fund" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Target Amount</label>
                <div className="relative mt-1.5">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">$</span>
                  <input type="number" step="0.01" required value={form.targetAmount} onChange={e => setForm({ ...form, targetAmount: e.target.value })}
                    className="w-full pl-8 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white font-semibold"
                    placeholder="10000" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Deadline (optional)</label>
                <input type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })}
                  className="w-full mt-1.5 px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Icon</label>
                <div className="flex gap-2 mt-1.5 flex-wrap">
                  {emojis.map(e => (
                    <button key={e} type="button" onClick={() => setForm({ ...form, icon: e })}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all ${form.icon === e ? 'bg-primary-500/20 ring-2 ring-primary-500 scale-110' : 'bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10'}`}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Color</label>
                <div className="flex gap-2 mt-1.5">
                  {goalColors.map(c => (
                    <button key={c} type="button" onClick={() => setForm({ ...form, color: c })}
                      className={`w-8 h-8 rounded-full transition-all ${form.color === c ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-dark-800 scale-110' : ''}`}
                      style={{ background: c, ringColor: c }} />
                  ))}
                </div>
              </div>
              <button type="submit" className="w-full py-3.5 rounded-xl text-white font-semibold gradient-primary btn-hover shadow-lg shadow-primary-500/25 mt-2">
                Create Goal
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Contribute Modal */}
      {contributeGoal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setContributeGoal(null)} />
          <div className="relative glass-card rounded-2xl p-6 w-full max-w-sm animate-scale-in">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Add Contribution</h2>
            <p className="text-sm text-gray-400 mb-6">Contributing to: {contributeGoal.title}</p>
            <div className="relative mb-4">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">$</span>
              <input type="number" step="0.01" value={contributeAmount} onChange={e => setContributeAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white font-semibold"
                placeholder="100" autoFocus />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setContributeGoal(null)}
                className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                Cancel
              </button>
              <button onClick={handleContribute}
                className="flex-1 py-3 rounded-xl gradient-primary text-white font-semibold btn-hover shadow-lg shadow-primary-500/25">
                Contribute
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
