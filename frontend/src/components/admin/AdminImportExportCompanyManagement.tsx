import React, { useCallback, useEffect, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  Lock,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiUrl } from '../../utils/apiConfig';
import { readJsonResponse, tryReadJsonResponse } from '../../utils/safeJson';
import { KieRegCategory } from '../company/views/KotaImportExportCompanyPortal';

interface AdminImportExportCompanyManagementProps {
  onFlash?: (msg: string) => void;
}

interface KieDocumentMeta {
  id: string;
  docLabel: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

interface KieConfidentialApplication {
  id: string;
  applicationId: string;
  category: KieRegCategory;
  applicantName: string;
  organizationName: string;
  country: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
  mobile: string;
  whatsapp: string;
  email: string;
  productsScope: string;
  capacityOrNotes: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  publishListing: boolean;
  publicSummary: string;
  adminNotes: string;
  submittedAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  documents: KieDocumentMeta[];
}

const CATEGORY_LABELS: Record<KieRegCategory, string> = {
  importers: 'Importers',
  exporters: 'Exporters',
  manufacturers: 'Manufacturers',
  raw_material_suppliers: 'Raw Material Suppliers',
  international_buyers: 'International Buyers',
  indian_buyers: 'Indian Buyers',
  self_employment_partners: 'Self-employment partners'
};

export const AdminImportExportCompanyManagement: React.FC<
  AdminImportExportCompanyManagementProps
> = ({ onFlash }) => {
  const { mainAdminServerToken, adminServerRole, setMainAdminServerSession } = useApp();

  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    published: 0
  });
  const [applications, setApplications] = useState<KieConfidentialApplication[]>([]);
  const [selectedApp, setSelectedApp] = useState<KieConfidentialApplication | null>(null);
  const [editStatus, setEditStatus] = useState<'Pending' | 'Approved' | 'Rejected'>('Pending');
  const [editPublish, setEditPublish] = useState(false);
  const [editPublicSummary, setEditPublicSummary] = useState('');
  const [editAdminNotes, setEditAdminNotes] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [downloadingDocId, setDownloadingDocId] = useState<string | null>(null);

  const hasMainAdminSession =
    Boolean(mainAdminServerToken) && (!adminServerRole || adminServerRole === 'main_admin');

  const loadApplications = useCallback(async () => {
    if (!mainAdminServerToken || (adminServerRole && adminServerRole !== 'main_admin')) return;
    setLoading(true);
    setErrorBanner(null);
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== 'all') params.set('category', categoryFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);

      const resp = await fetch(
        apiUrl(`/api/import-export-company/admin/applications?${params.toString()}`),
        {
          headers: { Authorization: `Bearer ${mainAdminServerToken}` }
        }
      );
      const body = await readJsonResponse(resp, 'Failed to load confidential applications.');
      if (resp.status === 401) {
        setMainAdminServerSession(null);
        throw new Error(body.error || 'Main Admin session expired. Please sign in again.');
      }
      if (!resp.ok) {
        throw new Error(body.error || 'Failed to load confidential applications.');
      }
      setSummary(
        body.summary || { total: 0, pending: 0, approved: 0, rejected: 0, published: 0 }
      );
      setApplications(Array.isArray(body.applications) ? body.applications : []);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to fetch records.');
    } finally {
      setLoading(false);
    }
  }, [mainAdminServerToken, adminServerRole, categoryFilter, statusFilter, setMainAdminServerSession]);

  useEffect(() => {
    if (hasMainAdminSession) {
      void loadApplications();
    }
  }, [hasMainAdminSession, loadApplications]);

  const handleMainAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'main_admin',
          email: authEmail.trim(),
          password: authPassword
        })
      });
      const body = await readJsonResponse(resp, 'Main Admin sign-in failed.');
      if (!resp.ok) {
        throw new Error(body.error || 'Main Admin sign-in failed.');
      }
      if (body.mfaRequired || !body.token) {
        throw new Error(
          'Multi-factor authentication is enabled. Please sign in through the Main Admin Login Portal to complete 2FA verification.'
        );
      }
      setMainAdminServerSession({
        token: body.token,
        displayName: body.displayName || 'Main Admin',
        role: 'main_admin'
      });
      setAuthPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const openInspectModal = (app: KieConfidentialApplication) => {
    setSelectedApp(app);
    setEditStatus(app.status);
    setEditPublish(app.publishListing);
    setEditPublicSummary(app.publicSummary || '');
    setEditAdminNotes(app.adminNotes || '');
  };

  const handleSaveReview = async () => {
    if (!selectedApp || !mainAdminServerToken) return;
    setSavingId(selectedApp.applicationId);
    setErrorBanner(null);
    try {
      const resp = await fetch(
        apiUrl(
          `/api/import-export-company/admin/applications/${encodeURIComponent(
            selectedApp.applicationId
          )}/status`
        ),
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${mainAdminServerToken}`
          },
          body: JSON.stringify({
            status: editStatus,
            publishListing: editStatus === 'Approved' ? editPublish : false,
            publicSummary: editPublicSummary,
            adminNotes: editAdminNotes
          })
        }
      );
      const body = await readJsonResponse(resp, 'Failed to update status.');
      if (!resp.ok) {
        throw new Error(body.error || 'Failed to update status.');
      }
      onFlash?.(
        `Updated ${selectedApp.applicationId} -> ${body.status}${
          body.publishListing ? ' (Published to Directory)' : ''
        }`
      );
      setSelectedApp(null);
      await loadApplications();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDownloadDocument = async (doc: KieDocumentMeta) => {
    if (!mainAdminServerToken) return;
    setDownloadingDocId(doc.id);
    try {
      const resp = await fetch(
        apiUrl(`/api/import-export-company/admin/documents/${encodeURIComponent(doc.id)}`),
        {
          headers: { Authorization: `Bearer ${mainAdminServerToken}` }
        }
      );
      if (!resp.ok) {
        const body = (await tryReadJsonResponse<{ error?: string }>(resp)) || {};
        throw new Error(body.error || 'Unable to download confidential document.');
      }
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = doc.originalName || 'document';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Document download failed.');
    } finally {
      setDownloadingDocId(null);
    }
  };

  if (!hasMainAdminSession) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-lg mx-auto space-y-4">
        <div className="flex items-center gap-2.5 text-slate-900">
          <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm">
              KOTA IMPORT &amp; EXPORT COMPANY — Main Admin Access Only
            </h3>
            <p className="text-xs text-slate-500">
              Authenticate with Main Admin credentials to inspect confidential registrations and uploaded documents.
            </p>
          </div>
        </div>

        {adminServerRole && adminServerRole !== 'main_admin' && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            Confidential applications and uploaded documents in KOTA IMPORT &amp; EXPORT COMPANY are restricted exclusively to Main Admin.
          </div>
        )}

        {authError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
            {authError}
          </div>
        )}

        <form onSubmit={handleMainAdminLogin} className="space-y-3 text-xs">
          <input
            type="email"
            required
            value={authEmail}
            onChange={(e) => setAuthEmail(e.target.value)}
            placeholder="Main Admin Email"
            className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl"
          />
          <input
            type="password"
            required
            value={authPassword}
            onChange={(e) => setAuthPassword(e.target.value)}
            placeholder="Main Admin Password"
            className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl"
          />
          <button
            type="submit"
            disabled={authBusy}
            className="w-full min-h-[42px] bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl cursor-pointer disabled:opacity-60"
          >
            {authBusy ? 'Verifying...' : 'Unlock Confidential Management'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
              <span>KOTA IMPORT &amp; EXPORT COMPANY (Managing Partner: Y. Kiranmayi)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Main Admin exclusive review of all 7 registration categories, confidential documents, and approved public directory listings.
            </p>
          </div>
          <button
            type="button"
            onClick={loadApplications}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Records</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500 block">Total</span>
            <strong className="text-lg text-slate-900">{summary.total}</strong>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-amber-800 block">Pending</span>
            <strong className="text-lg text-amber-900">{summary.pending}</strong>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-emerald-800 block">Approved</span>
            <strong className="text-lg text-emerald-900">{summary.approved}</strong>
          </div>
          <div className="p-3 rounded-xl bg-red-50 border border-red-200">
            <span className="text-red-800 block">Rejected</span>
            <strong className="text-lg text-red-900">{summary.rejected}</strong>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <span className="text-blue-800 block">Published Listings</span>
            <strong className="text-lg text-blue-900">{summary.published}</strong>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 text-xs">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All 7 Categories</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {errorBanner && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
          {errorBanner}
        </div>
      )}

      {/* Applications Table / Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {applications.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No registrations recorded for the selected filters yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {applications.map((app) => (
              <div
                key={app.applicationId}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-emerald-800">{app.applicationId}</span>
                    <span className="font-semibold text-slate-700">
                      {CATEGORY_LABELS[app.category] || app.category}
                    </span>
                    <span
                      className={`font-bold ${
                        app.status === 'Approved'
                          ? 'text-emerald-700'
                          : app.status === 'Rejected'
                          ? 'text-red-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {app.status}
                    </span>
                    {app.status === 'Approved' && app.publishListing && (
                      <span className="text-blue-700 font-semibold">· Published Publicly</span>
                    )}
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">
                    {app.organizationName} — {app.applicantName}
                  </h4>
                  <p className="text-slate-600">
                    {app.country}
                    {app.state && app.state !== '-' ? ` · ${app.state}` : ''}
                    {app.district && app.district !== '-' ? ` · ${app.district}` : ''} · Mobile:{' '}
                    {app.mobile} · {app.email}
                  </p>
                  <p className="text-slate-700">
                    <strong>Scope:</strong> {app.productsScope} · Documents:{' '}
                    <strong>{app.documents.length}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openInspectModal(app)}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect &amp; Review</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Inspection & Approval Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-60 bg-black/70 p-4 flex items-center justify-center backdrop-blur-xs">
          <div className="bg-white w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-sm">
                  Confidential Inspection: {selectedApp.applicationId}
                </h3>
                <p className="text-xs text-slate-300">
                  {CATEGORY_LABELS[selectedApp.category]} · {selectedApp.organizationName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 block">Applicant Name</span>
                  <strong className="text-slate-900">{selectedApp.applicantName}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Organization / Partner</span>
                  <strong className="text-slate-900">{selectedApp.organizationName}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Mobile / WhatsApp</span>
                  <strong className="text-slate-900">
                    {selectedApp.mobile} / {selectedApp.whatsapp}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Email</span>
                  <strong className="text-slate-900">{selectedApp.email}</strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block">Location</span>
                  <strong className="text-slate-900">
                    {[
                      selectedApp.village !== '-' ? selectedApp.village : '',
                      selectedApp.mandal !== '-' ? selectedApp.mandal : '',
                      selectedApp.district !== '-' ? selectedApp.district : '',
                      selectedApp.state !== '-' ? selectedApp.state : '',
                      selectedApp.country
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block">Products / Materials Scope</span>
                  <p className="text-slate-900 font-medium">{selectedApp.productsScope}</p>
                </div>
                {selectedApp.capacityOrNotes && (
                  <div className="sm:col-span-2">
                    <span className="text-slate-500 block">Additional Capacity / Notes</span>
                    <p className="text-slate-700">{selectedApp.capacityOrNotes}</p>
                  </div>
                )}
              </div>

              {/* Confidential Documents */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-emerald-700" />
                  <span>Uploaded Confidential Documents ({selectedApp.documents.length})</span>
                </h4>
                {selectedApp.documents.length === 0 ? (
                  <p className="text-slate-500 italic">No supporting documents attached.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedApp.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">{doc.originalName}</p>
                          <p className="text-[11px] text-slate-500">
                            {doc.mimeType} · {Math.max(1, Math.round(doc.sizeBytes / 1024))} KB
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={downloadingDocId === doc.id}
                          onClick={() => handleDownloadDocument(doc)}
                          className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-60"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{downloadingDocId === doc.id ? 'Opening...' : 'Download'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Review Decision Form */}
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditStatus('Pending');
                      setEditPublish(false);
                    }}
                    className={`py-2 px-3 rounded-lg font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      editStatus === 'Pending'
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Pending</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditStatus('Approved')}
                    className={`py-2 px-3 rounded-lg font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      editStatus === 'Approved'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approved</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditStatus('Rejected');
                      setEditPublish(false);
                    }}
                    className={`py-2 px-3 rounded-lg font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      editStatus === 'Rejected'
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Rejected</span>
                  </button>
                </div>

                {editStatus === 'Approved' && (
                  <div className="space-y-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                    <label className="flex items-center gap-2 font-bold text-emerald-950 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editPublish}
                        onChange={(e) => setEditPublish(e.target.checked)}
                        className="w-4 h-4"
                      />
                      <span>Publish non-confidential business listing to public directory</span>
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold text-emerald-900">
                        Public Directory Summary (no personal contact numbers/emails):
                      </span>
                      <textarea
                        rows={2}
                        value={editPublicSummary}
                        onChange={(e) => setEditPublicSummary(e.target.value)}
                        placeholder="Approved manufacturer / supplier trade capability summary..."
                        className="w-full p-2 border border-emerald-300 rounded-lg bg-white"
                      />
                    </label>
                  </div>
                )}

                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700">
                    Internal Main Admin Review Notes (Confidential):
                  </span>
                  <textarea
                    rows={2}
                    value={editAdminNotes}
                    onChange={(e) => setEditAdminNotes(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                  />
                </label>
              </div>
            </div>

            <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="px-4 py-2 bg-slate-300 text-slate-800 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingId === selectedApp.applicationId}
                onClick={handleSaveReview}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {savingId === selectedApp.applicationId ? 'Saving...' : 'Save Decision'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
