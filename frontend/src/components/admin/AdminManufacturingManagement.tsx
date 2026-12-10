import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  MfgRegistrationCategory,
  MfgRegistrationStatus,
  MfgApplication,
  MfgProductCategory,
  MfgProduct,
  MfgTeamMember,
  MfgLocationCenter,
  MfgEnquiry
} from '../../types';
import { INDIAN_STATES } from '../../data/indianStates';
import {
  Factory,
  Package,
  Users,
  MapPin,
  FileText,
  Phone,
  Mail,
  Search,
  Filter,
  CheckCircle,
  Clock,
  X,
  Eye,
  Plus,
  Trash2,
  Edit,
  Download,
  MessageCircle,
  ExternalLink,
  ShieldCheck,
  Camera,
  Layers,
  Sparkles,
  Save,
  Building2,
  Briefcase,
  AlertCircle
} from 'lucide-react';

const CATEGORY_LABELS: Record<MfgRegistrationCategory, string> = {
  entrepreneur: '🏭 Manufacturing Unit Entrepreneur',
  employment: '💼 Manufacturing Employment',
  skilled_worker: '🔧 Skilled Worker',
  technical_staff: '⚙️ Technical Staff',
  marketing_partner: '📈 Marketing Partner'
};

const STATUS_COLORS: Record<MfgRegistrationStatus, string> = {
  'New Application': 'bg-blue-100 text-blue-800 border-blue-300',
  'Under Review': 'bg-amber-100 text-amber-800 border-amber-300',
  'Shortlisted': 'bg-purple-100 text-purple-800 border-purple-300',
  'Approved': 'bg-emerald-100 text-emerald-800 border-emerald-300',
  'In Training': 'bg-indigo-100 text-indigo-800 border-indigo-300',
  'Centre Allocated': 'bg-teal-100 text-teal-800 border-teal-300',
  'Rejected': 'bg-rose-100 text-rose-800 border-rose-300'
};

