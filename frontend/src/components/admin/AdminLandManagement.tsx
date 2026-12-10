import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LandApplication, LandMisconductReport } from '../../types';
import { LAND_LANGUAGES, SUPPORTED_LANG_KEYS } from '../../data/landContent';
import {
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  HeartHandshake,
  FileText,
  Printer,
  Download,
  Phone,
  MessageCircle,
  Eye,
  X,
  Save,
  Globe,
  MapPin,
  Check,
  ShieldAlert
} from 'lucide-react';

export const AdminLandManagement: React.FC = () => {
  const {
    landApplications,
    landMisconductReports,
    updateLandApplicationStatus,
    updateMisconductReportStatus
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [proposalTypeFilter, setProposalTypeFilter] = useState<'all' | 'sale' | 'joint_venture'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [subTab, setSubTab] = useState<'applications' | 'vigilance' | 'content'>('applications');

  const [selectedApp, setSelectedApp] = useState<LandApplication | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [editStatus, setEditStatus] = useState<LandApplication['status']>('pending');

  const [selectedReport, setSelectedReport] = useState<LandMisconductReport | null>(null);
  const [reportActionNotes, setReportActionNotes] = useState('');
  const [reportStatus, setReportStatus] = useState<LandMisconductReport['status']>('investigating');

  // Flash message
  const [flash, setFlash] = useState<string | null>(null);

  const triggerFlash = (msg: string) => {
    setFlash(msg);
    setTimeout(() => setFlash(null), 3000);
  };

  const handleOpenAppDetails = (app: LandApplication) => {
    setSelectedApp(app);
    setEditNotes(app.inspectionNotes || '');
    setEditStatus(app.status);
  };

  const handleSaveAppStatus = () => {
    if (!selectedApp) return;
    updateLandApplicationStatus(selectedApp.id, editStatus, editNotes);
    triggerFlash(`Application ${selectedApp.refNo} status updated to ${editStatus.toUpperCase()}`);
    setSelectedApp(null);
  };

  const handleOpenReportDetails = (rep: LandMisconductReport) => {
    setSelectedReport(rep);
    setReportActionNotes(rep.actionTaken || '');
    setReportStatus(rep.status);
  };

  const handleSaveReportStatus = () => {
    if (!selectedReport) return;
    updateMisconductReportStatus(selectedReport.id, reportStatus, reportActionNotes);
    triggerFlash(`Vigilance Case ${selectedReport.refNo} updated!`);
    setSelectedReport(null);
  };

  // Filtered applications
  const filteredApps = landApplications.filter((app) => {
    if (proposalTypeFilter !== 'all' && app.proposalType !== proposalTypeFilter) return false;
    if (statusFilter !== 'all' && app.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        app.applicantName.toLowerCase().includes(q) ||
        app.refNo.toLowerCase().includes(q) ||
        app.mobile.toLowerCase().includes(q) ||
        app.district.toLowerCase().includes(q) ||
        app.village.toLowerCase().includes(q) ||
        app.surveyNumber.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'Ref No',
      'Applied Date',
      'Proposal Type',
      'Farmer Name',
      'Guardian Name',
      'Mobile',
      'State',
      'District',
      'Mandal',
      'Village',
      'Survey No',
      'Land Area',
      'Land Type',
      'Road Access',
      'Price Per Acre',
      'Total Expected Price',
      'Status',
      'Language'
    ];

    const rows = filteredApps.map((a) => [
      `"${a.refNo}"`,
      `"${a.appliedAt}"`,
      `"${a.proposalType}"`,
      `"${a.applicantName}"`,
      `"${a.guardianName}"`,
      `"${a.mobile}"`,
      `"${a.state}"`,
      `"${a.district}"`,
      `"${a.mandal}"`,
      `"${a.village}"`,
      `"${a.surveyNumber}"`,
      `"${a.landArea}"`,
      `"${a.landType}"`,
      `"${a.roadAccess}"`,
      `"${a.expectedPricePerAcre || ''}"`,
      `"${a.totalExpectedPrice || ''}"`,
      `"${a.status}"`,
      `"${a.languageUsed}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `KOTA_LAND_APPLICATIONS_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status: LandApplication['status']) => {
    switch (status) {
      case 'approved':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">Approved</span>;
      case 'valuation_completed':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">Valuation Done</span>;
      case 'inspection_scheduled':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">Inspection Set</span>;
      case 'verified':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-200">Records Verified</span>;
      case 'rejected':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 border border-red-200">Rejected</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">Pending Review</span>;
    }
  };

  return (
    <div className="space-y-6">
      {flash && (
        <div className="p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-sm">
          <Check className="w-4 h-4" />
          <span>{flash}</span>
        </div>
      )}

      {/* TOP HEADER & METRICS */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest block">
              KOTA CONSTRUCTION & INFRA PROJECTS
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif-title">
              Multilingual Land & Joint Venture Administration
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage farmer direct proposals, field inspection schedules, valuations, and vigilance reports
            </p>
          </div>

          {/* Sub Navigation */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setSubTab('applications')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                subTab === 'applications'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Land Registrations ({landApplications.length})
            </button>
            <button
              onClick={() => setSubTab('vigilance')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                subTab === 'vigilance'
                  ? 'bg-red-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Vigilance Desk</span>
              {landMisconductReports.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[10px]">
                  {landMisconductReports.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setSubTab('content')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                subTab === 'content'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Content & Languages
            </button>
          </div>
        </div>

        {/* METRICS STRIP */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
            <span className="text-[11px] font-bold text-amber-700 uppercase block">Total Land Proposals</span>
            <span className="text-2xl font-black text-amber-950">{landApplications.length}</span>
          </div>
          <div className="p-3 bg-blue-50 rounded-xl border border-blue-200">
            <span className="text-[11px] font-bold text-blue-700 uppercase block">Land for Sale</span>
            <span className="text-2xl font-black text-blue-950">
              {landApplications.filter((a) => a.proposalType === 'sale').length}
            </span>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
            <span className="text-[11px] font-bold text-emerald-700 uppercase block">Joint Ventures</span>
            <span className="text-2xl font-black text-emerald-950">
              {landApplications.filter((a) => a.proposalType === 'joint_venture').length}
            </span>
          </div>
          <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
            <span className="text-[11px] font-bold text-rose-700 uppercase block">Whistleblower Reports</span>
            <span className="text-2xl font-black text-rose-950">{landMisconductReports.length}</span>
          </div>
        </div>
      </div>

      {/* SUB-TAB 1: APPLICATIONS LIST */}
      {subTab === 'applications' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          {/* SEARCH & FILTER CONTROLS */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by farmer, mobile, village, survey..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
              <select
                value={proposalTypeFilter}
                onChange={(e) => setProposalTypeFilter(e.target.value as any)}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
              >
                <option value="all">All Proposals</option>
                <option value="sale">Land For Sale</option>
                <option value="joint_venture">Joint Venture</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="inspection_scheduled">Inspection Scheduled</option>
                <option value="valuation_completed">Valuation Completed</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>

              <button
                onClick={handleExportCSV}
                className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer"
                title="Download CSV"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export CSV</span>
              </button>
            </div>
          </div>

          {/* TABLE OF APPLICATIONS */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3">Ref & Date</th>
                  <th className="p-3">Farmer Details</th>
                  <th className="p-3">Proposal Type</th>
                  <th className="p-3">Location & Survey</th>
                  <th className="p-3">Land Area</th>
                  <th className="p-3">Expected Valuation / Terms</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApps.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">
                      No land applications found matching the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredApps.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3 font-mono">
                        <span className="font-bold text-blue-700 block">{app.refNo}</span>
                        <span className="text-[10px] text-slate-400">{app.appliedAt}</span>
                      </td>

                      <td className="p-3">
                        <span className="font-bold text-slate-900 block">{app.applicantName}</span>
                        <span className="text-[11px] text-slate-500">S/o {app.guardianName}</span>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-600">
                          <span>{app.mobile}</span>
                          <span className="text-slate-300">·</span>
                          <span className="text-emerald-600 font-semibold">{app.languageUsed}</span>
                        </div>
                      </td>

                      <td className="p-3">
                        {app.proposalType === 'sale' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                            <FileText className="w-3 h-3 text-amber-700" />
                            <span>Outright Sale</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-300">
                            <HeartHandshake className="w-3 h-3 text-blue-700" />
                            <span>Joint Venture</span>
                          </span>
                        )}
                      </td>

                      <td className="p-3">
                        <span className="font-semibold text-slate-800 block">
                          Sy. No: {app.surveyNumber}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {app.village}, {app.mandal}, {app.district}, {app.state}
                        </span>
                      </td>

                      <td className="p-3 font-bold text-slate-900">
                        {app.landArea}
                      </td>

                      <td className="p-3">
                        {app.proposalType === 'sale' ? (
                          <div>
                            <span className="font-bold text-emerald-700 block">{app.totalExpectedPrice}</span>
                            {app.expectedPricePerAcre && (
                              <span className="text-[10px] text-slate-500">({app.expectedPricePerAcre}/Acre)</span>
                            )}
                          </div>
                        ) : (
                          <span className="font-medium text-slate-700 text-[11px] block max-w-xs truncate">
                            {app.jvRatioTerms || '50:50 Joint Venture Share'}
                          </span>
                        )}
                      </td>

                      <td className="p-3">
                        {getStatusBadge(app.status)}
                      </td>

                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleOpenAppDetails(app)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-[11px] transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-blue-600" />
                          <span>Review</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: VIGILANCE & WHISTLEBLOWER REPORTS */}
      {subTab === 'vigilance' && (
        <div className="bg-white rounded-2xl border border-red-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-red-100">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-red-600" />
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Farmer Vigilance Reports & Committee Complaints
                </h3>
                <p className="text-xs text-slate-500">
                  Strict zero-commission protection. Direct reports received from farmers regarding local committee members.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {landMisconductReports.length === 0 ? (
              <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-xl">
                No active complaints filed against committee members.
              </div>
            ) : (
              landMisconductReports.map((report) => (
                <div
                  key={report.id}
                  className="p-4 rounded-xl border border-red-200 bg-red-50/40 hover:bg-red-50 transition space-y-2"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-black text-red-700 bg-red-100 px-2 py-0.5 rounded">
                        {report.refNo}
                      </span>
                      <span className="text-xs text-slate-400">{report.submittedAt}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-red-700 border border-red-300 uppercase">
                        {report.status}
                      </span>
                    </div>

                    <button
                      onClick={() => handleOpenReportDetails(report)}
                      className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition cursor-pointer"
                    >
                      Take Vigilance Action
                    </button>
                  </div>

                  <div className="text-xs text-slate-800 space-y-1">
                    <p>
                      <strong>Farmer Name:</strong> {report.farmerName} (<strong>{report.mobile}</strong>) · Location: {report.district}, {report.state} {report.surveyNumber ? `· Sy No: ${report.surveyNumber}` : ''}
                    </p>
                    {report.committeeMemberName && (
                      <p className="text-red-900 font-semibold">
                        <strong>Accused Member / Coordinator:</strong> {report.committeeMemberName}
                      </p>
                    )}
                    <p className="p-2.5 bg-white rounded-lg border border-red-100 text-slate-700 leading-relaxed font-medium">
                      "{report.incidentDetails}"
                    </p>
                    {report.actionTaken && (
                      <p className="text-emerald-700 font-medium">
                        <strong>Action Taken:</strong> {report.actionTaken}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: CONTENT & MULTILINGUAL SETTINGS */}
      {subTab === 'content' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">Multilingual Message & Policy Settings</h3>
            <p className="text-xs text-slate-500">
              The LAND page dynamically displays the approved message across 13 Indian languages.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SUPPORTED_LANG_KEYS.map((k) => {
              const lang = LAND_LANGUAGES[k];
              return (
                <div key={k} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <div className="font-bold text-slate-900 flex items-center justify-between">
                    <span>{lang.name}</span>
                    <span className="font-semibold text-amber-600">{lang.nativeName}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">Code: {lang.code}</span>
                  <span className="text-[10px] text-emerald-600 font-semibold">Active & Verified</span>
                </div>
              );
            })}
          </div>

          <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs text-slate-800 space-y-2">
            <span className="font-bold text-amber-900 uppercase tracking-wider block">Official Guiding Slogan</span>
            <p className="font-bold text-slate-900 text-sm">
              YOUR HONESTY – OUR TRANSPARENCY – THE FOUNDATION FOR THE DEVELOPMENT OF POOR PEOPLE.
            </p>
            <p className="font-bold text-slate-900 text-sm font-serif">
              మీ నిజాయితీ - మా పారదర్శకత - పేద ప్రజల అభివృద్ధికి మూలస్తంభం
            </p>
          </div>
        </div>
      )}

      {/* APPLICATION DETAILS MODAL */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 max-h-[90vh] flex flex-col">
            <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider">
                  {selectedApp.refNo} · {selectedApp.proposalType.toUpperCase()}
                </span>
                <h3 className="text-lg font-bold font-serif-title">{selectedApp.applicantName}</h3>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs text-slate-700">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl">
                <div>
                  <span className="text-slate-400 block font-semibold">Farmer / Landowner:</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedApp.applicantName}</span>
                  <span className="block text-[11px] text-slate-500">Father/Husband: {selectedApp.guardianName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Contact Details:</span>
                  <div className="flex items-center gap-2 mt-1">
                    <a
                      href={`tel:${selectedApp.mobile}`}
                      className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded font-bold hover:bg-blue-200 transition"
                    >
                      Call: {selectedApp.mobile}
                    </a>
                    <a
                      href={`https://wa.me/${selectedApp.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold hover:bg-emerald-200 transition"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-slate-500 font-bold block mb-1">Land Location:</span>
                <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                  <p><strong>Survey Number:</strong> {selectedApp.surveyNumber} · <strong>Area:</strong> {selectedApp.landArea}</p>
                  <p><strong>Location:</strong> {selectedApp.village}, {selectedApp.mandal}, {selectedApp.district}, {selectedApp.state}</p>
                  <p><strong>Land Classification:</strong> {selectedApp.landType}</p>
                  <p><strong>Approach Road:</strong> {selectedApp.roadAccess}</p>
                  <p><strong>Water & Electricity:</strong> {selectedApp.hasWaterSource || 'N/A'} · {selectedApp.hasElectricity || 'N/A'}</p>
                </div>
              </div>

              <div>
                <span className="text-slate-500 font-bold block mb-1">Valuation / Pricing Submission:</span>
                <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl space-y-1 text-slate-800">
                  <p><strong>Expected Total Price:</strong> {selectedApp.totalExpectedPrice || 'N/A'}</p>
                  {selectedApp.expectedPricePerAcre && (
                    <p><strong>Price Per Acre:</strong> {selectedApp.expectedPricePerAcre}</p>
                  )}
                  {selectedApp.jvRatioTerms && (
                    <p><strong>JV Sharing Terms:</strong> {selectedApp.jvRatioTerms}</p>
                  )}
                  {selectedApp.otherTermsNotes && (
                    <p><strong>Notes:</strong> {selectedApp.otherTermsNotes}</p>
                  )}
                </div>
              </div>

              <div>
                <span className="text-slate-500 font-bold block mb-1">Documents Available:</span>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedApp.documentsUploaded || ['Pattadar Passbook', '1-B']).map((d) => (
                    <span key={d} className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-[11px] font-medium border border-slate-200">
                      ✓ {d}
                    </span>
                  ))}
                </div>
              </div>

              {/* ADMIN STATUS CONTROLS */}
              <div className="p-4 bg-slate-100 rounded-xl space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Application Processing Status:
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                  >
                    <option value="pending">Pending Central Review</option>
                    <option value="verified">Initial Records Verified</option>
                    <option value="inspection_scheduled">Field Inspection Scheduled</option>
                    <option value="valuation_completed">4-Step Valuation Completed</option>
                    <option value="approved">Head Office Approved</option>
                    <option value="rejected">Rejected / Not Suitable</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Inspection & Valuation Notes:
                  </label>
                  <textarea
                    rows={2}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Enter technical committee observation or valuation notes..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAppStatus}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Status & Notes</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIGILANCE REPORT DETAILS MODAL */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-red-200 flex flex-col">
            <div className="bg-red-950 text-white p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-red-300 font-bold uppercase">
                  {selectedReport.refNo} · Central Vigilance Case
                </span>
                <h3 className="text-base font-bold">Investigate Farmer Misconduct Report</h3>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs text-slate-800">
              <div className="p-3 bg-red-50 rounded-xl space-y-1">
                <p><strong>Complainant Farmer:</strong> {selectedReport.farmerName} (<strong>{selectedReport.mobile}</strong>)</p>
                <p><strong>Location:</strong> {selectedReport.district}, {selectedReport.state} {selectedReport.surveyNumber ? `· Sy No: ${selectedReport.surveyNumber}` : ''}</p>
                {selectedReport.committeeMemberName && (
                  <p className="text-red-900 font-bold"><strong>Accused Member:</strong> {selectedReport.committeeMemberName}</p>
                )}
              </div>

              <div>
                <span className="font-bold text-slate-700 block mb-1">Grievance / Misconduct Report:</span>
                <p className="p-3 bg-white border border-slate-200 rounded-xl text-slate-700 leading-relaxed font-medium">
                  "{selectedReport.incidentDetails}"
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Investigation Status:</label>
                <select
                  value={reportStatus}
                  onChange={(e) => setReportStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                >
                  <option value="investigating">Under Active Vigilance Investigation</option>
                  <option value="resolved">Action Taken & Resolved</option>
                  <option value="dismissed">Dismissed (No Malpractice Found)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Action Taken / Disciplinary Resolution:</label>
                <textarea
                  rows={3}
                  value={reportActionNotes}
                  onChange={(e) => setReportActionNotes(e.target.value)}
                  placeholder="Record disciplinary action taken against member or direct settlement with farmer..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveReportStatus}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Vigilance Action</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
