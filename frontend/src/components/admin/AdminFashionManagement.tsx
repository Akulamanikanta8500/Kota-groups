import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FashionApplication,
  FashionApplicationStatus,
  FashionAdminRole,
  FashionBeneficiaryUnit,
  FashionAnnouncement
} from '../../types';
import { INDIAN_STATES } from '../../data/indianStates';
import {
  Scissors,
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
  MessageCircle,
  FileText,
  Building2,
  Users,
  Award,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Plus,
  Edit,
  ExternalLink
} from 'lucide-react';

const STATUS_COLORS: Record<FashionApplicationStatus, string> = {
  'New Application': 'bg-blue-100 text-blue-800 border-blue-300',
  'Under Verification': 'bg-amber-100 text-amber-800 border-amber-300',
  'Certificate Verification': 'bg-purple-100 text-purple-800 border-purple-300',
  'Eligible': 'bg-indigo-100 text-indigo-800 border-indigo-300',
  'Approved': 'bg-emerald-100 text-emerald-800 border-emerald-300',
  'Pending': 'bg-slate-100 text-slate-800 border-slate-300',
  'Self-Employment Planning': 'bg-teal-100 text-teal-800 border-teal-300',
  'Business Establishment': 'bg-rose-100 text-rose-800 border-rose-300',
  'Completed': 'bg-emerald-200 text-emerald-900 border-emerald-400'
};

