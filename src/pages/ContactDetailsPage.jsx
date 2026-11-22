import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useContacts } from '../context/ContactContext';
import { useToast } from '../context/ToastContext';
import ConfirmationDialog from '../components/ConfirmationDialog';
import Modal from '../components/Modal';
import {
  ArrowLeft,
  Phone,
  Mail,
  Building,
  Briefcase,
  Calendar,
  Share2,
  Edit2,
  Trash2,
  Copy,
  Check,
  Globe,
  Download
} from 'lucide-react';

const ContactDetailsPage = () => {
  const { id } = useParams();
  const { contacts, deleteContact } = useContacts();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // Find contact
  const contact = contacts.find(c => c.id?.toString() === id?.toString());

  if (!contact) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">Contact not found</h2>
        <p className="text-slate-500 my-2">The contact record you are looking for does not exist or has been deleted.</p>
        <Link to="/contacts" className="text-indigo-600 font-semibold hover:underline">Back to Contacts</Link>
      </div>
    );
  }

  const handleDeleteConfirm = async () => {
    try {
      await deleteContact(contact.id);
      showToast(`${contact.name} deleted from directory`, 'success');
      navigate('/contacts');
    } catch (err) {
      showToast('Failed to delete contact', 'error');
    }
  };

  const getShareText = () => {
    return `Contact Details - ${contact.name}
Title: ${contact.designation || 'N/A'}
Company: ${contact.company || 'N/A'}
Phone: ${contact.phone_number || ''}
Email: ${contact.email || ''}
Notes: ${contact.notes || ''}`;
  };

  const handleCopyShare = () => {
    navigator.clipboard.writeText(getShareText());
    setCopied(true);
    showToast('Contact details copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportVCard = () => {
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${contact.name}`,
      contact.phone_number ? `TEL;TYPE=CELL:${contact.phone_number}` : '',
      contact.email ? `EMAIL:${contact.email}` : '',
      contact.company ? `ORG:${contact.company}` : '',
      contact.designation ? `TITLE:${contact.designation}` : '',
      contact.notes ? `NOTE:${contact.notes.replace(/\n/g, '\\n')}` : '',
      'END:VCARD'
    ].filter(Boolean).join('\n');

    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${contact.name.replace(/\s+/g, '_')}.vcf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`vCard for ${contact.name} downloaded!`, 'success');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in p-6">
      {/* Back navigation */}
      <div className="flex justify-between items-center">
        <button
          onClick={() => navigate('/contacts')}
          className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-sm font-semibold text-slate-600 dark:text-slate-300"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Directory
        </button>
        <div className="flex gap-2">
          <button
            onClick={handleExportVCard}
            className="p-2 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-indigo-600 dark:text-indigo-400 transition-colors cursor-pointer"
            title="Download vCard (.vcf)"
          >
            <Download className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={() => setShowShareModal(true)}
            className="p-2 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            title="Share Contact"
          >
            <Share2 className="w-4.5 h-4.5" />
          </button>
          <Link
            to={`/edit-contact/${contact.id}`}
            className="p-2 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-amber-600 dark:text-amber-400 transition-colors"
            title="Edit Contact"
          >
            <Edit2 className="w-4.5 h-4.5" />
          </Link>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 dark:text-rose-400 transition-colors"
            title="Delete Contact"
          >
            <Trash2 className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Profile Details Header Card */}
      <div className="glass-panel border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        {/* Decorative Gradient Background */}
        <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-purple-600/10 border-b border-slate-100 dark:border-slate-800/40" />

        <div className="relative pt-6 flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
          {/* Avatar */}
          {contact.avatarUrl ? (
            <img
              src={contact.avatarUrl}
              alt={contact.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-white dark:border-slate-900 shadow-lg"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-brand-500 to-indigo-500 text-white flex items-center justify-center font-extrabold text-2xl border-4 border-white dark:border-slate-900 shadow-lg flex-shrink-0">
              {contact.name ? contact.name[0].toUpperCase() : 'C'}
            </div>
          )}

          {/* Core Info */}
          <div className="space-y-2.5 flex-grow">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{contact.name}</h2>
              {contact.designation && (
                <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">{contact.designation}</p>
              )}
            </div>

            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-xs text-slate-500 dark:text-slate-400 font-medium">
              {contact.company && (
                <div className="flex items-center gap-1.5">
                  <Building className="w-4 h-4 text-slate-400" />
                  <span>{contact.company}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>Connected {contact.created_at ? new Date(contact.created_at).toLocaleDateString() : 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Details and Notes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Contact Info Parameters (1 Column) */}
        <div className="md:col-span-1 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md shadow-sm space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">Connection Channels</h3>

          <div className="space-y-4.5">
            {/* Phone */}
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Phone Number</span>
              <a
                href={`tel:${contact.phone_number}`}
                className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors"
              >
                <Phone className="w-4 h-4 text-indigo-500" />
                {contact.phone_number}
              </a>
            </div>

            {/* Email */}
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Email Address</span>
              {contact.email ? (
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-indigo-500" />
                  {contact.email}
                </a>
              ) : (
                <span className="text-sm text-slate-400">Not provided</span>
              )}
            </div>

            {/* Company Domain */}
            {contact.company && (
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Website</span>
                <div className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200">
                  <Globe className="w-4 h-4 text-indigo-500" />
                  <span>www.{contact.company.toLowerCase().replace(/\s+/g, '')}.com</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Notes Area (2 Columns) */}
        <div className="md:col-span-2 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4">Notes & Context</h3>
          <div className="p-4 bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl">
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
              {contact.notes || "No extra notes available for this contact. Click 'Edit' above to add tags, meeting schedules, or descriptive notes."}
            </p>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Contact"
        message={`Are you sure you want to delete ${contact.name}? This will remove them permanently from your directory.`}
      />

      {/* Share Modal Dialog */}
      <Modal isOpen={showShareModal} onClose={() => setShowShareModal(false)} title="Share Contact details">
        <div className="space-y-4">
          <p className="text-xs text-slate-500">Copy raw contact details to share across communications.</p>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-xs font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap max-h-60 overflow-y-auto">
            {getShareText()}
          </div>
          <div className="flex gap-2 justify-end mt-4">
            <button
              onClick={() => setShowShareModal(false)}
              className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Close
            </button>
            <button
              onClick={handleCopyShare}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-[0.98]"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Text'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ContactDetailsPage;
