import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LeatherFootwearApplication,
  LeatherFootwearStatus,
  LeatherFootwearCategory,
  LeatherAdminRole,
  LeatherBusinessUnit
} from '../../types';
import {
  Briefcase,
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
  Factory,
  ShoppingBag,
  Scissors,
  Check
} from 'lucide-react';

const STATUS_OPTIONS: LeatherFootwearStatus[] = [
  'New Application',
  'Under Verification',
  'Document Verification',
  'Business Proposal Review',
  'Eligible',
  'Approved',
  'Support Planning',
  'Manufacturing Unit Establishment',
  'Footwear Shop Establishment',
  'Operational',
  'Pending',
  'Rejected'
];

export const AdminLeatherFootwearManagement: React.FC = () => {
  const {
    leatherApplications,
    leatherUnits,
    updateLeatherAppStatus,
    deleteLeatherApplication,
    addLeatherUnit,
    deleteLeatherUnit
  } = useApp();

  const [activeTab, setActiveTab] = useState<'applications' | 'units'>('applications');
  const [selectedRole, setSelectedRole] = useState<LeatherAdminRole>('Main Administrator');

  // Application Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | LeatherFootwearCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | LeatherFootwearStatus>('all');
  const [stateFilter, setStateFilter] = useState('all');

  // Selected Application for Detail Modal
  const [selectedApp, setSelectedApp] = useState<LeatherFootwearApplication | null>(null);
  const [newStatus, setNewStatus] = useState<LeatherFootwearStatus>('New Application');
  const [adminNotes, setAdminNotes] = useState('');
  const [supportProvided, setSupportProvided] = useState('');
  const [assignedOfficer, setAssignedOfficer] = useState('');

  // New Unit Modal
  const [showAddUnitModal, setShowAddUnitModal] = useState(false);
  const [newUnitData, setNewUnitData] = useState({
    name: '',
    ownerName: '',
    state: 'Tamil Nadu',
    district: '',
    mandalTaluk: '',
    businessAddress: '',
    category: 'Leather Manufacturing' as 'Leather Manufacturing' | 'Footwear Manufacturing' | 'Footwear Retail Shop',
    products: '',
    establishmentDate: new Date().toISOString().split('T')[0],
    employmentGenerated: '5 Artisans',
    businessStatus: 'Operational' as 'Operational' | 'Establishment Phase' | 'Approved & Setup',
    contactNumber: ''
  });

  // Filtered Applications
  const filteredApps = leatherApplications.filter((app) => {
    const matchSearch =
      !searchQuery ||
      app.applicationId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicantFullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.mobileNumber.includes(searchQuery);

    const matchCategory = categoryFilter === 'all' || app.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchState = stateFilter === 'all' || app.state === stateFilter;

    return matchSearch && matchCategory && matchStatus && matchState;
  });

  const handleOpenAppDetail = (app: LeatherFootwearApplication) => {
    setSelectedApp(app);
    setNewStatus(app.status);
    setAdminNotes(app.adminNotes || '');
    setSupportProvided(app.supportProvided || '');
    setAssignedOfficer(app.assignedOfficer || '');
  };

  const handleSaveStatus = () => {
    if (!selectedApp) return;
    updateLeatherAppStatus(
      selectedApp.id,
      newStatus,
      adminNotes,
      assignedOfficer,
      supportProvided
    );
    setSelectedApp((prev) => (prev ? { ...prev, status: newStatus, adminNotes, supportProvided, assignedOfficer } : null));
    alert('Application status updated successfully!');
  };

  const handleCreateUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnitData.name || !newUnitData.ownerName) {
      alert('Please fill Unit Name and Owner Name');
      return;
    }
    addLeatherUnit(newUnitData);
    setShowAddUnitModal(false);
    alert('New Business Unit added successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Role Permissions */}
      <div className="bg-slate-900 rounded-2xl p-5 border border-amber-600/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-950 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Factory className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 bg-amber-950 px-2 py-0.5 rounded-full border border-amber-600/30">
                Secure Directorate
              </span>
              <span className="text-xs text-slate-400">Kota Education & Charitable Trust</span>
            </div>
            <h2 className="text-lg font-black text-white">Kota Leather & Footwear Administration</h2>
          </div>
        </div>

        {/* Role Permission Selector */}
        <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
          <Shield className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-slate-400">Role View:</span>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as LeatherAdminRole)}
            className="bg-transparent text-amber-300 font-bold focus:outline-hidden cursor-pointer"
          >
            <option value="Main Administrator" className="bg-slate-900">Main Administrator</option>
            <option value="National Management" className="bg-slate-900">National Management</option>
            <option value="State Management" className="bg-slate-900">State Management</option>
            <option value="District Management" className="bg-slate-900">District Management</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab('applications')}
          className={`px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'applications'
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Applications ({leatherApplications.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('units')}
          className={`px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-2 ${
            activeTab === 'units'
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Approved Units & Shops ({leatherUnits.length})</span>
        </button>
      </div>

      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search ID, name, district..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-hidden"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as any)}
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-hidden"
            >
              <option value="all">All Categories</option>
              <option value="leather_manufacturing">Leather Mfg Unit</option>
              <option value="footwear_manufacturing">Footwear Mfg Unit</option>
              <option value="footwear_retail_shop">Footwear Retail Shop</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-hidden"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-hidden"
            >
              <option value="all">All States</option>
              <option value="Tamil Nadu">Tamil Nadu</option>
              <option value="Maharashtra">Maharashtra</option>
              <option value="Uttar Pradesh">Uttar Pradesh</option>
              <option value="Andhra Pradesh">Andhra Pradesh</option>
            </select>
          </div>

          {/* Applications Table */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">App ID</th>
                    <th className="px-4 py-3">Applicant Name</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredApps.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-800/50 transition">
                      <td className="px-4 py-3 font-mono font-bold text-amber-400">
                        {app.applicationId}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-white">{app.applicantFullName}</div>
                        <div className="text-[10px] text-slate-400">{app.mobileNumber}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        {app.category === 'leather_manufacturing'
                          ? 'Leather Mfg'
                          : app.category === 'footwear_manufacturing'
                          ? 'Footwear Mfg'
                          : 'Retail Shop'}
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        {app.district}, {app.state}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-600/40">
                          {app.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleOpenAppDetail(app)}
                          className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Review</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredApps.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-slate-500">
                        No leather or footwear applications match current filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Units Tab */}
      {activeTab === 'units' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Registered Manufacturing Units & Footwear Shops</h3>
            <button
              onClick={() => setShowAddUnitModal(true)}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Unit / Outlet</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leatherUnits.map((unit) => (
              <div key={unit.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-amber-400 font-bold">{unit.businessId}</span>
                    <h4 className="text-sm font-bold text-white">{unit.name}</h4>
                    <p className="text-xs text-slate-400">{unit.district}, {unit.state}</p>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm(`Remove unit ${unit.name}?`)) {
                        deleteLeatherUnit(unit.id);
                      }
                    }}
                    className="p-1.5 rounded-lg bg-rose-950/60 text-rose-300 hover:bg-rose-900 cursor-pointer"
                    title="Delete unit"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-xs text-slate-300 space-y-0.5">
                  <p><span className="text-slate-500">Owner:</span> {unit.ownerName}</p>
                  <p><span className="text-slate-500">Employment:</span> {unit.employmentGenerated}</p>
                  <p><span className="text-slate-500">Products:</span> {unit.products}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detail & Status Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl border border-amber-600/50 max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono text-amber-400 font-bold uppercase">
                  {selectedApp.applicationId}
                </span>
                <h3 className="text-lg font-black text-white">{selectedApp.applicantFullName}</h3>
                <p className="text-xs text-slate-400">
                  {selectedApp.district}, {selectedApp.state} · {selectedApp.mobileNumber}
                </p>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            {/* Applicant Details Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div>
                <span className="text-slate-500 block text-[10px]">Education:</span>
                <span className="text-white font-medium">{selectedApp.educationalQualification}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Experience:</span>
                <span className="text-white font-medium">{selectedApp.workExperience || 'Artisan training'}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Location:</span>
                <span className="text-white font-medium">{selectedApp.villageTown}, {selectedApp.mandalTaluk}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Applied Category:</span>
                <span className="text-amber-400 font-bold">{selectedApp.category}</span>
              </div>
            </div>

            {/* Status Update Form */}
            <div className="space-y-3 pt-2 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Update Status *</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as LeatherFootwearStatus)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-bold focus:outline-hidden"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Support Provided / Planned</label>
                <input
                  type="text"
                  value={supportProvided}
                  onChange={(e) => setSupportProvided(e.target.value)}
                  placeholder="e.g. Machinery selection advisory, wholesale footwear supply"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Administrative Notes</label>
                <textarea
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Official evaluation, verification remarks..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 focus:outline-hidden resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setSelectedApp(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                >
                  Close
                </button>
                <button
                  onClick={handleSaveStatus}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow-md cursor-pointer"
                >
                  Save Evaluation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Unit Modal */}
      {showAddUnitModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl border border-amber-600/50 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-bold text-white text-sm">Add New Unit / Outlet</h3>
              <button onClick={() => setShowAddUnitModal(false)} className="text-slate-400">✕</button>
            </div>
            <form onSubmit={handleCreateUnit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Unit / Shop Name *</label>
                <input
                  type="text"
                  value={newUnitData.name}
                  onChange={(e) => setNewUnitData({ ...newUnitData, name: e.target.value })}
                  placeholder="e.g. Sri Kota Leather Works"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-300 font-bold mb-1">Owner Name *</label>
                <input
                  type="text"
                  value={newUnitData.ownerName}
                  onChange={(e) => setNewUnitData({ ...newUnitData, ownerName: e.target.value })}
                  placeholder="Owner Name"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">District</label>
                  <input
                    type="text"
                    value={newUnitData.district}
                    onChange={(e) => setNewUnitData({ ...newUnitData, district: e.target.value })}
                    placeholder="District"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Category</label>
                  <select
                    value={newUnitData.category}
                    onChange={(e) => setNewUnitData({ ...newUnitData, category: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                  >
                    <option value="Leather Manufacturing">Leather Manufacturing</option>
                    <option value="Footwear Manufacturing">Footwear Manufacturing</option>
                    <option value="Footwear Retail Shop">Footwear Retail Shop</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-bold mb-1">Products</label>
                <input
                  type="text"
                  value={newUnitData.products}
                  onChange={(e) => setNewUnitData({ ...newUnitData, products: e.target.value })}
                  placeholder="e.g. Leather formal shoes, sandals, belts"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase"
              >
                Register Unit
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
