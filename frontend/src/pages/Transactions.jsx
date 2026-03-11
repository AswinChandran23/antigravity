import { useState, useEffect } from 'react';
import { API } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import TransactionModal from '../components/TransactionModal';
import { Plus, Search, Filter, Trash2, Edit3, ArrowUpRight, ArrowDownRight, Download, ChevronLeft, ChevronRight } from 'lucide-react';

const categoryIcons = { Food: '🍔', Travel: '✈️', Bills: '📄', Shopping: '🛍️', Health: '🏥', Education: '📚', Other: '📦', Salary: '💼', Freelance: '💻', Business: '🏢', Investment: '📈', Rental: '🏠' };

export default function Transactions() {
  const [txns, setTxns] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTxn, setEditTxn] = useState(null);
  const [filters, setFilters] = useState({ type: '', category: '', search: '', startDate: '', endDate: '' });
  const { addNotification } = useNotification();

  const fetchTxns = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (filters.type) params.set('type', filters.type);
      if (filters.category) params.set('category', filters.category);
      if (filters.search) params.set('search', filters.search);
      if (filters.startDate) params.set('startDate', filters.startDate);
      if (filters.endDate) params.set('endDate', filters.endDate);
      const res = await API.get(`/transactions?${params}`);
      setTxns(res.data.transactions);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTxns(); }, [page, filters]);

  const handleAdd = async (data) => {
    try {
      await API.post('/transactions', data);
      addNotification('Transaction added! 💰', 'success');
      fetchTxns();
    } catch (err) { addNotification('Failed to add', 'error'); }
  };

  const handleEdit = async (data) => {
    try {
      await API.put(`/transactions/${editTxn._id}`, data);
      addNotification('Transaction updated!', 'success');
      setEditTxn(null);
      fetchTxns();
    } catch (err) { addNotification('Failed to update', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this transaction?')) return;
    try {
      await API.delete(`/transactions/${id}`);
      addNotification('Transaction deleted', 'info');
      fetchTxns();
    } catch (err) { addNotification('Failed to delete', 'error'); }
  };

  const handleExport = (format) => {
    const token = localStorage.getItem('token');
    const apiUrl = import.meta.env.VITE_API_URL || '';
    window.open(`${apiUrl}/api/export/${format}?token=${token}`, '_blank');
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Transactions</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{total} total transactions</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => handleExport('csv')} className="px-4 py-2.5 rounded-xl glass-card text-sm font-medium text-gray-600 dark:text-gray-300 hover:shadow-md transition-all flex items-center gap-2">
            <Download className="w-4 h-4" /> CSV
          </button>
          <button onClick={() => handleExport('pdf')} className="px-4 py-2.5 rounded-xl glass-card text-sm font-medium text-gray-600 dark:text-gray-300 hover:shadow-md transition-all flex items-center gap-2">
            <Download className="w-4 h-4" /> PDF
          </button>
          <button onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-white font-semibold text-sm btn-hover shadow-lg shadow-primary-500/25">
            <Plus className="w-5 h-5" /> Add
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search..."
              value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-900 dark:text-white" />
          </div>
          <select value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}
            className="px-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-900 dark:text-white appearance-none">
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}
            className="px-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-900 dark:text-white appearance-none">
            <option value="">All Categories</option>
            {['Food', 'Travel', 'Bills', 'Shopping', 'Health', 'Education', 'Salary', 'Freelance', 'Business', 'Investment', 'Rental', 'Other'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="date" value={filters.startDate} onChange={e => setFilters({ ...filters, startDate: e.target.value })}
            className="px-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-900 dark:text-white" />
          <input type="date" value={filters.endDate} onChange={e => setFilters({ ...filters, endDate: e.target.value })}
            className="px-4 py-2.5 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-sm text-gray-900 dark:text-white" />
        </div>
      </div>

      {/* Transaction list */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 animate-pulse">
                <div className="w-10 h-10 rounded-xl bg-gray-200 dark:bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 bg-gray-200 dark:bg-white/10 rounded" />
                  <div className="h-3 w-20 bg-gray-200 dark:bg-white/10 rounded" />
                </div>
                <div className="h-4 w-16 bg-gray-200 dark:bg-white/10 rounded" />
              </div>
            ))}
          </div>
        ) : txns.length > 0 ? (
          <div className="divide-y divide-gray-100 dark:divide-white/5">
            {txns.map((txn) => (
              <div key={txn._id} className="flex items-center justify-between py-4 px-6 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${txn.type === 'income' ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                    {categoryIcons[txn.category] || '💰'}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{txn.description || txn.category}</p>
                    <p className="text-xs text-gray-400">{txn.category} · {new Date(txn.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <span className={`text-sm font-bold ${txn.type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {txn.type === 'income' ? '+' : '-'}${txn.amount.toFixed(2)}
                    </span>
                    {txn.type === 'income' ? <ArrowUpRight className="w-4 h-4 text-emerald-500" /> : <ArrowDownRight className="w-4 h-4 text-red-500" />}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => { setEditTxn(txn); }}
                      className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-white/10 text-gray-400 hover:text-primary-500 transition-colors">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(txn._id)}
                      className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-white/10 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center text-gray-400">
            <Filter className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No transactions found</p>
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 dark:border-white/5">
            <span className="text-sm text-gray-400">Page {page} of {pages}</span>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 disabled:opacity-30 transition-colors">
                <ChevronLeft className="w-5 h-5 text-gray-500" />
              </button>
              <button disabled={page >= pages} onClick={() => setPage(p => p + 1)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 disabled:opacity-30 transition-colors">
                <ChevronRight className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>
        )}
      </div>

      <TransactionModal isOpen={showModal} onClose={() => setShowModal(false)} onSubmit={handleAdd} />
      {editTxn && (
        <TransactionModal isOpen={true} onClose={() => setEditTxn(null)} onSubmit={handleEdit}
          editData={{ type: editTxn.type, amount: editTxn.amount, category: editTxn.category, description: editTxn.description, date: editTxn.date?.split('T')[0] }} />
      )}
    </div>
  );
}
