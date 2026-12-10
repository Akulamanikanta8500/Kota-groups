import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ManpowerApplication, ManpowerAppStatus, ManpowerVacancy } from '../../types';
import {
  Briefcase,
  Search,
  Download,
  Eye,
  CheckCircle2,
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
  Plus,
  Trash2,
  Building2,
  Sparkles
} from 'lucide-react';

const STATUS_CONFIG: Record<
  ManpowerAppStatus,
  { label: string; bg: string; text: string; border: string; icon: string }
> = {
  'New Application': {
    label: 'New Application',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    icon: '🆕'
  },
  'Under Review': {
    label: 'Under Review',
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    icon: '⏳'
  },
  'Shortlisted': {
    label: 'Shortlisted',
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-200',
    icon: '⭐'
  },
  'Interview Scheduled': {
    label: 'Interview Scheduled',
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    icon: '📅'
  },
  'Selected': {
    label: 'Selected',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    icon: '✅'
  },
  'Not Selected': {
    label: 'Not Selected',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    icon: '❌'
  },
  'On Hold': {
    label: 'On Hold',
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
    icon: '⏸️'
  }
};

const JOB_CATEGORIES_LIST = [
  'Security Guards',
  'Housekeeping Staff',
  'Carpenters',
  'Building Centering Workers',
  'Masons',
  'Electricians',
  'TV Mechanics',
  'Plumbers',
  'Welders',
  'AC Mechanics',
  'Painters',
  'Ceiling Designers',
  'Ceiling Workers',
  'Other Skilled & Unskilled Workers',
  'Degree & Postgraduate Qualified Candidates'
];

