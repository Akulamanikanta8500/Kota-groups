import React, { useEffect } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  CreditCard,
  Database,
  ExternalLink,
  FileText,
  KeyRound,
  LayoutDashboard,
  MessageSquare,
  RefreshCw,
  Shield,
  ShieldCheck,
  Users
} from 'lucide-react';
import { useKect } from '../kect-app/KectContext';
import type { KectAdminTabId } from '../kect-app/KectAdminDashboard';
import { KECT_STATUTORY_PROFILE } from '../../data/kectInitialData';

interface AdminKectTrustHubProps {
  onOpenKectDashboard: (initialTab?: KectAdminTabId) => void;
  onOpenKectSection: () => void;
  onOpenKectDatabaseAccess: () => void;
}

export const AdminKectTrustHub: React.FC<AdminKectTrustHubProps> = ({
  onOpenKectDashboard,
  onOpenKectSection,
  onOpenKectDatabaseAccess
}) => {
  const {
    adminSession,
    isMainAdminVerified,
    unifiedApplications,
    codRecords,
    codSummary,
    approvedTeam,
    villageProjects,
    notificationLogs,
    geoDiscrepancies,
    dbAccessStatus,
    refreshAdminData,
    fetchDbAccessStatus
  } = useKect();

  const isMainAdmin = Boolean(adminSession?.role === 'main_admin' && isMainAdminVerified);

  useEffect(() => {
    if (isMainAdmin) {
      void refreshAdminData();
      void fetchDbAccessStatus();
    }
  }, [isMainAdmin, refreshAdminData, fetchDbAccessStatus]);

  const skillDevApps = unifiedApplications.filter((a) => a.type === 'skill_development');
  const welfareApps = unifiedApplications.filter((a) => a.type === 'welfare_card');
  const committeeApps = unifiedApplications.filter((a) => a.type === 'committee');
  const totalCodIssued = codSummary
    ? codSummary.generatedTrustIdCards + codSummary.generatedWelfareCards
    : codRecords.length;
  const pendingCount = unifiedApplications.filter(
    (a) => a.status === 'Pending Approval' || a.status === 'Additional Documents Requested'
  ).length;

  const quickLaunchItems: Array<{
    tab: KectAdminTabId;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }> = [
    {
      tab: 'skill_dev',
      title: 'Skill Development Applications',
      subtitle: '7-sector training batches, KYC inspection & training centre allocation',
      icon: Briefcase,
      badge: `${skillDevApps.length} records`
    },
    {
      tab: 'welfare_card',
      title: 'KECT Welfare Card Applications',
      subtitle: 'Verify eligibility, approve IDs & issue printable QR cards',
      icon: CreditCard,
      badge: `${welfareApps.length} records`
    },
    {
      tab: 'committees',
      title: '20 National Committees',
      subtitle: 'Committee nominations, designations & final approvals',
      icon: Award,
      badge: `${committeeApps.length} apps`
    },
    {
      tab: 'reporting',
      title: 'Committee Reports & Missing Register',
      subtitle: '5-level Daily Work Sheets, Monthly Account Sheets, Resolutions & Non-Sequential IDs',
      icon: FileText,
      badge: '5 Tiers'
    },
    {
      tab: 'admin_wing',
      title: 'Administration Wing Accounts',
      subtitle: 'Manage role-based Admin Wing accounts & permissions',
      icon: Users,
      badge: 'RBAC'
    },
    {
      tab: 'state_chairmen',
      title: 'State Chairmen Directory',
      subtitle: '28 States & 8 UTs State Chairmen appointments',
      icon: Building2,
      badge: '36 States/UTs'
    },
    {
      tab: 'cod_monitor',
      title: 'COD Registry & Backfill',
      subtitle: 'Certificate of Designation tracking & automated sync',
      icon: CheckCircle2,
      badge: `${totalCodIssued} issued`
    },
    {
      tab: 'village_direct',
      title: 'Village Projects & Direct Chat',
      subtitle: 'Village-level proposals, geo discrepancy audit & direct bridging',
      icon: MessageSquare,
      badge: `${villageProjects.length} projects`
    },
    {
      tab: 'db_security',
      title: 'KECT Database Password & Backups',
      subtitle: 'DB Access gate, verified SQLite backups & Main Admin password',
      icon: KeyRound,
      badge: dbAccessStatus.configured ? 'Configured' : 'Setup'
    },
    {
      tab: 'audit',
      title: 'KECT Secretariat Audit Logs',
      subtitle: 'Immutable action history & exportable audit records',
      icon: FileText,
      badge: `${notificationLogs.length} notifs`
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-[#1c0d07] via-[#2b1810] to-[#1c0d07] text-amber-50 rounded-2xl border-2 border-amber-500/60 p-6 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/50">
                UNIFIED SUPER MAIN ADMIN WORKSPACE
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                Independent DB: .data/kect_india.db
              </span>
            </div>
            <h3 className="text-xl font-black text-amber-100 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-amber-400 shrink-0" />
              <span>KECTINDIA — Kota Education &amp; Charitable Trust</span>
            </h3>
            <p className="text-xs text-amber-200/80">
              Regd: {KECT_STATUTORY_PROFILE.registrationNumber} · Managing Trustee:{' '}
              {KECT_STATUTORY_PROFILE.managingTrustee} · Active Session:{' '}
              <strong className="text-amber-100">
                {adminSession?.displayName || 'Super Main Admin'}
              </strong>{' '}
              ({isMainAdmin ? 'Single Sign-On Verified' : 'Awaiting Verification'})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshAdminData()}
              className="px-3.5 py-2 rounded-xl bg-black/40 hover:bg-black/60 text-amber-200 border border-amber-700/60 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh KECT Stats</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenKectDashboard('skill_dev')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 text-xs font-black flex items-center gap-1.5 shadow cursor-pointer"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Open Full KECT Secretariat Dashboard</span>
            </button>
            <button
              type="button"
              onClick={onOpenKectSection}
              className="px-3.5 py-2 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-200 border border-emerald-500/50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open KECTINDIA Section UI</span>
            </button>
            <button
              type="button"
              onClick={onOpenKectDatabaseAccess}
              className="px-3.5 py-2 rounded-xl bg-amber-950/80 hover:bg-amber-900/70 text-amber-200 border border-amber-600/50 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              <span>KECT Database Console</span>
            </button>
          </div>
        </div>
      </div>

      {/* Independent DB & KPI Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500 uppercase">
            KECT Applications
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {unifiedApplications.length}
          </div>
          <div className="text-[11px] text-amber-700 font-medium mt-0.5">
            {pendingCount} pending review
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500 uppercase">
            Approved Team &amp; COD
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{approvedTeam.length}</div>
          <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
            {totalCodIssued} COD / ID cards issued
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500 uppercase">
            Village Projects
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{villageProjects.length}</div>
          <div className="text-[11px] text-slate-600 font-medium mt-0.5">
            {geoDiscrepancies.length} geo discrepancy alerts
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500 uppercase">
            Database Isolation
          </div>
          <div className="text-sm font-black text-emerald-700 mt-1.5 flex items-center gap-1.5">
            <Shield className="w-4 h-4 shrink-0" />
            <span>DB 01 Preserved</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            kect_india.db + kect_india_test.db
          </div>
        </div>
      </div>

      {/* Direct KECT Secretariat Module Launchers */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="font-bold text-slate-900 text-sm">
              KECTINDIA Secretariat &amp; Committee Modules
            </h4>
            <p className="text-xs text-slate-500">
              Launch any KECTINDIA administrative module directly using your unified Super Main Admin session.
            </p>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 self-start">
            SSO: 1 SUPER MAIN ADMIN SESSION
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {quickLaunchItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => onOpenKectDashboard(item.tab)}
                className="text-left p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-400 transition group cursor-pointer flex items-start gap-3"
              >
                <div className="p-2 rounded-lg bg-amber-100 text-amber-800 group-hover:bg-amber-500 group-hover:text-white transition shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs text-slate-900 truncate">
                      {item.title}
                    </span>
                    {item.badge && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{item.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
