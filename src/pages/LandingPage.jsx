import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Users, Search, BrainCircuit, ShieldCheck, Zap, ArrowRight, MessageSquare, Check, Star } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const LandingPage = () => {
  const { isDarkMode } = useTheme();
  const navigate = useNavigate();

  // Interactive AI Assistant Demo State
  const [demoPrompt, setDemoPrompt] = useState('');
  const [demoChat, setDemoChat] = useState([
    { sender: 'ai', text: "Hi! I'm your ContactAI assistant. Try asking me something like 'Find Raj Patel' or 'Show all managers' to see how I work." }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const demoAnswers = {
    'find raj patel': {
      text: "I found 1 contact matching 'Raj Patel':",
      contacts: [{ name: 'Raj Patel', designation: 'Software Engineer', company: 'Infosys', phone: '+91 98765 43210' }]
    },
    'show all managers': {
      text: "I found 2 managers in your database:",
      contacts: [
        { name: 'Sarah Jenkins', designation: 'Product Manager', company: 'Google', phone: '+1 (555) 234-5678' },
        { name: 'Priya Sharma', designation: 'HR Manager', company: 'Infosys', phone: '+91 91234 56789' }
      ]
    },
    'list contacts from infosys': {
      text: "Here are your contacts at Infosys:",
      contacts: [
        { name: 'Raj Patel', designation: 'Software Engineer', company: 'Infosys', phone: '+91 98765 43210' },
        { name: 'Priya Sharma', designation: 'HR Manager', company: 'Infosys', phone: '+91 91234 56789' }
      ]
    }
  };

  const handleDemoSubmit = (e) => {
    e.preventDefault();
    if (!demoPrompt.trim()) return;

    const query = demoPrompt.toLowerCase().trim();
    const userMsg = { sender: 'user', text: demoPrompt };
    setDemoChat(prev => [...prev, userMsg]);
    setDemoPrompt('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      const matchedResponse = demoAnswers[query] || {
        text: "I didn't find specific mock contacts for that query, but in the app I can query any name, designation, company or note dynamically!",
        contacts: []
      };

      setDemoChat(prev => [...prev, {
        sender: 'ai',
        text: matchedResponse.text,
        contacts: matchedResponse.contacts
      }]);
    }, 1200);
  };

  const features = [
    {
      icon: <Users className="w-6 h-6 text-blue-500" />,
      title: "Contact Management",
      desc: "Store and organize contacts with tags, custom designations, company associations, and detailed notes."
    },
    {
      icon: <BrainCircuit className="w-6 h-6 text-indigo-500" />,
      title: "AI Search Assistant",
      desc: "Retrieve contacts instantly using plain English. No complex query building required."
    },
    {
      icon: <Search className="w-6 h-6 text-purple-500" />,
      title: "Fast Retrieval",
      desc: "Dynamic live search, multi-layered filters, and instant pagination keep your dataset highly navigable."
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-emerald-500" />,
      title: "Secure Storage",
      desc: "Your data is protected. Safe, secure local caching ensures your contact sheets load instantly."
    },
    {
      icon: <Zap className="w-6 h-6 text-amber-500" />,
      title: "Smart Contact Organization",
      desc: "Real-time analytics provide insights on job distribution, company representation, and database growth."
    }
  ];

  return (
    <div className="min-h-screen gradient-bg transition-colors duration-200">
      {/* Header / Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-2xl text-slate-900 dark:text-white">
          <div className="p-2 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-xl">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span>Contact<span className="text-indigo-600 dark:text-indigo-400">AI</span></span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-semibold text-sm transition-colors">
            Login
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-semibold text-sm shadow-md transition-all"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-24 text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-indigo-200/50 dark:border-indigo-900/30 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 text-xs font-semibold mb-6 animate-pulse-slow">
          <Sparkles className="w-3.5 h-3.5" />
          Next-Gen Contact Relationship Management
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tight max-w-4xl leading-tight">
          Manage your network with the power of <span className="gradient-text font-extrabold">Artificial Intelligence</span>
        </h1>

        <p className="text-lg sm:text-xl text-slate-500 dark:text-slate-400 max-w-2xl my-6 leading-relaxed">
          The smart address book that understands you. Search, filter, and group your professional contacts using natural conversation.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mb-16">
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-2xl shadow-xl shadow-indigo-500/10 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            Get Started Free
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center justify-center px-7 py-3.5 border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 backdrop-blur-sm text-slate-700 dark:text-slate-200 font-bold rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all hover:scale-[1.02]"
          >
            Login to Account
          </Link>
        </div>

        {/* Dynamic AI Assistant Demo Widget */}
        <div className="w-full max-w-3xl glass-panel border border-slate-200/60 dark:border-slate-800/40 rounded-3xl p-6 shadow-2xl relative">
          <div className="absolute -top-3.5 left-6 px-4 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full text-xs font-bold shadow-md flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" /> Live Demo
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200/50 dark:border-slate-800/30 rounded-2xl p-4 h-80 overflow-y-auto flex flex-col gap-3 text-left">
            {demoChat.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 ${msg.sender === 'ai' ? 'justify-start' : 'justify-end'}`}>
                {msg.sender === 'ai' && (
                  <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    AI
                  </div>
                )}
                <div className={`flex flex-col ${msg.sender === 'ai' ? 'items-start' : 'items-end'} max-w-[80%]`}>
                  <div className={`p-3 rounded-2xl text-xs leading-relaxed ${msg.sender === 'ai' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800' : 'bg-indigo-600 text-white'}`}>
                    {msg.text}
                  </div>
                  {msg.contacts && msg.contacts.length > 0 && (
                    <div className="flex flex-col gap-2 mt-2">
                      {msg.contacts.map((c, i) => (
                        <div key={i} className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-xs">
                            {c.name[0]}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800 dark:text-white">{c.name}</p>
                            <p className="text-[10px] text-slate-500">{c.designation} at {c.company} | {c.phone}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2 items-center text-slate-400 text-xs px-2">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-600 typing-dot" />
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-600 typing-dot" />
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-600 typing-dot" />
              </div>
            )}
          </div>

          {/* Quick Prompts suggestions */}
          <div className="flex flex-wrap gap-2 justify-center my-4">
            <button
              onClick={() => setDemoPrompt('Find Raj Patel')}
              className="text-xs font-medium px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300 transition-colors"
            >
              "Find Raj Patel"
            </button>
            <button
              onClick={() => setDemoPrompt('Show all managers')}
              className="text-xs font-medium px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300 transition-colors"
            >
              "Show all managers"
            </button>
            <button
              onClick={() => setDemoPrompt('List contacts from Infosys')}
              className="text-xs font-medium px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300 transition-colors"
            >
              "List contacts from Infosys"
            </button>
          </div>

          <form onSubmit={handleDemoSubmit} className="flex gap-2">
            <input
              type="text"
              value={demoPrompt}
              onChange={(e) => setDemoPrompt(e.target.value)}
              placeholder="Ask the AI demo (e.g. 'Show all managers')..."
              className="flex-grow pl-4 pr-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-xs shadow-md transition-colors"
            >
              Send
            </button>
          </form>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 border-t border-slate-200/40 dark:border-slate-900/40 text-center">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Designed for modern workflows</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-16 max-w-xl mx-auto">Everything you need to index, query, and call your professional connections at lightspeed.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
          {features.map((feat, idx) => (
            <div key={idx} className="p-6 rounded-2xl border border-slate-200/40 dark:border-slate-800/40 bg-white/50 dark:bg-slate-900/30 backdrop-blur-sm shadow-sm hover:shadow-md transition-all">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl w-max mb-4">
                {feat.icon}
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{feat.title}</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-12">Loved by builders and recruiters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          {[
            {
              quote: "The AI search is a game changer. I just type 'Find React developers at Apple' and I have the numbers in 2 seconds.",
              author: "Alex Rivera",
              title: "Senior Tech Recruiter",
              rating: 5
            },
            {
              quote: "Clean, responsive, and does exactly what it says. The glassmorphism dark theme looks beautiful in late-night sessions.",
              author: "Elena Rostova",
              title: "Independent Developer",
              rating: 5
            },
            {
              quote: "Having my contacts local, fast, and accessible through natural language makes my client outreach twice as efficient.",
              author: "Marcus Vance",
              title: "Sales Consultant",
              rating: 5
            }
          ].map((test, idx) => (
            <div key={idx} className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/30 backdrop-blur-sm shadow-sm">
              <div className="flex gap-1 mb-4 text-amber-400">
                {Array.from({ length: test.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 italic mb-6">"{test.quote}"</p>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{test.author}</p>
                <p className="text-xs text-slate-500">{test.title}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 border-t border-slate-200/40 dark:border-slate-900/40 text-center">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Pricing Plans</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-16">Choose the scale that fits your professional network.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto text-left">
          {/* Free Plan */}
          <div className="p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 backdrop-blur-sm flex flex-col justify-between">
            <div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Starter</h4>
              <p className="text-sm text-slate-500 mb-6">For personal networking.</p>
              <p className="text-4xl font-black text-slate-900 dark:text-white mb-6">$0 <span className="text-sm font-normal text-slate-500">/ forever</span></p>
              <ul className="space-y-3.5 mb-8">
                {["Up to 50 contacts", "AI Assistant (50 queries/mo)", "Basic search & filters", "Local browser caching"].map((feat, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Check className="w-4 h-4 text-brand-600" />
                    {feat}
                  </li>
                ))}
              </ul>
            </div>
            <Link to="/register" className="block text-center py-2.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-sm font-bold transition-all">
              Sign Up Free
            </Link>
          </div>

          {/* Pro Plan (Best Value) */}
          <div className="p-8 rounded-3xl border-2 border-indigo-500 bg-white dark:bg-slate-900 shadow-xl relative flex flex-col justify-between">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full text-xs font-bold shadow-md">
              Most Popular
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Pro</h4>
              <p className="text-sm text-slate-500 mb-6">For power networkers.</p>
              <p className="text-4xl font-black text-slate-900 dark:text-white mb-6">$12 <span className="text-sm font-normal text-slate-500">/ month</span></p>
              <ul className="space-y-3.5 mb-8">
                {["Unlimited contacts", "Unlimited AI Assistant queries", "Advanced filtering & sorting", "Bulk actions & CSV export", "Advanced analytical dashboards"].map((feat, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Check className="w-4 h-4 text-indigo-500" />
                    {feat}
                  </li>
                ))}
              </ul>
            </div>
            <Link to="/register" className="block text-center py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-500/10 transition-all hover:scale-[1.01]">
              Try Pro Free
            </Link>
          </div>

          {/* Enterprise Plan */}
          <div className="p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 backdrop-blur-sm flex flex-col justify-between">
            <div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Team</h4>
              <p className="text-sm text-slate-500 mb-6">For hiring teams & groups.</p>
              <p className="text-4xl font-black text-slate-900 dark:text-white mb-6">$49 <span className="text-sm font-normal text-slate-500">/ month</span></p>
              <ul className="space-y-3.5 mb-8">
                {["Shared contact sheets", "Team collaborative AI channels", "Role-based permissions", "Dedicated account support", "CRM integrations (Salesforce, HubSpot)"].map((feat, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Check className="w-4 h-4 text-brand-600" />
                    {feat}
                  </li>
                ))}
              </ul>
            </div>
            <Link to="/register" className="block text-center py-2.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-sm font-bold transition-all">
              Contact Sales
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-5xl mx-auto px-6 py-20 text-center">
        <div className="p-12 rounded-3xl bg-gradient-to-tr from-blue-600/10 via-indigo-600/10 to-purple-600/10 border border-indigo-200/30 dark:border-indigo-900/20 backdrop-blur-md">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">Start organizing your professional life today</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-md mx-auto">Get setup in less than 30 seconds. No credit card required, cancel anytime.</p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-md transition-colors"
          >
            Create Your Account
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200/40 dark:border-slate-900/40 flex flex-col sm:flex-row justify-between items-center gap-6 text-sm text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2 font-bold text-slate-950 dark:text-white">
          <Sparkles className="w-4 h-4 text-indigo-500" />
          <span>ContactAI © 2026</span>
        </div>
        <div className="flex gap-6">
          <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">Contact Support</a>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
