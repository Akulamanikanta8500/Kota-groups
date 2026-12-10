import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PartnerCategory, CompanyTile, PartnerApplication, RegistrationWorkflowStatus } from '../types';
import { INDIAN_STATES } from '../data/indianStates';
import { AdminLandManagement } from './admin/AdminLandManagement';
import { AdminMiniStoreManagement } from './admin/AdminMiniStoreManagement';
import { AdminManpowerManagement } from './admin/AdminManpowerManagement';
import { AdminManufacturingManagement } from './admin/AdminManufacturingManagement';
import { AdminFashionManagement } from './admin/AdminFashionManagement';
import { AdminSionaPharmacyManagement } from './admin/AdminSionaPharmacyManagement';
import { AdminLeatherFootwearManagement } from './admin/AdminLeatherFootwearManagement';
import { AdminGemsJewelleryManagement } from './admin/AdminGemsJewelleryManagement';
import { AdminFoodCourtManagement } from './admin/AdminFoodCourtManagement';
import { AdminBrickIndustryManagement } from './admin/AdminBrickIndustryManagement';
import { AdminTravelManagement } from './admin/AdminTravelManagement';
import { AdminVictoriaSchoolManagement } from './admin/AdminVictoriaSchoolManagement';
import { AdminGeographicalManagement } from './admin/AdminGeographicalManagement';
import { AdminCircleGovernanceHub } from './admin/AdminCircleGovernanceHub';
import { AdminWhatsAppControl } from './admin/AdminWhatsAppControl';
import { AdminRegionalAccountsManager } from './admin/AdminRegionalAccountsManager';
import { AdminImportExportCompanyManagement } from './admin/AdminImportExportCompanyManagement';
import { AdminSecurityAlerts } from './admin/AdminSecurityAlerts';
import { AdminGalleryManager } from './admin/AdminGalleryManager';
import { AdminAccountSecurity } from './admin/AdminAccountSecurity';
import { AdminKectTrustHub } from './admin/AdminKectTrustHub';
import { KectAdminDashboard, KectAdminTabId } from './kect-app/KectAdminDashboard';
import {
  ShieldCheck,
  Check,
  X,
  FileText,
  Users,
  LayoutGrid,
  Settings,
  Printer,
  MessageCircle,
  Mail,
  Search,
  Filter,
  Eye,
  Camera,
  ExternalLink,
  RefreshCw,
  LogOut,
  Upload,
  CheckCircle2,
  Clock,
  Ban
} from 'lucide-react';

