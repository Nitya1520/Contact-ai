import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import ConfirmationDialog from '../components/ConfirmationDialog';
import { Bell, Shield, Sliders, Sun, Moon, AlertTriangle, RefreshCw, Trash2 } from 'lucide-react';

const SettingsPage = () => {
  const { currentUser, saveSettings, deleteAccount } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Notification state
  const [emailAlerts, setEmailAlerts] = useState(currentUser?.settings?.notifications?.emailAlerts ?? true);
  const [browserAlerts, setBrowserAlerts] = useState(currentUser?.settings?.notifications?.browserAlerts ?? false);
  const [weeklySummary, setWeeklySummary] = useState(currentUser?.settings?.notifications?.weeklySummary ?? true);

  // Delete modal state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSaveNotificationSettings = (e) => {
    e.preventDefault();
    const updatedSettings = {
      notifications: { emailAlerts, browserAlerts, weeklySummary }
    };
    saveSettings(updatedSettings);
    showToast('Notification settings saved!', 'success');
  };

  const handleResetData = () => {
    localStorage.removeItem('contactai_contacts');
    localStorage.removeItem('contactai_activities');
    showToast('App database reset to seed data! Please reload page to see changes.', 'success');
    setTimeout(() => window.location.reload(), 1000);
  };

  const handleDeleteConfirm = () => {
    deleteAccount();
    showToast('Your account was successfully deleted', 'info');
    navigate('/register');
  };

  if (!currentUser) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in p-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Settings Portal</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Configure notifications, themes, account databases, and details safety triggers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Links helper (1 Column) */}
        <div className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md shadow-sm h-fit space-y-3.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">Configurations</h3>
          <div className="space-y-1">
            <a href="#appearance" className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 p-2 rounded-xl hover:bg-slate-100/40 transition-all">Appearance</a>
            <a href="#notifications" className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 p-2 rounded-xl hover:bg-slate-100/40 transition-all">Notifications</a>
            <a href="#database" className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 p-2 rounded-xl hover:bg-slate-100/40 transition-all">Database Maintenance</a>
            <a href="#danger" className="block text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-700 p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all">Danger Zone</a>
          </div>
        </div>

        {/* Right content panels (2 Columns) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Appearance Preference */}
          <div id="appearance" className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md shadow-sm">
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <Sun className="w-5 h-5 text-indigo-500" />
              Theme Preference
            </h3>
            <div className="flex items-center justify-between p-4.5 bg-slate-50/50 dark:bg-slate-950/40 rounded-2xl border border-slate-200/40 dark:border-slate-800/40">
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">Dark Mode Override</p>
                <p className="text-[10px] text-slate-400">Toggle default light grid and dark layouts.</p>
              </div>
              <button
                onClick={toggleTheme}
                className={`w-14 h-7 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ${
                  isDarkMode ? 'bg-indigo-600' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 flex items-center justify-center ${
                    isDarkMode ? 'translate-x-7' : 'translate-x-0'
                  }`}
                >
                  {isDarkMode ? <Moon className="w-3 h-3 text-indigo-600" /> : <Sun className="w-3 h-3 text-amber-500" />}
                </div>
              </button>
            </div>
          </div>

          {/* Notifications Form */}
          <div id="notifications" className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md shadow-sm">
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5 text-indigo-500" />
              Notification Settings
            </h3>

            <form onSubmit={handleSaveNotificationSettings} className="space-y-4">
              <div className="space-y-3">
                {/* Email alerts */}
                <label className="flex items-center justify-between p-3.5 bg-slate-50/20 dark:bg-slate-950/20 border border-slate-200/30 rounded-xl cursor-pointer">
                  <div>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Email Alerts</span>
                    <p className="text-[10px] text-slate-400">Get updates on new connections and system reports.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailAlerts}
                    onChange={() => setEmailAlerts(!emailAlerts)}
                    className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                  />
                </label>

                {/* Browser alerts */}
                <label className="flex items-center justify-between p-3.5 bg-slate-50/20 dark:bg-slate-950/20 border border-slate-200/30 rounded-xl cursor-pointer">
                  <div>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Push Notifications</span>
                    <p className="text-[10px] text-slate-400">Receive desktop notifications when contacts update.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={browserAlerts}
                    onChange={() => browserAlerts(!browserAlerts)}
                    className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                  />
                </label>

                {/* Weekly summary */}
                <label className="flex items-center justify-between p-3.5 bg-slate-50/20 dark:bg-slate-950/20 border border-slate-200/30 rounded-xl cursor-pointer">
                  <div>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Weekly Summary Reports</span>
                    <p className="text-[10px] text-slate-400">Recap statistics about database expansion weekly.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={weeklySummary}
                    onChange={() => setWeeklySummary(!weeklySummary)}
                    className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                  />
                </label>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
                >
                  Save Alerts Preferences
                </button>
              </div>
            </form>
          </div>

          {/* Database Reset Action */}
          <div id="database" className="p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md shadow-sm">
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-500" />
              Database Maintenance
            </h3>
            <div className="p-4 bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">Re-seed App Contacts</p>
                <p className="text-[10px] text-slate-400 max-w-md mt-0.5">Reset your contacts, activities feed, and mock states back to the original default premium set.</p>
              </div>
              <button
                onClick={handleResetData}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs rounded-xl shadow-sm transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reset Database
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div id="danger" className="p-6 rounded-3xl border-2 border-rose-500/20 bg-rose-500/5 dark:bg-rose-950/10 shadow-sm">
            <h3 className="text-base font-bold text-rose-700 dark:text-rose-400 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Danger Zone
            </h3>
            <div className="p-4 bg-white/50 dark:bg-slate-900/50 rounded-2xl border border-rose-500/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">Delete Account Permanently</p>
                <p className="text-[10px] text-slate-400 max-w-sm mt-0.5">This deletes your account credentials and logs you out completely. This action is irreversible.</p>
              </div>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Account Warning Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Account Permanently"
        message="Are you sure you want to delete your account? All authentication cache, user data profiles, and login configs will be cleared."
      />
    </div>
  );
};

export default SettingsPage;
