import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MiniStoreApplication, MiniStoreAppStatus } from '../../types';
import {
  ShoppingBag,
  Store,
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle,
  Clock,
  Ban,
  PhoneCall,
  MessageCircle,
  Mail,
  MapPin,
  Calendar,
  X,
  FileText,
  User,
  ShieldCheck,
  AlertCircle,
  Check,
  Building
} from 'lucide-react';

export const AdminMiniStoreManagement: React.FC = () => {
  const {
    miniStoreApplications,
    updateMiniStoreAppStatus,
    deleteMiniStoreApplication,
    adminServerRole
  } = useApp();
  const isMainAdmin = adminServerRole === 'main_admin';

  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | MiniStoreAppStatus>('All');
  const [stateFilter, setStateFilter] = useState<string>('All');

  // Selected Application for Detailed Modal View
  const [selectedApp, setSelectedApp] = useState<MiniStoreApplication | null>(null);
  const [adminNoteInput, setAdminNoteInput] = useState('');
  const [flashMsg, setFlashMsg] = useState<string | null>(null);

  const showFlash = (msg: string) => {
    setFlashMsg(msg);
    setTimeout(() => setFlashMsg(null), 3500);
  };

  // Unique list of states in database
  const stateOptions = Array.from(new Set(miniStoreApplications.map((a) => a.state))).filter(Boolean);

  // Filtered List
  const filteredApps = miniStoreApplications.filter((app) => {
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !term ||
      app.applicantName.toLowerCase().includes(term) ||
      app.mobileNumber.toLowerCase().includes(term) ||
      app.state.toLowerCase().includes(term) ||
      app.district.toLowerCase().includes(term) ||
      app.refNo.toLowerCase().includes(term) ||
      (app.mandalBlock && app.mandalBlock.toLowerCase().includes(term)) ||
      (app.villageTown && app.villageTown.toLowerCase().includes(term));

    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    const matchesState = stateFilter === 'All' || app.state === stateFilter;

    return matchesSearch && matchesStatus && matchesState;
  });

  // Metrics
  const totalCount = miniStoreApplications.length;
  const pendingCount = miniStoreApplications.filter((a) => a.status === 'Pending').length;
  const approvedCount = miniStoreApplications.filter((a) => a.status === 'Approved').length;
  const contactedCount = miniStoreApplications.filter((a) => a.status === 'Contacted').length;
  const rejectedCount = miniStoreApplications.filter((a) => a.status === 'Rejected').length;

  // Handle Quick Status Change
  const handleStatusChange = (appId: string, newStatus: MiniStoreAppStatus) => {
    updateMiniStoreAppStatus(appId, newStatus);
    showFlash(`Application status updated to ${newStatus}`);
    if (selectedApp && selectedApp.id === appId) {
      setSelectedApp({ ...selectedApp, status: newStatus });
    }
  };

  // Handle Save Note
  const handleSaveNote = (appId: string) => {
    updateMiniStoreAppStatus(appId, selectedApp?.status || 'Pending', adminNoteInput);
    showFlash('Admin notes saved successfully!');
    if (selectedApp) {
      setSelectedApp({ ...selectedApp, adminNotes: adminNoteInput });
    }
  };

  // CSV Export (Super Main Admin exclusive)
  const exportToCSV = () => {
    if (!isMainAdmin) {
      showFlash('Export Restricted: Super Main Admin login required to export CSV.');
      return;
    }
    if (filteredApps.length === 0) {
      showFlash('No applications available to download.');
      return;
    }

    const headers = [
      'Reference Number',
      'Applied Date',
      'Status',
      'Applicant Full Name',
      "Father's / Husband's Name",
      'Date of Birth',
      'Mobile Number',
      'WhatsApp Number',
      'Email Address',
      'State',
      'District',
      'Mandal / Taluk / Block',
      'Village / Town',
      'Complete Residential Address',
      'Educational Qualification',
      'Current Occupation',
      'Preferred Store Location',
      'Investment Capacity',
      'Admin Notes'
    ];

    const rows = filteredApps.map((a) => [
      `"${a.refNo}"`,
      `"${a.appliedAt}"`,
      `"${a.status}"`,
      `"${a.applicantName.replace(/"/g, '""')}"`,
      `"${a.guardianName.replace(/"/g, '""')}"`,
      `"${a.dateOfBirth}"`,
      `"${a.mobileNumber}"`,
      `"${a.whatsappNumber}"`,
      `"${a.emailAddress}"`,
      `"${a.state.replace(/"/g, '""')}"`,
      `"${a.district.replace(/"/g, '""')}"`,
      `"${a.mandalBlock.replace(/"/g, '""')}"`,
      `"${a.villageTown.replace(/"/g, '""')}"`,
      `"${a.residentialAddress.replace(/"/g, '""')}"`,
      `"${a.educationalQualification.replace(/"/g, '""')}"`,
      `"${a.currentOccupation.replace(/"/g, '""')}"`,
      `"${a.preferredStoreLocation.replace(/"/g, '""')}"`,
      `"${a.investmentCapacity.replace(/"/g, '""')}"`,
      `"${(a.adminNotes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `Kota_Mini_Departmental_Store_Applications_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status: MiniStoreAppStatus) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle className="w-3 h-3 text-emerald-600" />
            <span>Approved</span>
          </span>
        );
      case 'Contacted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <PhoneCall className="w-3 h-3 text-blue-600" />
            <span>Contacted</span>
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
            <Ban className="w-3 h-3 text-red-600" />
            <span>Rejected</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>Pending</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {flashMsg && (
        <div className="p-3 bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center justify-between">
          <span>{flashMsg}</span>
          <button onClick={() => setFlashMsg(null)} className="p-1 hover:bg-emerald-600 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-slate-900 text-white p-4 rounded-xl border border-slate-800">
          <div className="text-xs text-slate-400 font-medium">Total Received</div>
          <div className="text-2xl font-black text-white mt-1">{totalCount}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Mini Store Proposals</div>
        </div>

        <div className="bg-amber-950/40 border border-amber-700/50 p-4 rounded-xl text-amber-200">
          <div className="text-xs text-amber-300 font-medium">Pending Review</div>
          <div className="text-2xl font-black text-amber-400 mt-1">{pendingCount}</div>
          <div className="text-[10px] text-amber-300/70 mt-0.5">Awaiting site check</div>
        </div>

        <div className="bg-blue-950/40 border border-blue-700/50 p-4 rounded-xl text-blue-200">
          <div className="text-xs text-blue-300 font-medium">Contacted</div>
          <div className="text-2xl font-black text-blue-400 mt-1">{contactedCount}</div>
          <div className="text-[10px] text-blue-300/70 mt-0.5">Field calls initiated</div>
        </div>

        <div className="bg-emerald-950/40 border border-emerald-700/50 p-4 rounded-xl text-emerald-200">
          <div className="text-xs text-emerald-300 font-medium">Approved</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">{approvedCount}</div>
          <div className="text-[10px] text-emerald-300/70 mt-0.5">Store allocated</div>
        </div>

        <div className="bg-red-950/40 border border-red-700/50 p-4 rounded-xl text-red-200">
          <div className="text-xs text-red-300 font-medium">Rejected</div>
          <div className="text-2xl font-black text-red-400 mt-1">{rejectedCount}</div>
          <div className="text-[10px] text-red-300/70 mt-0.5">Non-viable / duplicate</div>
        </div>
      </div>

      {/* SEARCH, FILTER & DOWNLOAD CONTROLS */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, mobile, state, district, ref..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-hidden"
          >
            <option value="All">All Statuses ({totalCount})</option>
            <option value="Pending">Pending ({pendingCount})</option>
            <option value="Contacted">Contacted ({contactedCount})</option>
            <option value="Approved">Approved ({approvedCount})</option>
            <option value="Rejected">Rejected ({rejectedCount})</option>
          </select>

          {/* State Filter */}
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-hidden"
          >
            <option value="All">All States</option>
            {stateOptions.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          {/* Download CSV (Super Main Admin exclusive) */}
          {isMainAdmin && (
            <button
              type="button"
              onClick={exportToCSV}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
              title="Download full applications list as CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CSV ({filteredApps.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* APPLICATIONS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Ref No & Date</th>
                <th className="py-3 px-4">Applicant & Guardian</th>
                <th className="py-3 px-4">Contact Details</th>
                <th className="py-3 px-4">Location (Mandal, Dist, State)</th>
                <th className="py-3 px-4">Investment & Location</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredApps.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No Mini Departmental Store applications matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-blue-700">{app.refNo}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{app.appliedAt}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{app.applicantName}</div>
                      <div className="text-[11px] text-slate-500">S/o, D/o, W/o: {app.guardianName}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Edu: {app.educationalQualification}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{app.mobileNumber}</div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <a
                          href={`tel:${app.mobileNumber}`}
                          className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
                          title="Call Applicant"
                        >
                          <PhoneCall className="w-3 h-3" />
                        </a>
                        <a
                          href={`https://wa.me/${(app.whatsappNumber || app.mobileNumber).replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-700"
                          title="WhatsApp Applicant"
                        >
                          <MessageCircle className="w-3 h-3" />
                        </a>
                        {app.emailAddress && (
                          <a
                            href={`mailto:${app.emailAddress}`}
                            className="p-1 rounded bg-blue-100 hover:bg-blue-200 text-blue-700"
                            title="Email Applicant"
                          >
                            <Mail className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800">
                        {app.villageTown}, {app.mandalBlock}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {app.district}, {app.state}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-bold text-emerald-700">{app.investmentCapacity}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[160px]" title={app.preferredStoreLocation}>
                        {app.preferredStoreLocation}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value as MiniStoreAppStatus)}
                        className="text-xs font-bold px-2 py-1 rounded-lg border border-slate-200 bg-white cursor-pointer focus:outline-hidden"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedApp(app);
                          setAdminNoteInput(app.adminNotes || '');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium transition cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View Details</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FULL APPLICATION MODAL / DRAWER */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-6">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                  ARIAN TRADE AGENCY · MINI DEPARTMENTAL STORE
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-serif-title mt-1">
                  Application Details: {selectedApp.applicantName}
                </h3>
                <div className="flex items-center gap-3 mt-1 text-xs">
                  <span className="font-mono font-bold text-blue-700">{selectedApp.refNo}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500">Applied on {selectedApp.appliedAt}</span>
                  <span className="text-slate-400">·</span>
                  {getStatusBadge(selectedApp.status)}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Complete 18 Field Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500 font-medium block">1. Applicant Full Name</span>
                <span className="font-bold text-slate-900 text-sm">{selectedApp.applicantName}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500 font-medium block">2. Father's / Husband's Name</span>
                <span className="font-bold text-slate-900 text-sm">{selectedApp.guardianName}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500 font-medium block">3. Date of Birth</span>
                <span className="font-semibold text-slate-900">{selectedApp.dateOfBirth || 'N/A'}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500 font-medium block">4. Mobile Number</span>
                <span className="font-bold text-blue-700 text-sm">{selectedApp.mobileNumber}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500 font-medium block">5. WhatsApp Number</span>
                <span className="font-semibold text-emerald-700">{selectedApp.whatsappNumber || selectedApp.mobileNumber}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500 font-medium block">6. Email Address</span>
                <span className="font-semibold text-slate-900">{selectedApp.emailAddress || 'None provided'}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500 font-medium block">7. State</span>
                <span className="font-bold text-slate-900">{selectedApp.state}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500 font-medium block">8. District</span>
                <span className="font-bold text-slate-900">{selectedApp.district}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500 font-medium block">9. Mandal / Taluk / Block</span>
                <span className="font-semibold text-slate-900">{selectedApp.mandalBlock}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500 font-medium block">10. Village / Town</span>
                <span className="font-semibold text-slate-900">{selectedApp.villageTown}</span>
              </div>

              <div className="sm:col-span-2 p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500 font-medium block">11. Complete Residential Address</span>
                <span className="font-medium text-slate-800 leading-relaxed">{selectedApp.residentialAddress}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500 font-medium block">12. Educational Qualification</span>
                <span className="font-bold text-slate-900">{selectedApp.educationalQualification}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500 font-medium block">13. Current Occupation</span>
                <span className="font-semibold text-slate-800">{selectedApp.currentOccupation}</span>
              </div>

              <div className="sm:col-span-2 p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1">
                <span className="text-blue-700 font-bold block">14. Preferred Store Location</span>
                <span className="font-bold text-slate-900 text-sm">{selectedApp.preferredStoreLocation}</span>
              </div>

              <div className="sm:col-span-2 p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1">
                <span className="text-emerald-700 font-bold block">15. Available Investment Capacity</span>
                <span className="font-black text-emerald-900 text-base">{selectedApp.investmentCapacity}</span>
              </div>
            </div>

            {/* Document Verification Checkpoints */}
            <div className="p-4 bg-slate-100 rounded-2xl space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                16-18. Uploaded Verification Documents
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <div className="text-slate-500 text-[11px]">16. Photograph</div>
                  <div className="font-bold text-slate-800 mt-0.5 truncate">
                    {selectedApp.photoName || (selectedApp.photoUrl ? 'Attached' : 'Not provided')}
                  </div>
                  {selectedApp.photoUrl && (
                    <div className="w-14 h-14 rounded-lg overflow-hidden mt-2 border">
                      <img src={selectedApp.photoUrl} alt="Photo" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <div className="text-slate-500 text-[11px]">17. Address Proof</div>
                  <div className="font-bold text-emerald-700 mt-0.5 truncate">
                    {selectedApp.addressProofName || 'Identity verified'}
                  </div>
                </div>

                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <div className="text-slate-500 text-[11px]">18. Additional Docs</div>
                  <div className="font-bold text-purple-700 mt-0.5 truncate">
                    {selectedApp.additionalDocsName || 'None'}
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Note & Status Management */}
            <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-2xl space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="font-bold text-xs text-amber-900">
                  Manage Application Status & Internal Admin Notes:
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-600 font-medium">Status:</span>
                  <select
                    value={selectedApp.status}
                    onChange={(e) => handleStatusChange(selectedApp.id, e.target.value as MiniStoreAppStatus)}
                    className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div>
                <textarea
                  rows={2}
                  value={adminNoteInput}
                  onChange={(e) => setAdminNoteInput(e.target.value)}
                  placeholder="Record verification notes, telecall dates, site inspection findings..."
                  className="w-full p-2.5 text-xs bg-white rounded-xl border border-amber-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleSaveNote(selectedApp.id)}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  Save Internal Admin Notes
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Are you sure you want to delete application ${selectedApp.refNo}?`)) {
                      deleteMiniStoreApplication(selectedApp.id);
                      setSelectedApp(null);
                      showFlash('Application deleted.');
                    }
                  }}
                  className="text-xs text-red-600 hover:text-red-700 font-semibold"
                >
                  Delete Application Record
                </button>
              </div>
            </div>

            {/* Close Button */}
            <div className="text-right pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
