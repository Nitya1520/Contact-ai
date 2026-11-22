import React, { useState, useRef } from 'react';
import Modal from './Modal';
import { useToast } from '../context/ToastContext';
import contactService from '../services/contactService';
import { Upload, FileSpreadsheet, Download, RefreshCw, AlertCircle, CheckCircle, HelpCircle } from 'lucide-react';

const ImportCSVModal = ({ isOpen, onClose, onImportSuccess }) => {
  const { showToast } = useToast();
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const selectedFile = files[0];
      if (selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile);
        setResult(null);
      } else {
        showToast('Only CSV files are supported.', 'error');
      }
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setFile(files[0]);
      setResult(null);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  const handleDownloadTemplate = () => {
    const headers = ['Name', 'Phone Number', 'Email', 'Designation', 'Company', 'Tags', 'Favorite', 'Notes'];
    const rows = [
      ['Raj Patel', '+91 98765 43210', 'raj.patel@infosys.com', 'Software Engineer', 'Infosys', 'Developer, Client', 'Yes', 'Key cloud developer'],
      ['Sarah Jenkins', '+1 (555) 234-5678', 'sjenkins@google.com', 'Product Manager', 'Google', 'Manager, Vendor', 'Yes', 'Met at tech event']
    ];
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.map(cell => `"${cell}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "contactai_import_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Template downloaded!', 'success');
  };

  const handleUpload = async () => {
    if (!file) {
      showToast('Please select a file first.', 'warning');
      return;
    }

    setIsUploading(true);
    try {
      const data = await contactService.importCSV(file);
      setResult(data);
      if (data.imported > 0) {
        showToast(`Successfully imported ${data.imported} contacts!`, 'success');
        if (onImportSuccess) onImportSuccess();
      } else if (data.failed === 0 && data.skipped > 0) {
        showToast('All contacts in CSV already exist in your directory.', 'info');
      } else {
        showToast('Failed to import contacts. Check error logs.', 'error');
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.error || 'Failed to upload and parse CSV.';
      showToast(errMsg, 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setIsUploading(false);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Import Contacts from CSV">
      <div className="space-y-5">
        {!result ? (
          <>
            {/* Guide section */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/60 text-xs text-slate-500 dark:text-slate-400 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                CSV Format Requirements
              </div>
              <p>Your CSV should include columns representing contact fields. Header matching is case-insensitive and matches synonyms:</p>
              <ul className="list-disc list-inside space-y-1 pl-1">
                <li><strong className="text-slate-700 dark:text-slate-300">Name</strong> (Required): The connection's full name.</li>
                <li><strong className="text-slate-700 dark:text-slate-300">Phone</strong> (Required): Numbers & standard format chars.</li>
                <li><strong>Email</strong> (Optional): Valid email format.</li>
                <li><strong>Designation, Company, Notes, Favorite</strong> (Optional)</li>
                <li><strong>Tags</strong> (Optional): Comma-separated list (e.g. <code>Client, Lead</code>)</li>
              </ul>
              <button
                onClick={handleDownloadTemplate}
                className="mt-2 inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
              >
                <Download className="w-3 h-3" />
                Download Sample CSV Template
              </button>
            </div>

            {/* Drag drop area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerFileSelect}
              className={`p-8 border-2 border-dashed rounded-2xl cursor-pointer text-center transition-all ${
                dragOver
                  ? 'border-indigo-500 bg-indigo-500/5'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 hover:bg-slate-50/40 dark:hover:bg-slate-950/20'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".csv"
                className="hidden"
              />
              {file ? (
                <div className="space-y-2.5">
                  <FileSpreadsheet className="w-10 h-10 text-emerald-500 mx-auto animate-pulse" />
                  <div>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate max-w-xs mx-auto">{file.name}</p>
                    <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                    }}
                    className="text-xs text-rose-500 hover:text-rose-600 font-bold hover:underline"
                  >
                    Remove file
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5 text-slate-400 dark:text-slate-500">
                  <Upload className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700" />
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
                      Drag and drop your CSV file here, or <span className="text-indigo-500 font-bold hover:underline">browse</span>
                    </p>
                    <p className="text-[11px]">Supports standard .csv file format up to 5MB</p>
                  </div>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 justify-end border-t border-slate-100 dark:border-slate-800/60 pt-4">
              <button
                onClick={handleClose}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                disabled={isUploading}
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={!file || isUploading}
                className="inline-flex items-center gap-1.5 px-4.5 py-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    Upload and Import
                  </>
                )}
              </button>
            </div>
          </>
        ) : (
          /* Result Summary UI */
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-indigo-50/10 dark:bg-indigo-950/10 p-4 border border-indigo-100/10 rounded-2xl">
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-250">Import Completed</h4>
                <p className="text-xs text-slate-400">CSV file processing results summary</p>
              </div>
              <div className="flex gap-4">
                <div className="text-center">
                  <span className="block text-lg font-black text-emerald-500">{result.imported}</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Added</span>
                </div>
                <div className="text-center">
                  <span className="block text-lg font-black text-slate-400">{result.skipped}</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Skipped</span>
                </div>
                <div className="text-center">
                  <span className="block text-lg font-black text-rose-500">{result.failed}</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Failed</span>
                </div>
              </div>
            </div>

            {/* Error logs lists */}
            {result.errors && result.errors.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-rose-500 uppercase tracking-wider pl-1">Validation Errors Log</p>
                <div className="max-h-48 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 pr-1">
                  {result.errors.map((err, idx) => (
                    <div key={idx} className="p-3 text-xs flex gap-2.5 items-start">
                      <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-slate-700 dark:text-slate-350">
                          Row {err.row}: {err.name}
                        </span>
                        <ul className="list-disc list-inside mt-1 space-y-0.5 text-slate-500 dark:text-slate-400 text-[11px]">
                          {err.errors.map((eMsg, eIdx) => (
                            <li key={eIdx}>{eMsg}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.imported > 0 && result.failed === 0 && (
              <div className="flex gap-2 p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-semibold items-center border border-emerald-500/10">
                <CheckCircle className="w-4 h-4" />
                <span>All contacts imported successfully without errors!</span>
              </div>
            )}

            <div className="flex gap-3 justify-end border-t border-slate-100 dark:border-slate-800/60 pt-4">
              <button
                onClick={handleReset}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
              >
                Import Another
              </button>
              <button
                onClick={handleClose}
                className="px-4.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ImportCSVModal;