interface AdminDashboardProps {
  onClose: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const {
    tiles,
    openPortal,
    bannerImage,
    bannerLink,
    bannerActive,
    updateTile,
    updateBanner,
    applications,
    approveApplication,
    rejectApplication,
    setApplicationPending,
    updatePartnerWorkflowStatus,
    ngoApplications,
    approvedNgos,
    approveNgoApplication,
    rejectNgoApplication,
    agreements,
    updateAgreementStatus,
    finalApproveAgreement,
    auditLogs,
    agreementTemplates,
    updateAgreementTemplate,
    landApplications,
    miniStoreApplications,
    manpowerApplications,
    mfgApplications,
    fashionApplications,
    sionaApplications,
    leatherApplications,
    gemsApplications,
    foodCourtApplications,
    brickApplications,
    transportBookings,
    vgsTeacherApplications,
    vgsStaffApplications,
    companyConfigs,
    updateCompanyConfig,
    setViewAgreement,
    logoutAdmin,
    resetToDefaults
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    | 'applications'
    | 'ngo_apps'
    | 'travel'
    | 'victoria_school'
    | 'foodcourt'
    | 'brick'
    | 'leather'
    | 'gems'
    | 'siona'
    | 'fashion'
    | 'manufacturing'
    | 'manpower'
    | 'ministore'
    | 'agreements'
    | 'audit_logs'
    | 'land'
    | 'tiles'
    | 'templates'
    | 'content'
    | 'geography'
    | 'circle_governance'
    | 'whatsapp_control'
    | 'regional_admins'
    | 'account_security'
    | 'security_alerts'
    | 'gallery_manager'
    | 'import_export_co'
    | 'kectindia_trust'
  >('applications');

  const [showKectDashboardModal, setShowKectDashboardModal] = useState(false);
  const [kectDashboardTab, setKectDashboardTab] = useState<KectAdminTabId>('skill_dev');

  // Applications Filter
  const [appCompanyFilter, setAppCompanyFilter] = useState('all');
  const [appStateFilter, setAppStateFilter] = useState('all');
  const [appStatusFilter, setAppStatusFilter] = useState('all');
  const [appSearch, setAppSearch] = useState('');
  const [selectedApp, setSelectedApp] = useState<PartnerApplication | null>(null);

  // Edit Tile Modal / Drawer
  const [editingTile, setEditingTile] = useState<CompanyTile | null>(null);

  // Success Flash
  const [flashMsg, setFlashMsg] = useState<string | null>(null);

  const showFlash = (msg: string) => {
    setFlashMsg(msg);
    setTimeout(() => setFlashMsg(null), 4000);
  };

  const handleApprove = (appId: string) => {
    try {
      const res = approveApplication(appId);
      showFlash(`Application Approved! Generated Partner ID: ${res.partnerId} and Agreement: ${res.agreementId}`);
      if (selectedApp && selectedApp.id === appId) {
        setSelectedApp(null);
      }
    } catch {
      showFlash('Error approving application: application record could not be processed.');
    }
  };

  const handleTileImageUpload = (tileId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          updateTile(tileId, { image: reader.result });
          showFlash('Company tile image replaced successfully!');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBannerImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          updateBanner({ image: reader.result });
          showFlash('Main KOTA GROUP banner updated successfully!');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Filtered applications
  const filteredApps = applications.filter((app) => {
    const matchCompany = appCompanyFilter === 'all' || app.companyId === appCompanyFilter;
    const matchState = appStateFilter === 'all' || app.state === appStateFilter;
    const matchStatus = appStatusFilter === 'all' || app.status === appStatusFilter;
    const matchSearch =
      app.applicantName.toLowerCase().includes(appSearch.toLowerCase()) ||
      app.refNo.toLowerCase().includes(appSearch.toLowerCase()) ||
      app.mobile.includes(appSearch) ||
      (app.district && app.district.toLowerCase().includes(appSearch.toLowerCase())) ||
      (app.parliamentaryConstituency && app.parliamentaryConstituency.toLowerCase().includes(appSearch.toLowerCase()));

    return matchCompany && matchState && matchStatus && matchSearch;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex flex-col font-sans overflow-hidden">
      {/* Top Admin Header */}
      <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-base leading-tight">Super Main Admin Control Dashboard</h2>
            <p className="text-xs text-slate-400">
              KOTA GROUP INDIA Management System · Role: Super Main Admin (<span className="font-mono">main_admin</span>)
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="hidden md:flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs overflow-x-auto max-w-[65vw]">
          {[
            { id: 'applications', label: `Applications (${applications.filter((a) => a.status === 'pending').length} New)` },
            { id: 'kectindia_trust', label: '🏛️ KECTINDIA Trust (176/2008)' },
            { id: 'account_security', label: '🔑 Account & MFA' },
            { id: 'security_alerts', label: '🔐 Security Alerts' },
            { id: 'gallery_manager', label: '🖼️ Gallery & Docs' },
            { id: 'whatsapp_control', label: '💬 WhatsApp Control' },
            { id: 'regional_admins', label: '🛡️ State & District Admins' },
            { id: 'import_export_co', label: '🚢 Import & Export Co.' },
            { id: 'circle_governance', label: '🛡️ 3-Level Circle Approvals (18 Circles)' },
            { id: 'ngo_apps', label: `🏛️ NGOs (${ngoApplications.length})` },
            { id: 'agreements', label: `Agreements (${agreements.length})` },
            { id: 'audit_logs', label: `📜 Audit Logs (${auditLogs.length})` },
            { id: 'victoria_school', label: `🏫 Victoria Global School (${vgsTeacherApplications.length + vgsStaffApplications.length})` },
            { id: 'travel', label: `🚗 Kota Travels (${transportBookings.length})` },
            { id: 'foodcourt', label: `🍲 Food Court (${foodCourtApplications.length})` },
            { id: 'brick', label: `🧱 Brick Industry (${brickApplications.length})` },
            { id: 'leather', label: `👞 Leather & Footwear (${leatherApplications.length})` },
            { id: 'gems', label: `💎 Gems & Jewellery (${gemsApplications.length})` },
            { id: 'siona', label: `💊 Siona Pharmacy (${sionaApplications.length})` },
            { id: 'fashion', label: `👗 Fashion Designing (${fashionApplications.length})` },
            { id: 'manufacturing', label: `🏭 Manufacturing Units (${mfgApplications.length})` },
            { id: 'manpower', label: `🛡️ Manpower & Security (${manpowerApplications.length})` },
            { id: 'ministore', label: `🛒 Mini Dept Store (${miniStoreApplications.length})` },
            { id: 'land', label: `🌾 Land & JV (${landApplications.length})` },
            { id: 'tiles', label: 'Launcher Tiles & Banner' },
            { id: 'templates', label: 'Agreement Templates' },
            { id: 'content', label: 'Company Data' },
            { id: 'geography', label: '🗺️ Geographical Master (28 States + 8 UTs)' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              void logoutAdmin().then(() => onClose());
            }}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 rounded-lg hover:bg-slate-700 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout Admin</span>
          </button>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile Tab switcher */}
      <div className="md:hidden bg-slate-900 border-b border-slate-800 p-2 flex overflow-x-auto gap-1 text-xs shrink-0">
        {[
          { id: 'applications', label: 'Applications' },
          { id: 'kectindia_trust', label: '🏛️ KECTINDIA' },
          { id: 'account_security', label: '🔑 Account & MFA' },
          { id: 'security_alerts', label: '🔐 Security Alerts' },
          { id: 'gallery_manager', label: '🖼️ Gallery & Docs' },
          { id: 'whatsapp_control', label: '💬 WhatsApp' },
          { id: 'regional_admins', label: '🛡️ State/Dist Admins' },
          { id: 'import_export_co', label: '🚢 Import & Export Co.' },
          { id: 'circle_governance', label: '🛡️ 3-Level Circle Approvals' },
          { id: 'ngo_apps', label: `🏛️ NGOs (${ngoApplications.length})` },
          { id: 'agreements', label: `Agreements (${agreements.length})` },
          { id: 'audit_logs', label: '📜 Audit Logs' },
          { id: 'geography', label: '🗺️ Geography Master' },
          { id: 'victoria_school', label: `🏫 VGS School (${vgsTeacherApplications.length + vgsStaffApplications.length})` },
          { id: 'travel', label: `🚗 Travels (${transportBookings.length})` },
          { id: 'foodcourt', label: `🍲 Food Court (${foodCourtApplications.length})` },
          { id: 'brick', label: `🧱 Brick (${brickApplications.length})` },
          { id: 'leather', label: `👞 Leather (${leatherApplications.length})` },
          { id: 'gems', label: `💎 Gems (${gemsApplications.length})` },
          { id: 'siona', label: `💊 Pharmacy (${sionaApplications.length})` },
          { id: 'fashion', label: `👗 Fashion (${fashionApplications.length})` },
          { id: 'manufacturing', label: `🏭 Manufacturing (${mfgApplications.length})` },
          { id: 'manpower', label: `🛡️ Manpower (${manpowerApplications.length})` },
          { id: 'ministore', label: '🛒 Mini Store' },
          { id: 'land', label: `🌾 Land & JV (${landApplications.length})` },
          { id: 'tiles', label: 'Tiles & Banner' },
          { id: 'templates', label: 'Templates' },
          { id: 'content', label: 'Company Data' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap text-xs font-medium ${
              activeTab === tab.id ? 'bg-blue-600 text-white' : 'text-slate-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Flash Banner */}
      {flashMsg && (
        <div className="bg-emerald-600 text-white px-6 py-2.5 text-xs font-medium text-center flex items-center justify-center gap-2 shadow-sm shrink-0">
          <CheckCircle2 className="w-4 h-4" />
          <span>{flashMsg}</span>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 bg-slate-100 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* TAB 1: APPLICATIONS DATABASE */}
          {activeTab === 'applications' && (
            <div className="space-y-6">
              {/* Filter controls */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap gap-3 items-center justify-between">
                <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={appSearch}
                      onChange={(e) => setAppSearch(e.target.value)}
                      placeholder="Search applicant, ref, mobile..."
                      className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <select
                    value={appCompanyFilter}
                    onChange={(e) => setAppCompanyFilter(e.target.value)}
                    className="text-xs p-1.5 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="all">All Sub-Companies</option>
                    {Object.values(companyConfigs).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.shortName}
                      </option>
                    ))}
                  </select>

                  <select
                    value={appStateFilter}
                    onChange={(e) => setAppStateFilter(e.target.value)}
                    className="text-xs p-1.5 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="all">All States</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s.code} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={appStatusFilter}
                    onChange={(e) => setAppStatusFilter(e.target.value)}
                    className="text-xs p-1.5 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div className="text-xs text-slate-500">
                  Showing <strong>{filteredApps.length}</strong> application(s)
                </div>
              </div>

              {/* Applications Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-200 text-[11px] uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="px-4 py-3">Ref ID & Date</th>
                        <th className="px-4 py-3">Applicant & Contact</th>
                        <th className="px-4 py-3">Company & Category</th>
                        <th className="px-4 py-3">Geographical Area</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Admin Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredApps.map((app) => (
                        <tr key={app.id} className="hover:bg-slate-50 transition">
                          <td className="px-4 py-3 font-mono font-medium text-slate-900">
                            <div>{app.refNo}</div>
                            <div className="text-[10px] text-slate-400 font-sans">
                              {new Date(app.appliedAt).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-bold text-slate-900">{app.applicantName}</div>
                            <div className="text-[11px] text-slate-500">S/o: {app.guardianName}</div>
                            <div className="text-[11px] text-blue-600 font-mono">
                              Mob: {app.mobile} | WA: {app.whatsapp}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-semibold text-slate-900 block">{app.companyName}</span>
                            <span className="text-[11px] text-slate-500">{app.categoryLabel}</span>
                          </td>
                          <td className="px-4 py-3 text-[11px]">
                            <div className="font-medium text-slate-800">{app.state}</div>
                            {app.parliamentaryConstituency && (
                              <div className="text-slate-500">PC: {app.parliamentaryConstituency}</div>
                            )}
                            {app.district && (
                              <div className="text-slate-500">Dist: {app.district}</div>
                            )}
                            {app.assemblyConstituency && (
                              <div className="text-slate-500">AC: {app.assemblyConstituency}</div>
                            )}
                            {app.taluka && (
                              <div className="text-slate-500">Taluka: {app.taluka}</div>
                            )}
                            {app.village && (
                              <div className="text-slate-500">Village: {app.village}</div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="space-y-1">
                              <span
                                className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${
                                  app.status === 'approved'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : app.status === 'rejected'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {app.workflowStatus || app.status}
                              </span>
                              {app.circleId && (
                                <div className="font-mono text-[10px] text-slate-600">
                                  {app.circleId}
                                </div>
                              )}
                              {app.partnerId && (
                                <div className="font-mono text-[10px] text-blue-700 font-bold">
                                  {app.partnerId}
                                </div>
                              )}
                              <select
                                value={app.workflowStatus || (app.status === 'approved' ? 'Agreement Sent' : app.status === 'rejected' ? 'Rejected' : 'Pending')}
                                onChange={(e) => {
                                  updatePartnerWorkflowStatus(app.id, e.target.value as RegistrationWorkflowStatus);
                                  showFlash(`Updated stage for ${app.refNo} -> ${e.target.value}`);
                                }}
                                className="block w-full text-[10px] p-1 border border-slate-300 rounded bg-white"
                              >
                                {(
                                  [
                                    'Submitted',
                                    'Pending',
                                    'Approved',
                                    'Agreement Sent',
                                    'Awaiting Acceptance',
                                    'Second Party Completed',
                                    'Final Review',
                                    'Final Approved',
                                    'Completed',
                                    'Rejected'
                                  ] as RegistrationWorkflowStatus[]
                                ).map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setSelectedApp(app)}
                                className="px-2 py-1 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded text-xs font-medium"
                                title="Inspect Application Details"
                              >
                                View
                              </button>
                              {app.status !== 'approved' && (
                                <button
                                  onClick={() => handleApprove(app.id)}
                                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold shadow-xs"
                                >
                                  Approve
                                </button>
                              )}
                              {app.status === 'pending' && (
                                <button
                                  onClick={() => rejectApplication(app.id, 'Did not meet criteria')}
                                  className="px-2 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded text-xs font-medium"
                                >
                                  Reject
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {filteredApps.length === 0 && (
                  <div className="p-8 text-center text-slate-500 text-xs">
                    No applications match the current filter criteria.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: AGREEMENTS MANAGEMENT */}
          {activeTab === 'agreements' && (
            <div className="space-y-6">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Official Legal Agreements Record</h3>
                  <p className="text-xs text-slate-500">
                    Agreements automatically prepared upon partner approval, tracked and printable with digital signatures.
                  </p>
                </div>
                <span className="text-xs font-mono font-bold bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                  Total Agreements: {agreements.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {agreements.map((agr) => (
                  <div key={agr.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-mono text-blue-700 font-bold">{agr.agreementNo}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 uppercase font-semibold text-[10px]">
                          {agr.status}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm">{agr.partnerName}</h4>
                      <p className="text-xs text-slate-600 font-medium">{agr.companyName}</p>
                      <p className="text-[11px] text-blue-600 font-mono mt-0.5">Partner ID: {agr.partnerId}</p>

                      <div className="bg-slate-50 p-2.5 rounded-lg text-[11px] text-slate-600 mt-3 space-y-0.5">
                        <p><span className="text-slate-400">Category:</span> {agr.categoryLabel}</p>
                        <p><span className="text-slate-400">Jurisdiction:</span> {agr.geographicalArea}</p>
                        <p><span className="text-slate-400">Generated:</span> {agr.generatedDate}</p>
                        <p>
                          <span className="text-slate-400">Second Party:</span>{' '}
                          <strong className={agr.secondPartyDetails ? 'text-emerald-700' : 'text-amber-700'}>
                            {agr.secondPartyDetails ? `Signed (${agr.secondPartyDetails.fullName})` : 'Awaiting Submission'}
                          </strong>
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 space-y-2">
                      {agr.status !== 'Final Approved' && agr.status !== 'Completed' && (
                        <button
                          type="button"
                          onClick={() => {
                            finalApproveAgreement(agr.id);
                            showFlash(`Final Admin Approval granted for ${agr.agreementNo}! PDF unlocked.`);
                          }}
                          className="w-full py-1.5 px-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Grant Final Approval &amp; Unlock PDF</span>
                        </button>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <button
                          onClick={() => setViewAgreement(agr)}
                          className="flex-1 py-1.5 px-2 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View / Stage 2</span>
                        </button>
                        {agr.applicantWhatsapp &&
                          !/[X*]/i.test(agr.applicantWhatsapp) &&
                          agr.applicantWhatsapp.replace(/\D/g, '').length >= 10 && (
                            <a
                              href={`https://wa.me/${agr.applicantWhatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Official Agreement for ${agr.companyName} - ID: ${agr.partnerId} - Agreement No: ${agr.agreementNo}`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs"
                              title="Send WhatsApp"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          )}
                        {agr.applicantEmail && !agr.applicantEmail.includes('*') && (
                          <a
                            href={`mailto:${agr.applicantEmail}?subject=Official Partner Agreement - ${agr.agreementNo}`}
                            className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs"
                            title="Send Email"
                          >
                            <Mail className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: NGO APPLICATIONS & OUR TEAM NGOS */}
          {activeTab === 'ngo_apps' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      NGO Registration Applications ({ngoApplications.length})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Approving an NGO publishes it under Our Team → 1. NGOs and generates a locked Two-Stage Agreement.
                    </p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800">
                    Approved in Directory: {approvedNgos.length}
                  </span>
                </div>

                {ngoApplications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No NGO applications submitted yet. Submissions from the Registrations → NGO tab appear here automatically.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {ngoApplications.map((ngo) => (
                      <div
                        key={ngo.id}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={ngo.logoUrl || './assets/aistudio/kg_log_5b02f426.jpeg'}
                            alt={ngo.ngoName}
                            className="w-14 h-14 rounded-lg object-contain bg-white border border-slate-200 p-1 shrink-0"
                          />
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono font-bold text-blue-700">{ngo.refNo}</span>
                              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[10px]">
                                {ngo.status}
                              </span>
                              {ngo.approvedNgoId && (
                                <span className="font-mono text-[10px] font-bold text-emerald-700">
                                  {ngo.approvedNgoId}
                                </span>
                              )}
                            </div>
                            <h4 className="font-bold text-slate-900 text-sm">{ngo.ngoName}</h4>
                            <p className="text-slate-600">
                              Founder: <strong>{ngo.founderChairmanName}</strong> · {ngo.registrationType} ({ngo.registrationNumber})
                            </p>
                            <p className="text-slate-500">
                              {ngo.state} · Mobile: {ngo.mobile} · {ngo.email}
                            </p>
                            <p className="text-slate-600">Activities: {ngo.activitiesSummary}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {!ngo.approvedNgoId && ngo.status !== 'Rejected' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  const res = approveNgoApplication(ngo.id);
                                  showFlash(`NGO Approved! ID: ${res.ngoId} · Agreement: ${res.agreementId}`);
                                }}
                                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold cursor-pointer"
                              >
                                Approve &amp; Publish NGO
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  rejectNgoApplication(ngo.id, 'Rejected by Main Admin');
                                  showFlash(`Rejected NGO application ${ngo.refNo}`);
                                }}
                                className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg font-bold cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {ngo.agreementId && (
                            <button
                              type="button"
                              onClick={() => {
                                const found = agreements.find((a) => a.agreementNo === ngo.agreementId);
                                if (found) setViewAgreement(found);
                              }}
                              className="px-3.5 py-2 bg-slate-900 text-white rounded-lg font-bold cursor-pointer"
                            >
                              Open Agreement
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: ADMIN AUDIT LOGS */}
          {activeTab === 'audit_logs' && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Administrative Verification &amp; Approval Audit Logs
                </h3>
                <p className="text-xs text-slate-500">
                  Chronological record of Stage-1 approvals, Second Party submissions, Final Admin Approvals, and direct edits.
                </p>
              </div>

              {auditLogs.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No audit events recorded yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 mr-2">
                          {log.action}
                        </span>
                        <span className="font-semibold text-slate-900">{log.details}</span>
                        <span className="text-slate-500 ml-2">({log.targetId})</span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {log.actor} · {new Date(log.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: TILES & BANNER MANAGEMENT */}
          {activeTab === 'tiles' && (
            <div className="space-y-8">
              {/* Main Banner Editor */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Main KOTA GROUP Top Banner Configuration</h3>
                    <p className="text-xs text-slate-500">
                      Displayed prominently at the top of the Home Page launcher.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={bannerActive}
                      onChange={(e) => updateBanner({ active: e.target.checked })}
                      className="rounded text-blue-600"
                    />
                    <span>Banner Active</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  <div className="md:col-span-2 aspect-16/5 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 relative">
                    <img src={bannerImage} alt="Main Banner" className="w-full h-full object-cover" />
                  </div>
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-slate-700">
                      Replace Main Banner Image
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBannerImageUpload}
                      className="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700"
                    />
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Banner App Link / Verified Deep Link
                      </label>
                      <input
                        type="url"
                        value={bannerLink}
                        onChange={(e) => updateBanner({ link: e.target.value })}
                        className="w-full text-xs p-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Company Tiles Grid Editor */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base font-serif-title">
                      Company Tiles Management (All 19 Organizations)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Upload or replace company images, update link destinations, or toggle active/inactive status.
                    </p>
                  </div>
                  <button
                    onClick={resetToDefaults}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Restore Factory Defaults</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {tiles.map((tile) => (
                    <div
                      key={tile.id}
                      className={`p-4 rounded-xl border transition ${
                        tile.isActive ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-100 border-slate-300 opacity-60'
                      }`}
                    >
                      <div className="aspect-16/9 rounded-lg overflow-hidden border border-slate-200 mb-3 bg-slate-900 relative">
                        <img src={tile.image} alt={tile.name} className="w-full h-full object-cover" />
                        <label className="absolute bottom-2 right-2 p-1.5 bg-black/70 hover:bg-black text-white rounded-md cursor-pointer">
                          <Camera className="w-3.5 h-3.5" />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleTileImageUpload(tile.id, e)}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-xs text-slate-900 truncate max-w-[180px]">
                            {tile.name}
                          </h4>
                          <input
                            type="checkbox"
                            checked={tile.isActive}
                            onChange={(e) => updateTile(tile.id, { isActive: e.target.checked })}
                            className="rounded text-blue-600"
                            title="Active Toggle"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500">Action Type:</label>
                          <select
                            value={tile.actionType}
                            onChange={(e) => updateTile(tile.id, { actionType: e.target.value as any })}
                            className="w-full text-xs p-1.5 border border-slate-300 rounded bg-white mt-0.5"
                          >
                            <option value="subportal">Open Dedicated Website Layout</option>
                            <option value="link">Direct External App / Deep Link</option>
                            <option value="youtube">Open URL / YouTube Link</option>
                          </select>
                        </div>

                        {(tile.actionType === 'link' || tile.actionType === 'youtube') && (
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-500">Target URL:</label>
                            <input
                              type="text"
                              value={tile.targetUrl || ''}
                              onChange={(e) => updateTile(tile.id, { targetUrl: e.target.value })}
                              placeholder="https://..."
                              className="w-full text-xs p-1.5 border border-slate-300 rounded mt-0.5"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: TEMPLATES MANAGEMENT */}
          {activeTab === 'templates' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Partner Agreement Templates</h3>
                <p className="text-xs text-slate-500">
                  Templates dynamically inject applicant name, partner ID, guardian name, jurisdiction, and contact credentials.
                </p>
              </div>

              {(['state', 'parliamentary', 'assembly', 'taluka'] as const).map((cat) => (
                <div key={cat} className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs uppercase tracking-wide text-slate-800">
                      {cat.toUpperCase()} LEVEL PARTNER AGREEMENT TEMPLATE
                    </span>
                    <span className="text-[11px] text-slate-500">Dynamic placeholders supported</span>
                  </div>
                  <textarea
                    rows={6}
                    value={agreementTemplates[cat] || ''}
                    onChange={(e) => updateAgreementTemplate(cat, e.target.value)}
                    className="w-full text-xs p-3 font-mono bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: CONTENT */}
          {activeTab === 'content' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="font-bold text-slate-900 text-sm mb-4">
                Sub-Company Quick Content Editor
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                All sub-companies can be customized with real founder bios, photos, and contact addresses.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {Object.values(companyConfigs).map((c) => (
                  <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border border-slate-200 p-0.5 shrink-0 flex items-center justify-center">
                      <img
                        src={c.logoImage || (c.id === 'kota_construction_and_infra' ? '/assets/aistudio/logo__constraction_81dd36b5.jpeg' : '/assets/aistudio/logo__constraction_81dd36b5.jpeg')}
                        alt={`${c.name} Logo`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-xs text-slate-900 truncate">{c.name}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{c.categoryTag}</p>
                      <div className="mt-2 pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                        <span className="text-slate-400 text-[10px]">Founder: {c.founder.name}</span>
                        <span className="text-blue-600 font-semibold text-[10px]">Active</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: KOTA FOOD COURT - SELF-EMPLOYMENT MANAGEMENT */}
          {activeTab === 'foodcourt' && <AdminFoodCourtManagement />}

          {/* TAB: KOTA BRICK INDUSTRY - INDUSTRIAL MANAGEMENT */}
          {activeTab === 'brick' && <AdminBrickIndustryManagement />}

          {/* TAB: KOTA LEATHER & FOOTWEAR - SELF-EMPLOYMENT MANAGEMENT */}
          {activeTab === 'leather' && <AdminLeatherFootwearManagement />}

          {/* TAB: KOTA GEMS & JEWELLERY - MANDAL HQ BUSINESS MANAGEMENT */}
          {activeTab === 'gems' && <AdminGemsJewelleryManagement />}

          {/* TAB: SIONA PHARMACY - MEDICAL STORES MANAGEMENT */}
          {activeTab === 'siona' && <AdminSionaPharmacyManagement />}

          {/* TAB: KOTA FASHION DESIGNING SELF-EMPLOYMENT */}
          {activeTab === 'fashion' && <AdminFashionManagement />}

          {/* TAB: MANPOWER & SECURITY RECRUITMENT */}
          {activeTab === 'manpower' && <AdminManpowerManagement />}

          {/* TAB: KOTA MANUFACTURING UNITS MANAGEMENT */}
          {activeTab === 'manufacturing' && <AdminManufacturingManagement />}

          {/* TAB: LAND & JOINT VENTURE MANAGEMENT */}
          {activeTab === 'land' && <AdminLandManagement />}

          {/* TAB: KOTA TRAVELS & TRANSPORT REQUIREMENT MANAGEMENT */}
          {activeTab === 'travel' && <AdminTravelManagement />}

          {/* TAB: VICTORIA GLOBAL SCHOOL - ACADEMIC & RECRUITMENT */}
          {activeTab === 'victoria_school' && <AdminVictoriaSchoolManagement />}

          {/* TAB: MINI DEPARTMENTAL STORE APPLICATIONS */}
          {activeTab === 'ministore' && <AdminMiniStoreManagement />}

          {/* TAB: INDIA-WIDE GEOGRAPHICAL MASTER MANAGEMENT */}
          {activeTab === 'geography' && <AdminGeographicalManagement />}

          {/* TAB: INDEPENDENT CIRCLE DATABASE & 3-LEVEL APPROVAL HUB */}
          {activeTab === 'circle_governance' && <AdminCircleGovernanceHub />}

          {/* TAB: OFFICIAL WHATSAPP CHAT & AUTOMATED NOTIFICATION CONTROL */}
          {activeTab === 'whatsapp_control' && <AdminWhatsAppControl onFlash={showFlash} />}

          {/* TAB: SUPER MAIN ADMIN STATE & DISTRICT ADMIN GOVERNANCE */}
          {activeTab === 'regional_admins' && <AdminRegionalAccountsManager onFlash={showFlash} />}

          {/* TAB: MAIN ADMIN ACCOUNT, SESSION & MFA SECURITY */}
          {activeTab === 'account_security' && <AdminAccountSecurity onFlash={showFlash} />}

          {/* TAB: MAIN ADMIN SECURITY ALERT SYSTEM */}
          {activeTab === 'security_alerts' && <AdminSecurityAlerts onFlash={showFlash} />}

          {/* TAB: MAIN ADMIN GALLERY & DOCUMENTS MANAGER (CLOUDINARY fk1xrlm7) */}
          {activeTab === 'gallery_manager' && <AdminGalleryManager onFlash={showFlash} />}

          {/* TAB: KOTA IMPORT & EXPORT COMPANY CONFIDENTIAL ADMIN MANAGEMENT */}
          {activeTab === 'import_export_co' && (
            <AdminImportExportCompanyManagement onFlash={showFlash} />
          )}

          {/* TAB: KECTINDIA TRUST UNIFIED SECRETARIAT & INDEPENDENT DB HUB */}
          {activeTab === 'kectindia_trust' && (
            <AdminKectTrustHub
              onOpenKectDashboard={(tab) => {
                setKectDashboardTab(tab || 'skill_dev');
                setShowKectDashboardModal(true);
              }}
              onOpenKectSection={() => {
                openPortal('kota_education_and_charitable_trust');
                onClose();
              }}
              onOpenKectDatabaseAccess={() => {
                window.location.hash = '#kect-database-access';
                openPortal('kota_education_and_charitable_trust');
                onClose();
              }}
            />
          )}
        </div>
      </div>

      {/* Embedded KECTINDIA Secretariat Dashboard Modal launched from Central Dashboard */}
      {showKectDashboardModal && (
        <KectAdminDashboard
          isOpen={showKectDashboardModal}
          onClose={() => setShowKectDashboardModal(false)}
          initialTab={kectDashboardTab}
        />
      )}

      {/* Selected Application Details Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-60 bg-black/70 p-4 flex items-center justify-center backdrop-blur-xs">
          <div className="bg-white w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-sm">Application Inspection: {selectedApp.refNo}</h3>
                <p className="text-xs text-slate-400">{selectedApp.companyName} · {selectedApp.categoryLabel}</p>
              </div>
              <button onClick={() => setSelectedApp(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <img
                  src={selectedApp.photoUrl}
                  alt={selectedApp.applicantName}
                  className="w-16 h-16 rounded-full object-cover border border-slate-300"
                />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{selectedApp.applicantName}</h4>
                  <p className="text-slate-600">Father / Guardian: {selectedApp.guardianName}</p>
                  <p className="text-blue-700 font-mono mt-0.5">Mobile: {selectedApp.mobile} | WhatsApp: {selectedApp.whatsapp}</p>
                  <p className="text-slate-500">{selectedApp.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg">
                <div><span className="text-slate-400">State:</span> <strong className="text-slate-900">{selectedApp.state}</strong></div>
                {selectedApp.district && <div><span className="text-slate-400">District:</span> <strong>{selectedApp.district}</strong></div>}
                {selectedApp.parliamentaryConstituency && <div><span className="text-slate-400">PC:</span> <strong>{selectedApp.parliamentaryConstituency}</strong></div>}
                {selectedApp.assemblyConstituency && <div><span className="text-slate-400">AC:</span> <strong>{selectedApp.assemblyConstituency}</strong></div>}
                {selectedApp.taluka && <div><span className="text-slate-400">Taluka:</span> <strong>{selectedApp.taluka}</strong></div>}
              </div>

              <div>
                <span className="text-slate-500 font-semibold block mb-1">Residential Address:</span>
                <p className="p-3 bg-slate-50 rounded-lg text-slate-800">{selectedApp.fullAddress}</p>
              </div>

              <div>
                <span className="text-slate-500 font-semibold block mb-1">Uploaded KYC &amp; Organization Documents:</span>
                <div className="p-3 bg-blue-50 text-blue-900 rounded-lg space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono">{selectedApp.idProofName || selectedApp.documentName || 'KYC_Document.pdf'}</span>
                    <span className="text-xs font-semibold text-blue-700">Uploaded</span>
                  </div>
                  {selectedApp.addressProofName && (
                    <div className="text-[11px] font-mono">Address Proof: {selectedApp.addressProofName}</div>
                  )}
                  {selectedApp.regCertName && (
                    <div className="text-[11px] font-mono">Reg. Certificate: {selectedApp.regCertName}</div>
                  )}
                  {selectedApp.supportingDocName && (
                    <div className="text-[11px] font-mono">Supporting Doc: {selectedApp.supportingDocName}</div>
                  )}
                  {selectedApp.circleId && (
                    <div className="text-[11px] font-mono text-emerald-800 font-bold">Circle ID: {selectedApp.circleId}</div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between shrink-0">
              <span className="text-xs text-slate-500">Status: <strong className="uppercase">{selectedApp.status}</strong></span>
              <div className="flex items-center gap-2">
                {selectedApp.status !== 'approved' && (
                  <button
                    onClick={() => handleApprove(selectedApp.id)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg"
                  >
                    Approve & Generate Agreement
                  </button>
                )}
                {selectedApp.status === 'pending' && (
                  <button
                    onClick={() => {
                      rejectApplication(selectedApp.id, 'Rejected by Main Admin');
                      setSelectedApp(null);
                    }}
                    className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-semibold rounded-lg"
                  >
                    Reject
                  </button>
                )}
                <button
                  onClick={() => setSelectedApp(null)}
                  className="px-4 py-2 bg-slate-300 text-slate-700 text-xs font-semibold rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
