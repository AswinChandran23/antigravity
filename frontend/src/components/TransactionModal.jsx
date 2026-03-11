import { useState } from 'react';
import { X } from 'lucide-react';

const expenseCategories = ['Food', 'Travel', 'Bills', 'Shopping', 'Health', 'Education', 'Other'];
const incomeCategories = ['Salary', 'Freelance', 'Business', 'Investment', 'Rental', 'Other'];

export default function TransactionModal({ isOpen, onClose, onSubmit, editData = null }) {
  const [form, setForm] = useState(editData || {
    type: 'expense',
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  if (!isOpen) return null;

  const categories = form.type === 'expense' ? expenseCategories : incomeCategories;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, amount: parseFloat(form.amount) });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass-card rounded-2xl p-6 w-full max-w-md animate-scale-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {editData ? 'Edit' : 'Add'} Transaction
          </h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type selector */}
          <div className="flex gap-2 p-1 bg-gray-100 dark:bg-white/5 rounded-xl">
            {['expense', 'income'].map(t => (
              <button key={t} type="button"
                onClick={() => setForm({ ...form, type: t, category: '' })}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  form.type === t
                    ? t === 'expense'
                      ? 'bg-red-500 text-white shadow-lg shadow-red-500/25'
                      : 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          {/* Amount */}
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</label>
            <div className="relative mt-1.5">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">$</span>
              <input type="number" step="0.01" required
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
                className="w-full pl-8 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white font-semibold"
                placeholder="0.00" />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</label>
            <select required
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
              className="w-full mt-1.5 px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white appearance-none cursor-pointer">
              <option value="">Select category</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</label>
            <input type="text"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full mt-1.5 px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white"
              placeholder="What was this for?" />
          </div>

          {/* Date */}
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</label>
            <input type="date" required
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
              className="w-full mt-1.5 px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white" />
          </div>

          <button type="submit"
            className="w-full py-3.5 rounded-xl text-white font-semibold gradient-primary btn-hover shadow-lg shadow-primary-500/25 mt-2">
            {editData ? 'Update' : 'Add'} Transaction
          </button>
        </form>
      </div>
    </div>
  );
}
