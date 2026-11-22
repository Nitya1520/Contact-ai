import React from 'react';
import { Link } from 'react-router-dom';
import { useContacts } from '../context/ContactContext';
import { Phone, Mail, Building, Briefcase, Eye, Edit2, Trash2, ArrowUpDown, Star } from 'lucide-react';

const ContactTable = ({
  contacts,
  selectedIds,
  onSelectAll,
  onSelectOne,
  onDelete,
  onSort,
  sortField,
  sortOrder
}) => {
  const { toggleFavorite } = useContacts();
  const isAllSelected = contacts.length > 0 && selectedIds.length === contacts.length;

  const renderSortIcon = (field) => {
    if (sortField !== field) return <ArrowUpDown className="w-3.5 h-3.5 ml-1 text-slate-400 opacity-50 group-hover:opacity-100 transition-opacity" />;
    return (
      <ArrowUpDown
        className={`w-3.5 h-3.5 ml-1 text-brand-600 dark:text-brand-400 transition-transform ${
          sortOrder === 'asc' ? 'rotate-180' : ''
        }`}
      />
    );
  };

  const handleStarToggle = async (e, id, currentFav) => {
    e.stopPropagation();
    try {
      await toggleFavorite(id, currentFav);
    } catch (err) {
      console.error("Star toggle failed", err);
    }
  };

  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-slate-200/60 dark:border-slate-800/60 bg-white/45 dark:bg-slate-900/40 backdrop-blur-md shadow-lg">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800/80 text-left text-sm">
        <thead className="bg-slate-50/55 dark:bg-slate-900/60 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          <tr>
            <th className="p-4 w-12 text-center">
              <input
                type="checkbox"
                checked={isAllSelected}
                onChange={onSelectAll}
                className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:bg-slate-800 dark:border-slate-700 transition-all cursor-pointer"
              />
            </th>
            <th className="p-4 w-10 text-center">Fav</th>
            <th className="p-4 cursor-pointer group" onClick={() => onSort('name')}>
              <div className="flex items-center">
                Name {renderSortIcon('name')}
              </div>
            </th>
            <th className="p-4 cursor-pointer group hidden sm:table-cell" onClick={() => onSort('phone_number')}>
              <div className="flex items-center">
                Phone {renderSortIcon('phone_number')}
              </div>
            </th>
            <th className="p-4 cursor-pointer group hidden md:table-cell" onClick={() => onSort('designation')}>
              <div className="flex items-center">
                Designation {renderSortIcon('designation')}
              </div>
            </th>
            <th className="p-4 cursor-pointer group hidden lg:table-cell" onClick={() => onSort('company')}>
              <div className="flex items-center">
                Company {renderSortIcon('company')}
              </div>
            </th>
            <th className="p-4 cursor-pointer group hidden xl:table-cell" onClick={() => onSort('email')}>
              <div className="flex items-center">
                Email {renderSortIcon('email')}
              </div>
            </th>
            <th className="p-4 text-right pr-6">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
          {contacts.map((contact) => (
            <tr
              key={contact.id}
              className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors ${
                selectedIds.includes(contact.id.toString()) ? 'bg-brand-50/20 dark:bg-brand-950/10' : ''
              }`}
            >
              <td className="p-4 text-center">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(contact.id.toString())}
                  onChange={() => onSelectOne(contact.id)}
                  className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:bg-slate-800 dark:border-slate-700 transition-all cursor-pointer"
                />
              </td>
              <td className="p-4 text-center">
                <button
                  onClick={(e) => handleStarToggle(e, contact.id, contact.is_favorite)}
                  className={`p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                    contact.is_favorite ? 'text-amber-500' : 'text-slate-300 dark:text-slate-700 hover:text-amber-500'
                  }`}
                  title="Toggle Favorite"
                >
                  <Star className={`w-4 h-4 ${contact.is_favorite ? 'fill-current' : ''}`} />
                </button>
              </td>
              <td className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0">
                    {contact.name[0]}
                  </div>
                  <div>
                    <Link to={`/contacts/${contact.id}`} className="font-semibold text-slate-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                      {contact.name}
                    </Link>
                    <span className="sm:hidden block text-xs text-slate-500 mt-0.5">{contact.phone_number}</span>
                  </div>
                </div>
              </td>
              <td className="p-4 hidden sm:table-cell font-medium">{contact.phone_number}</td>
              <td className="p-4 hidden md:table-cell">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300">
                  <Briefcase className="w-3 h-3" />
                  {contact.designation || '-'}
                </span>
              </td>
              <td className="p-4 hidden lg:table-cell text-slate-600 dark:text-slate-400">{contact.company || '-'}</td>
              <td className="p-4 hidden xl:table-cell text-slate-500 dark:text-slate-400">{contact.email || '-'}</td>
              <td className="p-4 text-right pr-6">
                <div className="flex items-center justify-end gap-1.5">
                  <Link
                    to={`/contacts/${contact.id}`}
                    className="p-1.5 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50/50 dark:hover:bg-brand-950/20 rounded-lg transition-all"
                    title="View Profile"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/edit-contact/${contact.id}`}
                    className="p-1.5 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50/50 dark:hover:bg-amber-950/20 rounded-lg transition-all"
                    title="Edit Details"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => onDelete(contact.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50/50 dark:hover:bg-rose-950/20 rounded-lg transition-all"
                    title="Delete Contact"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ContactTable;