export const AdminManufacturingManagement: React.FC = () => {
  const {
    mfgCategories,
    mfgProducts,
    mfgMDProfile,
    mfgTeam,
    mfgLocations,
    mfgApplications,
    mfgEnquiries,
    updateMfgAppStatus,
    deleteMfgApplication,
    updateMfgEnquiryStatus,
    deleteMfgEnquiry,
    updateMfgMDProfile,
    addMfgCategory,
    updateMfgCategory,
    deleteMfgCategory,
    addMfgProduct,
    updateMfgProduct,
    deleteMfgProduct,
    addMfgTeamMember,
    updateMfgTeamMember,
    deleteMfgTeamMember,
    addMfgLocation,
    updateMfgLocation,
    deleteMfgLocation
  } = useApp();

  // Active sub-tab
  const [subTab, setSubTab] = useState<'applications' | 'md_profile' | 'products' | 'enquiries' | 'team' | 'locations'>('applications');

  // Search & Filters for Applications
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [stateFilter, setStateFilter] = useState<string>('all');

  // Selected Application for Details Modal
  const [selectedApp, setSelectedApp] = useState<MfgApplication | null>(null);

  // Success Flash
  const [flashMsg, setFlashMsg] = useState<string | null>(null);
  const showFlash = (msg: string) => {
    setFlashMsg(msg);
    setTimeout(() => setFlashMsg(null), 3500);
  };

  // MD Profile Form State
  const [mdForm, setMdForm] = useState(mfgMDProfile);

  // New Category Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MfgProductCategory | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    teluguName: '',
    icon: '📦',
    description: '',
    isPublished: true
  });

  // New Product Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<MfgProduct | null>(null);
  const [productForm, setProductForm] = useState({
    categoryId: mfgCategories[0]?.id || '',
    name: '',
    specifications: '',
    packagingSize: '',
    estimatedCost: '',
    description: '',
    isPublished: true
  });

  // New Team Member Modal State
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [editingTeamMember, setEditingTeamMember] = useState<MfgTeamMember | null>(null);
  const [teamForm, setTeamForm] = useState<{
    fullName: string;
    designation: string;
    state: string;
    district: string;
    profileDescription: string;
    phone: string;
    email: string;
    photoUrl: string;
    status: 'approved' | 'pending' | 'draft';
  }>({
    fullName: '',
    designation: '',
    state: 'Andhra Pradesh',
    district: '',
    profileDescription: '',
    phone: '',
    email: '',
    photoUrl: '/assets/aistudio/kota_logo_ef0d095a.jpeg',
    status: 'approved'
  });

  // New Location Center Modal State
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<MfgLocationCenter | null>(null);
  const [locationForm, setLocationForm] = useState<{
    centerName: string;
    state: string;
    district: string;
    mandalBlock: string;
    village: string;
    capacity: string;
    operationalStatus: 'active' | 'under_construction' | 'proposed';
    productsManufactured: string;
    inChargeName: string;
    contactPhone: string;
  }>({
    centerName: '',
    state: 'Andhra Pradesh',
    district: '',
    mandalBlock: '',
    village: '',
    capacity: '10,000 units / month',
    operationalStatus: 'active',
    productsManufactured: 'Food Products, Soaps & Detergents',
    inChargeName: '',
    contactPhone: ''
  });

  // Filtered Applications
  const filteredApps = mfgApplications.filter((app) => {
    const matchCat = categoryFilter === 'all' || app.category === categoryFilter;
    const matchStat = statusFilter === 'all' || app.status === statusFilter;
    const matchSt = stateFilter === 'all' || app.state === stateFilter;
    const matchSearch =
      searchQuery.trim() === '' ||
      app.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicationId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.mobile.includes(searchQuery) ||
      app.district.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchStat && matchSt && matchSearch;
  });

  // Export CSV of Applications
  const handleExportCSV = () => {
    if (mfgApplications.length === 0) {
      alert('No applications to export.');
      return;
    }

    const headers = [
      'Application ID',
      'Category',
      'Applicant Name',
      'Guardian Name',
      'DOB',
      'Gender',
      'Mobile',
      'WhatsApp',
      'Email',
      'State',
      'District',
      'Mandal/Block',
      'Village/Town',
      'Address',
      'Qualification',
      'Experience',
      'Preferred Product',
      'Investment Capacity',
      'Status',
      'Assigned Center',
      'Applied Date'
    ];

    const rows = mfgApplications.map((app) => [
      `"${app.applicationId}"`,
      `"${CATEGORY_LABELS[app.category] || app.category}"`,
      `"${app.applicantName}"`,
      `"${app.guardianName}"`,
      `"${app.dateOfBirth}"`,
      `"${app.gender}"`,
      `"${app.mobile}"`,
      `"${app.whatsapp}"`,
      `"${app.email}"`,
      `"${app.state}"`,
      `"${app.district}"`,
      `"${app.mandalBlock}"`,
      `"${app.villageTown}"`,
      `"${(app.address || '').replace(/"/g, '""')}"`,
      `"${app.qualification}"`,
      `"${app.experienceYears}"`,
      `"${app.preferredProductCategory}"`,
      `"${app.investmentCapacity || 'N/A'}"`,
      `"${app.status}"`,
      `"${app.assignedCenter || 'Unassigned'}"`,
      `"${app.appliedAt}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Kota_Manufacturing_Applications_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showFlash('Applications exported to CSV successfully!');
  };

  // Save MD Profile changes
  const handleSaveMDProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateMfgMDProfile(mdForm);
    showFlash('MD Profile and Project Content updated successfully!');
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
            <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center p-1.5 shrink-0">
              <img
                src="/assets/aistudio/kota-5_79651f4c.jpeg"
                alt="Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 px-2 py-0.5 rounded">
                  NEW PROJECT MODULE
                </span>
                <span className="text-xs text-slate-400">Position: Between Medical Research & Nava Nidhi</span>
              </div>
              <h2 className="text-lg font-black font-serif-title text-white mt-0.5">
                KOTA MANUFACTURING UNITS – Administrative Management System
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Sub-Tabs Selector */}
        <div className="flex items-center gap-1 overflow-x-auto pt-3 scrollbar-none text-xs">
          {[
            { id: 'applications', label: `📋 Registrations (${mfgApplications.length})` },
            { id: 'md_profile', label: '👤 MD Profile & Message' },
            { id: 'products', label: `📦 Products & Categories (${mfgCategories.length})` },
            { id: 'enquiries', label: `💼 Commercial Enquiries (${mfgEnquiries.length})` },
            { id: 'team', label: `👥 Our Team (${mfgTeam.length})` },
            { id: 'locations', label: `📍 State Centers (${mfgLocations.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition cursor-pointer ${
                subTab === tab.id
                  ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* =========================================================================
          SUB-TAB 1: REGISTRATIONS & APPLICATIONS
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
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Category Filter */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-xs p-1.5 border border-slate-300 rounded-lg bg-white"
              >
                <option value="all">All 5 Categories</option>
                <option value="entrepreneur">1. Entrepreneur</option>
                <option value="employment">2. Employment</option>
                <option value="skilled_worker">3. Skilled Worker</option>
                <option value="technical_staff">4. Technical Staff</option>
                <option value="marketing_partner">5. Marketing Partner</option>
              </select>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs p-1.5 border border-slate-300 rounded-lg bg-white"
              >
                <option value="all">All 7 Statuses</option>
                <option value="New Application">New Application</option>
                <option value="Under Review">Under Review</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Approved">Approved</option>
                <option value="In Training">In Training</option>
                <option value="Centre Allocated">Centre Allocated</option>
                <option value="Rejected">Rejected</option>
              </select>

              {/* State Filter */}
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="text-xs p-1.5 border border-slate-300 rounded-lg bg-white"
              >
                <option value="all">All States</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s.code} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="text-xs text-slate-500 font-medium">
              Showing <span className="font-bold text-slate-900">{filteredApps.length}</span> of {mfgApplications.length}
            </div>
          </div>

          {/* Applications Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-3">Ref ID & Applied</th>
                    <th className="p-3">Applicant Name</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Location</th>
                    <th className="p-3">Product / Capacity</th>
                    <th className="p-3">Current Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApps.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3">
                        <span className="font-mono font-bold text-blue-700 block">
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
                        <div className="font-bold text-slate-900">{app.applicantName}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <span>📱 {app.mobile}</span>
                          {app.whatsapp && (
                            <a
                              href={`https://wa.me/${app.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Greetings ${app.applicantName}, regarding your application ${app.applicationId} for KOTA MANUFACTURING UNITS.`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-emerald-600 hover:text-emerald-700"
                              title="Chat on WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5 inline" />
                            </a>
                          )}
                        </div>
                      </td>

                      <td className="p-3">
                        <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-800">
                          {CATEGORY_LABELS[app.category]}
                        </span>
                      </td>

                      <td className="p-3">
                        <div className="font-medium text-slate-800">{app.district}, {app.state}</div>
                        <div className="text-[10px] text-slate-400">{app.mandalBlock} · {app.villageTown}</div>
                      </td>

                      <td className="p-3">
                        <div className="font-medium text-slate-800 truncate max-w-[150px]">
                          {app.preferredProductCategory}
                        </div>
                        {app.investmentCapacity && (
                          <div className="text-[10px] text-amber-600 font-bold">
                            Cap: {app.investmentCapacity}
                          </div>
                        )}
                      </td>

                      <td className="p-3">
                        <select
                          value={app.status}
                          onChange={(e) => {
                            const newStatus = e.target.value as MfgRegistrationStatus;
                            updateMfgAppStatus(app.id, newStatus);
                            showFlash(`Status updated to "${newStatus}" for ${app.applicationId}`);
                          }}
                          className={`text-xs px-2 py-1 rounded-lg font-bold border cursor-pointer ${
                            STATUS_COLORS[app.status]
                          }`}
                        >
                          <option value="New Application">New Application</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Approved">Approved</option>
                          <option value="In Training">In Training</option>
                          <option value="Centre Allocated">Centre Allocated</option>
                          <option value="Rejected">Rejected</option>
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
                                deleteMfgApplication(app.id);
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
                No manufacturing applications match the selected filter criteria.
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          SUB-TAB 2: MD PROFILE & CONTENT EDITOR
          ========================================================================= */}
      {subTab === 'md_profile' && (
        <form onSubmit={handleSaveMDProfile} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-base font-serif-title">
                Managing Director Profile & Official Project Message
              </h3>
              <p className="text-xs text-slate-500">
                Update leadership details, founder's message, project background and responsibilities.
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Publish Updates</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left: MD Photograph */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">MD Photograph</label>
              <div className="w-full aspect-4/5 rounded-2xl overflow-hidden bg-slate-900 border-2 border-amber-400 p-1 relative shadow-md">
                <img
                  src={mdForm.photograph || '/assets/aistudio/kota_logo_ef0d095a.jpeg'}
                  alt={mdForm.name}
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Replace Photo (Upload image):
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        if (typeof reader.result === 'string') {
                          setMdForm({ ...mdForm, photograph: reader.result });
                          showFlash('MD photo loaded for publishing.');
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700"
                />
              </div>
            </div>

            {/* Right: Text Fields */}
            <div className="md:col-span-2 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Founder / MD Name</label>
                  <input
                    type="text"
                    value={mdForm.name}
                    onChange={(e) => setMdForm({ ...mdForm, name: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Official Designation</label>
                  <input
                    type="text"
                    value={mdForm.designation}
                    onChange={(e) => setMdForm({ ...mdForm, designation: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Section Heading</label>
                <input
                  type="text"
                  value={mdForm.heading}
                  onChange={(e) => setMdForm({ ...mdForm, heading: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Verbatim Project Introduction</label>
                <textarea
                  rows={4}
                  value={mdForm.introduction}
                  onChange={(e) => setMdForm({ ...mdForm, introduction: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg leading-relaxed"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Managing Director's Vision & Message</label>
                <textarea
                  rows={4}
                  value={mdForm.message}
                  onChange={(e) => setMdForm({ ...mdForm, message: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg leading-relaxed"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Additional Project Mandate</label>
                <textarea
                  rows={2}
                  value={mdForm.additionalInfo}
                  onChange={(e) => setMdForm({ ...mdForm, additionalInfo: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </div>
        </form>
      )}

      {/* =========================================================================
          SUB-TAB 3: PRODUCTS & CATEGORIES
          ========================================================================= */}
      {subTab === 'products' && (
        <div className="space-y-6">
          {/* Categories Manager */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Product Categories (10 Categories Initial)</h3>
                <p className="text-xs text-slate-500">
                  Allow main admin to add, edit, toggle publish status, and manage catalog groups.
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingCategory(null);
                  setCategoryForm({ name: '', teluguName: '', icon: '📦', description: '', isPublished: true });
                  setIsCategoryModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xs transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Category</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {mfgCategories.map((cat) => (
                <div key={cat.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className="text-2xl">{cat.icon}</span>
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">{cat.name}</h4>
                      {cat.teluguName && (
                        <p className="text-[10px] text-amber-700 font-semibold">{cat.teluguName}</p>
                      )}
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{cat.description}</p>
                      <span className={`inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded font-bold ${
                        cat.isPublished ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {cat.isPublished ? 'Published' : 'Hidden'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        setEditingCategory(cat);
                        setCategoryForm({
                          name: cat.name,
                          teluguName: cat.teluguName || '',
                          icon: cat.icon,
                          description: cat.description,
                          isPublished: cat.isPublished
                        });
                        setIsCategoryModalOpen(true);
                      }}
                      className="p-1 text-slate-500 hover:text-blue-600 rounded"
                      title="Edit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete category "${cat.name}"?`)) {
                          deleteMfgCategory(cat.id);
                          showFlash(`Category deleted: ${cat.name}`);
                        }
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Individual Products Manager */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Individual Manufactured Products ({mfgProducts.length})</h3>
                <p className="text-xs text-slate-500">
                  Manage specifications, packaging sizes, estimated prices, and bulk supply triggers.
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setProductForm({
                    categoryId: mfgCategories[0]?.id || '',
                    name: '',
                    specifications: '',
                    packagingSize: '',
                    estimatedCost: '',
                    description: '',
                    isPublished: true
                  });
                  setIsProductModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xs transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {mfgProducts.map((p) => {
                const category = mfgCategories.find((c) => c.id === p.categoryId);
                return (
                  <div key={p.id} className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                          {category?.name || 'Category'}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                          p.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {p.isPublished ? 'Active' : 'Draft'}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-xs mt-1">{p.name}</h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{p.description}</p>
                      
                      <div className="mt-2 text-[10px] text-slate-600 space-y-0.5 bg-slate-50 p-2 rounded-lg">
                        <div><span className="font-bold">Pack:</span> {p.packagingSize}</div>
                        <div><span className="font-bold">Cost:</span> {p.estimatedCost}</div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => {
                          setEditingProduct(p);
                          setProductForm({
                            categoryId: p.categoryId,
                            name: p.name,
                            specifications: p.specifications,
                            packagingSize: p.packagingSize,
                            estimatedCost: p.estimatedCost,
                            description: p.description,
                            isPublished: p.isPublished
                          });
                          setIsProductModalOpen(true);
                        }}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete product "${p.name}"?`)) {
                            deleteMfgProduct(p.id);
                            showFlash(`Product deleted: ${p.name}`);
                          }
                        }}
                        className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded text-xs font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SUB-TAB 4: COMMERCIAL ENQUIRIES
          ========================================================================= */}
      {subTab === 'enquiries' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Wholesale, Retail & Mini Store Supply Enquiries</h3>
              <p className="text-xs text-slate-500">
                Direct trade requests from distributors, commercial buyers, and Kota Mini Departmental Stores.
              </p>
            </div>
            <span className="text-xs font-mono font-bold bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full">
              {mfgEnquiries.length} Enquiries
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-3">Type & Date</th>
                  <th className="p-3">Name / Organization</th>
                  <th className="p-3">Contact</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Product Interest & Message</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mfgEnquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-3">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-800">
                        {enq.type.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {new Date(enq.submittedAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short'
                        })}
                      </span>
                    </td>

                    <td className="p-3">
                      <div className="font-bold text-slate-900">{enq.name}</div>
                      {enq.organization && (
                        <div className="text-[11px] text-slate-500">{enq.organization}</div>
                      )}
                    </td>

                    <td className="p-3">
                      <div className="font-semibold text-slate-800">{enq.mobile}</div>
                      {enq.email && <div className="text-[11px] text-slate-400">{enq.email}</div>}
                    </td>

                    <td className="p-3">
                      <div className="font-medium text-slate-700">{enq.district}, {enq.state}</div>
                    </td>

                    <td className="p-3 max-w-xs">
                      <div className="font-bold text-blue-700">{enq.productInterest}</div>
                      <div className="text-[11px] text-slate-600 line-clamp-2">{enq.message}</div>
                    </td>

                    <td className="p-3">
                      <select
                        value={enq.status}
                        onChange={(e) => {
                          updateMfgEnquiryStatus(enq.id, e.target.value as any);
                          showFlash(`Enquiry status changed to ${e.target.value}`);
                        }}
                        className={`text-xs px-2 py-1 rounded font-bold border cursor-pointer ${
                          enq.status === 'new'
                            ? 'bg-blue-50 text-blue-700 border-blue-300'
                            : enq.status === 'contacted'
                            ? 'bg-amber-50 text-amber-700 border-amber-300'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        }`}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </td>

                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={`https://wa.me/${enq.mobile.replace(/\D/g, '')}?text=${encodeURIComponent(`Greetings ${enq.name}, regarding your trade enquiry for KOTA MANUFACTURING UNITS.`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500"
                          title="WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                        <button
                          onClick={() => {
                            if (confirm('Delete this enquiry?')) {
                              deleteMfgEnquiry(enq.id);
                              showFlash('Enquiry deleted.');
                            }
                          }}
                          className="p-1.5 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100"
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

          {mfgEnquiries.length === 0 && (
            <div className="p-8 text-center text-slate-500 text-xs">
              No commercial enquiries recorded yet.
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          SUB-TAB 5: OUR TEAM PROFILES
          ========================================================================= */}
      {subTab === 'team' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Our Team Members & State Representatives</h3>
              <p className="text-xs text-slate-500">
                Display team members with photo, designation, state, and verified role.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingTeamMember(null);
                setTeamForm({
                  fullName: '',
                  designation: '',
                  state: 'Andhra Pradesh',
                  district: '',
                  profileDescription: '',
                  phone: '',
                  email: '',
                  photoUrl: '/assets/aistudio/kota_logo_ef0d095a.jpeg',
                  status: 'approved'
                });
                setIsTeamModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xs transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Team Member</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mfgTeam.map((mem) => (
              <div key={mem.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 shrink-0">
                  <img src={mem.photoUrl} alt={mem.fullName} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0 text-xs">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 truncate">{mem.fullName}</h4>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                      {mem.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-blue-700 font-semibold">{mem.designation}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{mem.district}, {mem.state}</p>
                  <p className="text-[11px] text-slate-600 line-clamp-2 mt-1">{mem.profileDescription}</p>

                  <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-end gap-1.5">
                    <button
                      onClick={() => {
                        setEditingTeamMember(mem);
                        setTeamForm({
                          fullName: mem.fullName,
                          designation: mem.designation,
                          state: mem.state,
                          district: mem.district,
                          profileDescription: mem.profileDescription,
                          phone: mem.phone || '',
                          email: mem.email || '',
                          photoUrl: mem.photoUrl,
                          status: mem.status
                        });
                        setIsTeamModalOpen(true);
                      }}
                      className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete team member ${mem.fullName}?`)) {
                          deleteMfgTeamMember(mem.id);
                          showFlash(`Team member deleted: ${mem.fullName}`);
                        }
                      }}
                      className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded text-[11px] font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          SUB-TAB 6: STATE MANUFACTURING CENTERS
          ========================================================================= */}
      {subTab === 'locations' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">State & District Manufacturing Centers</h3>
              <p className="text-xs text-slate-500">
                Hierarchical directory: India → State → District → Mandal/Block → Village.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingLocation(null);
                setLocationForm({
                  centerName: '',
                  state: 'Andhra Pradesh',
                  district: '',
                  mandalBlock: '',
                  village: '',
                  capacity: '10,000 units / month',
                  operationalStatus: 'active',
                  productsManufactured: 'Food Products, Soaps & Detergents',
                  inChargeName: '',
                  contactPhone: ''
                });
                setIsLocationModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xs transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Manufacturing Center</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mfgLocations.map((loc) => (
              <div key={loc.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between text-xs">
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 text-sm">{loc.centerName}</h4>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      loc.operationalStatus === 'active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : loc.operationalStatus === 'under_construction'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {loc.operationalStatus.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="mt-1 text-slate-600 space-y-0.5">
                    <p><span className="font-bold">Hierarchy:</span> {loc.village}, {loc.mandalBlock}, {loc.district}, {loc.state}</p>
                    <p><span className="font-bold">Capacity:</span> {loc.capacity}</p>
                    <p><span className="font-bold">Products:</span> {loc.productsManufactured.join(', ')}</p>
                    <p><span className="font-bold">In-Charge:</span> {loc.inChargeName} ({loc.contactPhone})</p>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-end gap-1.5">
                  <button
                    onClick={() => {
                      setEditingLocation(loc);
                      setLocationForm({
                        centerName: loc.centerName,
                        state: loc.state,
                        district: loc.district,
                        mandalBlock: loc.mandalBlock,
                        village: loc.village,
                        capacity: loc.capacity,
                        operationalStatus: loc.operationalStatus,
                        productsManufactured: loc.productsManufactured.join(', '),
                        inChargeName: loc.inChargeName,
                        contactPhone: loc.contactPhone
                      });
                      setIsLocationModalOpen(true);
                    }}
                    className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete center ${loc.centerName}?`)) {
                        deleteMfgLocation(loc.id);
                        showFlash(`Center deleted: ${loc.centerName}`);
                      }
                    }}
                    className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded text-[11px] font-semibold"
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
          APPLICATION DETAILS MODAL
          ========================================================================= */}
      {selectedApp && (
        <div className="fixed inset-0 z-60 bg-black/70 p-4 flex items-center justify-center backdrop-blur-xs">
          <div className="bg-white w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-sm">
                  Manufacturing Application: {selectedApp.applicationId}
                </h3>
                <p className="text-xs text-amber-400 font-bold">
                  {CATEGORY_LABELS[selectedApp.category]}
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
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                  <img
                    src={selectedApp.photoUrl || '/assets/aistudio/kota_logo_ef0d095a.jpeg'}
                    alt={selectedApp.applicantName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">{selectedApp.applicantName}</h4>
                  <p className="text-slate-500 text-[11px]">Guardian: {selectedApp.guardianName}</p>
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-semibold text-[10px]">
                      DOB: {selectedApp.dateOfBirth}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[10px]">
                      Gender: {selectedApp.gender}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-semibold text-[10px]">
                      Edu: {selectedApp.qualification}
                    </span>
                  </div>
                </div>
              </div>

              {/* Contact & Location Grid */}
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <span className="font-bold text-slate-500 block text-[10px] uppercase">Mobile Number:</span>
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
                  <span className="font-bold text-slate-500 block text-[10px] uppercase">Hierarchy:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedApp.villageTown}, {selectedApp.mandalBlock}, {selectedApp.district}, {selectedApp.state}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="font-bold text-slate-500 block text-[10px] uppercase">Full Address:</span>
                  <span className="text-slate-800">{selectedApp.address}</span>
                </div>
              </div>

              {/* Manufacturing Details */}
              <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200 space-y-1.5">
                <div>
                  <span className="font-bold text-amber-900">Preferred Product Line: </span>
                  <span className="font-semibold text-slate-900">{selectedApp.preferredProductCategory}</span>
                </div>
                {selectedApp.investmentCapacity && (
                  <div>
                    <span className="font-bold text-amber-900">Investment Capacity: </span>
                    <span className="font-semibold text-slate-900">{selectedApp.investmentCapacity}</span>
                  </div>
                )}
                {selectedApp.proposedLandBuilding && (
                  <div>
                    <span className="font-bold text-amber-900">Proposed Land / Shed: </span>
                    <span className="font-semibold text-slate-900">{selectedApp.proposedLandBuilding}</span>
                  </div>
                )}
                {selectedApp.technicalSkills && (
                  <div>
                    <span className="font-bold text-amber-900">Technical Skills / Experience: </span>
                    <span className="font-semibold text-slate-900">{selectedApp.technicalSkills}</span>
                  </div>
                )}
              </div>

              {/* Status Update Control */}
              <div className="p-4 bg-slate-900 text-white rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs">Update Application Status:</span>
                  <select
                    value={selectedApp.status}
                    onChange={(e) => {
                      const newStatus = e.target.value as MfgRegistrationStatus;
                      updateMfgAppStatus(selectedApp.id, newStatus);
                      setSelectedApp({ ...selectedApp, status: newStatus });
                      showFlash(`Updated ${selectedApp.applicationId} status to "${newStatus}"`);
                    }}
                    className="bg-slate-800 text-amber-400 font-bold px-3 py-1.5 rounded-lg border border-slate-700 text-xs cursor-pointer"
                  >
                    <option value="New Application">New Application</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Approved">Approved</option>
                    <option value="In Training">In Training</option>
                    <option value="Centre Allocated">Centre Allocated</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/${selectedApp.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Greetings ${selectedApp.applicantName}, this is regarding your KOTA MANUFACTURING UNITS application (ID: ${selectedApp.applicationId}).`)}`}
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
          ADD / EDIT CATEGORY MODAL
          ========================================================================= */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-60 bg-black/70 p-4 flex items-center justify-center backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-6 text-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingCategory ? 'Edit Product Category' : 'Add New Category'}
              </h3>
              <button onClick={() => setIsCategoryModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Category Name (English)</label>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  placeholder="e.g. Food Products"
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Category Name (Telugu)</label>
                <input
                  type="text"
                  value={categoryForm.teluguName}
                  onChange={(e) => setCategoryForm({ ...categoryForm, teluguName: e.target.value })}
                  placeholder="e.g. ఆహార ఉత్పత్తులు"
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Icon (Emoji or Symbol)</label>
                <input
                  type="text"
                  value={categoryForm.icon}
                  onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={categoryForm.isPublished}
                  onChange={(e) => setCategoryForm({ ...categoryForm, isPublished: e.target.checked })}
                  className="rounded text-blue-600"
                />
                <span>Publish in Website Menu and Catalog</span>
              </label>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!categoryForm.name) {
                    alert('Please enter a category name.');
                    return;
                  }
                  if (editingCategory) {
                    updateMfgCategory(editingCategory.id, categoryForm);
                    showFlash('Category updated.');
                  } else {
                    addMfgCategory({
                      ...categoryForm,
                      order: mfgCategories.length + 1
                    });
                    showFlash('New category created.');
                  }
                  setIsCategoryModalOpen(false);
                }}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold"
              >
                Save Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          ADD / EDIT PRODUCT MODAL
          ========================================================================= */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-60 bg-black/70 p-4 flex items-center justify-center backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-6 text-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingProduct ? 'Edit Manufactured Product' : 'Add New Product'}
              </h3>
              <button onClick={() => setIsProductModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={productForm.categoryId}
                  onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                >
                  {mfgCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Product Name</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="e.g. Traditional Spices & Masala Powder"
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Packaging Size</label>
                  <input
                    type="text"
                    value={productForm.packagingSize}
                    onChange={(e) => setProductForm({ ...productForm, packagingSize: e.target.value })}
                    placeholder="100g, 250g, 1kg"
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Estimated Cost / Unit</label>
                  <input
                    type="text"
                    value={productForm.estimatedCost}
                    onChange={(e) => setProductForm({ ...productForm, estimatedCost: e.target.value })}
                    placeholder="₹25 - ₹120"
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Specifications</label>
                <input
                  type="text"
                  value={productForm.specifications}
                  onChange={(e) => setProductForm({ ...productForm, specifications: e.target.value })}
                  placeholder="FSSAI Standard / Grade A / Automated Packing"
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={productForm.isPublished}
                  onChange={(e) => setProductForm({ ...productForm, isPublished: e.target.checked })}
                  className="rounded text-blue-600"
                />
                <span>Active and Visible in Public Catalog</span>
              </label>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!productForm.name) {
                    alert('Please enter a product name.');
                    return;
                  }
                  if (editingProduct) {
                    updateMfgProduct(editingProduct.id, productForm);
                    showFlash('Product updated.');
                  } else {
                    addMfgProduct(productForm);
                    showFlash('New product added.');
                  }
                  setIsProductModalOpen(false);
                }}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold"
              >
                Save Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          ADD / EDIT TEAM MEMBER MODAL
          ========================================================================= */}
      {isTeamModalOpen && (
        <div className="fixed inset-0 z-60 bg-black/70 p-4 flex items-center justify-center backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-6 text-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingTeamMember ? 'Edit Team Profile' : 'Add Team Member'}
              </h3>
              <button onClick={() => setIsTeamModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={teamForm.fullName}
                  onChange={(e) => setTeamForm({ ...teamForm, fullName: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Designation</label>
                <input
                  type="text"
                  value={teamForm.designation}
                  onChange={(e) => setTeamForm({ ...teamForm, designation: e.target.value })}
                  placeholder="State Manufacturing Director / Technical Head"
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">State</label>
                  <select
                    value={teamForm.state}
                    onChange={(e) => setTeamForm({ ...teamForm, state: e.target.value })}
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
                    value={teamForm.district}
                    onChange={(e) => setTeamForm({ ...teamForm, district: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Profile Summary</label>
                <textarea
                  rows={2}
                  value={teamForm.profileDescription}
                  onChange={(e) => setTeamForm({ ...teamForm, profileDescription: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsTeamModalOpen(false)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!teamForm.fullName) {
                    alert('Please enter a name.');
                    return;
                  }
                  if (editingTeamMember) {
                    updateMfgTeamMember(editingTeamMember.id, teamForm);
                    showFlash('Team member updated.');
                  } else {
                    addMfgTeamMember(teamForm);
                    showFlash('New team member added.');
                  }
                  setIsTeamModalOpen(false);
                }}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold"
              >
                Save Member
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          ADD / EDIT LOCATION CENTER MODAL
          ========================================================================= */}
      {isLocationModalOpen && (
        <div className="fixed inset-0 z-60 bg-black/70 p-4 flex items-center justify-center backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-6 text-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingLocation ? 'Edit Manufacturing Center' : 'Add Manufacturing Center'}
              </h3>
              <button onClick={() => setIsLocationModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Center / Plant Name</label>
                <input
                  type="text"
                  value={locationForm.centerName}
                  onChange={(e) => setLocationForm({ ...locationForm, centerName: e.target.value })}
                  placeholder="e.g. Visakhapatnam Coastal Agro-Processing Hub"
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">State</label>
                  <select
                    value={locationForm.state}
                    onChange={(e) => setLocationForm({ ...locationForm, state: e.target.value })}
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
                    value={locationForm.district}
                    onChange={(e) => setLocationForm({ ...locationForm, district: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mandal / Taluk / Block</label>
                  <input
                    type="text"
                    value={locationForm.mandalBlock}
                    onChange={(e) => setLocationForm({ ...locationForm, mandalBlock: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Village / Town</label>
                  <input
                    type="text"
                    value={locationForm.village}
                    onChange={(e) => setLocationForm({ ...locationForm, village: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Capacity</label>
                  <input
                    type="text"
                    value={locationForm.capacity}
                    onChange={(e) => setLocationForm({ ...locationForm, capacity: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={locationForm.operationalStatus}
                    onChange={(e) => setLocationForm({ ...locationForm, operationalStatus: e.target.value as any })}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="under_construction">Under Construction</option>
                    <option value="proposed">Proposed</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsLocationModalOpen(false)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!locationForm.centerName) {
                    alert('Please enter a center name.');
                    return;
                  }
                  const payload = {
                    ...locationForm,
                    productsManufactured: locationForm.productsManufactured
                      .split(',')
                      .map((p) => p.trim())
                      .filter(Boolean)
                  };
                  if (editingLocation) {
                    updateMfgLocation(editingLocation.id, payload);
                    showFlash('Manufacturing center updated.');
                  } else {
                    addMfgLocation(payload);
                    showFlash('New manufacturing center registered.');
                  }
                  setIsLocationModalOpen(false);
                }}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold"
              >
                Save Center
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
