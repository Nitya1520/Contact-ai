import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, Building, Briefcase, Eye, Edit2, Trash2 } from 'lucide-react';

const ContactCard = ({ contact, onDelete }) => {
  return (
    <div className="glass-card hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 rounded-2xl p-5 border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between group">
      <div>
        {/* Profile Avatar and Name */}
        <div className="flex items-center gap-4 mb-4">
          {contact.avatarUrl ? (
            <img
              src={contact.avatarUrl}
              alt={contact.name}
              className="w-12 h-12 rounded-full object-cover border-2 border-brand-100 dark:border-brand-900 shadow-sm"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-brand-500 to-indigo-500 text-white flex items-center justify-center font-extrabold text-sm border-2 border-brand-100 dark:border-brand-900 shadow-sm flex-shrink-0">
              {contact.name ? contact.name[0].toUpperCase() : 'C'}
            </div>
          )}
          <div className="min-w-0">
            <h4 className="text-base font-bold text-slate-900 dark:text-white truncate">
              {contact.name}
            </h4>
            <span className="inline-flex items-center gap-1 mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300">
              <Briefcase className="w-3 h-3" />
              {contact.designation || 'Contact'}
            </span>
          </div>
        </div>

        {/* Contact info list */}
        <div className="space-y-2.5 my-4 text-sm text-slate-500 dark:text-slate-400">
          {contact.company && (
            <div className="flex items-center gap-2">
              <Building className="w-4 h-4 text-slate-400" />
              <span className="truncate">{contact.company}</span>
            </div>
          )}
          {contact.phone && (
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-slate-400" />
              <span className="truncate font-medium">{contact.phone}</span>
            </div>
          )}
          {contact.email && (
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-slate-400" />
              <span className="truncate">{contact.email}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800/80 pt-3.5 mt-2">
        <Link
          to={`/contacts/${contact.id}`}
          className="p-2 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50/50 dark:hover:bg-brand-950/20 rounded-xl transition-all"
          title="View Details"
        >
          <Eye className="w-4.5 h-4.5" />
        </Link>
        <Link
          to={`/edit-contact/${contact.id}`}
          className="p-2 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50/50 dark:hover:bg-amber-950/20 rounded-xl transition-all"
          title="Edit Contact"
        >
          <Edit2 className="w-4.5 h-4.5" />
        </Link>
        <button
          onClick={() => onDelete(contact.id)}
          className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50/50 dark:hover:bg-rose-950/20 rounded-xl transition-all"
          title="Delete Contact"
        >
          <Trash2 className="w-4.5 h-4.5" />
        </button>
      </div>
    </div>
  );
};

export default ContactCard;
