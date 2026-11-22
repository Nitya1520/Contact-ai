import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Sparkles, Mail, Lock, User, CheckCircle2, Shield } from 'lucide-react';

const RegisterPage = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword) {
      showToast('Please fill in all fields', 'warning');
      return;
    }

    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const res = await register(name, email, password);
      if (res.success) {
        showToast('Account created successfully!', 'success');
        navigate('/dashboard');
      } else {
        showToast(res.message || 'Registration failed', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Registration failed. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors duration-200">
      {/* Left: Illustration Column */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 text-white relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-3xl" />

        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 font-black text-2xl tracking-tight self-start hover:opacity-90">
          <Sparkles className="w-6 h-6 text-indigo-400" />
          <span>Contact<span className="text-indigo-400">AI</span></span>
        </Link>

        {/* Marketing Feature highlights */}
        <div className="max-w-md my-auto space-y-8 z-10">
          <h2 className="text-4xl font-extrabold leading-tight text-white">
            Supercharge your CRM using Natural Language AI
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Stop searching contacts via old static lists. Tap into the smart assistant to find teams, search companies, and organize job profiles instantly.
          </p>

          <div className="space-y-4">
            {[
              "Rule-based smart NLP AI Assistant queries",
              "Interactive contact details sharing & calls",
              "Beautiful charts showing data distribution",
              "CSV export and multi-selection deletion"
            ].map((text, idx) => (
              <div key={idx} className="flex items-center gap-3 text-slate-300 text-sm">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 flex-shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-4 items-center text-xs text-slate-500 z-10">
          <Shield className="w-4 h-4 text-indigo-400" />
          <span>Enterprise grade security local data cache.</span>
        </div>
      </div>

      {/* Right: Register Card Column */}
      <div className="flex items-center justify-center p-6 sm:p-12 relative">
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-2xl" />
        <div className="w-full max-w-md">
          {/* Mobile brand logo */}
          <div className="flex flex-col items-center mb-6 lg:hidden">
            <Link to="/" className="flex items-center gap-2 font-black text-2xl tracking-tight text-slate-900 dark:text-white mb-1">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              <span>Contact<span className="text-indigo-500">AI</span></span>
            </Link>
            <p className="text-xs text-slate-500">Create your account</p>
          </div>

          <div className="glass-card border border-slate-200/60 dark:border-slate-800/40 rounded-3xl p-6 sm:p-8 shadow-2xl">
            <h3 className="hidden lg:block text-2xl font-bold text-slate-900 dark:text-white mb-2">Create Account</h3>
            <p className="hidden lg:block text-xs text-slate-500 dark:text-slate-400 mb-6">Start building your smart contact lists</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 pl-1">
                  Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/50 dark:bg-slate-950/40 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all"
                    required
                  />
                  <User className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 pl-1">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@company.com"
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/50 dark:bg-slate-950/40 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all"
                    required
                  />
                  <Mail className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 pl-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/50 dark:bg-slate-950/40 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all"
                    required
                  />
                  <Lock className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 pl-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/50 dark:bg-slate-950/40 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all"
                    required
                  />
                  <Lock className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg transition-all active:scale-[0.99]"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 text-center">
              <p className="text-xs text-slate-500">
                Already have an account?{' '}
                <Link to="/login" className="font-bold text-brand-600 dark:text-brand-400 hover:underline">
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
