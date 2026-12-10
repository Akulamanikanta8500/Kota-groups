import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  VGSTeacherApplication,
  VGSStaffApplication,
  VGSSchoolProposal,
  VGSApplicationStatus,
  VGSSchoolStaffPosition
} from '../../types';
import {
  GraduationCap,
  Users,
  School,
  BookOpen,
  HeartHandshake,
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  Edit,
  Trash2,
  Calendar,
  MapPin,
  Award,
  Plus,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

const STATUS_LIST: VGSApplicationStatus[] = [
  'New Application',
  'Under Verification',
  'Documents Pending',
  'Qualification Verified',
  'Interview Scheduled',
  'Selected',
  'Training Scheduled',
  'Training Completed',
  'Appointment Approved',
  'School Allocation',
  'Joined',
  'Pending',
  'Rejected'
];

export const AdminVictoriaSchoolManagement: React.FC = () => {
  const {
    vgsTeacherApplications,
    vgsStaffApplications,
    vgsSchoolProposals,
    updateVGSTeacherAppStatus,
    deleteVGSTeacherApplication,
    updateVGSStaffAppStatus,
    deleteVGSStaffApplication,
    addVGSSchoolProposal,
    updateVGSSchoolProposal
  } = useApp();

  const [activeTab, setActiveTab] = useState<'teachers' | 'staff' | 'schools' | 'training' | 'leadership'>('teachers');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [positionFilter, setPositionFilter] = useState<string>('all');

  // Teacher Edit Modal
  const [selectedTeacher, setSelectedTeacher] = useState<VGSTeacherApplication | null>(null);
  const [tEditStatus, setTEditStatus] = useState<VGSApplicationStatus>('New Application');
  const [tEditInterviewDate, setTEditInterviewDate] = useState('');
  const [tEditInterviewNotes, setTEditInterviewNotes] = useState('');
  const [tEditAssignedSchool, setTEditAssignedSchool] = useState('');
  const [tEditAdminNotes, setTEditAdminNotes] = useState('');

  // Staff Edit Modal
  const [selectedStaff, setSelectedStaff] = useState<VGSStaffApplication | null>(null);
  const [sEditStatus, setSEditStatus] = useState<VGSApplicationStatus>('New Application');
  const [sEditInterviewDate, setSEditInterviewDate] = useState('');
  const [sEditAdminNotes, setSEditAdminNotes] = useState('');

  // New School Proposal Modal
  const [showNewSchoolModal, setShowNewSchoolModal] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState('');
  const [newSchoolState, setNewSchoolState] = useState('Andhra Pradesh');
  const [newSchoolDistrict, setNewSchoolDistrict] = useState('');
  const [newSchoolMandal, setNewSchoolMandal] = useState('');
  const [newSchoolGP, setNewSchoolGP] = useState('');
  const [newSchoolVillage, setNewSchoolVillage] = useState('');
  const [newSchoolClasses, setNewSchoolClasses] = useState('Nursery, LKG, UKG to Class 1 (Phase 1, 2027)');
  const [newSchoolInfra, setNewSchoolInfra] = useState('Location Feasibility Approved');

  const openTeacherModal = (t: VGSTeacherApplication) => {
    setSelectedTeacher(t);
    setTEditStatus(t.status);
    setTEditInterviewDate(t.interviewDate || '');
    setTEditInterviewNotes(t.interviewNotes || '');
    setTEditAssignedSchool(t.assignedSchoolId || '');
    setTEditAdminNotes(t.adminNotes || '');
  };

  const handleSaveTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacher) return;
    updateVGSTeacherAppStatus(selectedTeacher.id, tEditStatus, {
      interviewDate: tEditInterviewDate || undefined,
      interviewNotes: tEditInterviewNotes || undefined,
      assignedSchoolId: tEditAssignedSchool || undefined,
      adminNotes: tEditAdminNotes || undefined
    });
    setSelectedTeacher(null);
  };

  const openStaffModal = (s: VGSStaffApplication) => {
    setSelectedStaff(s);
    setSEditStatus(s.status);
    setSEditInterviewDate(s.interviewDate || '');
    setSEditAdminNotes(s.adminNotes || '');
  };

  const handleSaveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff) return;
    updateVGSStaffAppStatus(selectedStaff.id, sEditStatus, {
      interviewDate: sEditInterviewDate || undefined,
      adminNotes: sEditAdminNotes || undefined
    });
    setSelectedStaff(null);
  };

  const handleCreateSchool = (e: React.FormEvent) => {
    e.preventDefault();
    addVGSSchoolProposal({
      schoolName: newSchoolName,
      state: newSchoolState,
      district: newSchoolDistrict,
      mandal: newSchoolMandal,
      gramPanchayat: newSchoolGP,
      village: newSchoolVillage,
      proposedClasses: newSchoolClasses,
      infrastructureStatus: newSchoolInfra,
      registeredTeachersCount: 0,
      approvalStatus: 'Proposal Under Verification',
      operationalYear: 'June 2027'
    });
    setShowNewSchoolModal(false);
    setNewSchoolName('');
  };

  const filteredTeachers = vgsTeacherApplications.filter((t) => {
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      t.applicationId.toLowerCase().includes(q) ||
      t.fullName.toLowerCase().includes(q) ||
      t.mobileNumber.toLowerCase().includes(q) ||
      t.district.toLowerCase().includes(q) ||
      t.mandalTaluk.toLowerCase().includes(q) ||
      t.highestQualification.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredStaff = vgsStaffApplications.filter((s) => {
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchesPos = positionFilter === 'all' || s.position === positionFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      s.applicationId.toLowerCase().includes(q) ||
      s.fullName.toLowerCase().includes(q) ||
      s.mobileNumber.toLowerCase().includes(q) ||
      s.district.toLowerCase().includes(q);
    return matchesStatus && matchesPos && matchesSearch;
  });

  const leadershipCandidates = vgsTeacherApplications.filter(
    (t) => t.managementParticipationInterest === 'Yes'
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif-title flex items-center gap-2">
            <span>🏫</span>
            <span>Victoria Global School – Academic & Recruitment Management</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Rural English-Medium School Network · Academic Year 2027–2028 · Kota Education and Charitable Trust
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('teachers')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'teachers'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            👩‍🏫 Teachers ({vgsTeacherApplications.length})
          </button>
          <button
            onClick={() => setActiveTab('staff')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'staff'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            💼 Staff ({vgsStaffApplications.length})
          </button>
          <button
            onClick={() => setActiveTab('schools')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'schools'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🗺️ GP Schools ({vgsSchoolProposals.length})
          </button>
          <button
            onClick={() => setActiveTab('leadership')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'leadership'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🤝 Management Partners ({leadershipCandidates.length})
          </button>
          <button
            onClick={() => setActiveTab('training')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'training'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📖 Academic & Training
          </button>
        </div>
      </div>

      {/* TAB 1: TEACHER APPLICATIONS */}
      {activeTab === 'teachers' && (
        <div className="space-y-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Application ID, teacher name, mobile, location..."
                  className="w-full text-xs pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-emerald-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
              >
                <option value="all">All 13 Application Stages</option>
                {STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-xs text-slate-500 font-semibold">
              Showing {filteredTeachers.length} of {vgsTeacherApplications.length} teachers
            </div>
          </div>

          <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <th className="p-3">Application ID & Date</th>
                  <th className="p-3">Teacher Full Name & Contact</th>
                  <th className="p-3">Qualifications & Pedagogy</th>
                  <th className="p-3">Preferred GP / Location</th>
                  <th className="p-3">Leadership & Expected Salary</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTeachers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      No teacher applications found matching current criteria.
                    </td>
                  </tr>
                ) : (
                  filteredTeachers.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3">
                        <div className="font-mono font-bold text-emerald-700">{t.applicationId}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{t.appliedAt.slice(0, 16)}</div>
                        <span className="inline-block mt-1 text-[10px] font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                          English: {t.englishCommunicationSkills}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{t.fullName}</div>
                        <div className="text-[11px] text-slate-600">{t.mobileNumber}</div>
                        <div className="text-[10px] text-slate-400">{t.emailAddress}</div>
                        <span className="text-[10px] text-slate-500">{t.gender} · DOB: {t.dateOfBirth}</span>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-800">{t.highestQualification}</div>
                        <div className="text-[11px] text-emerald-800 font-medium">{t.teacherTrainingQualification}</div>
                        <div className="text-[10px] text-slate-500">Exp: {t.totalExperience} ({t.subjectsClassesHandled})</div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-800">
                          {t.preferredMandal}, {t.preferredDistrict}
                        </div>
                        <div className="text-[11px] text-slate-500">{t.preferredSchoolLocation}</div>
                        {t.assignedSchoolId && (
                          <span className="inline-block mt-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            Assigned: {t.assignedSchoolId}
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-800">{t.expectedSalary}</div>
                        <span
                          className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded mt-1 ${
                            t.managementParticipationInterest === 'Yes'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          Leadership: {t.managementParticipationInterest}
                        </span>
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            t.status === 'Selected' || t.status === 'Joined'
                              ? 'bg-emerald-100 text-emerald-800'
                              : t.status === 'Interview Scheduled' || t.status === 'Training Scheduled'
                              ? 'bg-blue-100 text-blue-800'
                              : t.status === 'Under Verification' || t.status === 'Qualification Verified'
                              ? 'bg-amber-100 text-amber-800'
                              : t.status === 'Rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openTeacherModal(t)}
                            className="p-1.5 bg-slate-100 hover:bg-emerald-100 text-emerald-700 rounded-md transition cursor-pointer"
                            title="Interview, Status & School Assignment"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete teacher application ${t.applicationId}?`)) {
                                deleteVGSTeacherApplication(t.id);
                              }
                            }}
                            className="p-1.5 bg-slate-100 hover:bg-rose-100 text-rose-700 rounded-md transition cursor-pointer"
                            title="Delete Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: STAFF APPLICATIONS (17 ROLES) */}
      {activeTab === 'staff' && (
        <div className="space-y-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search staff name, role, mobile, location..."
                  className="w-full text-xs pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-blue-500"
                />
              </div>

              <select
                value={positionFilter}
                onChange={(e) => setPositionFilter(e.target.value)}
                className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
              >
                <option value="all">All 17 Staff Designations</option>
                <option value="School Principal">School Principal</option>
                <option value="Vice Principal">Vice Principal</option>
                <option value="Academic Coordinator">Academic Coordinator</option>
                <option value="School Administrator">School Administrator</option>
                <option value="Accountant">Accountant</option>
                <option value="Office Assistant">Office Assistant</option>
                <option value="Receptionist">Receptionist</option>
                <option value="Computer Operator">Computer Operator</option>
                <option value="Librarian">Librarian</option>
                <option value="Laboratory Assistant">Laboratory Assistant</option>
                <option value="School Counsellor">School Counsellor</option>
                <option value="Nurse / Healthcare Staff">Nurse / Healthcare Staff</option>
                <option value="Transport Coordinator">Transport Coordinator</option>
                <option value="Driver">Driver</option>
                <option value="Security Staff">Security Staff</option>
                <option value="Housekeeping Staff">Housekeeping Staff</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs p-2 bg-white border border-slate-200 rounded-lg"
              >
                <option value="all">All Statuses</option>
                {STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-xs text-slate-500 font-semibold">
              Showing {filteredStaff.length} of {vgsStaffApplications.length} staff applications
            </div>
          </div>

          <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <th className="p-3">Application ID</th>
                  <th className="p-3">Position Applied</th>
                  <th className="p-3">Applicant Name & Contact</th>
                  <th className="p-3">Qualification & Experience</th>
                  <th className="p-3">Preferred Location & Salary</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      No staff applications found.
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3">
                        <div className="font-mono font-bold text-blue-700">{s.applicationId}</div>
                        <div className="text-[11px] text-slate-400">{s.appliedAt.slice(0, 10)}</div>
                      </td>
                      <td className="p-3">
                        <span className="font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {s.position}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{s.fullName}</div>
                        <div className="text-[11px] text-slate-600">{s.mobileNumber}</div>
                        <div className="text-[10px] text-slate-400">{s.fullAddress}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-800">{s.highestQualification}</div>
                        <div className="text-[11px] text-slate-600">{s.relevantExperience}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-800">{s.expectedSalary}</div>
                        <div className="text-[11px] text-slate-500">{s.preferredLocation}</div>
                      </td>
                      <td className="p-3">
                        <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                          {s.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openStaffModal(s)}
                            className="p-1.5 bg-slate-100 hover:bg-blue-100 text-blue-700 rounded-md transition cursor-pointer"
                            title="Edit Staff Application"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete staff application ${s.applicationId}?`)) {
                                deleteVGSStaffApplication(s.id);
                              }
                            }}
                            className="p-1.5 bg-slate-100 hover:bg-rose-100 text-rose-700 rounded-md transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: GRAM PANCHAYAT SCHOOLS PROPOSALS */}
      {activeTab === 'schools' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-serif-title">
                Gram Panchayat School Network & Infrastructure ({vgsSchoolProposals.length} Campuses)
              </h3>
              <p className="text-xs text-slate-500">
                Phase 1 (Academic Year 2027–2028): Commencing Nursery to Class 1.
              </p>
            </div>
            <button
              onClick={() => setShowNewSchoolModal(true)}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl transition cursor-pointer self-start sm:self-auto flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>+ Propose New GP School Campus</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {vgsSchoolProposals.map((s) => (
              <div key={s.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-700">{s.schoolId}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {s.approvalStatus}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">{s.schoolName}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {s.gramPanchayat}, {s.mandal} Mandal, {s.district}, {s.state}
                  </p>
                </div>
                <div className="text-xs text-slate-600 pt-2 border-t border-slate-100 space-y-1">
                  <div>Classes: <span className="font-semibold text-emerald-700">{s.proposedClasses}</span></div>
                  <div>Infrastructure: <span className="font-medium text-slate-800">{s.infrastructureStatus}</span></div>
                  <div>Teachers Assigned: <span className="font-bold text-slate-900">{s.registeredTeachersCount}</span></div>
                  <div>Commencement: <span className="font-semibold text-cyan-700">{s.operationalYear}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: MANAGEMENT LEADERSHIP PARTNERS */}
      {activeTab === 'leadership' && (
        <div className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-xs space-y-1">
            <h4 className="font-bold text-emerald-900 flex items-center gap-1.5">
              <HeartHandshake className="w-4 h-4 text-emerald-700" />
              <span>GROW WITH VICTORIA GLOBAL SCHOOL – Leadership Pipeline</span>
            </h4>
            <p className="text-emerald-800 leading-relaxed">
              These educators have opted in for school management participation and institutional leadership agreements with Kota Education and Charitable Trust.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leadershipCandidates.map((t) => (
              <div key={t.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-700">{t.applicationId}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Management Opted In
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-base">{t.fullName}</h4>
                <div className="text-xs text-slate-600">
                  {t.highestQualification} ({t.teacherTrainingQualification}) · Exp: {t.totalExperience}
                </div>
                <div className="text-xs text-slate-500 pt-2 border-t border-slate-100 space-y-1">
                  <div>Location: {t.preferredMandal}, {t.preferredDistrict} ({t.state})</div>
                  <div>English Skills: <span className="font-semibold text-slate-800">{t.englishCommunicationSkills}</span></div>
                  <div>Current Status: <span className="font-bold text-emerald-700">{t.status}</span></div>
                </div>
                <button
                  onClick={() => openTeacherModal(t)}
                  className="w-full mt-2 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg text-xs transition cursor-pointer"
                >
                  Review Leadership Agreement & School Allocation
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: TRAINING & ACADEMICS */}
      {activeTab === 'training' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base font-serif-title flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-600" />
              <span>VGS Teacher Training & Pedagogy Standards</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <h5 className="font-bold text-slate-800">1. Early Childhood Phonics & Literacy</h5>
                <p className="text-slate-600 leading-relaxed">
                  30-day intensive workshop covering Jolly Phonics, English storytelling, sight words, and conversational bilingual bridge from Telugu/regional language.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <h5 className="font-bold text-slate-800">2. Zero Corporal Punishment Certification</h5>
                <p className="text-slate-600 leading-relaxed">
                  Mandatory non-violence pledge and classroom management without physical intimidation. Positive behavior reinforcement training.
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <h5 className="font-bold text-slate-800">3. Experiential Math & Science Kits</h5>
                <p className="text-slate-600 leading-relaxed">
                  Hands-on manipulatives, counting frames, sensory tables, and outdoor nature exploration for rural foundational classes.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: TEACHER APPLICATION EDIT & INTERVIEW */}
      {selectedTeacher && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-[10px] font-bold text-emerald-700 uppercase">Manage Teacher Application</span>
                <h3 className="font-bold text-slate-900 text-base font-mono">{selectedTeacher.applicationId}</h3>
              </div>
              <button onClick={() => setSelectedTeacher(null)} className="text-slate-400 hover:text-slate-700 font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveTeacher} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Recruitment Status * (13 Stages)</label>
                  <select
                    value={tEditStatus}
                    onChange={(e) => setTEditStatus(e.target.value as VGSApplicationStatus)}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-lg font-bold text-slate-800"
                  >
                    {STATUS_LIST.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Interview Date & Time</label>
                  <input
                    type="text"
                    value={tEditInterviewDate}
                    onChange={(e) => setTEditInterviewDate(e.target.value)}
                    placeholder="e.g. 2026-11-20 at 10:30 AM"
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assign to GP School Campus</label>
                <select
                  value={tEditAssignedSchool}
                  onChange={(e) => setTEditAssignedSchool(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg"
                >
                  <option value="">-- Select GP School Campus --</option>
                  {vgsSchoolProposals.map((s) => (
                    <option key={s.schoolId} value={s.schoolId}>
                      {s.schoolId}: {s.schoolName} ({s.gramPanchayat}, {s.mandal})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Interview Evaluation & Notes</label>
                <textarea
                  rows={2}
                  value={tEditInterviewNotes}
                  onChange={(e) => setTEditInterviewNotes(e.target.value)}
                  placeholder="Pedagogy demo rating, English communication score, child rapport"
                  className="w-full p-2.5 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Administrative Notes</label>
                <textarea
                  rows={2}
                  value={tEditAdminNotes}
                  onChange={(e) => setTEditAdminNotes(e.target.value)}
                  placeholder="Appointment terms, document verification remarks"
                  className="w-full p-2.5 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedTeacher(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-lg shadow-sm"
                >
                  Save Teacher Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: STAFF APPLICATION EDIT */}
      {selectedStaff && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-[10px] font-bold text-blue-700 uppercase">Manage Staff Application</span>
                <h3 className="font-bold text-slate-900 text-base font-mono">{selectedStaff.applicationId}</h3>
              </div>
              <button onClick={() => setSelectedStaff(null)} className="text-slate-400 hover:text-slate-700 font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveStaff} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={sEditStatus}
                  onChange={(e) => setSEditStatus(e.target.value as VGSApplicationStatus)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg font-bold"
                >
                  {STATUS_LIST.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Interview Date</label>
                <input
                  type="text"
                  value={sEditInterviewDate}
                  onChange={(e) => setSEditInterviewDate(e.target.value)}
                  placeholder="e.g. 2026-11-22"
                  className="w-full p-2.5 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Admin Notes</label>
                <textarea
                  rows={2}
                  value={sEditAdminNotes}
                  onChange={(e) => setSEditAdminNotes(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedStaff(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-700 hover:bg-blue-600 text-white font-bold rounded-lg shadow-sm"
                >
                  Save Staff Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE NEW GP SCHOOL PROPOSAL */}
      {showNewSchoolModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Propose New Gram Panchayat School</h3>
              <button onClick={() => setShowNewSchoolModal(false)} className="text-slate-400 hover:text-slate-700 font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSchool} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">School Campus Name *</label>
                <input
                  type="text"
                  required
                  value={newSchoolName}
                  onChange={(e) => setNewSchoolName(e.target.value)}
                  placeholder="e.g. Victoria Global School – Kandukur Campus"
                  className="w-full p-2.5 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={newSchoolState}
                    onChange={(e) => setNewSchoolState(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">District *</label>
                  <input
                    type="text"
                    required
                    value={newSchoolDistrict}
                    onChange={(e) => setNewSchoolDistrict(e.target.value)}
                    placeholder="District"
                    className="w-full p-2.5 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mandal *</label>
                  <input
                    type="text"
                    required
                    value={newSchoolMandal}
                    onChange={(e) => setNewSchoolMandal(e.target.value)}
                    placeholder="Mandal"
                    className="w-full p-2.5 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Gram Panchayat *</label>
                  <input
                    type="text"
                    required
                    value={newSchoolGP}
                    onChange={(e) => setNewSchoolGP(e.target.value)}
                    placeholder="GP"
                    className="w-full p-2.5 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Village</label>
                  <input
                    type="text"
                    value={newSchoolVillage}
                    onChange={(e) => setNewSchoolVillage(e.target.value)}
                    placeholder="Village"
                    className="w-full p-2.5 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Infrastructure Status</label>
                <input
                  type="text"
                  value={newSchoolInfra}
                  onChange={(e) => setNewSchoolInfra(e.target.value)}
                  placeholder="e.g. Land Donated, Blueprint Approved"
                  className="w-full p-2.5 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowNewSchoolModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-lg shadow-sm"
                >
                  Create School Campus
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
