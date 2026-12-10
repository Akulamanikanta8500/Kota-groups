import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BrickIndustryApplication,
  BrickIndustryStatus,
  BrickAdminRole,
  BrickInvestmentRecord,
  BrickManufacturingUnit
} from '../../types';
import {
  Boxes,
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
  Factory,
  HardHat,
  TrendingUp
} from 'lucide-react';

const STATUS_OPTIONS: BrickIndustryStatus[] = [
  'New Application',
  'Under Verification',
  'Documents Pending',
  'Location Verification',
  'Land Assessment',
  'Market Feasibility',
  'Project Report Preparation',
  'Investor Discussion',
  'Financial Evaluation',
  'Approved',
  'Establishment Planning',
  'Machinery Installation',
  'Production Started',
  'Operational',
  'Pending',
  'Rejected'
];

export const AdminBrickIndustryManagement: React.FC = () => {
  const {
    brickApplications,
    brickInvestments,
    brickUnits,
    updateBrickAppStatus,
    deleteBrickApplication,
    addBrickInvestment,
    addBrickUnit
  } = useApp();

  const [activeTab, setActiveTab] = useState<'applications' | 'units' | 'investors'>('applications');
  const [selectedRole, setSelectedRole] = useState<BrickAdminRole>('Main Administrator');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [stateFilter, setStateFilter] = useState<string>('all');

  // Inspection modal
  const [selectedApp, setSelectedApp] = useState<BrickIndustryApplication | null>(null);
  const [newStatus, setNewStatus] = useState<BrickIndustryStatus>('Under Verification');
  const [adminNotes, setAdminNotes] = useState('');
  const [investorNotes, setInvestorNotes] = useState('');
  const [feasibilityRating, setFeasibilityRating] = useState('A');

  // Add Plant Modal State
  const [showAddUnit, setShowAddUnit] = useState(false);
  const [newUnit, setNewUnit] = useState({
    name: '',
    state: 'Andhra Pradesh',
    district: '',
    talukMandal: '',
    unitAddress: '',
    operatorName: '',
    brickType: 'Eco Fly-Ash Bricks' as 'Eco Fly-Ash Bricks' | 'Red Clay Wire-Cut Kiln' | 'Concrete Paver & Solid Blocks',
    dailyProductionCapacity: '15,000 Bricks / Day',
    employeesCount: '18 Workers',
    contactNumber: '',
    pollutionClearanceNumber: 'PCB/CTE-2026-REG',
    establishmentDate: new Date().toISOString().split('T')[0],
    operationalStatus: 'Establishment Planning' as 'Operational' | 'Machinery Installation' | 'Establishment Planning' | 'Approved'
  });

  const filteredApps = brickApplications.filter((app) => {
    const matchSearch =
      app.applicationId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicantFullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.mobileNumber.includes(searchQuery) ||
      app.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.talukBlockMandal.toLowerCase().includes(searchQuery.toLowerCase());

    const matchStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchState = stateFilter === 'all' || app.state === stateFilter;

    return matchSearch && matchStatus && matchState;
  });

  const handleOpenAppModal = (app: BrickIndustryApplication) => {
    setSelectedApp(app);
    setNewStatus(app.status);
    setAdminNotes(app.adminNotes || '');
    setInvestorNotes(app.investorDiscussionNotes || '');
    setFeasibilityRating(app.feasibilityRating || 'A+ (High Demand)');
  };

  const handleSaveStatus = () => {
    if (!selectedApp) return;
    updateBrickAppStatus(
      selectedApp.id,
      newStatus,
      adminNotes,
      investorNotes,
      feasibilityRating,
      selectedRole
    );
    setSelectedApp(null);
  };

  const handleCreateUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnit.name.trim() || !newUnit.talukMandal.trim()) return;
    addBrickUnit(newUnit);
    setShowAddUnit(false);
  };

  return (
    <div className="space-y-6 text-stone-100">
      {/* Top Banner & Role Selection */}
      <div className="bg-stone-900 border border-red-950/60 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-red-600 to-amber-600 rounded-xl text-white">
            <Boxes className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white">KOTA BRICK INDUSTRY – ADMIN DASHBOARD</h2>
            <p className="text-xs text-red-400">
              Taluk & Mandal Industrial Manufacturing & Investor Facilitation
            </p>
          </div>
        </div>

        {/* Role Selector */}
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-red-400" />
          <span className="text-xs text-stone-400">Authorized Role:</span>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as BrickAdminRole)}
            className="px-3 py-1.5 bg-stone-950 border border-red-800/60 rounded-lg text-xs font-semibold text-red-300 focus:outline-hidden"
          >
            <option value="Main Administrator">Main Administrator</option>
            <option value="National Management">National Management</option>
            <option value="State Management">State Management</option>
            <option value="District Management">District Management</option>
            <option value="Industrial Project Officer">Industrial Project Officer</option>
          </select>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center justify-between border-b border-stone-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('applications')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'applications'
                ? 'bg-red-600 text-white shadow-md'
                : 'bg-stone-900 text-stone-400 hover:text-white'
            }`}
          >
            Industrial Applications ({brickApplications.length})
          </button>
          <button
            onClick={() => setActiveTab('units')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'units'
                ? 'bg-red-600 text-white shadow-md'
                : 'bg-stone-900 text-stone-400 hover:text-white'
            }`}
          >
            Manufacturing Plants ({brickUnits.length})
          </button>
          <button
            onClick={() => setActiveTab('investors')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'investors'
                ? 'bg-red-600 text-white shadow-md'
                : 'bg-stone-900 text-stone-400 hover:text-white'
            }`}
          >
            Investor Discussions ({brickInvestments.length})
          </button>
        </div>

        {activeTab === 'units' && (
          <button
            onClick={() => setShowAddUnit(true)}
            className="px-3.5 py-1.5 bg-gradient-to-r from-red-600 to-amber-600 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 hover:from-red-500 hover:to-amber-500 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Brick Plant</span>
          </button>
        )}
      </div>

      {/* TAB 1: APPLICATIONS LIST */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-stone-900/80 p-3.5 rounded-xl border border-stone-800 text-xs">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, name, mobile, taluk..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-white focus:border-red-500 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-stone-400 shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-white focus:outline-hidden"
              >
                <option value="all">All Statuses ({brickApplications.length})</option>
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-white focus:outline-hidden"
              >
                <option value="all">All States</option>
                {Array.from(new Set(brickApplications.map((a) => a.state))).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Applications Table */}
          <div className="bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-300">
                <thead className="bg-stone-950 text-stone-400 font-bold uppercase tracking-wider text-[11px] border-b border-stone-800">
                  <tr>
                    <th className="p-3.5">Application ID</th>
                    <th className="p-3.5">Applicant Name</th>
                    <th className="p-3.5">Taluk / District</th>
                    <th className="p-3.5">Capacity / Land</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800/60 font-medium">
                  {filteredApps.map((app) => (
                    <tr key={app.id} className="hover:bg-stone-800/40 transition">
                      <td className="p-3.5">
                        <span className="font-mono font-bold text-red-400">{app.applicationId}</span>
                        <span className="block text-[10px] text-stone-500">{app.appliedAt}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="font-bold text-white block">{app.applicantFullName}</span>
                        <span className="text-stone-400">{app.mobileNumber}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="text-white block">{app.talukBlockMandal}</span>
                        <span className="text-stone-400">{app.district}, {app.state}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="text-red-200 block">{app.estimatedProductionCapacity}</span>
                        <span className="text-[10px] text-stone-400">Land: {app.approximateLandArea} ({app.landOwnership})</span>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-red-950 text-red-300 border border-red-500/30">
                          {app.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right space-x-2">
                        <button
                          onClick={() => handleOpenAppModal(app)}
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-lg transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Review</span>
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete application ${app.applicationId}?`)) {
                              deleteBrickApplication(app.id);
                            }
                          }}
                          className="p-1.5 text-stone-500 hover:text-red-400 rounded-lg hover:bg-stone-800 transition cursor-pointer"
                          title="Delete Application"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredApps.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-stone-500">
                        No brick industry applications found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANUFACTURING PLANTS */}
      {activeTab === 'units' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {brickUnits.map((unit) => (
            <div key={unit.id} className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-red-400">{unit.unitId}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                  {unit.operationalStatus}
                </span>
              </div>
              <h4 className="font-bold text-white text-sm">{unit.name}</h4>
              <p className="text-xs text-stone-400">{unit.unitAddress}</p>
              <div className="bg-stone-950 p-2.5 rounded-lg text-xs text-stone-300 space-y-1">
                <p><span className="text-stone-500">Taluk:</span> {unit.talukMandal}, {unit.district}</p>
                <p><span className="text-stone-500">Operator:</span> {unit.operatorName}</p>
                <p><span className="text-stone-500">Technology:</span> {unit.brickType}</p>
                <p><span className="text-stone-500">Capacity:</span> <strong className="text-white">{unit.dailyProductionCapacity}</strong></p>
                <p><span className="text-stone-500">Clearance Ref:</span> <span className="font-mono text-red-300">{unit.pollutionClearanceNumber}</span></p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: INVESTOR DISCUSSIONS */}
      {activeTab === 'investors' && (
        <div className="bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-white text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-red-400" />
              <span>Investment Facilitation Records & Kota Township Discussions</span>
            </h3>
          </div>

          <div className="space-y-3">
            {brickInvestments.map((inv) => (
              <div key={inv.id} className="p-4 rounded-xl bg-stone-950 border border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-mono text-red-400 font-bold">{inv.recordId}</span>
                  <h5 className="font-bold text-white text-sm">{inv.applicantName} ({inv.location})</h5>
                  <p className="text-stone-400">Investor: <strong className="text-white">{inv.investorName}</strong> | Amount: <strong className="text-amber-400">{inv.proposedInvestmentAmount}</strong></p>
                  <p className="text-stone-500 mt-1">{inv.notes}</p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-stone-400 block">Date: {inv.discussionDate}</span>
                  <span className="px-2.5 py-1 rounded bg-red-950 text-red-300 font-bold text-[11px] inline-block mt-1">
                    Stage: {inv.discussionStage}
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
          <div className="bg-stone-900 border border-red-500/40 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div>
                <h3 className="text-lg font-black text-white">Industrial Proposal Evaluation</h3>
                <span className="font-mono text-red-400 text-xs">{selectedApp.applicationId}</span>
              </div>
              <button onClick={() => setSelectedApp(null)} className="text-stone-400 hover:text-white">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-stone-950 rounded-xl space-y-1">
                <span className="text-stone-500 block">Applicant Profile</span>
                <strong className="text-white text-sm">{selectedApp.applicantFullName}</strong>
                <p className="text-stone-400">Guardian: {selectedApp.guardianName}</p>
                <p className="text-stone-400">Qualification: {selectedApp.educationalQualification}</p>
                <p className="text-red-300 font-mono">Mobile: {selectedApp.mobileNumber}</p>
              </div>

              <div className="p-3 bg-stone-950 rounded-xl space-y-1">
                <span className="text-stone-500 block">Proposed Site & Capacity</span>
                <strong className="text-white">{selectedApp.preferredIndustryLocation}</strong>
                <p className="text-stone-400">Land: {selectedApp.approximateLandArea} ({selectedApp.landOwnership})</p>
                <p className="text-stone-400">Production: {selectedApp.estimatedProductionCapacity}</p>
                <p className="text-amber-400">Est. Investment: {selectedApp.estimatedProjectInvestment}</p>
              </div>

              <div className="p-3 bg-stone-950 rounded-xl space-y-1 sm:col-span-2">
                <span className="text-stone-500 block">Technical Skills & Manufacturing Background</span>
                <p className="text-white font-semibold">{selectedApp.technicalSkills || 'Experience not specified'}</p>
                <p className="text-stone-400">Previous Experience: {selectedApp.brickManufacturingExperience || 'None'}</p>
                <p className="text-red-300">Investor Support Needed: {selectedApp.investorSupportRequired}</p>
              </div>
            </div>

            {/* 16-Status Workflow */}
            <div className="p-4 bg-stone-950 rounded-xl border border-stone-800 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-red-400">16-Stage Approval & Feasibility Workflow</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-stone-300 font-semibold mb-1">Update Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as BrickIndustryStatus)}
                    className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-white"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-stone-300 font-semibold mb-1">Feasibility Rating</label>
                  <select
                    value={feasibilityRating}
                    onChange={(e) => setFeasibilityRating(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-white"
                  >
                    <option value="A+ (High Demand)">A+ (High Demand Corridor)</option>
                    <option value="A (Viable)">A (Commercial Viable)</option>
                    <option value="B (Medium)">B (Moderate Demand)</option>
                    <option value="C (Under Review)">C (Requires Further Inspection)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-stone-300 font-semibold mb-1">Investor Discussion Remarks</label>
                  <input
                    type="text"
                    value={investorNotes}
                    onChange={(e) => setInvestorNotes(e.target.value)}
                    placeholder="Investor interest or Kota Township supply status"
                    className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-stone-300 font-semibold mb-1">Internal Remarks</label>
                  <input
                    type="text"
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Site inspection / Pollution clearance status"
                    className="w-full px-3 py-2 rounded-lg bg-stone-900 border border-stone-700 text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedApp(null)}
                className="px-4 py-2 bg-stone-800 text-stone-300 rounded-lg text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveStatus}
                className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold shadow-md"
              >
                Save Decision & Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD BRICK PLANT MODAL */}
      {showAddUnit && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-xs">
          <form onSubmit={handleCreateUnit} className="bg-stone-900 border border-red-500/40 rounded-2xl max-w-xl w-full p-6 space-y-4">
            <h3 className="text-base font-black text-white">Add Brick Manufacturing Plant</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-stone-300 font-semibold mb-1">Plant Name *</label>
                <input
                  type="text"
                  required
                  value={newUnit.name}
                  onChange={(e) => setNewUnit({ ...newUnit, name: e.target.value })}
                  placeholder="e.g. Kota Brick Industries · Mangalagiri Unit #2"
                  className="w-full px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-stone-300 font-semibold mb-1">Taluk / Mandal *</label>
                  <input
                    type="text"
                    required
                    value={newUnit.talukMandal}
                    onChange={(e) => setNewUnit({ ...newUnit, talukMandal: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-stone-300 font-semibold mb-1">District *</label>
                  <input
                    type="text"
                    required
                    value={newUnit.district}
                    onChange={(e) => setNewUnit({ ...newUnit, district: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-stone-300 font-semibold mb-1">Operator Name *</label>
                <input
                  type="text"
                  required
                  value={newUnit.operatorName}
                  onChange={(e) => setNewUnit({ ...newUnit, operatorName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-white"
                />
              </div>
              <div>
                <label className="block text-stone-300 font-semibold mb-1">Technology Type</label>
                <select
                  value={newUnit.brickType}
                  onChange={(e) => setNewUnit({ ...newUnit, brickType: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg bg-stone-950 border border-stone-700 text-white"
                >
                  <option value="Eco Fly-Ash Bricks">Eco Fly-Ash Bricks</option>
                  <option value="Red Clay Wire-Cut Kiln">Red Clay Wire-Cut Kiln</option>
                  <option value="Concrete Paver & Solid Blocks">Concrete Paver & Solid Blocks</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddUnit(false)}
                className="px-4 py-2 bg-stone-800 text-stone-300 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-red-600 text-white rounded-lg text-xs font-bold"
              >
                Add Brick Plant
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
