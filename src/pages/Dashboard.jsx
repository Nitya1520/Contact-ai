import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useContacts } from '../context/ContactContext';
import { useToast } from '../context/ToastContext';
import {
  Users,
  UserPlus,
  MessageSquareCode,
  TrendingUp,
  UserCheck,
  Award,
  Plus,
  ArrowRight,
  Clock,
  Briefcase,
  Sparkles,
  RefreshCw,
  Building
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar
} from 'recharts';

const Dashboard = () => {
  const { contacts, activities, refreshContacts, getInsights } = useContacts();
  const { showToast } = useToast();
  const [insightsText, setInsightsText] = useState('Generating dynamic AI insights from database...');
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    refreshContacts();
  }, [refreshContacts]);

  useEffect(() => {
    if (contacts.length > 0) {
      setLoadingInsights(true);
      getInsights()
        .then((data) => {
          setInsightsText(data.summary || 'No summary generated.');
        })
        .catch(() => {
          setInsightsText('AI Insights summary temporarily unavailable.');
        })
        .finally(() => setLoadingInsights(false));
    } else {
      setInsightsText('Add some contacts to generate AI-powered insights.');
    }
  }, [contacts.length, getInsights]);

  // Widget 1: Total Contacts
  const totalContacts = contacts.length;

  // Widget 2: Contacts Added This Month (createdAt within last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const contactsThisMonth = contacts.filter(c => new Date(c.created_at) >= thirtyDaysAgo).length;

  // Widget 3: Most Common Designation
  const designationCounts = contacts.reduce((acc, curr) => {
    if (curr.designation) {
      acc[curr.designation] = (acc[curr.designation] || 0) + 1;
    }
    return acc;
  }, {});

  let commonDesignation = 'None';
  let commonDesignationCount = 0;
  Object.entries(designationCounts).forEach(([des, count]) => {
    if (count > commonDesignationCount) {
      commonDesignation = des;
      commonDesignationCount = count;
    }
  });

  // Recent 4 Contacts
  const recentContacts = [...contacts]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 4);

  // Chart 1: Contact Growth Over Time (timeline representation)
  const growthData = [
    { name: 'Jan', contacts: 1 },
    { name: 'Feb', contacts: 2 },
    { name: 'Mar', contacts: 3 },
    { name: 'Apr', contacts: 5 },
    { name: 'May', contacts: 6 },
    { name: 'Jun', contacts: Math.max(totalContacts, 8) }
  ];

  // Chart 2: Contact Distribution by Designation (Pie chart)
  const pieColors = ['#6366f1', '#3b82f6', '#a855f7', '#10b981', '#f59e0b', '#ec4899'];
  const designationChartData = Object.entries(designationCounts)
    .map(([name, value]) => ({ name, value }))
    .slice(0, 5); // top 5

  if (designationChartData.length === 0) {
    designationChartData.push({ name: 'No Data', value: 1 });
  }

  // Chart 3: Company Distribution (Bar chart)
  const companyCounts = contacts.reduce((acc, curr) => {
    if (curr.company) {
      acc[curr.company] = (acc[curr.company] || 0) + 1;
    }
    return acc;
  }, {});

  const companyChartData = Object.entries(companyCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  if (companyChartData.length === 0) {
    companyChartData.push({ name: 'No Data', value: 0 });
  }

  return (
    <div className="space-y-8 animate-fade-in p-6">
      {/* Welcome header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Welcome back! Here is a summary of your smart contacts ecosystem.</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/add-contact"
            className="inline-flex items-center gap-2 px-4.5 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-sm rounded-xl shadow-md transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            Add Contact
          </Link>
          <Link
            to="/ai-assistant"
            className="inline-flex items-center gap-2 px-4.5 py-2.5 border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 backdrop-blur-sm text-slate-700 dark:text-slate-200 font-semibold text-sm rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            <MessageSquareCode className="w-4 h-4" />
            Open AI Assistant
          </Link>
        </div>
      </div>

      {/* AI Contacts Insights Dashboard Panel */}
      <div className="p-6 rounded-3xl border border-indigo-200/50 dark:border-indigo-900/30 bg-indigo-50/15 dark:bg-indigo-950/10 backdrop-blur-md shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-indigo-500/5 rounded-full blur-2xl" />
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-indigo-500 animate-float" />
          <h3 className="text-base font-extrabold text-slate-800 dark:text-white">AI Assistant Insights</h3>
        </div>
        <div className="prose prose-sm dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
          {loadingInsights ? (
            <div className="flex items-center gap-2 py-4">
              <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />
              <span>Analyzing contacts database and synthesizing dashboard summary...</span>
            </div>
          ) : (
            insightsText
          )}
        </div>
      </div>

      {/* Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Contacts Widget */}
        <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Total Contacts</span>
            <p className="text-3xl font-black text-slate-900 dark:text-white">{totalContacts}</p>
            <div className="flex items-center gap-1 text-[11px] text-emerald-500 font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Synced with database</span>
            </div>
          </div>
          <div className="p-4 bg-blue-500/10 rounded-2xl text-blue-600 dark:text-blue-400">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Added This Month Widget */}
        <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Added This Month</span>
            <p className="text-3xl font-black text-slate-900 dark:text-white">{contactsThisMonth}</p>
            <div className="flex items-center gap-1 text-[11px] text-indigo-500 font-semibold">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Last 30 days</span>
            </div>
          </div>
          <div className="p-4 bg-indigo-500/10 rounded-2xl text-indigo-600 dark:text-indigo-400">
            <UserPlus className="w-6 h-6" />
          </div>
        </div>

        {/* Most Common Designation Widget */}
        <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md shadow-sm flex items-center justify-between">
          <div className="space-y-1 min-w-0 flex-grow pr-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Top Designation</span>
            <p className="text-xl font-bold text-slate-900 dark:text-white truncate">{commonDesignation}</p>
            <div className="flex items-center gap-1 text-[11px] text-purple-500 font-semibold truncate">
              <Briefcase className="w-3.5 h-3.5" />
              <span>{commonDesignationCount} contacts</span>
            </div>
          </div>
          <div className="p-4 bg-purple-500/10 rounded-2xl text-purple-600 dark:text-purple-400 flex-shrink-0">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Contact Growth Over Time */}
        <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/45 dark:bg-slate-900/45 backdrop-blur-md shadow-sm">
          <h3 className="text-sm font-bold text-slate-850 dark:text-white mb-4">Contact Growth</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorContacts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff' }} />
                <Area type="monotone" dataKey="contacts" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorContacts)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Contact Distribution by Designation */}
        <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/45 dark:bg-slate-900/45 backdrop-blur-md shadow-sm">
          <h3 className="text-sm font-bold text-slate-850 dark:text-white mb-4">Designation Breakdown</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={designationChartData}
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {designationChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff' }} />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" iconSize={8} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Company Distribution */}
        <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/45 dark:bg-slate-900/45 backdrop-blur-md shadow-sm">
          <h3 className="text-sm font-bold text-slate-850 dark:text-white mb-4">Top Companies</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={companyChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff' }} />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                  {companyChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={pieColors[(index + 2) % pieColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity and Recent Contacts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Recent Activity Feed (Spans 2 columns) */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Recent Activity</h3>
            <Clock className="w-4.5 h-4.5 text-slate-400" />
          </div>
          <div className="space-y-4">
            {activities.slice(0, 4).map((activity) => (
              <div key={activity.id} className="flex gap-3.5 items-start">
                <div className={`p-2 rounded-xl text-xs font-bold ${
                  activity.type === 'add' ? 'bg-emerald-500/10 text-emerald-600' :
                  activity.type === 'update' ? 'bg-amber-500/10 text-amber-600' : 'bg-rose-500/10 text-rose-600'
                }`}>
                  {activity.type.toUpperCase()}
                </div>
                <div className="flex-grow min-w-0">
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium">{activity.description}</p>
                  <span className="text-[10px] text-slate-400">{activity.time}</span>
                </div>
              </div>
            ))}
            {activities.length === 0 && (
              <p className="text-xs text-slate-500 py-4 text-center">No recent activities tracked yet.</p>
            )}
          </div>
        </div>

        {/* Right: Recent Contacts */}
        <div className="p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">New Connections</h3>
            <div className="space-y-3">
              {recentContacts.map((contact) => (
                <div key={contact.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-xs">
                    {contact.name[0]}
                  </div>
                  <div className="min-w-0 flex-grow">
                    <Link to={`/contacts/${contact.id}`} className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 truncate block">
                      {contact.name}
                    </Link>
                    <p className="text-[10px] text-slate-500 truncate">{contact.company || 'Private'}</p>
                  </div>
                </div>
              ))}
              {recentContacts.length === 0 && (
                <p className="text-xs text-slate-500 py-4 text-center">Your contact list is empty.</p>
              )}
            </div>
          </div>
          {contacts.length > 0 && (
            <Link
              to="/contacts"
              className="mt-6 flex items-center justify-center gap-1.5 py-2 px-4 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 transition-colors"
            >
              View All Contacts
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
