import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useContacts } from '../context/ContactContext';
import { useToast } from '../context/ToastContext';
import contactService from '../services/contactService';
import { ArrowLeft, User, Phone, Mail, Building, Briefcase, FileText, Save, Star, Tag, RefreshCw } from 'lucide-react';

const EditContactPage = () => {
  const { id } = useParams();
  const { updateContact } = useContacts();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [designation, setDesignation] = useState('');
  const [company, setCompany] = useState('');
  const [notes, setNotes] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedTags, setSelectedTags] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  const tagsList = ['Client', 'Lead', 'Vendor', 'Family', 'Developer', 'Manager'];

  useEffect(() => {
    setLoading(true);
    contactService.getContact(id)
      .then((data) => {
        setName(data.name);
        setPhone(data.phone_number || '');
        setEmail(data.email || '');
        setDesignation(data.designation || '');
        setCompany(data.company || '');
        setNotes(data.notes || '');
        setIsFavorite(data.is_favorite || false);
        setSelectedTags(data.tags || []);
      })
      .catch(() => {
        showToast('Contact not found', 'error');
        navigate('/contacts');
      })
      .finally(() => setLoading(false));
  }, [id, navigate, showToast]);

  const handleTagToggle = (tag) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else {
      const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-s./0-9]*$/;
      if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
        newErrors.phone = 'Invalid phone format';
      }
    }

    if (email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        newErrors.email = 'Invalid email address';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showToast('Please correct validation errors', 'warning');
      return;
    }

    const updatedContact = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase() || null,
      designation: designation.trim() || null,
      company: company.trim() || null,
      notes: notes.trim(),
      tags: selectedTags,
      is_favorite: isFavorite
    };

    try {
      await updateContact(id, updatedContact);
      showToast('Contact updated successfully!', 'success');
      navigate(`/contacts/${id}`);
    } catch (err) {
      showToast('Failed to update contact.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <RefreshCw className="w-8 h-8 animate-spin text-indigo-500 mx-auto mb-2" />
        <p className="text-sm text-slate-500">Loading contact details from directory...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in p-6">
      {/* Header back link */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 dark:text-slate-400 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Edit Contact Details</h1>
          <p className="text-xs text-slate-500">Modify connection parameters for {name}</p>
        </div>
      </div>

      {/* Main card */}
      <div className="glass-panel border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-6 sm:p-8 shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Name input */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 pl-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-xl bg-white/50 dark:bg-slate-950/40 text-sm focus:outline-none focus:ring-2 focus:border-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all ${
                    errors.name ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-200 dark:border-slate-800 focus:ring-brand-500'
                  }`}
                />
                <User className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
              </div>
              {errors.name && <p className="text-xs text-rose-500 mt-1 pl-1">{errors.name}</p>}
            </div>

            {/* Phone input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 pl-1">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-xl bg-white/50 dark:bg-slate-950/40 text-sm focus:outline-none focus:ring-2 focus:border-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all ${
                    errors.phone ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-200 dark:border-slate-800 focus:ring-brand-500'
                  }`}
                />
                <Phone className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
              </div>
              {errors.phone && <p className="text-xs text-rose-500 mt-1 pl-1">{errors.phone}</p>}
            </div>

            {/* Email input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 pl-1">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-xl bg-white/50 dark:bg-slate-950/40 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all ${
                    errors.email ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-200 dark:border-slate-800 focus:ring-brand-500'
                  }`}
                />
                <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
              </div>
              {errors.email && <p className="text-xs text-rose-500 mt-1 pl-1">{errors.email}</p>}
            </div>

            {/* Designation input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 pl-1">
                Designation / Title
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/50 dark:bg-slate-950/40 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all"
                />
                <Briefcase className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
              </div>
            </div>

            {/* Company input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 pl-1">
                Company Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/50 dark:bg-slate-950/40 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all"
                />
                <Building className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
              </div>
            </div>

            {/* Tags Selection pills */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 pl-1 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                Contact Tags
              </label>
              <div className="flex flex-wrap gap-2">
                {tagsList.map((tag) => {
                  const selected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleTagToggle(tag)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        selected
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                          : 'bg-white/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Favorite switch */}
            <div className="sm:col-span-2 p-4 bg-white/40 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className={`w-4 h-4 ${isFavorite ? 'text-amber-500 fill-amber-500' : 'text-slate-450'}`} />
                <div>
                  <span className="text-xs font-bold text-slate-850 dark:text-slate-200">Star as Favorite</span>
                  <p className="text-[10px] text-slate-400">Marking favorites puts them at the top of filter structures.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsFavorite(!isFavorite)}
                className={`w-12 h-6 flex items-center rounded-full p-0.5 cursor-pointer transition-colors duration-200 ${
                  isFavorite ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-800'
                }`}
              >
                <div
                  className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${
                    isFavorite ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Notes input */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 pl-1">
                Notes & Descriptions
              </label>
              <div className="relative">
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/50 dark:bg-slate-950/40 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-all"
                />
                <FileText className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t border-slate-100 dark:border-slate-800/80">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-5 py-2.5 text-sm font-semibold border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-sm rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Update Contact
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditContactPage;
