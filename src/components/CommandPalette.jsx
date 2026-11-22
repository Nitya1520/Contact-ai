import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useContacts } from '../context/ContactContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Users,
  UserPlus,
  LayoutDashboard,
  Sun,
  Moon,
  LogOut,
  X,
  Sparkles,
  Command
} from 'lucide-react';

const CommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const { contacts } = useContacts();
  const { isDarkMode, toggleTheme } = useTheme();
  const { logout } = useAuth();

  // Listen for Cmd+K or Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isOpen) return null;

  const filteredContacts = search.trim()
    ? contacts.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        (c.company && c.company.toLowerCase().includes(search.toLowerCase())) ||
        (c.designation && c.designation.toLowerCase().includes(search.toLowerCase()))
      ).slice(0, 5)
    : [];

  const handleAction = (callback) => {
    setIsOpen(false);
    setSearch('');
    callback();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-28 px-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 mr-3" />
          <input
            type="text"
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts, pages, or actions... (Cmd+K)"
            className="flex-grow bg-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm focus:outline-none"
          />
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Results */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {/* Quick Contact Results */}
          {filteredContacts.length > 0 && (
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-3 py-1">
                Contacts
              </div>
              {filteredContacts.map(c => (
                <button
                  key={c.id}
                  onClick={() => handleAction(() => navigate(`/contacts/${c.id}`))}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-sm transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold text-xs flex items-center justify-center">
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-xs text-slate-900 dark:text-white">{c.name}</div>
                      <div className="text-[11px] text-slate-500">{c.company || 'No Company'} &bull; {c.designation || 'Contact'}</div>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400">Jump &rarr;</span>
                </button>
              ))}
            </div>
          )}

          {/* Navigation Actions */}
          <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-3 py-1 mt-1">
            Navigation
          </div>
          <button
            onClick={() => handleAction(() => navigate('/dashboard'))}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer"
          >
            <LayoutDashboard className="w-4 h-4 text-indigo-500" />
            Go to Dashboard
          </button>
          <button
            onClick={() => handleAction(() => navigate('/contacts'))}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer"
          >
            <Users className="w-4 h-4 text-blue-500" />
            Browse All Contacts
          </button>
          <button
            onClick={() => handleAction(() => navigate('/add-contact'))}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-emerald-500" />
            Add New Contact
          </button>
          <button
            onClick={() => handleAction(() => navigate('/ai-assistant'))}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-purple-500" />
            Open AI Assistant
          </button>

          {/* Preferences */}
          <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-3 py-1 mt-1">
            Actions
          </div>
          <button
            onClick={() => handleAction(toggleTheme)}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-500" />}
            Toggle {isDarkMode ? 'Light' : 'Dark'} Mode
          </button>
          <button
            onClick={() => handleAction(logout)}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-medium cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        {/* Footer tip */}
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[10px] text-slate-600 dark:text-slate-300">esc</kbd>
            <span>to close</span>
          </div>
          <div className="flex items-center gap-1">
            <Command className="w-3 h-3" />
            <span>+ K to toggle anytime</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