export const AdminManpowerManagement: React.FC = () => {
  const {
    manpowerApplications,
    updateManpowerAppStatus,
    deleteManpowerApplication,
    manpowerVacancies,
    addManpowerVacancy,
    updateManpowerVacancy,
    deleteManpowerVacancy,
    adminServerRole
  } = useApp();
  const isMainAdmin = adminServerRole === 'main_admin';

  // Active Sub-Tab: 'candidates' | 'vacancies'
  const [activeSubTab, setActiveSubTab] = useState<'candidates' | 'vacancies'>('candidates');

  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ManpowerAppStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [stateFilter, setStateFilter] = useState<string>('All');

  // Selected Application for detailed modal
  const [selectedApp, setSelectedApp] = useState<ManpowerApplication | null>(null);
  const [adminNoteInput, setAdminNoteInput] = useState('');
  const [interviewDateInput, setInterviewDateInput] = useState('');
  const [interviewVenueInput, setInterviewVenueInput] = useState('');

  // Vacancy Form Modal State
  const [isVacancyModalOpen, setIsVacancyModalOpen] = useState(false);
  const [editingVacancy, setEditingVacancy] = useState<ManpowerVacancy | null>(null);
  const [vacancyForm, setVacancyForm] = useState({
    companyName: '',
    companyAddress: '',
    industry: '',
    state: 'Andhra Pradesh',
    district: '',
    jobPosition: '',
    jobCategory: JOB_CATEGORIES_LIST[0],
    numberOfVacancies: 10,
    requiredQualification: '10th / Intermediate / Any Degree',
    requiredExperience: '0 - 3 Years (Freshers Welcome)',
    salaryRange: '₹14,000 - ₹22,000 / month',
    jobDescription: '',
    applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    contactDetails: 'Head Office Placement Desk: +91 8247214979'
  });

  const [flashMsg, setFlashMsg] = useState<string | null>(null);
  const showFlash = (msg: string) => {
    setFlashMsg(msg);
    setTimeout(() => setFlashMsg(null), 3500);
  };

  // Unique list of states
  const stateOptions = Array.from(new Set(manpowerApplications.map((a) => a.state))).filter(Boolean);

  // Filtered Applications
  const filteredApps = manpowerApplications.filter((app) => {
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !term ||
      app.fullName.toLowerCase().includes(term) ||
      app.mobileNumber.toLowerCase().includes(term) ||
      app.applicationId.toLowerCase().includes(term) ||
      app.state.toLowerCase().includes(term) ||
      app.district.toLowerCase().includes(term) ||
      app.educationalQualification.toLowerCase().includes(term) ||
      app.jobCategory.toLowerCase().includes(term) ||
      (app.technicalSkills && app.technicalSkills.toLowerCase().includes(term));

    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || app.jobCategory === categoryFilter;
    const matchesState = stateFilter === 'All' || app.state === stateFilter;

    return matchesSearch && matchesStatus && matchesCategory && matchesState;
  });

  // Metrics
  const totalCount = manpowerApplications.length;
  const newCount = manpowerApplications.filter((a) => a.status === 'New Application').length;
  const reviewCount = manpowerApplications.filter((a) => a.status === 'Under Review').length;
  const shortlistedCount = manpowerApplications.filter((a) => a.status === 'Shortlisted').length;
  const interviewCount = manpowerApplications.filter((a) => a.status === 'Interview Scheduled').length;
  const selectedCount = manpowerApplications.filter((a) => a.status === 'Selected').length;

  const handleOpenDetailModal = (app: ManpowerApplication) => {
    setSelectedApp(app);
    setAdminNoteInput(app.adminNotes || '');
    setInterviewDateInput(app.interviewDate || '');
    setInterviewVenueInput(app.interviewVenue || '');
  };

  const handleSaveModalUpdates = () => {
    if (!selectedApp) return;
    updateManpowerAppStatus(selectedApp.id, selectedApp.status, adminNoteInput, {
      date: interviewDateInput,
      venue: interviewVenueInput
    });
    setSelectedApp({
      ...selectedApp,
      adminNotes: adminNoteInput,
      interviewDate: interviewDateInput,
      interviewVenue: interviewVenueInput
    });
    showFlash(`Candidate file ${selectedApp.applicationId} updated successfully!`);
  };

  const handleStatusChange = (appId: string, newStatus: ManpowerAppStatus) => {
    updateManpowerAppStatus(appId, newStatus);
    if (selectedApp && selectedApp.id === appId) {
      setSelectedApp({ ...selectedApp, status: newStatus });
    }
    showFlash(`Status updated to "${newStatus}"!`);
  };

  const handleDelete = (appId: string, appIdString: string) => {
    if (confirm(`Are you sure you want to permanently delete candidate application ${appIdString}?`)) {
      deleteManpowerApplication(appId);
      if (selectedApp && selectedApp.id === appId) setSelectedApp(null);
      showFlash(`Application ${appIdString} deleted.`);
    }
  };

  // CSV Export (Super Main Admin exclusive)
  const exportToCSV = () => {
    if (!isMainAdmin) {
      showFlash('Export Restricted: Super Main Admin login required for CSV export.');
      return;
    }
    if (manpowerApplications.length === 0) {
      showFlash('No candidate applications available to export.');
      return;
    }
    const headers = [
      'Application ID',
      'Submission Date',
      'Status',
      'Applicant Name',
      'Gender',
      'Age',
      'Mobile Number',
      'WhatsApp Number',
      'Email',
      'State',
      'District',
      'Mandal/Taluk',
      'Village/City',
      'Preferred Location',
      'Qualification',
      'Job Category',
      'Experience',
      'Technical Skills',
      'Expected Salary',
      'Interview Date',
      'Interview Venue',
      'Admin Notes'
    ];

    const rows = manpowerApplications.map((a) => [
      `"${a.applicationId}"`,
      `"${new Date(a.appliedAt).toLocaleDateString()}"`,
      `"${a.status}"`,
      `"${a.fullName.replace(/"/g, '""')}"`,
      `"${a.gender}"`,
      `"${a.age}"`,
      `"${a.mobileNumber}"`,
      `"${a.whatsappNumber}"`,
      `"${a.emailAddress}"`,
      `"${a.state}"`,
      `"${a.district}"`,
      `"${a.mandalTaluk.replace(/"/g, '""')}"`,
      `"${a.villageCity.replace(/"/g, '""')}"`,
      `"${(a.preferredJobLocation || '').replace(/"/g, '""')}"`,
      `"${a.educationalQualification}"`,
      `"${a.jobCategory}"`,
      `"${a.workExperience}"`,
      `"${(a.technicalSkills || '').replace(/"/g, '""')}"`,
      `"${a.expectedSalary || ''}"`,
      `"${a.interviewDate || ''}"`,
      `"${(a.interviewVenue || '').replace(/"/g, '""')}"`,
      `"${(a.adminNotes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Kota_Manpower_Candidates_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Open Vacancy Form Modal
  const openNewVacancyModal = () => {
    setEditingVacancy(null);
    setVacancyForm({
      companyName: '',
      companyAddress: '',
      industry: '',
      state: 'Andhra Pradesh',
      district: '',
      jobPosition: '',
      jobCategory: JOB_CATEGORIES_LIST[0],
      numberOfVacancies: 10,
      requiredQualification: '10th / Intermediate / Any Degree',
      requiredExperience: '0 - 3 Years (Freshers Welcome)',
      salaryRange: '₹14,000 - ₹22,000 / month',
      jobDescription: '',
      applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      contactDetails: 'Head Office Placement Desk: +91 8247214979'
    });
    setIsVacancyModalOpen(true);
  };

  const handleEditVacancy = (v: ManpowerVacancy) => {
    setEditingVacancy(v);
    setVacancyForm({
      companyName: v.companyName,
      companyAddress: v.companyAddress,
      industry: v.industry,
      state: v.state,
      district: v.district,
      jobPosition: v.jobPosition,
      jobCategory: v.jobCategory,
      numberOfVacancies: v.numberOfVacancies,
      requiredQualification: v.requiredQualification,
      requiredExperience: v.requiredExperience,
      salaryRange: v.salaryRange,
      jobDescription: v.jobDescription,
      applicationDeadline: v.applicationDeadline,
      contactDetails: v.contactDetails
    });
    setIsVacancyModalOpen(true);
  };

  const handleSaveVacancy = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVacancy) {
      updateManpowerVacancy(editingVacancy.id, vacancyForm);
      showFlash('Job vacancy updated successfully!');
    } else {
      addManpowerVacancy(vacancyForm);
      showFlash('New job vacancy published successfully!');
    }
    setIsVacancyModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {flashMsg && (
        <div className="fixed top-20 right-8 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl border border-blue-500/40 text-xs font-semibold flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span>{flashMsg}</span>
        </div>
      )}

      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 text-white p-6 rounded-2xl shadow-lg border border-blue-900/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500 text-white">
              Recruitment Consultancy Hub
            </span>
            <span className="text-xs text-blue-200">100% Free Job & Candidate Services</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black font-serif-title tracking-tight text-white flex items-center gap-2">
            <span>🛡️ KOTA MANPOWER & SECURITY SERVICES</span>
          </h2>
          <p className="text-xs text-blue-200/90 mt-1 max-w-2xl">
            "Employment Opportunities for Everyone – Your Employment Is Our Mission." Managing job-seeker registrations, 7-stage candidate lifecycle, interview schedules, and company vacancy postings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Sub Tab Switcher */}
          <div className="bg-slate-900/80 p-1 rounded-xl border border-slate-800 flex items-center text-xs font-bold">
            <button
              onClick={() => setActiveSubTab('candidates')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === 'candidates'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Candidates ({totalCount})</span>
            </button>
            <button
              onClick={() => setActiveSubTab('vacancies')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === 'vacancies'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Company Vacancies ({manpowerVacancies.length})</span>
            </button>
          </div>

          {isMainAdmin && (
            <button
              onClick={exportToCSV}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer border border-slate-700"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              <span>Export CSV</span>
            </button>
          )}

          {activeSubTab === 'vacancies' && (
            <button
              onClick={openNewVacancyModal}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post New Vacancy</span>
            </button>
          )}
        </div>
      </div>

      {/* METRICS ROW (When on candidates) */}
      {activeSubTab === 'candidates' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Candidates</div>
            <div className="text-2xl font-black text-slate-900 mt-1">{totalCount}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Across 15 Job Categories</div>
          </div>
          <div className="bg-blue-50 p-3.5 rounded-xl border border-blue-200 shadow-xs">
            <div className="text-[11px] font-bold text-blue-800 uppercase tracking-wider flex items-center gap-1">
              <span>🆕 New</span>
            </div>
            <div className="text-2xl font-black text-blue-900 mt-1">{newCount}</div>
            <div className="text-[10px] text-blue-700/80 mt-0.5">Awaiting Review</div>
          </div>
          <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 shadow-xs">
            <div className="text-[11px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1">
              <span>⏳ In Review</span>
            </div>
            <div className="text-2xl font-black text-amber-900 mt-1">{reviewCount}</div>
            <div className="text-[10px] text-amber-700/80 mt-0.5">Verification stage</div>
          </div>
          <div className="bg-purple-50 p-3.5 rounded-xl border border-purple-200 shadow-xs">
            <div className="text-[11px] font-bold text-purple-800 uppercase tracking-wider flex items-center gap-1">
              <span>⭐ Shortlisted</span>
            </div>
            <div className="text-2xl font-black text-purple-900 mt-1">{shortlistedCount}</div>
            <div className="text-[10px] text-purple-700/80 mt-0.5">Ready for matching</div>
          </div>
          <div className="bg-indigo-50 p-3.5 rounded-xl border border-indigo-200 shadow-xs">
            <div className="text-[11px] font-bold text-indigo-800 uppercase tracking-wider flex items-center gap-1">
              <span>📅 Interviews</span>
            </div>
            <div className="text-2xl font-black text-indigo-900 mt-1">{interviewCount}</div>
            <div className="text-[10px] text-indigo-700/80 mt-0.5">Scheduled with clients</div>
          </div>
          <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200 shadow-xs">
            <div className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
              <span>✅ Selected</span>
            </div>
            <div className="text-2xl font-black text-emerald-900 mt-1">{selectedCount}</div>
            <div className="text-[10px] text-emerald-700/80 mt-0.5">Employed / Placed</div>
          </div>
        </div>
      )}

      {/* VIEW 1: CANDIDATES MANAGEMENT */}
      {activeSubTab === 'candidates' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {/* Search & Filters Bar */}
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search candidates by name, mobile, application ID, district, skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              >
                <option value="All">All Statuses</option>
                <option value="New Application">🆕 New Application</option>
                <option value="Under Review">⏳ Under Review</option>
                <option value="Shortlisted">⭐ Shortlisted</option>
                <option value="Interview Scheduled">📅 Interview Scheduled</option>
                <option value="Selected">✅ Selected</option>
                <option value="Not Selected">❌ Not Selected</option>
                <option value="On Hold">⏸️ On Hold</option>
              </select>

              {/* Category Filter */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden max-w-[180px] truncate"
              >
                <option value="All">All Job Categories</option>
                {JOB_CATEGORIES_LIST.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              {/* State Filter */}
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              >
                <option value="All">All States</option>
                {stateOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Candidates Table */}
          {filteredApps.length === 0 ? (
            <div className="py-16 text-center text-slate-500">
              <User className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <p className="text-sm font-bold text-slate-700">No candidate applications found</p>
              <p className="text-xs text-slate-400 mt-1">Try resetting the search filters or register candidates through the portal.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Applicant & ID</th>
                    <th className="px-4 py-3">Job Category & Skills</th>
                    <th className="px-4 py-3">Qualification & Exp</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApps.map((app) => {
                    const statusConf = STATUS_CONFIG[app.status] || STATUS_CONFIG['New Application'];
                    return (
                      <tr key={app.id} className="hover:bg-slate-50 transition">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-black text-xs shrink-0 overflow-hidden">
                              {app.photoUrl ? (
                                <img src={app.photoUrl} alt={app.fullName} className="w-full h-full object-cover" />
                              ) : (
                                app.fullName.charAt(0).toUpperCase()
                              )}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">{app.fullName}</div>
                              <div className="font-mono text-[10px] text-blue-600 font-semibold">{app.applicationId}</div>
                              <div className="text-[10px] text-slate-400">
                                {new Date(app.appliedAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-800">{app.jobCategory}</div>
                          {app.technicalSkills && (
                            <div className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{app.technicalSkills}</div>
                          )}
                          {app.expectedSalary && (
                            <div className="text-[10px] text-emerald-700 font-medium">Salary: {app.expectedSalary}</div>
                          )}
                        </td>

                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-800">{app.educationalQualification}</div>
                          <div className="text-[10px] text-slate-500">{app.workExperience}</div>
                        </td>

                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-800">{app.district}, {app.state}</div>
                          <div className="text-[10px] text-slate-500">{app.villageCity}</div>
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1 font-mono font-semibold text-slate-800">
                            {app.mobileNumber}
                          </div>
                          <div className="flex items-center gap-1.5 mt-1">
                            <a
                              href={`https://wa.me/91${app.whatsappNumber.replace(/\D/g, '')}?text=Hello%20${encodeURIComponent(app.fullName)},%20this%20is%20from%20KOTA%20MANPOWER%20AND%20SECURITY%20SERVICES%20regarding%20your%20application%20${encodeURIComponent(app.applicationId)}.`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
                              title="Chat on WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                            <a
                              href={`tel:${app.mobileNumber}`}
                              className="p-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
                              title="Direct Phone Call"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                            </a>
                            {app.emailAddress && (
                              <a
                                href={`mailto:${app.emailAddress}`}
                                className="p-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                                title="Send Email"
                              >
                                <Mail className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <select
                            value={app.status}
                            onChange={(e) => handleStatusChange(app.id, e.target.value as ManpowerAppStatus)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${statusConf.bg} ${statusConf.text} ${statusConf.border} focus:outline-hidden`}
                          >
                            <option value="New Application">🆕 New Application</option>
                            <option value="Under Review">⏳ Under Review</option>
                            <option value="Shortlisted">⭐ Shortlisted</option>
                            <option value="Interview Scheduled">📅 Interview Scheduled</option>
                            <option value="Selected">✅ Selected</option>
                            <option value="Not Selected">❌ Not Selected</option>
                            <option value="On Hold">⏸️ On Hold</option>
                          </select>
                        </td>

                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenDetailModal(app)}
                              className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                              title="View Full Profile & Fields"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>
                            <button
                              onClick={() => handleDelete(app.id, app.applicationId)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                              title="Delete Application"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: VACANCIES MANAGEMENT */}
      {activeSubTab === 'vacancies' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-serif-title">
                Corporate Job Openings & Vacancy Database
              </h3>
              <p className="text-xs text-slate-500">
                Post daily updates about available company vacancies, interview requirements, and qualification criteria.
              </p>
            </div>
            <button
              onClick={openNewVacancyModal}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post New Vacancy</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {manpowerVacancies.map((v) => (
              <div
                key={v.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs relative flex flex-col justify-between ${
                  v.isActive ? 'border-slate-200' : 'border-slate-300 opacity-70 bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {v.jobCategory}
                    </span>
                    <button
                      onClick={() => updateManpowerVacancy(v.id, { isActive: !v.isActive })}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border cursor-pointer ${
                        v.isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-200 text-slate-600 border-slate-300'
                      }`}
                    >
                      {v.isActive ? 'Active' : 'Archived'}
                    </button>
                  </div>

                  <h4 className="font-bold text-slate-900 text-base leading-snug">{v.jobPosition}</h4>
                  <div className="text-xs font-semibold text-blue-900 flex items-center gap-1 mt-0.5">
                    <Building2 className="w-3.5 h-3.5 text-blue-600" />
                    <span>{v.companyName}</span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Location:</span>
                      <span className="font-medium text-slate-800">{v.district}, {v.state}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Openings:</span>
                      <span className="font-bold text-blue-700">{v.numberOfVacancies} Posts</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Salary:</span>
                      <span className="font-bold text-emerald-700">{v.salaryRange}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Qualification:</span>
                      <span className="font-medium text-slate-800">{v.requiredQualification}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Deadline:</span>
                      <span className="font-mono text-slate-700">{v.applicationDeadline}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                    {v.jobDescription}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-[11px] text-slate-500">
                    Desk: <span className="font-semibold text-slate-700">{v.contactDetails}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleEditVacancy(v)}
                      className="px-2.5 py-1 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete vacancy "${v.jobPosition}"?`)) {
                          deleteManpowerVacancy(v.id);
                          showFlash('Vacancy deleted.');
                        }
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DETAIL MODAL: 18 APPLICATION FIELDS */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-black text-base shrink-0 overflow-hidden border border-blue-200">
                  {selectedApp.photoUrl ? (
                    <img src={selectedApp.photoUrl} alt={selectedApp.fullName} className="w-full h-full object-cover" />
                  ) : (
                    selectedApp.fullName.charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-lg text-slate-900 font-serif-title">
                      {selectedApp.fullName}
                    </h3>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                        STATUS_CONFIG[selectedApp.status]?.bg || 'bg-slate-100'
                      } ${STATUS_CONFIG[selectedApp.status]?.text || 'text-slate-700'} ${
                        STATUS_CONFIG[selectedApp.status]?.border || 'border-slate-300'
                      }`}
                    >
                      {selectedApp.status}
                    </span>
                  </div>
                  <p className="text-xs text-blue-700 font-mono font-bold">
                    Application ID: {selectedApp.applicationId} · Applied on {new Date(selectedApp.appliedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 18-Field Overview Grid */}
            <div className="mt-5 space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Personal & Contact Details (Fields 1 - 7)
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">1. Applicant Full Name</span>
                    <span className="font-bold text-slate-900">{selectedApp.fullName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">2. Age</span>
                    <span className="font-semibold text-slate-800">{selectedApp.age} Years</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">3. Gender</span>
                    <span className="font-semibold text-slate-800">{selectedApp.gender}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">4. Mobile Number</span>
                    <span className="font-mono font-bold text-slate-900">{selectedApp.mobileNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">5. WhatsApp Number</span>
                    <span className="font-mono font-bold text-emerald-700">{selectedApp.whatsappNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">6. Email Address</span>
                    <span className="font-semibold text-slate-800">{selectedApp.emailAddress || 'Not Provided'}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Address & Location Details (Fields 8 - 12)
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">7. State</span>
                    <span className="font-bold text-slate-900">{selectedApp.state}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">8. District</span>
                    <span className="font-semibold text-slate-800">{selectedApp.district}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">9. Mandal / Taluk</span>
                    <span className="font-semibold text-slate-800">{selectedApp.mandalTaluk}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">10. Village / City</span>
                    <span className="font-semibold text-slate-800">{selectedApp.villageCity}</span>
                  </div>
                  <div className="col-span-2 sm:col-span-4">
                    <span className="text-slate-400 block text-[10px]">11. Preferred Work Location</span>
                    <span className="font-medium text-slate-800">{selectedApp.preferredJobLocation || 'Open to any suitable location'}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Professional Profile & Work Experience (Fields 13 - 17)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">12. Educational Qualification</span>
                    <span className="font-bold text-slate-900">{selectedApp.educationalQualification}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">13. Selected Job Category</span>
                    <span className="font-bold text-blue-700">{selectedApp.jobCategory}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">14. Work Experience</span>
                    <span className="font-semibold text-slate-800">{selectedApp.workExperience}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block text-[10px]">15. Key Technical Skills</span>
                    <span className="font-medium text-slate-800">{selectedApp.technicalSkills || 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">16. Expected Monthly Salary</span>
                    <span className="font-bold text-emerald-700">{selectedApp.expectedSalary || 'Industry Standard'}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Documents & Uploads (Fields 17 - 18)
                </h4>
                <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                  {selectedApp.photoUrl && (
                    <div className="flex items-center gap-2">
                      <img src={selectedApp.photoUrl} alt="Photo" className="w-10 h-10 rounded-lg object-cover border" />
                      <span className="font-semibold text-slate-700">Applicant Photo Attached</span>
                    </div>
                  )}
                  {selectedApp.resumeUrl ? (
                    <a
                      href={selectedApp.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-blue-600 text-white rounded-lg font-bold flex items-center gap-1.5 hover:bg-blue-500 transition"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Download Resume / CV</span>
                    </a>
                  ) : (
                    <span className="text-slate-400 text-xs">No separate resume PDF uploaded</span>
                  )}
                </div>
              </div>

              {/* Status Update & Interview Scheduling */}
              <div className="bg-blue-50/60 p-4 rounded-xl border border-blue-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900">
                  Administrative Workflow & Interview Notes
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Current Candidate Status:
                    </label>
                    <select
                      value={selectedApp.status}
                      onChange={(e) => handleStatusChange(selectedApp.id, e.target.value as ManpowerAppStatus)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl font-bold focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="New Application">🆕 New Application</option>
                      <option value="Under Review">⏳ Under Review</option>
                      <option value="Shortlisted">⭐ Shortlisted</option>
                      <option value="Interview Scheduled">📅 Interview Scheduled</option>
                      <option value="Selected">✅ Selected</option>
                      <option value="Not Selected">❌ Not Selected</option>
                      <option value="On Hold">⏸️ On Hold</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Interview Date & Time:
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 2026-11-20 at 10:30 AM"
                      value={interviewDateInput}
                      onChange={(e) => setInterviewDateInput(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Interview Venue & Candidate Instructions:
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Hyderabad Branch Office or Google Meet link"
                    value={interviewVenueInput}
                    onChange={(e) => setInterviewVenueInput(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Internal Verification Notes:
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Add internal feedback, verification notes, police record check details..."
                    value={adminNoteInput}
                    onChange={(e) => setAdminNoteInput(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <a
                      href={`https://wa.me/91${selectedApp.whatsappNumber.replace(/\D/g, '')}?text=Dear%20${encodeURIComponent(selectedApp.fullName)},%20your%20Kota%20Manpower%20application%20(${encodeURIComponent(selectedApp.applicationId)})%20is%20now%20status:%20${encodeURIComponent(selectedApp.status)}.%20${interviewDateInput ? `Interview:%20${encodeURIComponent(interviewDateInput)}` : ''}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Notify via WhatsApp</span>
                    </a>
                  </div>

                  <button
                    onClick={handleSaveModalUpdates}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-sm transition"
                  >
                    Save Notes & Interview Data
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VACANCY CREATION / EDIT MODAL */}
      {isVacancyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 font-serif-title">
                {editingVacancy ? 'Edit Company Vacancy' : 'Post New Company Job Vacancy'}
              </h3>
              <button
                onClick={() => setIsVacancyModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVacancy} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={vacancyForm.companyName}
                    onChange={(e) => setVacancyForm({ ...vacancyForm, companyName: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Industry Sector</label>
                  <input
                    type="text"
                    placeholder="e.g. Commercial Security, Construction, IT"
                    value={vacancyForm.industry}
                    onChange={(e) => setVacancyForm({ ...vacancyForm, industry: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Job Position Title *</label>
                  <input
                    type="text"
                    required
                    value={vacancyForm.jobPosition}
                    onChange={(e) => setVacancyForm({ ...vacancyForm, jobPosition: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Job Category *</label>
                  <select
                    value={vacancyForm.jobCategory}
                    onChange={(e) => setVacancyForm({ ...vacancyForm, jobCategory: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  >
                    {JOB_CATEGORIES_LIST.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Number of Openings</label>
                  <input
                    type="number"
                    min="1"
                    value={vacancyForm.numberOfVacancies}
                    onChange={(e) => setVacancyForm({ ...vacancyForm, numberOfVacancies: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={vacancyForm.state}
                    onChange={(e) => setVacancyForm({ ...vacancyForm, state: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">District / City *</label>
                  <input
                    type="text"
                    required
                    value={vacancyForm.district}
                    onChange={(e) => setVacancyForm({ ...vacancyForm, district: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Qualification Required</label>
                  <input
                    type="text"
                    value={vacancyForm.requiredQualification}
                    onChange={(e) => setVacancyForm({ ...vacancyForm, requiredQualification: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Salary Range</label>
                  <input
                    type="text"
                    value={vacancyForm.salaryRange}
                    onChange={(e) => setVacancyForm({ ...vacancyForm, salaryRange: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Contact Details</label>
                  <input
                    type="text"
                    value={vacancyForm.contactDetails}
                    onChange={(e) => setVacancyForm({ ...vacancyForm, contactDetails: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Application Deadline</label>
                  <input
                    type="date"
                    value={vacancyForm.applicationDeadline}
                    onChange={(e) => setVacancyForm({ ...vacancyForm, applicationDeadline: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Job Description & Requirements</label>
                <textarea
                  rows={3}
                  value={vacancyForm.jobDescription}
                  onChange={(e) => setVacancyForm({ ...vacancyForm, jobDescription: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsVacancyModalOpen(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md"
                >
                  {editingVacancy ? 'Update Vacancy' : 'Publish Vacancy'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
