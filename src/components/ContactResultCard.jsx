import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, User, Building, Briefcase } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const ContactResultCard = ({ contact }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleCall = (e) => {
    e.stopPropagation();
    showToast(`Calling ${contact.name} at ${contact.phone}... (Simulation)`, 'success');
  };

  const handleViewProfile = (e) => {
    e.stopPropagation();
    navigate(`/contacts/${contact.id}`);
  };

  return (
    <div className="w-full max-w-sm my-2 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md shadow-md hover:shadow-lg transition-all duration-300 flex flex-col justify-between gap-3 text-left">
      <div className="flex items-center gap-3">
        {contact.avatarUrl ? (
          <img
            src={contact.avatarUrl}
            alt={contact.name}
            className="w-10 h-10 rounded-full object-cover border border-indigo-100 dark:border-indigo-900 shadow-sm"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-500 to-indigo-500 text-white flex items-center justify-center font-extrabold text-xs border border-indigo-100 dark:border-indigo-900 shadow-sm flex-shrink-0">
            {contact.name ? contact.name[0].toUpperCase() : 'C'}
          </div>
        )}
        <div className="min-w-0">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
            {contact.name}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1 mt-0.5">
            <Briefcase className="w-3.5 h-3.5" />
            {contact.designation || 'Contact'} at {contact.company || 'Unknown'}
          </p>
        </div>
      </div>

      <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <Phone className="w-3.5 h-3.5 text-slate-400" />
          <span>{contact.phone}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-1 border-t border-slate-100 dark:border-slate-800/80 pt-2.5">
        <button
          onClick={handleCall}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-medium text-xs shadow-sm shadow-emerald-500/10 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Phone className="w-3 h-3" />
          Call
        </button>
        <button
          onClick={handleViewProfile}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <User className="w-3 h-3" />
          View Profile
        </button>
      </div>
    </div>
  );
};

export default ContactResultCard;
