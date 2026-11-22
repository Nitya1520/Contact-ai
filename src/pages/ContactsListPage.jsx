import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useContacts } from '../context/ContactContext';
import { useToast } from '../context/ToastContext';
import contactService from '../services/contactService';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import ContactTable from '../components/ContactTable';
import ContactCard from '../components/ContactCard';
import EmptyState from '../components/EmptyState';
import ConfirmationDialog from '../components/ConfirmationDialog';
import ImportCSVModal from '../components/ImportCSVModal';
import { Grid, List, Trash2, Download, Upload, Plus, Filter, RotateCcw, Search, Star, RefreshCw } from 'lucide-react';

const ContactsListPage = () => {
  const { contacts, refreshContacts, deleteContact, deleteSelectedContacts, toggleFavorite, loading } = useContacts();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // Search & Filter parameters
  const [searchQuery, setSearchQuery] = useState('');
  const [designationFilter, setDesignationFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [favoriteFilter, setFavoriteFilter] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // table or grid

  // Sorting
  const [sortField, setSortField] = useState('-created_at');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 10;

  // Selected row tracking for Bulk actions
  const [selectedIds, setSelectedIds] = useState([]);

  // Confirmation Modal states
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [showBulkConfirm, setShowBulkConfirm] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  // Filter lists fetched from API dynamically or loaded locally
  const [designationsList, setDesignationsList] = useState([]);
  const [companiesList, setCompaniesList] = useState([]);
  const tagsList = ['Client', 'Lead', 'Vendor', 'Family', 'Developer', 'Manager'];

  // Sync search query from Navbar redirect
  useEffect(() => {
    const query = searchParams.get('search');
    if (query) {
      setSearchQuery(query);
    }
  }, [searchParams]);

  // Load contacts from backend API based on state
  const loadContacts = useCallback(async () => {
    const params = {
      page: currentPage,
      search: searchQuery,
      designation: designationFilter,
      company: companyFilter,
      tag: tagFilter,
      ordering: sortField,
    };
    if (favoriteFilter) {
      params.is_favorite = 'true';
    }

    const data = await refreshContacts(params);
    if (data) {
      setTotalCount(data.count || 0);
      // Collect unique designations and companies from full list for filtering selection
      // Fetching all contacts once in background just to compile filter lists:
      contactService.getContacts().then((allData) => {
        const fullList = Array.isArray(allData) ? allData : allData.results || [];
        setDesignationsList([...new Set(fullList.map(c => c.designation).filter(Boolean))]);
        setCompaniesList([...new Set(fullList.map(c => c.company).filter(Boolean))]);
      });
    }
  }, [currentPage, searchQuery, designationFilter, companyFilter, tagFilter, favoriteFilter, sortField, refreshContacts]);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  // Reset page on search/filter changes
  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [searchQuery, designationFilter, companyFilter, tagFilter, favoriteFilter]);

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  const handleSort = (field) => {
    // toggle between asc and desc
    if (sortField === field) {
      setSortField(`-${field}`);
    } else {
      setSortField(field);
    }
  };

  const handleSelectAll = () => {
    const pageIds = contacts.map(c => c.id.toString());
    const areAllSelected = pageIds.every(id => selectedIds.includes(id));

    if (areAllSelected) {
      setSelectedIds(prev => prev.filter(id => !pageIds.includes(id)));
    } else {
      setSelectedIds(prev => [...new Set([...prev, ...pageIds])]);
    }
  };

  const handleSelectOne = (id) => {
    const stringId = id.toString();
    setSelectedIds(prev =>
      prev.includes(stringId) ? prev.filter(item => item !== stringId) : [...prev, stringId]
    );
  };

  const handleDeleteTrigger = (id) => {
    setConfirmDeleteId(id);
  };

  const handleDeleteConfirm = async () => {
    if (confirmDeleteId) {
      try {
        await deleteContact(confirmDeleteId);
        showToast('Contact deleted successfully', 'success');
        loadContacts();
      } catch (err) {
        showToast('Failed to delete contact', 'error');
      } finally {
        setConfirmDeleteId(null);
      }
    }
  };

  const handleBulkDeleteConfirm = async () => {
    try {
      await deleteSelectedContacts(selectedIds);
      showToast(`Bulk deleted ${selectedIds.length} contacts`, 'success');
      setSelectedIds([]);
      setCurrentPage(1);
      loadContacts();
    } catch (err) {
      showToast('Failed bulk deletion', 'error');
    } finally {
      setShowBulkConfirm(false);
    }
  };

  const handleToggleFavorite = async (id, isFav) => {
    try {
      await toggleFavorite(id, isFav);
      showToast('Favorite status updated!', 'success');
    } catch (err) {
      showToast('Failed to update favorite status', 'error');
    }
  };

  // CSV Exporter (All, Filtered, or Selected)
  const handleExportCSV = async (mode = 'all') => {
    let contactsToExport = [];

    try {
      if (mode === 'selected') {
        if (selectedIds.length === 0) {
          showToast('No contacts selected', 'warning');
          return;
        }
        contactsToExport = contacts.filter(c => selectedIds.includes(c.id.toString()));
      } else if (mode === 'filtered') {
        // Fetch all filtered pages (without paging limit)
        const params = {
          search: searchQuery,
          designation: designationFilter,
          company: companyFilter,
          tag: tagFilter,
        };
        if (favoriteFilter) params.is_favorite = 'true';
        const data = await contactService.getContacts({ ...params, page_size: 1000 });
        contactsToExport = Array.isArray(data) ? data : data.results || [];
      } else {
        // Export All
        const data = await contactService.getContacts({ page_size: 1000 });
        contactsToExport = Array.isArray(data) ? data : data.results || [];
      }

      if (contactsToExport.length === 0) {
        showToast('No contacts available for export', 'warning');
        return;
      }

      const headers = ['Name', 'Phone', 'Email', 'Designation', 'Company', 'Favorite', 'Tags', 'Notes', 'Created At'];
      const rows = contactsToExport.map(c => [
        `"${c.name}"`,
        `"${c.phone_number || ''}"`,
        `"${c.email || ''}"`,
        `"${c.designation || ''}"`,
        `"${c.company || ''}"`,
        c.is_favorite ? 'Yes' : 'No',
        `"${(c.tags || []).join(', ')}"`,
        `"${(c.notes || '').replace(/"/g, '""')}"`,
        `"${c.created_at}"`
      ]);

      const csvContent = "data:text/csv;charset=utf-8,"
        + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `contactai_${mode}_export_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(`Exported ${contactsToExport.length} contacts successfully!`, 'success');
    } catch (err) {
      showToast('Export failed', 'error');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setDesignationFilter('');
    setCompanyFilter('');
    setTagFilter('');
    setFavoriteFilter(false);
    setSearchParams({});
  };

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Contacts Directory</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage, sort, filter, and review all your professional connections.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {/* CSV Import Button */}
          <button
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 text-slate-700 dark:text-slate-200 font-semibold text-xs rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Import CSV
          </button>

          {/* CSV Export dropdown */}
          <div className="relative group">
            <button className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 text-slate-700 dark:text-slate-200 font-semibold text-xs rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <div className="absolute right-0 mt-1.5 w-44 rounded-xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 shadow-2xl py-2 hidden group-hover:block z-40 animate-fade-in">
              <button onClick={() => handleExportCSV('all')} className="w-full px-4 py-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Export All</button>
              <button onClick={() => handleExportCSV('filtered')} className="w-full px-4 py-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Export Filtered</button>
              <button onClick={() => handleExportCSV('selected')} className="w-full px-4 py-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40" disabled={selectedIds.length === 0}>Export Selected ({selectedIds.length})</button>
            </div>
          </div>
          <Link
            to="/add-contact"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-xs rounded-xl shadow-md transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            New Contact
          </Link>
        </div>
      </div>

      {/* Filter and View Toggles Bar */}
      <div className="p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md shadow-sm flex flex-col xl:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="w-full xl:max-w-xs">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onClear={() => { setSearchQuery(''); setSearchParams({}); }}
          />
        </div>

        {/* Filters selectors */}
        <div className="flex flex-wrap gap-2 w-full xl:w-auto">
          {/* Favorite filter toggle */}
          <button
            onClick={() => setFavoriteFilter(!favoriteFilter)}
            className={`flex items-center gap-1.5 border rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all ${
              favoriteFilter
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400'
                : 'border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${favoriteFilter ? 'fill-current' : ''}`} />
            Favorites Only
          </button>

          {/* Tag filter */}
          <div className="flex items-center gap-1.5 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 bg-white/50 dark:bg-slate-900/50 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              className="py-1.5 bg-transparent border-none focus:outline-none focus:ring-0 text-slate-750 dark:text-slate-300 font-medium cursor-pointer"
            >
              <option value="">All Tags</option>
              {tagsList.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Designation filter */}
          <div className="flex items-center gap-1.5 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 bg-white/50 dark:bg-slate-900/50 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={designationFilter}
              onChange={(e) => setDesignationFilter(e.target.value)}
              className="py-1.5 bg-transparent border-none focus:outline-none focus:ring-0 text-slate-750 dark:text-slate-300 font-medium cursor-pointer"
            >
              <option value="">All Designations</option>
              {designationsList.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Company filter */}
          <div className="flex items-center gap-1.5 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 bg-white/50 dark:bg-slate-900/50 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              className="py-1.5 bg-transparent border-none focus:outline-none focus:ring-0 text-slate-750 dark:text-slate-300 font-medium cursor-pointer"
            >
              <option value="">All Companies</option>
              {companiesList.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Reset Filters button */}
          {(searchQuery || designationFilter || companyFilter || tagFilter || favoriteFilter) && (
            <button
              onClick={handleResetFilters}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/85 rounded-xl transition-colors"
              title="Reset Filters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* View Mode controls */}
        <div className="flex gap-1.5 p-1 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl">
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-lg transition-all ${
              viewMode === 'table'
                ? 'bg-white dark:bg-slate-800 shadow-sm text-brand-600 dark:text-brand-400'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
            title="Table View"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg transition-all ${
              viewMode === 'grid'
                ? 'bg-white dark:bg-slate-800 shadow-sm text-brand-600 dark:text-brand-400'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
            title="Grid View"
          >
            <Grid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bulk actions status panel */}
      {selectedIds.length > 0 && (
        <div className="p-4.5 rounded-2xl border border-indigo-200/50 dark:border-indigo-900/40 bg-indigo-50/50 dark:bg-indigo-950/20 backdrop-blur-md shadow-sm flex items-center justify-between animate-slide-up">
          <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
            {selectedIds.length} contact{selectedIds.length > 1 ? 's' : ''} selected
          </span>
          <button
            onClick={() => setShowBulkConfirm(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Selected
          </button>
        </div>
      )}

      {/* Main Data Container */}
      {loading ? (
        <div className="text-center py-20">
          <RefreshCw className="w-8 h-8 animate-spin text-indigo-500 mx-auto mb-2" />
          <p className="text-sm text-slate-500">Querying database directory...</p>
        </div>
      ) : contacts.length > 0 ? (
        viewMode === 'table' ? (
          <ContactTable
            contacts={contacts}
            selectedIds={selectedIds}
            onSelectAll={handleSelectAll}
            onSelectOne={handleSelectOne}
            onDelete={handleDeleteTrigger}
            onSort={handleSort}
            sortField={sortField.replace('-', '')}
            sortOrder={sortField.startsWith('-') ? 'desc' : 'asc'}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {contacts.map((contact) => (
              <div key={contact.id} className="relative">
                <button
                  onClick={() => handleToggleFavorite(contact.id, contact.is_favorite)}
                  className={`absolute top-4 right-14 z-10 p-1.5 rounded-lg border backdrop-blur-xs shadow-xs transition-all ${
                    contact.is_favorite
                      ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-500 border-amber-500/20'
                      : 'bg-white/80 dark:bg-slate-900/80 text-slate-400 border-slate-200/50 dark:border-slate-800/50 hover:text-amber-500'
                  }`}
                  title="Toggle Favorite"
                >
                  <Star className={`w-3.5 h-3.5 ${contact.is_favorite ? 'fill-current' : ''}`} />
                </button>
                <ContactCard
                  contact={{
                    ...contact,
                    phone: contact.phone_number // mapping for UI compatibility
                  }}
                  onDelete={handleDeleteTrigger}
                />
              </div>
            ))}
          </div>
        )
      ) : (
        <EmptyState
          icon={<Search className="w-8 h-8" />}
          title="No contacts found"
          description="We couldn't find matches for your active filters or search parameters. Try resetting filters."
          actionText="Clear All Filters"
          onAction={handleResetFilters}
        />
      )}

      {/* Pagination wrapper */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Confirmation Modals */}
      <ConfirmationDialog
        isOpen={confirmDeleteId !== null}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Contact"
        message="Are you sure you want to delete this contact? This will remove them permanently from your directory."
      />

      <ConfirmationDialog
        isOpen={showBulkConfirm}
        onClose={() => setShowBulkConfirm(false)}
        onConfirm={handleBulkDeleteConfirm}
        title="Delete Selected Contacts"
        message={`Are you sure you want to delete all ${selectedIds.length} selected contacts? This action is irreversible.`}
      />

      <ImportCSVModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImportSuccess={loadContacts}
      />
    </div>
  );
};

export default ContactsListPage;
