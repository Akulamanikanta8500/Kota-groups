import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  SionaPharmacyApplication,
  SionaPharmacyStatus,
  SionaAdminRole,
  SionaPharmacyOutlet,
  SionaPharmacyAnnouncement,
  PharmacyQualificationType
} from '../../types';
import { INDIAN_STATES } from '../../data/indianStates';
import {
  Pill,
  Search,
  Filter,
  Download,
  Eye,
  Trash2,
  CheckCircle,
  Clock,
  X,
  Phone,
  Mail,
  FileText,
  Building2,
  Users,
  Award,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Plus,
  Edit,
  ExternalLink,
  MessageCircle,
  FileCheck2,
  Store
} from 'lucide-react';

export const AdminSionaPharmacyManagement = () => {
  const {
    sionaApplications,
    updateSionaAppStatus,
    deleteSionaApplication,
    sionaOutlets,
    addSionaOutlet,
    updateSionaOutlet,
    deleteSionaOutlet,
    sionaAnnouncements,
    addSionaAnnouncement,
    deleteSionaAnnouncement,
    adminServerRole
  } = useApp();

  // Server-derived role (client role spoofing disabled)
  const isMainAdmin = adminServerRole === 'main_admin';
  const currentRole: SionaAdminRole = isMainAdmin ? 'Main Administrator' : 'District Management';

  // Sub-tabs in admin
  const [activeSubTab, setActiveSubTab] = useState<'applications' | 'outlets' | 'announcements'>('applications');

  // Filter & Search state for applications
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [qualificationFilter, setQualificationFilter] = useState<string>('all');

  // Selected Application for Inspection Modal
  const [selectedApp, setSelectedApp] = useState<SionaPharmacyApplication | null>(null);
  const [adminNotesInput, setAdminNotesInput] = useState('');
  const [assignedTeamInput, setAssignedTeamInput] = useState('');

  // Outlet modal state
  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);
  const [editingOutlet, setEditingOutlet] = useState<SionaPharmacyOutlet | null>(null);
  const [outletForm, setOutletForm] = useState({
    outletId: '',
    pharmacyName: '',
    state: 'Andhra Pradesh',
    district: '',
    townVillage: '',
    authorizedPharmacistName: '',
    pharmacistRegNumber: '',
    pharmacyLicenceDetails: '',
    shopAddress: '',
    contactNumber: '',
    openingDate: new Date().toISOString().split('T')[0],
    operationalStatus: 'Verified & Operational' as 'Verified & Operational' | 'Store Setup in Progress' | 'Licence Verification Pending' | 'Approved'
  });

  // Announcement modal state
  const [isAnnModalOpen, setIsAnnModalOpen] = useState(false);
  const [annForm, setAnnForm] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    content: '',
    category: 'Application Call' as 'Licensing & Compliance' | 'New Store Launch' | 'Application Call' | 'Supply & Quality' | 'Trust Advisory',
    isPublished: true
  });

  // Flash message
  const [flashMsg, setFlashMsg] = useState<string | null>(null);
  const showFlash = (msg: string) => {
    setFlashMsg(msg);
    setTimeout(() => setFlashMsg(null), 3500);
  };

  // Filtered applications
  const filteredApps = sionaApplications.filter((app) => {
    const matchStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchState = stateFilter === 'all' || app.state === stateFilter;
    const matchQual = qualificationFilter === 'all' || app.pharmacyQualification === qualificationFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      app.applicantFullName.toLowerCase().includes(q) ||
      app.applicationId.toLowerCase().includes(q) ||
      app.mobileNumber.toLowerCase().includes(q) ||
      app.pharmacyRegNumber.toLowerCase().includes(q) ||
      app.district.toLowerCase().includes(q);

    return matchStatus && matchState && matchQual && matchSearch;
  });

  // Export CSV (Super Main Admin exclusive)
  const exportToCSV = () => {
    if (!isMainAdmin) {
      showFlash('Export Restricted: Only authenticated Super Main Admin can export CSV records.');
      return;
    }
    const headers = [
      'Application ID',
      'Applicant Full Name',
      'Mobile',
      'WhatsApp',
      'Email',
      'State',
      'District',
      'Mandal/Taluk',
      'Village/Town',
      'Degree Qualification',
      'Pharmacy Reg Number',
      'Reg Validity',
      'Work Experience',
      'Shop Premises Available',
      'Preferred Location',
      'Status',
      'Applied At'
    ];

    const rows = filteredApps.map((a) => [
      `"${a.applicationId}"`,
      `"${a.applicantFullName}"`,
      `"${a.mobileNumber}"`,
      `"${a.whatsappNumber}"`,
      `"${a.emailAddress}"`,
      `"${a.state}"`,
      `"${a.district}"`,
      `"${a.mandalTaluk}"`,
      `"${a.villageTown}"`,
      `"${a.pharmacyQualification}"`,
      `"${a.pharmacyRegNumber}"`,
      `"${a.registrationValidity}"`,
      `"${a.previousWorkExperience}"`,
      `"${a.availableShopPremises}"`,
      `"${a.preferredPharmacyLocation}"`,
      `"${a.status}"`,
      `"${a.appliedAt}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Siona_Pharmacy_Applications_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showFlash('Exported applications report to CSV successfully!');
  };

  // Status Change Handler
  const handleStatusChange = (appId: string, newStatus: SionaPharmacyStatus) => {
    updateSionaAppStatus(appId, newStatus, adminNotesInput || undefined, assignedTeamInput || undefined, currentRole);
    if (selectedApp && selectedApp.id === appId) {
      setSelectedApp({
        ...selectedApp,
        status: newStatus,
        adminNotes: adminNotesInput || selectedApp.adminNotes,
        assignedStateTeam: assignedTeamInput || selectedApp.assignedStateTeam
      });
    }
    showFlash(`Application ${newStatus} successfully!`);
  };

  // Save Outlet
  const handleSaveOutlet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outletForm.pharmacyName || !outletForm.authorizedPharmacistName) {
      alert('Please fill in required fields');
      return;
    }

    if (editingOutlet) {
      updateSionaOutlet(editingOutlet.id, outletForm);
      showFlash('Pharmacy outlet updated successfully!');
    } else {
      addSionaOutlet(outletForm);
      showFlash('New verified pharmacy outlet added!');
    }
    setIsOutletModalOpen(false);
    setEditingOutlet(null);
  };

  // Save Announcement
  const handleSaveAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annForm.title || !annForm.content) {
      alert('Please fill in title and content');
      return;
    }

    addSionaAnnouncement(annForm);
    showFlash('New announcement published successfully!');
    setIsAnnModalOpen(false);
    setAnnForm({
      title: '',
      date: new Date().toISOString().split('T')[0],
      content: '',
      category: 'Application Call',
      isPublished: true
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 rounded-2xl p-5 border border-teal-800/40 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-teal-950 border border-teal-500/40 p-2 shrink-0 flex items-center justify-center text-emerald-400">
            <Pill className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                SIONA PHARMACY ADMIN
              </span>
              <span className="text-[11px] text-slate-400">Kota Education & Charitable Trust</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white mt-0.5">
              Medical Stores & Pharmacist Registrations
            </h2>
          </div>
        </div>

        {/* Server-Verified Role Badge & Main Admin Export */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-teal-700/50 text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-400 text-[11px]">Verified Role:</span>
            <span className="text-emerald-300 font-bold">{currentRole}</span>
          </div>

          {isMainAdmin && (
            <button
              onClick={exportToCSV}
              className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}
        </div>
      </div>

      {/* Flash Message */}
      {flashMsg && (
        <div className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            <span>{flashMsg}</span>
          </div>
          <button onClick={() => setFlashMsg(null)} className="text-emerald-200 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sub-Tab Navigation */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab('applications')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'applications'
                ? 'bg-teal-700 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Pharmacy Applications ({sionaApplications.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('outlets')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'outlets'
                ? 'bg-teal-700 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Medical Stores Directory ({sionaOutlets.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('announcements')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'announcements'
                ? 'bg-teal-700 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Official Advisories ({sionaAnnouncements.length})</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          TAB 1: PHARMACY APPLICATIONS MANAGEMENT
          ===================================================================== */}
      {activeSubTab === 'applications' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              {/* Search */}
              <div className="relative w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, ID, mobile, reg no..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:outline-hidden focus:border-teal-600"
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="New Application">New Application</option>
                <option value="Under Verification">Under Verification</option>
                <option value="Document Verification">Document Verification</option>
                <option value="Eligible">Eligible</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Rejected">Rejected</option>
                <option value="Agreement Process">Agreement Process</option>
                <option value="Store Setup">Store Setup</option>
                <option value="Operational">Operational</option>
              </select>

              {/* Qualification Filter */}
              <select
                value={qualificationFilter}
                onChange={(e) => setQualificationFilter(e.target.value)}
                className="p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium cursor-pointer"
              >
                <option value="all">All Qualifications</option>
                <option value="D.Pharm">D.Pharm</option>
                <option value="B.Pharm">B.Pharm</option>
                <option value="M.Pharm">M.Pharm</option>
                <option value="Pharm.D">Pharm.D</option>
                <option value="Other">Other</option>
              </select>

              {/* State Filter */}
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium cursor-pointer"
              >
                <option value="all">All States</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s.code} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="text-slate-500 font-semibold">
              Showing <strong>{filteredApps.length}</strong> of <strong>{sionaApplications.length}</strong> records
            </div>
          </div>

          {/* Applications Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200 text-[10px]">
                  <tr>
                    <th className="p-3.5">Application ID</th>
                    <th className="p-3.5">Candidate Details</th>
                    <th className="p-3.5">Qualification & Reg No</th>
                    <th className="p-3.5">Location / State</th>
                    <th className="p-3.5">Premises</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApps.map((app) => (
                    <tr key={app.id} className="hover:bg-teal-50/40 transition">
                      <td className="p-3.5 font-mono font-bold text-teal-800">
                        {app.applicationId}
                        <div className="text-[10px] text-slate-400 font-normal">
                          {new Date(app.appliedAt).toLocaleDateString()}
                        </div>
                      </td>

                      <td className="p-3.5">
                        <strong className="text-slate-900 block">{app.applicantFullName}</strong>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                          <span>{app.mobileNumber}</span>
                          {app.emailAddress && <span>· {app.emailAddress}</span>}
                        </div>
                      </td>

                      <td className="p-3.5">
                        <span className="inline-block px-2 py-0.5 rounded font-bold text-[10px] bg-emerald-100 text-emerald-800">
                          {app.pharmacyQualification}
                        </span>
                        <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                          {app.pharmacyRegNumber}
                        </div>
                      </td>

                      <td className="p-3.5">
                        <span className="text-slate-800 font-medium">{app.villageTown}, {app.district}</span>
                        <div className="text-[11px] text-slate-500">{app.state}</div>
                      </td>

                      <td className="p-3.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            app.availableShopPremises === 'Yes'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          Premises: {app.availableShopPremises}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${
                            app.status === 'Approved' || app.status === 'Operational'
                              ? 'bg-emerald-100 text-emerald-800'
                              : app.status === 'Store Setup' || app.status === 'Agreement Process'
                              ? 'bg-amber-100 text-amber-800'
                              : app.status === 'Rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          ● {app.status}
                        </span>
                      </td>

                      <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setSelectedApp(app);
                            setAdminNotesInput(app.adminNotes || '');
                            setAssignedTeamInput(app.assignedStateTeam || '');
                          }}
                          className="px-2.5 py-1 bg-teal-600 hover:bg-teal-500 text-white rounded text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect</span>
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete registration ${app.applicationId}?`)) {
                              deleteSionaApplication(app.id);
                              showFlash('Application deleted.');
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                          title="Delete Application"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredApps.length === 0 && (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No applications found matching the selected filters.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: OUTLET DIRECTORY MANAGEMENT
          ===================================================================== */}
      {activeSubTab === 'outlets' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">
              Verified Siona Pharmacy Stores ({sionaOutlets.length})
            </h3>
            <button
              onClick={() => {
                setEditingOutlet(null);
                setOutletForm({
                  outletId: '',
                  pharmacyName: '',
                  state: 'Andhra Pradesh',
                  district: '',
                  townVillage: '',
                  authorizedPharmacistName: '',
                  pharmacistRegNumber: '',
                  pharmacyLicenceDetails: '',
                  shopAddress: '',
                  contactNumber: '',
                  openingDate: new Date().toISOString().split('T')[0],
                  operationalStatus: 'Verified & Operational'
                });
                setIsOutletModalOpen(true);
              }}
              className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Verified Outlet</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sionaOutlets.map((outlet) => (
              <div key={outlet.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                      {outlet.outletId}
                    </span>
                    <h4 className="font-bold text-sm text-slate-900 mt-1">{outlet.pharmacyName}</h4>
                    <p className="text-xs text-slate-500">{outlet.townVillage}, {outlet.district}, {outlet.state}</p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      outlet.operationalStatus === 'Verified & Operational'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {outlet.operationalStatus}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                  <div><span className="text-slate-400">Pharmacist:</span> <strong>{outlet.authorizedPharmacistName}</strong></div>
                  <div><span className="text-slate-400">Reg No:</span> <span className="font-mono text-slate-700">{outlet.pharmacistRegNumber}</span></div>
                  <div><span className="text-slate-400">Licence:</span> <span className="font-mono text-amber-800 text-[11px]">{outlet.pharmacyLicenceDetails}</span></div>
                  <div><span className="text-slate-400">Phone:</span> <span>{outlet.contactNumber}</span></div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setEditingOutlet(outlet);
                      setOutletForm({
                        outletId: outlet.outletId,
                        pharmacyName: outlet.pharmacyName,
                        state: outlet.state,
                        district: outlet.district,
                        townVillage: outlet.townVillage,
                        authorizedPharmacistName: outlet.authorizedPharmacistName,
                        pharmacistRegNumber: outlet.pharmacistRegNumber,
                        pharmacyLicenceDetails: outlet.pharmacyLicenceDetails,
                        shopAddress: outlet.shopAddress,
                        contactNumber: outlet.contactNumber,
                        openingDate: outlet.openingDate,
                        operationalStatus: outlet.operationalStatus
                      });
                      setIsOutletModalOpen(true);
                    }}
                    className="p-1.5 text-slate-500 hover:text-teal-700 rounded hover:bg-slate-100 cursor-pointer text-xs flex items-center gap-1"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete outlet ${outlet.pharmacyName}?`)) {
                        deleteSionaOutlet(outlet.id);
                        showFlash('Outlet deleted.');
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: OFFICIAL ANNOUNCEMENTS & ADVISORIES
          ===================================================================== */}
      {activeSubTab === 'announcements' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">
              Official Advisories & Trust Notifications ({sionaAnnouncements.length})
            </h3>
            <button
              onClick={() => setIsAnnModalOpen(true)}
              className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Publish New Advisory</span>
            </button>
          </div>

          <div className="space-y-3">
            {sionaAnnouncements.map((ann) => (
              <div key={ann.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                      {ann.category}
                    </span>
                    <span className="text-xs text-slate-400">{ann.date}</span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">{ann.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{ann.content}</p>
                </div>
                <button
                  onClick={() => {
                    if (confirm(`Delete announcement "${ann.title}"?`)) {
                      deleteSionaAnnouncement(ann.id);
                      showFlash('Announcement removed.');
                    }
                  }}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          APPLICATION INSPECTION & WORKFLOW MODAL
          ===================================================================== */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs p-4 flex items-center justify-center overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white p-5 flex items-center justify-between shrink-0">
              <div>
                <span className="text-[11px] font-mono text-emerald-400 font-bold block">
                  Application ID: {selectedApp.applicationId}
                </span>
                <h3 className="text-lg font-bold">{selectedApp.applicantFullName}</h3>
                <p className="text-xs text-slate-300">
                  {selectedApp.pharmacyQualification} · {selectedApp.villageTown}, {selectedApp.district}, {selectedApp.state}
                </p>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Status Banner */}
              <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] text-teal-800 font-bold uppercase block">Current Workflow Status</span>
                  <span className="text-sm font-black text-teal-950">● {selectedApp.status}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      'Under Verification',
                      'Document Verification',
                      'Eligible',
                      'Approved',
                      'Store Setup',
                      'Operational',
                      'Pending',
                      'Rejected'
                    ] as SionaPharmacyStatus[]
                  ).map((st) => (
                    <button
                      key={st}
                      onClick={() => handleStatusChange(selectedApp.id, st)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                        selectedApp.status === st
                          ? 'bg-teal-800 text-white'
                          : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Candidate Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-slate-400 block">Mobile & WhatsApp</span>
                  <strong className="text-slate-900">{selectedApp.mobileNumber}</strong>
                  {selectedApp.whatsappNumber && <span className="text-slate-500"> / WA: {selectedApp.whatsappNumber}</span>}
                </div>
                <div>
                  <span className="text-slate-400 block">Email Address</span>
                  <strong className="text-slate-900">{selectedApp.emailAddress}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Pharmacy Council Registration</span>
                  <strong className="text-slate-900 font-mono">{selectedApp.pharmacyRegNumber}</strong>
                  <span className="text-slate-500 block text-[11px]">Valid Until: {selectedApp.registrationValidity}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Education Qualification</span>
                  <strong className="text-slate-900">{selectedApp.educationalQualification}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Work Experience</span>
                  <p className="text-slate-800">{selectedApp.previousWorkExperience || 'Not specified'}</p>
                </div>
                <div>
                  <span className="text-slate-400 block">Financial Background</span>
                  <p className="text-slate-800">{selectedApp.financialBackground || 'Not specified'}</p>
                </div>
                <div>
                  <span className="text-slate-400 block">Proposed Location</span>
                  <strong className="text-slate-900">{selectedApp.preferredPharmacyLocation}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Available Shop Premises</span>
                  <strong className="text-slate-900">{selectedApp.availableShopPremises}</strong>
                  {selectedApp.shopDetails && <span className="text-slate-600 block text-[11px]">{selectedApp.shopDetails}</span>}
                </div>
              </div>

              {/* Uploaded Documents Section */}
              <div className="space-y-2">
                <span className="font-bold text-slate-800 block">Attached Certificates & KYC Documents</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1.5">
                    <span className="text-[10px] text-slate-500 font-semibold block">Pharmacy Reg Cert</span>
                    {selectedApp.pharmacyRegCertUrl ? (
                      <a
                        href={selectedApp.pharmacyRegCertUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal-700 hover:underline font-bold text-xs flex items-center justify-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" /> View Doc
                      </a>
                    ) : (
                      <span className="text-[10px] text-slate-400">Attached in File</span>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1.5">
                    <span className="text-[10px] text-slate-500 font-semibold block">Degree / Diploma</span>
                    {selectedApp.educationalCertUrl ? (
                      <a
                        href={selectedApp.educationalCertUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal-700 hover:underline font-bold text-xs flex items-center justify-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" /> View Doc
                      </a>
                    ) : (
                      <span className="text-[10px] text-slate-400">Attached in File</span>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1.5">
                    <span className="text-[10px] text-slate-500 font-semibold block">Identity Proof</span>
                    {selectedApp.identityProofUrl ? (
                      <a
                        href={selectedApp.identityProofUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal-700 hover:underline font-bold text-xs flex items-center justify-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" /> View KYC
                      </a>
                    ) : (
                      <span className="text-[10px] text-slate-400">Attached in File</span>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1.5">
                    <span className="text-[10px] text-slate-500 font-semibold block">Photo</span>
                    {selectedApp.photoUrl ? (
                      <a
                        href={selectedApp.photoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal-700 hover:underline font-bold text-xs flex items-center justify-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" /> View Photo
                      </a>
                    ) : (
                      <span className="text-[10px] text-slate-400">Attached in File</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Administrative Assignment & Notes */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Assign to State / Regional Medical Directorate
                    </label>
                    <input
                      type="text"
                      value={assignedTeamInput}
                      onChange={(e) => setAssignedTeamInput(e.target.value)}
                      placeholder="e.g. AP State Medical Directorate"
                      className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Reviewed By (Sign-off Authority)
                    </label>
                    <input
                      type="text"
                      value={currentRole}
                      disabled
                      className="w-full text-xs p-2.5 bg-slate-100 border border-slate-300 rounded-lg text-slate-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Internal Verification Notes / Site Audit Directives
                  </label>
                  <textarea
                    rows={2}
                    value={adminNotesInput}
                    onChange={(e) => setAdminNotesInput(e.target.value)}
                    placeholder="Enter inspection feedback, document validation remarks..."
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
              <span className="text-[11px] text-slate-500">
                All changes logged under <strong>{currentRole}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleStatusChange(selectedApp.id, selectedApp.status);
                    setSelectedApp(null);
                  }}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-xs"
                >
                  Save Notes & Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          OUTLET ADD / EDIT MODAL
          ===================================================================== */}
      {isOutletModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs p-4 flex items-center justify-center">
          <form onSubmit={handleSaveOutlet} className="bg-white w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editingOutlet ? 'Edit Medical Store Outlet' : 'Add New Verified Siona Pharmacy'}
              </h3>
              <button type="button" onClick={() => setIsOutletModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pharmacy Outlet Name *</label>
                <input
                  type="text"
                  required
                  value={outletForm.pharmacyName}
                  onChange={(e) => setOutletForm({ ...outletForm, pharmacyName: e.target.value })}
                  placeholder="e.g. Siona Pharmacy - Gajuwaka Health Center"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">State *</label>
                  <select
                    value={outletForm.state}
                    onChange={(e) => setOutletForm({ ...outletForm, state: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    {INDIAN_STATES.map((s) => (
                      <option key={s.code} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">District *</label>
                  <input
                    type="text"
                    required
                    value={outletForm.district}
                    onChange={(e) => setOutletForm({ ...outletForm, district: e.target.value })}
                    placeholder="Enter district"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Town / Village *</label>
                  <input
                    type="text"
                    required
                    value={outletForm.townVillage}
                    onChange={(e) => setOutletForm({ ...outletForm, townVillage: e.target.value })}
                    placeholder="Enter town or village"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Authorized Pharmacist *</label>
                  <input
                    type="text"
                    required
                    value={outletForm.authorizedPharmacistName}
                    onChange={(e) => setOutletForm({ ...outletForm, authorizedPharmacistName: e.target.value })}
                    placeholder="e.g. Kondepudi Rajesh (B.Pharm)"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">PCI Reg Number *</label>
                  <input
                    type="text"
                    required
                    value={outletForm.pharmacistRegNumber}
                    onChange={(e) => setOutletForm({ ...outletForm, pharmacistRegNumber: e.target.value })}
                    placeholder="e.g. AP-PCI-2019-84729"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Drug Licence Details</label>
                  <input
                    type="text"
                    value={outletForm.pharmacyLicenceDetails}
                    onChange={(e) => setOutletForm({ ...outletForm, pharmacyLicenceDetails: e.target.value })}
                    placeholder="Form 20 & 21 Licence No"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Shop Address</label>
                <input
                  type="text"
                  value={outletForm.shopAddress}
                  onChange={(e) => setOutletForm({ ...outletForm, shopAddress: e.target.value })}
                  placeholder="Complete door no, street, landmark, pincode"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contact Phone</label>
                  <input
                    type="tel"
                    value={outletForm.contactNumber}
                    onChange={(e) => setOutletForm({ ...outletForm, contactNumber: e.target.value })}
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Operational Status</label>
                  <select
                    value={outletForm.operationalStatus}
                    onChange={(e) => setOutletForm({ ...outletForm, operationalStatus: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="Verified & Operational">Verified & Operational</option>
                    <option value="Store Setup in Progress">Store Setup in Progress</option>
                    <option value="Licence Verification Pending">Licence Verification Pending</option>
                    <option value="Approved">Approved</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsOutletModalOpen(false)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold"
              >
                Save Outlet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =====================================================================
          ANNOUNCEMENT MODAL
          ===================================================================== */}
      {isAnnModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs p-4 flex items-center justify-center">
          <form onSubmit={handleSaveAnnouncement} className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl flex flex-col">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Publish Siona Pharmacy Advisory</h3>
              <button type="button" onClick={() => setIsAnnModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Advisory Title *</label>
                <input
                  type="text"
                  required
                  value={annForm.title}
                  onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                  placeholder="e.g. Mandatory Drug Sale Licensing & Inspection Directives"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={annForm.category}
                    onChange={(e) => setAnnForm({ ...annForm, category: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="Application Call">Application Call</option>
                    <option value="Licensing & Compliance">Licensing & Compliance</option>
                    <option value="New Store Launch">New Store Launch</option>
                    <option value="Supply & Quality">Supply & Quality</option>
                    <option value="Trust Advisory">Trust Advisory</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={annForm.date}
                    onChange={(e) => setAnnForm({ ...annForm, date: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Advisory Content *</label>
                <textarea
                  rows={4}
                  required
                  value={annForm.content}
                  onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })}
                  placeholder="Enter full advisory details for public and applicants..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAnnModalOpen(false)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold"
              >
                Publish Advisory
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
