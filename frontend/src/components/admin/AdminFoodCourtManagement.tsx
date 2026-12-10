import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FoodCourtApplication,
  FoodCourtStatus,
  FoodCourtAdminRole,
  FoodCourtTrainingRecord,
  FoodCourtOutlet
} from '../../types';
import {
  UtensilsCrossed,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  Eye,
  Building2,
  FileText,
  Phone,
  Mail,
  MapPin,
  Shield,
  Download,
  Plus,
  Trash2,
  Check,
  Award,
  BookOpen,
  Coffee
} from 'lucide-react';

const STATUS_OPTIONS: FoodCourtStatus[] = [
  'New Application',
  'Under Verification',
  'Documents Pending',
  'Eligible',
  'Training Scheduled',
  'Training In Progress',
  'Training Completed',
  'Training Assessment',
  'Approved',
  'Establishment Planning',
  'Operational',
  'Pending',
  'Rejected'
];

export const AdminFoodCourtManagement: React.FC = () => {
  const {
    foodCourtApplications,
    foodCourtTrainings,
    foodCourtOutlets,
    updateFoodCourtAppStatus,
    deleteFoodCourtApplication,
    addFoodCourtTraining,
    addFoodCourtOutlet
  } = useApp();

  const [activeTab, setActiveTab] = useState<'applications' | 'outlets' | 'trainings'>('applications');
  const [selectedRole, setSelectedRole] = useState<FoodCourtAdminRole>('Main Administrator');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [stateFilter, setStateFilter] = useState<string>('all');

  // Selected for inspection
  const [selectedApp, setSelectedApp] = useState<FoodCourtApplication | null>(null);
  const [newStatus, setNewStatus] = useState<FoodCourtStatus>('Under Verification');
  const [adminNotes, setAdminNotes] = useState('');
  const [trainingBatch, setTrainingBatch] = useState('');
  const [assessmentResult, setAssessmentResult] = useState('');

  // Add Outlet Modal State
  const [showAddOutlet, setShowAddOutlet] = useState(false);
  const [newOutlet, setNewOutlet] = useState({
    name: '',
    state: 'Andhra Pradesh',
    district: '',
    mandalHeadquarters: '',
    address: '',
    operatorName: '',
    contactNumber: '',
    cuisinesOffered: 'South Indian & North Indian Meals',
    fssaiNumber: 'FSSAI-REG-2026-902182',
    establishmentDate: new Date().toISOString().split('T')[0],
    operationalStatus: 'Establishment Planning' as 'Operational' | 'Establishment Planning' | 'Approved & In Setup'
  });

  const filteredApps = foodCourtApplications.filter((app) => {
    const matchSearch =
      app.applicationId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicantFullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.mobileNumber.includes(searchQuery) ||
      app.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.mandalTaluk.toLowerCase().includes(searchQuery.toLowerCase());

    const matchStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchState = stateFilter === 'all' || app.state === stateFilter;

    return matchSearch && matchStatus && matchState;
  });

  const handleOpenAppModal = (app: FoodCourtApplication) => {
    setSelectedApp(app);
    setNewStatus(app.status);
    setAdminNotes(app.adminNotes || '');
    setTrainingBatch(app.trainingBatch || 'Batch #04 - Coastal Andhra Zone');
    setAssessmentResult(app.assessmentResult || 'Pending');
  };

  const handleSaveStatus = () => {
    if (!selectedApp) return;
    updateFoodCourtAppStatus(
      selectedApp.id,
      newStatus,
      adminNotes,
      trainingBatch,
      assessmentResult,
      selectedRole
    );
    setSelectedApp(null);
  };

  const handleCreateOutlet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOutlet.name.trim() || !newOutlet.mandalHeadquarters.trim()) return;
    addFoodCourtOutlet(newOutlet);
    setShowAddOutlet(false);
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Banner & Role Selection */}
      <div className="bg-slate-900 border border-orange-950/60 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl text-slate-950">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white">KOTA FOOD COURT – ADMIN DASHBOARD</h2>
            <p className="text-xs text-orange-400">
              Mandal Headquarters Culinary & Self-Employment Operations System
            </p>
          </div>
        </div>

        {/* Role Selector */}
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-orange-400" />
          <span className="text-xs text-slate-400">Authorized Role:</span>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as FoodCourtAdminRole)}
            className="px-3 py-1.5 bg-slate-950 border border-orange-800/60 rounded-lg text-xs font-semibold text-orange-300 focus:outline-hidden"
          >
            <option value="Main Administrator">Main Administrator</option>
            <option value="National Management">National Management</option>
            <option value="State Management">State Management</option>
            <option value="District Management">District Management</option>
            <option value="Training Coordinator">Training Coordinator</option>
          </select>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('applications')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'applications'
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            Candidate Applications ({foodCourtApplications.length})
          </button>
          <button
            onClick={() => setActiveTab('outlets')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'outlets'
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            Mandal Food Courts ({foodCourtOutlets.length})
          </button>
          <button
            onClick={() => setActiveTab('trainings')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'trainings'
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            Training & Assessments ({foodCourtTrainings.length})
          </button>
        </div>

        {activeTab === 'outlets' && (
          <button
            onClick={() => setShowAddOutlet(true)}
            className="px-3.5 py-1.5 bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 hover:from-orange-400 hover:to-amber-400 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Food Court Outlet</span>
          </button>
        )}
      </div>

      {/* TAB 1: APPLICATIONS LIST */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 text-xs">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, name, mobile, mandal..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-orange-500 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-hidden"
              >
                <option value="all">All Statuses ({foodCourtApplications.length})</option>
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white focus:outline-hidden"
              >
                <option value="all">All States</option>
                {Array.from(new Set(foodCourtApplications.map((a) => a.state))).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Applications Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider text-[11px] border-b border-slate-800">
                  <tr>
                    <th className="p-3.5">Application ID</th>
                    <th className="p-3.5">Candidate</th>
                    <th className="p-3.5">Mandal / District</th>
                    <th className="p-3.5">Cuisines / Premises</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {filteredApps.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-800/40 transition">
                      <td className="p-3.5">
                        <span className="font-mono font-bold text-orange-400">{app.applicationId}</span>
                        <span className="block text-[10px] text-slate-500">{app.appliedAt}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="font-bold text-white block">{app.applicantFullName}</span>
                        <span className="text-slate-400">{app.mobileNumber}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="text-white block">{app.preferredMandalHQ}</span>
                        <span className="text-slate-400">{app.district}, {app.state}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="text-orange-200 block truncate max-w-xs">
                          {app.preferredFoodCategories.join(', ')}
                        </span>
                        <span className="text-[10px] text-slate-400">Premises: {app.availablePremises}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-orange-950 text-orange-300 border border-orange-500/30">
                          {app.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right space-x-2">
                        <button
                          onClick={() => handleOpenAppModal(app)}
                          className="px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-lg transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Review</span>
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete application ${app.applicationId}?`)) {
                              deleteFoodCourtApplication(app.id);
                            }
                          }}
                          className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-slate-800 transition cursor-pointer"
                          title="Delete Application"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredApps.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        No food court applications found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANDAL OUTLETS */}
      {activeTab === 'outlets' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {foodCourtOutlets.map((out) => (
            <div key={out.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-orange-400">{out.outletId}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                  {out.operationalStatus}
                </span>
              </div>
              <h4 className="font-bold text-white text-sm">{out.name}</h4>
              <p className="text-xs text-slate-400">{out.address}</p>
              <div className="bg-slate-950 p-2.5 rounded-lg text-xs text-slate-300 space-y-1">
                <p><span className="text-slate-500">Mandal:</span> {out.mandalHeadquarters}, {out.district}</p>
                <p><span className="text-slate-500">Operator:</span> {out.operatorName}</p>
                <p><span className="text-slate-500">Phone:</span> {out.contactNumber}</p>
                <p><span className="text-slate-500">FSSAI:</span> <strong className="font-mono text-orange-300">{out.fssaiNumber}</strong></p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: TRAINING SESSIONS */}
      {activeTab === 'trainings' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-white text-sm flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-orange-400" />
              <span>Certified Training Batches & Assessments</span>
            </h3>
          </div>

          <div className="space-y-3">
            {foodCourtTrainings.map((trn) => (
              <div key={trn.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-mono text-orange-400 font-bold">{trn.trainingId}</span>
                  <h5 className="font-bold text-white text-sm">{trn.applicantName} · {trn.trainingCategory}</h5>
                  <p className="text-slate-400">Batch: {trn.batchNumber} | Schedule: {trn.startDate} to {trn.endDate}</p>
                  <p className="text-slate-500 mt-1">{trn.remarks}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-400 block">Attendance: {trn.attendancePercentage}%</span>
                  <span className="px-2.5 py-1 rounded bg-orange-950 text-orange-300 font-bold text-[11px] inline-block mt-1">
                    Result: {trn.assessmentResult}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* APPLICATION REVIEW MODAL */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-slate-900 border border-orange-500/40 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-black text-white">Application Evaluation</h3>
                <span className="font-mono text-orange-400 text-xs">{selectedApp.applicationId}</span>
              </div>
              <button onClick={() => setSelectedApp(null)} className="text-slate-400 hover:text-white">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl space-y-1">
                <span className="text-slate-500 block">Candidate Name</span>
                <strong className="text-white text-sm">{selectedApp.applicantFullName}</strong>
                <p className="text-slate-400">Guardian: {selectedApp.guardianName}</p>
                <p className="text-slate-400">Age: {selectedApp.age} | Gender: {selectedApp.gender}</p>
                <p className="text-orange-300 font-mono">Mobile: {selectedApp.mobileNumber}</p>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl space-y-1">
                <span className="text-slate-500 block">Address & Proposed Location</span>
                <strong className="text-white">{selectedApp.preferredMandalHQ}</strong>
                <p className="text-slate-400">{selectedApp.fullAddress}</p>
                <p className="text-slate-400">{selectedApp.district}, {selectedApp.state} - {selectedApp.pincode}</p>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl space-y-1 sm:col-span-2">
                <span className="text-slate-500 block">Culinary Background & Categories</span>
                <p className="text-white font-semibold">Prep Experience: {selectedApp.foodPreparationExperience || 'None mentioned'}</p>
                <p className="text-slate-400">Hotel/Restaurant Experience: {selectedApp.hotelRestaurantExperience || 'None'}</p>
                <p className="text-orange-300">Selected Cuisines: {selectedApp.preferredFoodCategories.join(', ')}</p>
                <p className="text-slate-400">Investment Estimate: {selectedApp.estimatedInvestment}</p>
              </div>
            </div>

            {/* Status & Training Workflow */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-orange-400">Administrative Decision Workflow</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Update Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as FoodCourtStatus)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Assign Training Batch</label>
                  <input
                    type="text"
                    value={trainingBatch}
                    onChange={(e) => setTrainingBatch(e.target.value)}
                    placeholder="e.g. Batch #04 - Coastal Andhra Zone"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Assessment Result</label>
                  <select
                    value={assessmentResult}
                    onChange={(e) => setAssessmentResult(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="Pending">Pending Evaluation</option>
                    <option value="Passed">Passed (FSSAI Verified)</option>
                    <option value="Distinction">Distinction (Master Chef)</option>
                    <option value="Needs Retraining">Needs Retraining</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Internal Notes</label>
                  <input
                    type="text"
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Remarks on premises or verification"
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedApp(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveStatus}
                className="px-6 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-xs font-bold shadow-md"
              >
                Save Decision & Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD OUTLET MODAL */}
      {showAddOutlet && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-xs">
          <form onSubmit={handleCreateOutlet} className="bg-slate-900 border border-orange-500/40 rounded-2xl max-w-xl w-full p-6 space-y-4">
            <h3 className="text-base font-black text-white">Add Approved Mandal Food Court</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Outlet Name *</label>
                <input
                  type="text"
                  required
                  value={newOutlet.name}
                  onChange={(e) => setNewOutlet({ ...newOutlet, name: e.target.value })}
                  placeholder="e.g. Kota Food Court · Rajahmundry Central"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Mandal Headquarters *</label>
                  <input
                    type="text"
                    required
                    value={newOutlet.mandalHeadquarters}
                    onChange={(e) => setNewOutlet({ ...newOutlet, mandalHeadquarters: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">District *</label>
                  <input
                    type="text"
                    required
                    value={newOutlet.district}
                    onChange={(e) => setNewOutlet({ ...newOutlet, district: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Operator Name *</label>
                <input
                  type="text"
                  required
                  value={newOutlet.operatorName}
                  onChange={(e) => setNewOutlet({ ...newOutlet, operatorName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">FSSAI Registration Ref</label>
                <input
                  type="text"
                  value={newOutlet.fssaiNumber}
                  onChange={(e) => setNewOutlet({ ...newOutlet, fssaiNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddOutlet(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-orange-600 text-white rounded-lg text-xs font-bold"
              >
                Add Food Court
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