export const AdminFashionManagement: React.FC = () => {
  const {
    fashionApplications,
    fashionBeneficiaries,
    fashionAnnouncements,
    updateFashionAppStatus,
    deleteFashionApplication,
    addFashionBeneficiary,
    updateFashionBeneficiary,
    deleteFashionBeneficiary,
    addFashionAnnouncement,
    deleteFashionAnnouncement
  } = useApp();

  // Active sub-tab
  const [subTab, setSubTab] = useState<'applications' | 'beneficiaries' | 'announcements'>('applications');

  // Role selector
  const [currentRole, setCurrentRole] = useState<FashionAdminRole>('Main Admin');

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [qualificationFilter, setQualificationFilter] = useState<string>('all');

  // Selected application for detail modal
  const [selectedApp, setSelectedApp] = useState<FashionApplication | null>(null);

  // New beneficiary modal state
  const [isBeneficiaryModalOpen, setIsBeneficiaryModalOpen] = useState(false);
  const [editingBen, setEditingBen] = useState<FashionBeneficiaryUnit | null>(null);
  const [benForm, setBenForm] = useState({
    beneficiaryName: '',
    applicationId: '',
    state: 'Andhra Pradesh',
    district: '',
    businessName: '',
    businessAddress: '',
    businessCategory: 'Tailoring Boutique & Bridal Studio',
    equipmentDetails: '2 Motorized Sewing Machines, 1 Overlock Machine',
    establishmentDate: new Date().toISOString().split('T')[0],
    businessStatus: 'Active' as 'Active' | 'Planning' | 'Scaling' | 'Under Support',
    contactInformation: ''
  });

  // New announcement modal state
  const [isAnnModalOpen, setIsAnnModalOpen] = useState(false);
  const [annForm, setAnnForm] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    content: '',
    category: 'Application Call',
    isPublished: true
  });

  // Flash message
  const [flashMsg, setFlashMsg] = useState<string | null>(null);
  const showFlash = (msg: string) => {
    setFlashMsg(msg);
    setTimeout(() => setFlashMsg(null), 3500);
  };

  // Filtered applications
  const filteredApps = fashionApplications.filter((app) => {
    const matchStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchState = stateFilter === 'all' || app.state === stateFilter;
    const matchQual = qualificationFilter === 'all' || app.qualification === qualificationFilter;
    const matchSearch =
      searchQuery.trim() === '' ||
      app.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicationId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.mobile.includes(searchQuery) ||
      app.district.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchState && matchQual && matchSearch;
  });

  // Export CSV of Applications
  const handleExportCSV = () => {
    if (fashionApplications.length === 0) {
      alert('No applications to export.');
      return;
    }

    const headers = [
      'Application ID',
      'Applicant Full Name',
      'Mobile',
      'WhatsApp',
      'Email',
      'Gender',
      'Age',
      'State',
      'District',
      'Mandal/Taluk',
      'Village/Town',
      'Qualification',
      'Course Completed',
      'Institute Name',
      'Certificate No',
      'Completion Year',
      'Experience',
      'Skills',
      'Financial Background',
      'Preferred Location',
      'Workspace',
      'Sewing Machines',
      'Status',
      'Support Provided',
      'Admin Notes',
      'Applied Date'
    ];

    const rows = fashionApplications.map((app) => [
      `"${app.applicationId}"`,
      `"${app.fullName}"`,
      `"${app.mobile}"`,
      `"${app.whatsapp}"`,
      `"${app.email}"`,
      `"${app.gender}"`,
      `"${app.age}"`,
      `"${app.state}"`,
      `"${app.district}"`,
      `"${app.mandalTaluk}"`,
      `"${app.villageTown}"`,
      `"${app.qualification}"`,
      `"${app.courseCompleted}"`,
      `"${app.instituteName}"`,
      `"${app.certificateNumber}"`,
      `"${app.completionYear}"`,
      `"${(app.previousExperience || '').replace(/"/g, '""')}"`,
      `"${app.skills.join(', ')}"`,
      `"${(app.financialBackground || '').replace(/"/g, '""')}"`,
      `"${app.preferredLocation}"`,
      `"${app.hasWorkspace ? 'Yes' : 'No'}"`,
      `"${app.hasSewingMachines ? 'Yes' : 'No'}"`,
      `"${app.status}"`,
      `"${(app.supportProvided || 'N/A').replace(/"/g, '""')}"`,
      `"${(app.adminNotes || '').replace(/"/g, '""')}"`,
      `"${app.appliedAt}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Kota_Fashion_Applications_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showFlash('Fashion Designing applications exported to CSV.');
  };

  return (
    <div className="space-y-6">
      {/* Flash Banner */}
      {flashMsg && (
        <div className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between shadow-md">
          <span>{flashMsg}</span>
          <button onClick={() => setFlashMsg(null)} className="hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header & Sub-navigation */}
      <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-md border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-black border border-amber-400/40 flex items-center justify-center p-1 shrink-0">
              <img
                src="/assets/aistudio/kota10_78e25dbd.jpeg"
                alt="Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-rose-500 text-white px-2 py-0.5 rounded">
                  SELF-EMPLOYMENT PROJECT
                </span>
                <span className="text-xs text-slate-400">Kota Education & Charitable Trust</span>
              </div>
              <h2 className="text-lg font-black font-serif-title text-white mt-0.5">
                KOTA FASHION DESIGNING – Secure Administrative Dashboard
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Role-Based Access Selector */}
            <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1.5 rounded-xl border border-slate-700 text-xs">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span className="text-slate-400 font-medium">Role:</span>
              <select
                value={currentRole}
                onChange={(e) => {
                  setCurrentRole(e.target.value as FashionAdminRole);
                  showFlash(`Switched view to ${e.target.value}`);
                }}
                className="bg-transparent text-amber-300 font-bold focus:outline-hidden cursor-pointer"
              >
                <option value="Main Admin" className="bg-slate-900 text-white">Main Admin</option>
                <option value="National Admin" className="bg-slate-900 text-white">National Admin</option>
                <option value="State Admin" className="bg-slate-900 text-white">State Admin</option>
                <option value="District Admin" className="bg-slate-900 text-white">District Admin</option>
              </select>
            </div>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Sub-tabs Selector */}
        <div className="flex items-center gap-1 overflow-x-auto pt-3 scrollbar-none text-xs">
          {[
            { id: 'applications', label: `📋 Applications Database (${fashionApplications.length})` },
            { id: 'beneficiaries', label: `👗 Established Beneficiary Units (${fashionBeneficiaries.length})` },
            { id: 'announcements', label: `📢 Scheme Announcements (${fashionAnnouncements.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition cursor-pointer ${
                subTab === tab.id
                  ? 'bg-rose-500 text-white shadow-md font-black'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* =========================================================================
          SUB-TAB 1: APPLICATIONS DATABASE
          ========================================================================= */}
      {subTab === 'applications' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ID, name, mobile, district..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-rose-500"
                />
              </div>

              {/* Status Filter (9 statuses) */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs p-1.5 border border-slate-300 rounded-lg bg-white"
              >
                <option value="all">All 9 Statuses</option>
                <option value="New Application">1. New Application</option>
                <option value="Under Verification">2. Under Verification</option>
                <option value="Certificate Verification">3. Certificate Verification</option>
                <option value="Eligible">4. Eligible</option>
                <option value="Approved">5. Approved</option>
                <option value="Pending">6. Pending</option>
                <option value="Self-Employment Planning">7. Self-Employment Planning</option>
                <option value="Business Establishment">8. Business Establishment</option>
                <option value="Completed">9. Completed</option>
              </select>

              {/* State Filter */}
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="text-xs p-1.5 border border-slate-300 rounded-lg bg-white"
              >
                <option value="all">All States</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s.code} value={s.name}>{s.name}</option>
                ))}
              </select>

              {/* Qualification Filter */}
              <select
                value={qualificationFilter}
                onChange={(e) => setQualificationFilter(e.target.value)}
                className="text-xs p-1.5 border border-slate-300 rounded-lg bg-white"
              >
                <option value="all">All Qualifications</option>
                <option value="Diploma in Fashion Designing">Diploma in Fashion Designing</option>
                <option value="Intermediate (12th)">Intermediate (12th)</option>
                <option value="10th Class (SSC)">10th Class (SSC)</option>
                <option value="Graduate (Degree)">Graduate (Degree)</option>
                <option value="Bachelor of Science (B.Sc Fashion Technology)">B.Sc Fashion Technology</option>
              </select>
            </div>

            <div className="text-xs text-slate-500 font-medium">
              Showing <span className="font-bold text-slate-900">{filteredApps.length}</span> of {fashionApplications.length}
            </div>
          </div>

          {/* Applications Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-3">Application ID</th>
                    <th className="p-3">Applicant Name</th>
                    <th className="p-3">Course & Institute</th>
                    <th className="p-3">Location</th>
                    <th className="p-3">Resources</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApps.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3">
                        <span className="font-mono font-bold text-rose-700 block">
                          {app.applicationId}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(app.appliedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                      </td>

                      <td className="p-3">
                        <div className="font-bold text-slate-900">{app.fullName}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <span>📱 {app.mobile}</span>
                          {app.whatsapp && (
                            <a
                              href={`https://wa.me/${app.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Greetings ${app.fullName}, regarding your KOTA FASHION DESIGNING application (${app.applicationId}).`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-emerald-600 hover:text-emerald-700"
                              title="WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5 inline" />
                            </a>
                          )}
                        </div>
                      </td>

                      <td className="p-3">
                        <div className="font-medium text-slate-800 truncate max-w-[180px]">{app.courseCompleted}</div>
                        <div className="text-[10px] text-slate-400 truncate max-w-[180px]">{app.instituteName}</div>
                      </td>

                      <td className="p-3">
                        <div className="font-medium text-slate-800">{app.district}, {app.state}</div>
                        <div className="text-[10px] text-slate-400">{app.mandalTaluk}</div>
                      </td>

                      <td className="p-3 text-[11px]">
                        <div><span className="font-bold">Space:</span> {app.hasWorkspace ? '✓ Yes' : '✗ No'}</div>
                        <div><span className="font-bold">Machine:</span> {app.hasSewingMachines ? '✓ Yes' : '✗ No'}</div>
                      </td>

                      <td className="p-3">
                        <select
                          value={app.status}
                          onChange={(e) => {
                            const newStatus = e.target.value as FashionApplicationStatus;
                            updateFashionAppStatus(app.id, newStatus);
                            showFlash(`Status updated to "${newStatus}" for ${app.applicationId}`);
                          }}
                          className={`text-xs px-2 py-1 rounded-lg font-bold border cursor-pointer ${
                            STATUS_COLORS[app.status]
                          }`}
                        >
                          <option value="New Application">1. New Application</option>
                          <option value="Under Verification">2. Under Verification</option>
                          <option value="Certificate Verification">3. Certificate Verification</option>
                          <option value="Eligible">4. Eligible</option>
                          <option value="Approved">5. Approved</option>
                          <option value="Pending">6. Pending</option>
                          <option value="Self-Employment Planning">7. Self-Employment Planning</option>
                          <option value="Business Establishment">8. Business Establishment</option>
                          <option value="Completed">9. Completed</option>
                        </select>
                      </td>

                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedApp(app)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
                            title="View Full Application"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete application ${app.applicationId}?`)) {
                                deleteFashionApplication(app.id);
                                showFlash(`Deleted application ${app.applicationId}`);
                              }
                            }}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredApps.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-xs">
                No fashion designing applications match the selected filter criteria.
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          SUB-TAB 2: BENEFICIARY DATABASE
          ========================================================================= */}
      {subTab === 'beneficiaries' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Established Fashion Designing Units</h3>
              <p className="text-xs text-slate-500">
                Official database of beneficiaries who have established functional workshops and boutiques.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingBen(null);
                setBenForm({
                  beneficiaryName: '',
                  applicationId: '',
                  state: 'Andhra Pradesh',
                  district: '',
                  businessName: '',
                  businessAddress: '',
                  businessCategory: 'Tailoring Boutique & Bridal Studio',
                  equipmentDetails: '2 Motorized Sewing Machines, 1 Overlock Machine',
                  establishmentDate: new Date().toISOString().split('T')[0],
                  businessStatus: 'Active',
                  contactInformation: ''
                });
                setIsBeneficiaryModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-xs transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Established Unit</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {fashionBeneficiaries.map((ben) => (
              <div key={ben.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between text-xs space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono font-bold text-rose-700">{ben.beneficiaryId}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                      {ben.businessStatus}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{ben.businessName}</h4>
                  <p className="text-xs text-rose-600 font-semibold">{ben.beneficiaryName}</p>

                  <div className="mt-2 text-slate-600 space-y-1 bg-white p-2.5 rounded-lg border border-slate-200">
                    <p><span className="font-bold">Category:</span> {ben.businessCategory}</p>
                    <p><span className="font-bold">Address:</span> {ben.businessAddress}</p>
                    <p><span className="font-bold">Equipment:</span> {ben.equipmentDetails}</p>
                    <p><span className="font-bold">Established:</span> {ben.establishmentDate}</p>
                    <p><span className="font-bold">Contact:</span> {ben.contactInformation}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-end gap-1.5">
                  <button
                    onClick={() => {
                      setEditingBen(ben);
                      setBenForm({
                        beneficiaryName: ben.beneficiaryName,
                        applicationId: ben.applicationId || '',
                        state: ben.state,
                        district: ben.district,
                        businessName: ben.businessName,
                        businessAddress: ben.businessAddress,
                        businessCategory: ben.businessCategory,
                        equipmentDetails: ben.equipmentDetails,
                        establishmentDate: ben.establishmentDate,
                        businessStatus: ben.businessStatus,
                        contactInformation: ben.contactInformation
                      });
                      setIsBeneficiaryModalOpen(true);
                    }}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete beneficiary unit ${ben.businessName}?`)) {
                        deleteFashionBeneficiary(ben.id);
                        showFlash('Beneficiary unit deleted.');
                      }
                    }}
                    className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded text-xs font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          SUB-TAB 3: ANNOUNCEMENTS
          ========================================================================= */}
      {subTab === 'announcements' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Scheme Announcements & Notifications</h3>
              <p className="text-xs text-slate-500">
                Publish circulars, batch interview dates, and equipment assistance news.
              </p>
            </div>
            <button
              onClick={() => {
                setAnnForm({
                  title: '',
                  date: new Date().toISOString().split('T')[0],
                  content: '',
                  category: 'Application Call',
                  isPublished: true
                });
                setIsAnnModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-xs transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Announcement</span>
            </button>
          </div>

          <div className="space-y-3">
            {fashionAnnouncements.map((ann) => (
              <div key={ann.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-4 text-xs">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded text-[10px]">
                      {ann.category}
                    </span>
                    <span className="text-slate-400 text-[10px]">{ann.date}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{ann.title}</h4>
                  <p className="text-slate-600 mt-1 leading-relaxed">{ann.content}</p>
                </div>

                <button
                  onClick={() => {
                    deleteFashionAnnouncement(ann.id);
                    showFlash('Announcement removed.');
                  }}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          APPLICATION DETAILS INSPECTION MODAL
          ========================================================================= */}
      {selectedApp && (
        <div className="fixed inset-0 z-60 bg-black/70 p-4 flex items-center justify-center backdrop-blur-xs">
          <div className="bg-white w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-sm">
                  Fashion Application Inspection: {selectedApp.applicationId}
                </h3>
                <p className="text-xs text-rose-400 font-bold">
                  {selectedApp.fullName} · {selectedApp.courseCompleted}
                </p>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              {/* Applicant Header */}
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-300">
                  <img
                    src={selectedApp.photoUrl || '/assets/aistudio/kota10_78e25dbd.jpeg'}
                    alt={selectedApp.fullName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">{selectedApp.fullName}</h4>
                  <p className="text-slate-500 text-[11px]">Institute: {selectedApp.instituteName}</p>
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-semibold text-[10px]">
                      Gender: {selectedApp.gender} ({selectedApp.age} yrs)
                    </span>
                    <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-semibold text-[10px]">
                      Cert #: {selectedApp.certificateNumber}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[10px]">
                      Completed: {selectedApp.completionYear}
                    </span>
                  </div>
                </div>
              </div>

              {/* Location & Contact Grid */}
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <span className="font-bold text-slate-500 block text-[10px] uppercase">Mobile:</span>
                  <span className="font-semibold text-slate-900">{selectedApp.mobile}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-500 block text-[10px] uppercase">WhatsApp:</span>
                  <span className="font-semibold text-slate-900">{selectedApp.whatsapp}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-500 block text-[10px] uppercase">Email:</span>
                  <span className="font-semibold text-slate-900">{selectedApp.email}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-500 block text-[10px] uppercase">Location:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedApp.villageTown}, {selectedApp.mandalTaluk}, {selectedApp.district}, {selectedApp.state}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="font-bold text-slate-500 block text-[10px] uppercase">Skills:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedApp.skills.map((s, i) => (
                      <span key={i} className="px-2 py-0.5 bg-rose-50 text-rose-700 rounded font-bold text-[10px]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Financial & Resource Assessment */}
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-1.5">
                <div>
                  <span className="font-bold text-amber-900">Financial Background: </span>
                  <span className="text-slate-900">{selectedApp.financialBackground}</span>
                </div>
                <div>
                  <span className="font-bold text-amber-900">Preferred Location: </span>
                  <span className="text-slate-900">{selectedApp.preferredLocation}</span>
                </div>
                <div>
                  <span className="font-bold text-amber-900">Workspace Available: </span>
                  <span className="font-semibold">{selectedApp.hasWorkspace ? 'Yes' : 'No'}</span>
                  <span className="font-bold text-amber-900 ml-4">Sewing Machines: </span>
                  <span className="font-semibold">{selectedApp.hasSewingMachines ? 'Yes' : 'No'}</span>
                </div>
                {selectedApp.previousExperience && (
                  <div>
                    <span className="font-bold text-amber-900">Previous Experience: </span>
                    <span className="text-slate-800">{selectedApp.previousExperience}</span>
                  </div>
                )}
              </div>

              {/* Administrative Updates */}
              <div className="p-4 bg-slate-900 text-white rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs">Update Status:</span>
                  <select
                    value={selectedApp.status}
                    onChange={(e) => {
                      const newStatus = e.target.value as FashionApplicationStatus;
                      updateFashionAppStatus(selectedApp.id, newStatus);
                      setSelectedApp({ ...selectedApp, status: newStatus });
                      showFlash(`Updated status to "${newStatus}"`);
                    }}
                    className="bg-slate-800 text-amber-400 font-bold px-3 py-1.5 rounded-lg border border-slate-700 text-xs cursor-pointer"
                  >
                    <option value="New Application">1. New Application</option>
                    <option value="Under Verification">2. Under Verification</option>
                    <option value="Certificate Verification">3. Certificate Verification</option>
                    <option value="Eligible">4. Eligible</option>
                    <option value="Approved">5. Approved</option>
                    <option value="Pending">6. Pending</option>
                    <option value="Self-Employment Planning">7. Self-Employment Planning</option>
                    <option value="Business Establishment">8. Business Establishment</option>
                    <option value="Completed">9. Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Record Self-Employment Support Provided:
                  </label>
                  <input
                    type="text"
                    value={selectedApp.supportProvided || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateFashionAppStatus(selectedApp.id, selectedApp.status, selectedApp.adminNotes, val);
                      setSelectedApp({ ...selectedApp, supportProvided: val });
                    }}
                    placeholder="e.g. Allocated motorized industrial machine + 3-month boutique mentoring"
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/${selectedApp.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Greetings ${selectedApp.fullName}, regarding your KOTA FASHION DESIGNING application (${selectedApp.applicationId}).`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`tel:${selectedApp.mobile}`}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </a>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          ADD / EDIT BENEFICIARY MODAL
          ========================================================================= */}
      {isBeneficiaryModalOpen && (
        <div className="fixed inset-0 z-60 bg-black/70 p-4 flex items-center justify-center backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-6 text-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingBen ? 'Edit Beneficiary Unit' : 'Register Established Beneficiary Unit'}
              </h3>
              <button onClick={() => setIsBeneficiaryModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Beneficiary Name</label>
                <input
                  type="text"
                  value={benForm.beneficiaryName}
                  onChange={(e) => setBenForm({ ...benForm, beneficiaryName: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Business Name</label>
                <input
                  type="text"
                  value={benForm.businessName}
                  onChange={(e) => setBenForm({ ...benForm, businessName: e.target.value })}
                  placeholder="e.g. Sujatha Designer Boutique"
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">State</label>
                  <select
                    value={benForm.state}
                    onChange={(e) => setBenForm({ ...benForm, state: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {INDIAN_STATES.map((s) => (
                      <option key={s.code} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">District</label>
                  <input
                    type="text"
                    value={benForm.district}
                    onChange={(e) => setBenForm({ ...benForm, district: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Business Address</label>
                <input
                  type="text"
                  value={benForm.businessAddress}
                  onChange={(e) => setBenForm({ ...benForm, businessAddress: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Equipment Details</label>
                <input
                  type="text"
                  value={benForm.equipmentDetails}
                  onChange={(e) => setBenForm({ ...benForm, equipmentDetails: e.target.value })}
                  placeholder="e.g. 2 Motorized Sewing Machines, 1 Overlock Machine"
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Establishment Date</label>
                  <input
                    type="date"
                    value={benForm.establishmentDate}
                    onChange={(e) => setBenForm({ ...benForm, establishmentDate: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={benForm.businessStatus}
                    onChange={(e) => setBenForm({ ...benForm, businessStatus: e.target.value as any })}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Planning">Planning</option>
                    <option value="Scaling">Scaling</option>
                    <option value="Under Support">Under Support</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsBeneficiaryModalOpen(false)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!benForm.beneficiaryName || !benForm.businessName) {
                    alert('Please enter beneficiary and business name.');
                    return;
                  }
                  if (editingBen) {
                    updateFashionBeneficiary(editingBen.id, benForm);
                    showFlash('Beneficiary unit updated.');
                  } else {
                    addFashionBeneficiary(benForm);
                    showFlash('New beneficiary unit registered.');
                  }
                  setIsBeneficiaryModalOpen(false);
                }}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold"
              >
                Save Unit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          ADD ANNOUNCEMENT MODAL
          ========================================================================= */}
      {isAnnModalOpen && (
        <div className="fixed inset-0 z-60 bg-black/70 p-4 flex items-center justify-center backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-6 text-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-sm">Create Announcement</h3>
              <button onClick={() => setIsAnnModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  value={annForm.title}
                  onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Content / Circular</label>
                <textarea
                  rows={4}
                  value={annForm.content}
                  onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAnnModalOpen(false)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!annForm.title) {
                    alert('Please enter announcement title.');
                    return;
                  }
                  addFashionAnnouncement(annForm);
                  showFlash('Announcement published.');
                  setIsAnnModalOpen(false);
                }}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold"
              >
                Publish Announcement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
