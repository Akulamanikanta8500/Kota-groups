import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  GemsJewelleryApplication,
  GemsJewelleryStatus,
  GemsInvestor,
  GemsOutlet,
  GemsAdminRole
} from '../../types';
import {
  Gem,
  Search,
  CheckCircle,
  XCircle,
  Shield,
  Building2,
  FileText,
  Phone,
  Mail,
  MapPin,
  Scale,
  HandCoins,
  TrendingUp,
  Eye,
  Plus,
  Trash2
} from 'lucide-react';

const GEMS_STATUS_OPTIONS: GemsJewelleryStatus[] = [
  'New Application',
  'Under Verification',
  'Property Verification',
  'Business Proposal Review',
  'Eligible',
  'Investor Matching',
  'Investment Discussion',
  'Agreement Pending',
  'Approved',
  'Shop Establishment',
  'Operational',
  'Rejected / On Hold'
];

export const AdminGemsJewelleryManagement: React.FC = () => {
  const {
    gemsApplications,
    gemsInvestors,
    gemsOutlets,
    updateGemsAppStatus,
    deleteGemsApplication,
    addGemsInvestor,
    addGemsOutlet
  } = useApp();

  const [activeTab, setActiveTab] = useState<'applications' | 'investors' | 'outlets' | 'finance'>('applications');
  const [selectedRole, setSelectedRole] = useState<GemsAdminRole>('Main Administrator');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | GemsJewelleryStatus>('all');
  const [stateFilter, setStateFilter] = useState('all');

  const [selectedApp, setSelectedApp] = useState<GemsJewelleryApplication | null>(null);
  const [newStatus, setNewStatus] = useState<GemsJewelleryStatus>('New Application');
  const [adminNotes, setAdminNotes] = useState('');
  const [assignedManagement, setAssignedManagement] = useState('');
  const [matchedInvestorId, setMatchedInvestorId] = useState('');

  // Add Investor Modal
  const [showAddInvestor, setShowAddInvestor] = useState(false);
  const [newInvestor, setNewInvestor] = useState({
    investorName: '',
    companyName: '',
    mobileNumber: '',
    emailAddress: '',
    state: 'Telangana',
    district: '',
    investmentCapacity: '₹50,00,000',
    preferredBusinessLocation: 'Mandal Headquarters',
    investmentPreferences: 'Hallmarked Gold & Certified Gemstones with 90% Net Profit Social Allocation',
    contactDetails: '',
    verificationStatus: 'Verified' as 'Verified' | 'Under Review' | 'Active Agreement'
  });

  const filteredApps = gemsApplications.filter((app) => {
    const matchSearch =
      !searchQuery ||
      app.applicationId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicantFullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.mandalHeadquarters.toLowerCase().includes(searchQuery.toLowerCase());

    const matchStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchState = stateFilter === 'all' || app.state === stateFilter;

    return matchSearch && matchStatus && matchState;
  });

  const handleOpenDetail = (app: GemsJewelleryApplication) => {
    setSelectedApp(app);
    setNewStatus(app.status);
    setAdminNotes(app.adminNotes || '');
    setAssignedManagement(app.assignedManagement || '');
    setMatchedInvestorId(app.matchedInvestorId || '');
  };

  const handleSaveEvaluation = () => {
    if (!selectedApp) return;
    updateGemsAppStatus(
      selectedApp.id,
      newStatus,
      adminNotes,
      assignedManagement,
      matchedInvestorId
    );
    setSelectedApp((prev) =>
      prev ? { ...prev, status: newStatus, adminNotes, assignedManagement, matchedInvestorId } : null
    );
    alert('Jewellery Application evaluation saved successfully!');
  };

  const handleCreateInvestor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInvestor.investorName) return;
    addGemsInvestor(newInvestor);
    setShowAddInvestor(false);
    alert('Investor registered successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 rounded-2xl p-5 border border-amber-600/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-950 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Gem className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 bg-amber-950 px-2 py-0.5 rounded-full border border-amber-600/30">
                Directorate
              </span>
              <span className="text-xs text-slate-400">Mandal HQ Jewellery Initiative</span>
            </div>
            <h2 className="text-lg font-black text-white">Kota Gems & Jewellery Administration</h2>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
          <Shield className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-slate-400">Access Level:</span>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as GemsAdminRole)}
            className="bg-transparent text-amber-300 font-bold focus:outline-hidden cursor-pointer"
          >
            <option value="Main Administrator" className="bg-slate-900">Main Administrator</option>
            <option value="National Management" className="bg-slate-900">National Management</option>
            <option value="State Management" className="bg-slate-900">State Management</option>
            <option value="Authorized Investment Management" className="bg-slate-900">Investment Management</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-bold">
        {[
          { id: 'applications', label: `Applications (${gemsApplications.length})`, icon: FileText },
          { id: 'investors', label: `Investors (${gemsInvestors.length})`, icon: HandCoins },
          { id: 'outlets', label: `Outlets (${gemsOutlets.length})`, icon: Building2 },
          { id: 'finance', label: '90% Profit Allocation', icon: Scale }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-slate-950 font-black'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search ID, name, mandal..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-hidden"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-hidden"
            >
              <option value="all">All Statuses</option>
              {GEMS_STATUS_OPTIONS.map((st) => (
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
              <option value="Telangana">Telangana</option>
              <option value="Tamil Nadu">Tamil Nadu</option>
              <option value="Andhra Pradesh">Andhra Pradesh</option>
              <option value="Maharashtra">Maharashtra</option>
            </select>
          </div>

          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">App ID</th>
                    <th className="px-4 py-3">Applicant Name</th>
                    <th className="px-4 py-3">Mandal Location</th>
                    <th className="px-4 py-3">Property Security</th>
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
                        {app.mandalHeadquarters}, {app.district}
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        <span className="font-bold text-emerald-400">{app.approximatePropertyValue || 'Verified'}</span>
                        <div className="text-[10px] text-slate-500">Security: {app.propertySecurityAvailability}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-600/40">
                          {app.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleOpenDetail(app)}
                          className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Review</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Investors Tab */}
      {activeTab === 'investors' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Registered Impact Investors</h3>
            <button
              onClick={() => setShowAddInvestor(true)}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Investor</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {gemsInvestors.map((inv) => (
              <div key={inv.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-amber-400 font-bold">{inv.investorId}</span>
                    <h4 className="text-sm font-bold text-white">{inv.investorName}</h4>
                    <p className="text-xs text-slate-400">{inv.companyName || 'Individual Investor'}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                    {inv.verificationStatus}
                  </span>
                </div>
                <div className="text-xs text-slate-300 space-y-0.5">
                  <p><span className="text-slate-500">Capacity:</span> <span className="font-bold text-amber-300">{inv.investmentCapacity}</span></p>
                  <p><span className="text-slate-500">Preferred Location:</span> {inv.preferredBusinessLocation}</p>
                  <p><span className="text-slate-500">Preferences:</span> {inv.investmentPreferences}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Financial Transparency Tab */}
      {activeTab === 'finance' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-amber-600/40 space-y-5">
          <div>
            <h3 className="text-base font-bold text-white">Administrative Financial Reporting System</h3>
            <p className="text-xs text-slate-400">90% Net Profit Calculation & Social Welfare Allocation</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-500 block">Total Mandal Outlets:</span>
              <span className="font-bold text-white text-base">{gemsOutlets.length}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-500 block">Social Welfare Share:</span>
              <span className="font-bold text-emerald-400 text-base">90% of Net Profits</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-500 block">Audited Year:</span>
              <span className="font-bold text-amber-300 text-base">FY 2026-27 (Interim)</span>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl border border-amber-600/50 max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-800 pb-2">
              <div>
                <span className="text-[10px] font-mono text-amber-400 font-bold">{selectedApp.applicationId}</span>
                <h3 className="text-base font-bold text-white">{selectedApp.applicantFullName}</h3>
                <p className="text-xs text-slate-400">Mandal: {selectedApp.mandalHeadquarters}, {selectedApp.district}</p>
              </div>
              <button onClick={() => setSelectedApp(null)} className="text-slate-400">✕</button>
            </div>

            <div className="space-y-3 text-xs bg-slate-950 p-4 rounded-xl border border-slate-800">
              <p><span className="text-slate-500 font-bold">Property Security Location:</span> {selectedApp.propertyLocationDetails}</p>
              <p><span className="text-slate-500 font-bold">Approx. Valuation:</span> {selectedApp.approximatePropertyValue}</p>
              <p><span className="text-slate-500 font-bold">Business Proposal:</span> {selectedApp.proposedBusinessPlan}</p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as GemsJewelleryStatus)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-bold"
                >
                  {GEMS_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Match Investor</label>
                <select
                  value={matchedInvestorId}
                  onChange={(e) => setMatchedInvestorId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                >
                  <option value="">None / Pending Matching</option>
                  {gemsInvestors.map((inv) => (
                    <option key={inv.investorId} value={inv.investorId}>
                      {inv.investorName} ({inv.investmentCapacity})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Admin Notes</label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setSelectedApp(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300">Close</button>
                <button onClick={handleSaveEvaluation} className="px-5 py-2 rounded-xl bg-amber-500 text-slate-950 font-black">Save Review</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
