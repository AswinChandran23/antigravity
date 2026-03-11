import { useState } from 'react';
import { useAuth, API } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { User, Mail, Lock, Camera, Save } from 'lucide-react';

export default function Settings() {
  const { user, updateUser } = useAuth();
  const { addNotification } = useNotification();
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await API.put('/profile', profile);
      updateUser(res.data);
      addNotification('Profile updated! ✨', 'success');
    } catch (err) { addNotification(err.response?.data?.message || 'Failed to update', 'error'); }
    finally { setSavingProfile(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      addNotification('Passwords do not match', 'error');
      return;
    }
    if (passwords.newPassword.length < 6) {
      addNotification('Password must be at least 6 characters', 'error');
      return;
    }
    setSavingPass(true);
    try {
      await API.put('/profile/password', { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      addNotification('Password changed! 🔒', 'success');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { addNotification(err.response?.data?.message || 'Failed to change password', 'error'); }
    finally { setSavingPass(false); }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 page-enter max-w-3xl">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile card */}
      <div className="glass-card rounded-2xl p-6 animate-slide-up">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative group">
            <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center text-white text-3xl font-bold shadow-xl shadow-primary-500/20">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer">
              <Camera className="w-6 h-6 text-white" />
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name || 'User'}</h3>
            <p className="text-sm text-gray-400">{user?.email || ''}</p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Full Name</label>
            <div className="relative mt-1.5">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input type="text" required value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Email</label>
            <div className="relative mt-1.5">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input type="email" required value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white" />
            </div>
          </div>
          <button type="submit" disabled={savingProfile}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-primary text-white font-semibold btn-hover shadow-lg shadow-primary-500/25 disabled:opacity-60">
            {savingProfile ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-5 h-5" />}
            Save Changes
          </button>
        </form>
      </div>

      {/* Password change */}
      <div className="glass-card rounded-2xl p-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Lock className="w-5 h-5 text-primary-500" /> Change Password
        </h3>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Current Password</label>
            <input type="password" required value={passwords.currentPassword} onChange={e => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="w-full mt-1.5 px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white"
              placeholder="••••••••" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">New Password</label>
            <input type="password" required value={passwords.newPassword} onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="w-full mt-1.5 px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white"
              placeholder="Min. 6 characters" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Confirm New Password</label>
            <input type="password" required value={passwords.confirmPassword} onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })}
              className="w-full mt-1.5 px-4 py-3 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white"
              placeholder="••••••••" />
          </div>
          <button type="submit" disabled={savingPass}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-800 dark:bg-white/10 text-white font-semibold hover:bg-gray-900 dark:hover:bg-white/20 transition-colors disabled:opacity-60">
            {savingPass ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Lock className="w-5 h-5" />}
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
