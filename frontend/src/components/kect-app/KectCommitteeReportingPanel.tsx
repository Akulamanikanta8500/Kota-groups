import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FileText,
  Calculator,
  Scale,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
  Calendar,
  Building2,
  ClipboardCheck,
  BarChart3,
  BookOpen,
  UserCheck
} from 'lucide-react';
import { useKect } from './KectContext';
import { KectGeoLevel } from '../../types/kectTypes';
import { KectCommitteeMeetingSection } from './KectCommitteeMeetingSection';
import { KectCommitteeAccountsSection } from './KectCommitteeAccountsSection';
import { KectMemberDailyWorkSection } from './KectMemberDailyWorkSection';

interface CommitteeRecord {
  committee_id: string;
  geo_id: string;
  level: string;
  committee_name: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
  chairman_name: string;
  is_active: number;
  created_at: string;
}

interface DailyWorkSheetRow {
  report_id: string;
  committee_id: string;
  level: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
  report_date: string;
  chairman_name: string;
  secretary_name: string;
  activities_summary: string;
  beneficiaries_count: number;
  field_visits_count: number;
  issues_noticed: string;
  next_day_plan: string;
  upward_target_level: string;
  submitted_by: string;
  submitted_by_role: string;
  submitted_at: string;
}

interface MonthlyAccountSheetRow {
  report_id: string;
  committee_id: string;
  level: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
  report_month: string;
  opening_balance: number;
  total_receipts_credit: number;
  total_payments_debit: number;
  closing_balance: number;
  auditor_remarks: string;
  upward_target_level: string;
  submitted_by: string;
  submitted_at: string;
}

interface MonthlyResolutionRow {
  report_id: string;
  committee_id: string;
  level: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
  report_month: string;
  meeting_date: string;
  members_present_count: number;
  resolution_number: string;
  resolution_title: string;
  resolution_text: string;
  proposer_name: string;
  seconder_name: string;
  upward_target_level: string;
  submitted_by: string;
  submitted_at: string;
}

interface ReportReviewRow {
  review_id: string;
  report_type: string;
  report_id: string;
  committee_id: string;
  review_status: string;
  remarks: string;
  reviewed_by: string;
  reviewed_at: string;
}

interface PerformanceCommitteeRow {
  committee_id: string;
  committee_name: string;
  level: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
  chairman_name: string;
  monthlyStatus: string;
  isLate: boolean;
  reminderMessage: string;
  meetingId: string | null;
  meetingDate: string | null;
  approvalStatus: string | null;
  bookDocsCount: number;
  approvedClosingBalance: number;
  approvedIncome: number;
  approvedExpense: number;
  pendingFinancialCount: number;
  memberDailyReportsCount: number;
}

interface DashboardPayload {
  targetDate: string;
  targetMonth: string;
  callerRole: string;
  committees: CommitteeRecord[];
  dailyWorkSheets: DailyWorkSheetRow[];
  monthlyAccountSheets: MonthlyAccountSheetRow[];
  monthlyResolutions: MonthlyResolutionRow[];
  reviews: ReportReviewRow[];
  missingDailyRegister: {
    date: string;
    totalActiveCommittees: number;
    submittedCount: number;
    missingCount: number;
    complianceRatePercent: number;
    missingCommittees: CommitteeRecord[];
  };
  monthlyPerformanceDashboard?: {
    month: string;
    mandatoryWindow: string;
    isPastDeadline: boolean;
    totalCommittees: number;
    compliantOrSubmittedCount: number;
    complianceRatePercent: number;
    statusCounts: Record<string, number>;
    committeeRows: PerformanceCommitteeRow[];
    reminders: Array<{
      committee_id: string;
      committee_name: string;
      level: string;
      location: string;
      monthlyStatus: string;
      isLate: boolean;
      message: string;
    }>;
  };
}

export type ReportingSubTab =
  | 'performance_dashboard'
  | 'monthly_meetings'
  | 'monthly_accounts'
  | 'member_daily'
  | 'daily_work'
  | 'monthly_account'
  | 'monthly_resolution'
  | 'missing_register'
  | 'register_id';

interface KectCommitteeReportingPanelProps {
  defaultLevel?: KectGeoLevel | 'national';
  defaultState?: string;
  defaultDistrict?: string;
  defaultMandal?: string;
  defaultVillage?: string;
  locationTitle?: string;
  initialTab?: ReportingSubTab;
  memberOnlyMode?: boolean;
}

const NINE_STATUS_ORDER = [
  'Not Started',
  'Meeting Scheduled',
  'Meeting Completed',
  'Minutes Pending',
  'Book Copy Pending',
  'Submitted for Review',
  'Approved',
  'Rejected / Correction Required',
  'Late Submission'
];

const STATUS_BADGE_STYLE: Record<string, string> = {
  Approved: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  'Submitted for Review': 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  'Rejected / Correction Required': 'bg-red-500/20 text-red-300 border-red-500/40',
  'Late Submission': 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  'Book Copy Pending': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  'Minutes Pending': 'bg-yellow-500/20 text-yellow-200 border-yellow-500/40',
  'Meeting Scheduled': 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  'Meeting Completed': 'bg-teal-500/20 text-teal-300 border-teal-500/40',
  'Not Started': 'bg-stone-700/40 text-stone-300 border-stone-500/40'
};

export const KectCommitteeReportingPanel: React.FC<KectCommitteeReportingPanelProps> = ({
  defaultLevel = 'national',
  defaultState = 'India',
  defaultDistrict = '',
  defaultMandal = '',
  defaultVillage = '',
  locationTitle,
  initialTab,
  memberOnlyMode = false
}) => {
  const { adminSession, chatSession, isMainAdminVerified } = useKect();
  const isMainAdmin = Boolean(adminSession && adminSession.role === 'main_admin' && isMainAdminVerified);
  const canAccessCommitteeAdmin = Boolean(
    !memberOnlyMode &&
      adminSession?.token &&
      ['main_admin', 'state_admin', 'district_admin', 'mandal_admin', 'village_admin'].includes(
        adminSession.role
      )
  );
  const canAccessMemberDaily = Boolean(
    canAccessCommitteeAdmin ||
      (adminSession?.token && ['admin_member', 'state_chairman'].includes(adminSession.role)) ||
      (chatSession?.chatToken && !chatSession.isTestDb)
  );

  const authHeaders = useMemo<Record<string, string>>(() => {
    const hdrs: Record<string, string> = {};
    if (adminSession?.token) hdrs.Authorization = `Bearer ${adminSession.token}`;
    if (chatSession?.chatToken && !chatSession.isTestDb) hdrs['X-Kect-Chat-Token'] = chatSession.chatToken;
    return hdrs;
  }, [adminSession?.token, chatSession?.chatToken, chatSession?.isTestDb]);

  const [subTab, setSubTab] = useState<ReportingSubTab>(() => {
    if (initialTab) return initialTab;
    return canAccessCommitteeAdmin ? 'performance_dashboard' : 'member_daily';
  });
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [targetDate, setTargetDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [targetMonth, setTargetMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Scoped submission target fields
  const [formLevel, setFormLevel] = useState<'national' | 'state' | 'district' | 'mandal' | 'village'>(
    defaultLevel === 'state' || defaultLevel === 'district' || defaultLevel === 'mandal' || defaultLevel === 'village'
      ? defaultLevel
      : 'national'
  );
  const [formState, setFormState] = useState(defaultLevel === 'national' ? 'India' : defaultState || '');
  const [formDistrict, setFormDistrict] = useState(defaultDistrict || '');
  const [formMandal, setFormMandal] = useState(defaultMandal || '');
  const [formVillage, setFormVillage] = useState(defaultVillage || '');

  // Register Committee ID form
  const [regCommitteeName, setRegCommitteeName] = useState('');
  const [regChairmanName, setRegChairmanName] = useState('');

  // Legacy 1-Page Daily Work Sheet form
  const [dailyDate, setDailyDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dailyChairman, setDailyChairman] = useState('');
  const [dailySecretary, setDailySecretary] = useState('');
  const [dailySummary, setDailySummary] = useState('');
  const [dailyBeneficiaries, setDailyBeneficiaries] = useState('0');
  const [dailyFieldVisits, setDailyFieldVisits] = useState('0');
  const [dailyIssues, setDailyIssues] = useState('');
  const [dailyNextPlan, setDailyNextPlan] = useState('');

  // Legacy 1-Page Monthly Account Sheet form
  const [accMonth, setAccMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [accOpening, setAccOpening] = useState('0');
  const [accReceipts, setAccReceipts] = useState('0');
  const [accPayments, setAccPayments] = useState('0');
  const [accClosing, setAccClosing] = useState('0');
  const [accRemarks, setAccRemarks] = useState('');

  // Legacy 1-Page Monthly Resolution form
  const [resMonth, setResMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [resMeetingDate, setResMeetingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [resMembersPresent, setResMembersPresent] = useState('5');
  const [resTitle, setResTitle] = useState('');
  const [resText, setResText] = useState('');
  const [resProposer, setResProposer] = useState('');
  const [resSeconder, setResSeconder] = useState('');

  // Super Main Admin Review modal state
  const [reviewTarget, setReviewTarget] = useState<{
    reportType: 'daily_work_sheet' | 'monthly_account_sheet' | 'monthly_resolution';
    reportId: string;
    committeeId: string;
  } | null>(null);
  const [reviewStatus, setReviewStatus] = useState<'Verified' | 'Noted' | 'Clarification Requested'>('Verified');
  const [reviewRemarks, setReviewRemarks] = useState('');

  const expectedClosing = useMemo(() => {
    const o = Number(accOpening || 0);
    const r = Number(accReceipts || 0);
    const p = Number(accPayments || 0);
    return Number.isFinite(o + r - p) ? o + r - p : 0;
  }, [accOpening, accReceipts, accPayments]);

  const balanceMismatch = Math.abs(expectedClosing - Number(accClosing || 0)) >= 0.01;

  const fetchDashboard = useCallback(async () => {
    if (!canAccessCommitteeAdmin || !adminSession?.token) return;
    setLoading(true);
    try {
      const qs = new URLSearchParams({ date: targetDate, month: targetMonth });
      const resp = await fetch(`/api/kect/reports/dashboard?${qs.toString()}`, {
        headers: { Authorization: `Bearer ${adminSession.token}` }
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Failed to load Committee Reporting Dashboard.');
      setDashboard(body);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load reporting dashboard.'
      });
    } finally {
      setLoading(false);
    }
  }, [canAccessCommitteeAdmin, adminSession?.token, targetDate, targetMonth]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (!canAccessCommitteeAdmin && !canAccessMemberDaily) {
    return (
      <div className="bg-[#241208] border border-amber-800/50 rounded-2xl p-6 text-center space-y-2.5 text-amber-100">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center mx-auto text-amber-300">
          <Lock className="w-6 h-6" />
        </div>
        <h4 className="text-base font-black text-amber-200">
          Restricted Official Committee Management &amp; Daily Work System
        </h4>
        <p className="text-xs text-amber-200/80 max-w-lg mx-auto leading-relaxed">
          Monthly Committee Meetings, Digital Minutes, Resolution Books, Monthly Accounts, Performance Tracking, and Member Daily Work Reports are protected internal records. Sign in as an Approved KECT Member, Committee Admin, or Super Main Admin to proceed.
        </p>
      </div>
    );
  }

  const locationPayload = {
    level: formLevel,
    state: formLevel === 'national' ? 'India' : formState.trim(),
    district: formDistrict.trim(),
    mandal: formMandal.trim(),
    village: formVillage.trim()
  };

  const handleRegisterCommittee = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const resp = await fetch('/api/kect/reports/committees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          ...locationPayload,
          committeeName: regCommitteeName.trim(),
          chairmanName: regChairmanName.trim()
        })
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Committee ID allocation failed.');
      setFeedback({
        type: 'success',
        text: `Non-Sequential Committee ID allocated: ${body.committee.committee_id}`
      });
      setRegCommitteeName('');
      setRegChairmanName('');
      await fetchDashboard();
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Failed to allocate ID.' });
    }
  };

  const handleSubmitDaily = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const resp = await fetch('/api/kect/reports/daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          ...locationPayload,
          reportDate: dailyDate,
          chairmanName: dailyChairman.trim(),
          secretaryName: dailySecretary.trim(),
          activitiesSummary: dailySummary.trim(),
          beneficiariesCount: Number(dailyBeneficiaries || 0),
          fieldVisitsCount: Number(dailyFieldVisits || 0),
          issuesNoticed: dailyIssues.trim(),
          nextDayPlan: dailyNextPlan.trim()
        })
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Daily Work Sheet submission failed.');
      setFeedback({
        type: 'success',
        text: `1-Page Daily Work Sheet locked & recorded (${body.report.report_id} · CID: ${body.committee.committee_id}).`
      });
      setDailySummary('');
      setDailyIssues('');
      setDailyNextPlan('');
      await fetchDashboard();
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Submission failed.' });
    }
  };

  const handleSubmitMonthlyAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const resp = await fetch('/api/kect/reports/monthly-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          ...locationPayload,
          reportMonth: accMonth,
          openingBalance: Number(accOpening || 0),
          totalReceiptsCredit: Number(accReceipts || 0),
          totalPaymentsDebit: Number(accPayments || 0),
          closingBalance: Number(accClosing || 0),
          auditorRemarks: accRemarks.trim()
        })
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Monthly Account Sheet submission failed.');
      setFeedback({
        type: 'success',
        text: `1-Page Monthly Account Sheet locked & audited (${body.report.report_id}).`
      });
      setAccRemarks('');
      await fetchDashboard();
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Submission failed.' });
    }
  };

  const handleSubmitResolution = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const resp = await fetch('/api/kect/reports/monthly-resolution', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          ...locationPayload,
          reportMonth: resMonth,
          meetingDate: resMeetingDate,
          membersPresentCount: Number(resMembersPresent || 0),
          quorumConfirmed: true,
          resolutionTitle: resTitle.trim(),
          resolutionText: resText.trim(),
          proposerName: resProposer.trim(),
          seconderName: resSeconder.trim()
        })
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Monthly Committee Resolution submission failed.');
      setFeedback({
        type: 'success',
        text: `1-Page Monthly Resolution locked (${body.report.resolution_number}).`
      });
      setResTitle('');
      setResText('');
      await fetchDashboard();
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Submission failed.' });
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget || !isMainAdmin) return;
    setFeedback(null);
    try {
      const resp = await fetch('/api/kect/reports/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          ...reviewTarget,
          reviewStatus,
          remarks: reviewRemarks.trim()
        })
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Review recording failed.');
      setFeedback({
        type: 'success',
        text: `Append-only Super Main Admin Review ${body.review.review_id} recorded.`
      });
      setReviewTarget(null);
      setReviewRemarks('');
      await fetchDashboard();
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Review failed.' });
    }
  };

  const perf = dashboard?.monthlyPerformanceDashboard;
  const filteredPerfRows = useMemo(() => {
    const rows = perf?.committeeRows || [];
    if (statusFilter === 'All') return rows;
    return rows.filter((r) => r.monthlyStatus === statusFilter);
  }, [perf?.committeeRows, statusFilter]);

  const effectiveTab: ReportingSubTab = !canAccessCommitteeAdmin ? 'member_daily' : subTab;

  return (
    <div className="space-y-4 text-xs text-amber-50 bg-[#1f1009] p-4 sm:p-5 rounded-2xl border border-amber-800/50">
      {/* Header Summary */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-amber-900/50 pb-4">
        <div>
          <div className="text-[11px] font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>
              KECTINDIA Complete Committee Management System {locationTitle ? `· ${locationTitle}` : ''}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-white mt-0.5">
            {canAccessCommitteeAdmin
              ? 'Monthly Meetings, Resolution Book, Accounts, Daily Work Reports & Performance Compliance'
              : 'Registered Member Daily Work Report Workspace'}
          </h3>
          <p className="text-[11px] text-amber-200/80">
            Active User: <strong className="text-amber-300">{adminSession?.displayName || chatSession?.fullName}</strong> ·{' '}
            {canAccessCommitteeAdmin ? '5-Level Jurisdiction Control' : 'Verified Member Daily Reporting'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-black/40 border border-amber-800/50 rounded-xl px-2.5 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            <input
              type="month"
              value={targetMonth}
              onChange={(e) => setTargetMonth(e.target.value)}
              className="bg-transparent text-amber-100 text-xs focus:outline-hidden"
            />
          </div>
          {canAccessCommitteeAdmin && (
            <>
              <div className="flex items-center gap-1.5 bg-black/40 border border-amber-800/50 rounded-xl px-2.5 py-1.5">
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="bg-transparent text-amber-100 text-xs focus:outline-hidden"
                />
              </div>
              <button
                type="button"
                onClick={fetchDashboard}
                disabled={loading}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-200 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      {canAccessCommitteeAdmin && dashboard && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-black/35 border border-amber-900/50 rounded-xl p-3">
            <div className="text-[10px] text-amber-300/80 uppercase font-bold">Active 5-Tier Committees</div>
            <div className="text-lg font-black text-white mt-0.5 tabular-nums">
              {dashboard.missingDailyRegister.totalActiveCommittees}
            </div>
          </div>
          <div className="bg-black/35 border border-emerald-800/50 rounded-xl p-3">
            <div className="text-[10px] text-emerald-300 uppercase font-bold">
              Monthly Meeting Compliance ({targetMonth})
            </div>
            <div className="text-lg font-black text-emerald-400 mt-0.5 tabular-nums">
              {perf?.compliantOrSubmittedCount ?? 0}/{perf?.totalCommittees ?? 0} ({perf?.complianceRatePercent ?? 0}%)
            </div>
          </div>
          <div className="bg-black/35 border border-red-800/50 rounded-xl p-3">
            <div className="text-[10px] text-red-300 uppercase font-bold">Pending / Late Reminders</div>
            <div className="text-lg font-black text-red-400 mt-0.5 tabular-nums">
              {perf?.reminders.length ?? 0}
            </div>
          </div>
          <div className="bg-black/35 border border-amber-900/50 rounded-xl p-3">
            <div className="text-[10px] text-amber-300/80 uppercase font-bold">Daily Sheets Missing ({dashboard.targetDate})</div>
            <div className="text-lg font-black text-amber-300 mt-0.5 tabular-nums">
              {dashboard.missingDailyRegister.missingCount}
            </div>
          </div>
        </div>
      )}

      {feedback && (
        <div
          className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
              : 'bg-red-950/60 border-red-500/50 text-red-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="font-bold cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      {canAccessCommitteeAdmin && (
        <div className="flex flex-wrap gap-1.5 bg-black/30 p-1.5 rounded-xl border border-amber-900/40">
          {(
            [
              { id: 'performance_dashboard', label: '1. Performance Dashboard', icon: BarChart3 },
              { id: 'monthly_meetings', label: '2. Monthly Meetings & Book', icon: BookOpen },
              { id: 'monthly_accounts', label: '3. Monthly Accounts', icon: Calculator },
              { id: 'member_daily', label: '4. Member Daily Work', icon: UserCheck },
              { id: 'daily_work', label: '1-Page Daily Sheet', icon: FileText },
              { id: 'monthly_account', label: '1-Page Account Sheet', icon: Calculator },
              { id: 'monthly_resolution', label: '1-Page Resolution', icon: Scale },
              { id: 'missing_register', label: `Missing Register (${dashboard?.missingDailyRegister.missingCount ?? 0})`, icon: AlertTriangle },
              { id: 'register_id', label: `Committee IDs (${dashboard?.committees.length ?? 0})`, icon: Building2 }
            ] as Array<{ id: ReportingSubTab; label: string; icon: React.ComponentType<{ className?: string }> }>
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer transition ${
                  effectiveTab === t.id
                    ? 'bg-amber-500 text-stone-950'
                    : 'text-amber-200/80 hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Shared Committee Level / Jurisdiction Selector */}
      {canAccessCommitteeAdmin &&
        ['monthly_meetings', 'daily_work', 'monthly_account', 'monthly_resolution', 'register_id'].includes(effectiveTab) && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-black/30 p-3 rounded-xl border border-amber-900/40">
            <div>
              <label className="block text-[10px] text-amber-300 font-bold mb-1">Committee Level</label>
              <select
                value={formLevel}
                onChange={(e) => setFormLevel(e.target.value as any)}
                className="w-full px-2.5 py-1.5 bg-black/60 border border-amber-800/50 rounded-lg text-amber-100"
              >
                <option value="national">National</option>
                <option value="state">State</option>
                <option value="district">District</option>
                <option value="mandal">Mandal / Block / Taluka</option>
                <option value="village">Village</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-amber-300 font-bold mb-1">State</label>
              <input
                type="text"
                disabled={formLevel === 'national'}
                value={formLevel === 'national' ? 'India' : formState}
                onChange={(e) => setFormState(e.target.value)}
                placeholder="State Name"
                className="w-full px-2.5 py-1.5 bg-black/60 border border-amber-800/50 rounded-lg text-amber-100 disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-[10px] text-amber-300 font-bold mb-1">District</label>
              <input
                type="text"
                disabled={formLevel === 'national' || formLevel === 'state'}
                value={formDistrict}
                onChange={(e) => setFormDistrict(e.target.value)}
                placeholder="District Name"
                className="w-full px-2.5 py-1.5 bg-black/60 border border-amber-800/50 rounded-lg text-amber-100 disabled:opacity-40"
              />
            </div>
            <div>
              <label className="block text-[10px] text-amber-300 font-bold mb-1">Mandal / Block</label>
              <input
                type="text"
                disabled={formLevel !== 'mandal' && formLevel !== 'village'}
                value={formMandal}
                onChange={(e) => setFormMandal(e.target.value)}
                placeholder="Mandal Name"
                className="w-full px-2.5 py-1.5 bg-black/60 border border-amber-800/50 rounded-lg text-amber-100 disabled:opacity-40"
              />
            </div>
            <div>
              <label className="block text-[10px] text-amber-300 font-bold mb-1">Village</label>
              <input
                type="text"
                disabled={formLevel !== 'village'}
                value={formVillage}
                onChange={(e) => setFormVillage(e.target.value)}
                placeholder="Village Name"
                className="w-full px-2.5 py-1.5 bg-black/60 border border-amber-800/50 rounded-lg text-amber-100 disabled:opacity-40"
              />
            </div>
          </div>
        )}

      {/* MODULE 4: MONTHLY COMMITTEE PERFORMANCE DASHBOARD */}
      {effectiveTab === 'performance_dashboard' && canAccessCommitteeAdmin && (
        <div className="space-y-4">
          {/* 9-State Lifecycle Status Counters */}
          <div className="bg-black/35 p-3.5 rounded-xl border border-amber-900/50 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-black text-amber-300">
                Monthly Committee Lifecycle Matrix — {perf?.month} (Mandatory Window: {perf?.mandatoryWindow})
              </div>
              <button
                type="button"
                onClick={() => setStatusFilter('All')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer border ${
                  statusFilter === 'All'
                    ? 'bg-amber-500 text-stone-950 border-amber-400'
                    : 'bg-black/40 text-amber-200 border-amber-800/40'
                }`}
              >
                Show All ({perf?.totalCommittees ?? 0})
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-1.5">
              {NINE_STATUS_ORDER.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`p-2 rounded-lg border text-left cursor-pointer transition ${
                    statusFilter === st ? 'ring-2 ring-amber-400' : ''
                  } ${STATUS_BADGE_STYLE[st]}`}
                >
                  <div className="text-[9px] font-bold leading-tight">{st}</div>
                  <div className="text-base font-black tabular-nums mt-0.5">
                    {perf?.statusCounts?.[st] ?? 0}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Pending Reminders */}
          {perf && perf.reminders.length > 0 && (
            <div className="bg-orange-950/35 border border-orange-500/40 rounded-xl p-3 space-y-1.5">
              <div className="font-black text-orange-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Monthly Meeting Compliance Reminders ({perf.reminders.length})</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto">
                {perf.reminders.slice(0, 12).map((rem) => (
                  <div key={rem.committee_id} className="bg-black/40 px-2.5 py-1.5 rounded-lg border border-orange-800/40 text-[11px]">
                    <span className="font-bold text-white">{rem.committee_name}</span> ({rem.monthlyStatus}) —{' '}
                    <span className="text-orange-200/90">{rem.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Committee Performance Table */}
          <div className="space-y-2">
            <h4 className="font-bold text-amber-300">
              Committee-Wise Monthly Performance &amp; Approved Accounts Summary ({filteredPerfRows.length})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredPerfRows.map((row) => (
                <div key={row.committee_id} className="bg-black/35 p-3 rounded-xl border border-amber-900/40 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-amber-300">{row.committee_id}</span>
                      <div className="font-bold text-white truncate">{row.committee_name}</div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        STATUS_BADGE_STYLE[row.monthlyStatus] || ''
                      }`}
                    >
                      {row.monthlyStatus}
                    </span>
                  </div>
                  <div className="text-[11px] text-amber-200/80">
                    {row.level.toUpperCase()} · {[row.village, row.mandal, row.district, row.state].filter(Boolean).join(', ')}
                  </div>
                  <div className="text-[11px] text-amber-100/90 flex flex-wrap gap-3">
                    <span>Book Pages: <strong>{row.bookDocsCount}</strong></span>
                    <span>Approved Closing: <strong className="text-emerald-300">₹{row.approvedClosingBalance.toFixed(2)}</strong></span>
                    <span>Pending Ledger: <strong>{row.pendingFinancialCount}</strong></span>
                    <span>Member Daily Reports: <strong>{row.memberDailyReportsCount}</strong></span>
                  </div>
                  <div className="text-[10px] text-amber-300/80">{row.reminderMessage}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODULE 1: MONTHLY MEETINGS, DIGITAL MINUTES & PHYSICAL RESOLUTION BOOK */}
      {effectiveTab === 'monthly_meetings' && canAccessCommitteeAdmin && (
        <KectCommitteeMeetingSection
          authHeaders={authHeaders}
          locationPayload={locationPayload}
          targetMonth={targetMonth}
          isMainAdmin={isMainAdmin}
          onRefreshDashboard={fetchDashboard}
          onFeedback={setFeedback}
        />
      )}

      {/* MODULE 2: MONTHLY ACCOUNTS MANAGEMENT */}
      {effectiveTab === 'monthly_accounts' && canAccessCommitteeAdmin && (
        <KectCommitteeAccountsSection
          authHeaders={authHeaders}
          targetMonth={targetMonth}
          isMainAdmin={isMainAdmin}
          onRefreshDashboard={fetchDashboard}
          onFeedback={setFeedback}
        />
      )}

      {/* MODULE 3: REGISTERED MEMBER DAILY WORK REPORT */}
      {effectiveTab === 'member_daily' && canAccessMemberDaily && (
        <KectMemberDailyWorkSection
          authHeaders={authHeaders}
          targetMonth={targetMonth}
          isMainAdmin={isMainAdmin}
          isCommitteeAdmin={canAccessCommitteeAdmin}
          onRefreshDashboard={canAccessCommitteeAdmin ? fetchDashboard : undefined}
          onFeedback={setFeedback}
        />
      )}

      {/* LEGACY TAB: 1-PAGE DAILY WORK SHEET (IMMUTABLE) */}
      {effectiveTab === 'daily_work' && canAccessCommitteeAdmin && (
        <div className="space-y-4">
          <form onSubmit={handleSubmitDaily} className="bg-black/35 p-4 rounded-xl border border-amber-900/50 space-y-3">
            <div className="font-black text-amber-300 flex items-center justify-between">
              <span>Official Document 1 — One-Page Daily Work Sheet (Duplicate Date Locked)</span>
              <span className="text-[10px] text-amber-400/80">1 Report / Committee / Day</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Report Date *</label>
                <input
                  type="date"
                  required
                  value={dailyDate}
                  onChange={(e) => setDailyDate(e.target.value)}
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Committee Chairman *</label>
                <input
                  type="text"
                  required
                  value={dailyChairman}
                  onChange={(e) => setDailyChairman(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Secretary / Coordinator</label>
                <input
                  type="text"
                  value={dailySecretary}
                  onChange={(e) => setDailySecretary(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] text-amber-200/80 mb-1">Daily Field &amp; Welfare Work Summary (Min 10 chars) *</label>
              <textarea
                rows={3}
                required
                minLength={10}
                value={dailySummary}
                onChange={(e) => setDailySummary(e.target.value)}
                placeholder="Summarize today's field visits, welfare assistance, inspections, and citizen outreach..."
                className="w-full px-3 py-2 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Beneficiaries Assisted</label>
                <input
                  type="number"
                  min={0}
                  value={dailyBeneficiaries}
                  onChange={(e) => setDailyBeneficiaries(e.target.value)}
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Field Visits Completed</label>
                <input
                  type="number"
                  min={0}
                  value={dailyFieldVisits}
                  onChange={(e) => setDailyFieldVisits(e.target.value)}
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Issues Noticed</label>
                <input
                  type="text"
                  value={dailyIssues}
                  onChange={(e) => setDailyIssues(e.target.value)}
                  placeholder="Gaps / Needs"
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Next Day Plan</label>
                <input
                  type="text"
                  value={dailyNextPlan}
                  onChange={(e) => setDailyNextPlan(e.target.value)}
                  placeholder="Action items"
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl cursor-pointer inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Lock &amp; Submit 1-Page Daily Work Sheet</span>
            </button>
          </form>

          <div className="space-y-2">
            <h4 className="font-bold text-amber-300">Submitted Daily Work Sheets (Immutable Vault)</h4>
            {(dashboard?.dailyWorkSheets || []).length === 0 ? (
              <div className="p-4 bg-black/25 rounded-xl border border-amber-900/40 text-amber-300/70">
                No Daily Work Sheets recorded yet under your visible jurisdiction.
              </div>
            ) : (
              dashboard!.dailyWorkSheets.map((d) => (
                <div key={d.report_id} className="bg-black/35 p-3 rounded-xl border border-amber-900/40 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-amber-300">{d.report_id}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-200 font-mono text-[10px]">
                        {d.committee_id}
                      </span>
                      <span className="text-emerald-400 font-bold">{d.report_date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-amber-300/80 uppercase">
                        Upward → {d.upward_target_level}
                      </span>
                      {isMainAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setReviewTarget({
                              reportType: 'daily_work_sheet',
                              reportId: d.report_id,
                              committeeId: d.committee_id
                            });
                            setReviewRemarks('');
                          }}
                          className="px-2 py-1 rounded bg-emerald-600/25 border border-emerald-500/40 text-emerald-200 text-[10px] font-bold cursor-pointer"
                        >
                          Verify / Remark
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-amber-100">{d.activities_summary}</p>
                  <div className="text-[11px] text-amber-300/80">
                    Chairman: {d.chairman_name} · Beneficiaries: {d.beneficiaries_count} · Visits: {d.field_visits_count} · Submitted by {d.submitted_by}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* LEGACY TAB: 1-PAGE MONTHLY ACCOUNT SHEET (IMMUTABLE) */}
      {effectiveTab === 'monthly_account' && canAccessCommitteeAdmin && (
        <div className="space-y-4">
          <form onSubmit={handleSubmitMonthlyAccount} className="bg-black/35 p-4 rounded-xl border border-amber-900/50 space-y-3">
            <div className="font-black text-amber-300 flex items-center justify-between">
              <span>Official Document 2 — One-Page Monthly Account Sheet (Strict Balance Audit)</span>
              <span className={`text-[11px] font-mono ${balanceMismatch ? 'text-red-400' : 'text-emerald-400'}`}>
                Expected Closing: ₹{expectedClosing.toFixed(2)}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Month (YYYY-MM) *</label>
                <input
                  type="month"
                  required
                  value={accMonth}
                  onChange={(e) => setAccMonth(e.target.value)}
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Opening Balance (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  required
                  value={accOpening}
                  onChange={(e) => setAccOpening(e.target.value)}
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Receipts / Credit (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  required
                  value={accReceipts}
                  onChange={(e) => setAccReceipts(e.target.value)}
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Payments / Debit (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  required
                  value={accPayments}
                  onChange={(e) => setAccPayments(e.target.value)}
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Closing Balance (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  required
                  value={accClosing}
                  onChange={(e) => setAccClosing(e.target.value)}
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] text-amber-200/80 mb-1">Voucher / Ledger Remarks</label>
              <input
                type="text"
                value={accRemarks}
                onChange={(e) => setAccRemarks(e.target.value)}
                placeholder="Summary of receipts & disbursements..."
                className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
            </div>
            {balanceMismatch && (
              <div className="p-2 rounded-lg bg-red-950/60 border border-red-500/40 text-red-200 text-[11px]">
                Arithmetic Check Failed: Opening + Credit - Debit must equal Closing Balance (Expected ₹{expectedClosing.toFixed(2)}).
              </div>
            )}
            <button
              type="submit"
              disabled={balanceMismatch}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Lock &amp; Submit 1-Page Monthly Account Sheet</span>
            </button>
          </form>

          <div className="space-y-2">
            <h4 className="font-bold text-amber-300">Submitted Monthly Account Sheets</h4>
            {(dashboard?.monthlyAccountSheets || []).map((m) => (
              <div key={m.report_id} className="bg-black/35 p-3 rounded-xl border border-amber-900/40 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-amber-300">{m.report_id}</span> ·{' '}
                  <span className="text-white font-bold">{m.report_month}</span> · CID:{' '}
                  <span className="font-mono text-amber-200">{m.committee_id}</span>
                  <div className="text-[11px] text-amber-200/80 mt-0.5">
                    Opening ₹{m.opening_balance.toFixed(2)} + Credit ₹{m.total_receipts_credit.toFixed(2)} − Debit ₹{m.total_payments_debit.toFixed(2)} = <strong className="text-emerald-300">Closing ₹{m.closing_balance.toFixed(2)}</strong>
                  </div>
                </div>
                {isMainAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setReviewTarget({
                        reportType: 'monthly_account_sheet',
                        reportId: m.report_id,
                        committeeId: m.committee_id
                      });
                      setReviewRemarks('');
                    }}
                    className="px-2.5 py-1 rounded bg-emerald-600/25 border border-emerald-500/40 text-emerald-200 text-[10px] font-bold cursor-pointer"
                  >
                    Verify / Remark
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LEGACY TAB: 1-PAGE MONTHLY RESOLUTION (IMMUTABLE) */}
      {effectiveTab === 'monthly_resolution' && canAccessCommitteeAdmin && (
        <div className="space-y-4">
          <form onSubmit={handleSubmitResolution} className="bg-black/35 p-4 rounded-xl border border-amber-900/50 space-y-3">
            <div className="font-black text-amber-300">
              Official Document 3 — One-Page Monthly Committee Resolution (Quorum Locked)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Month *</label>
                <input
                  type="month"
                  required
                  value={resMonth}
                  onChange={(e) => setResMonth(e.target.value)}
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Meeting Date *</label>
                <input
                  type="date"
                  required
                  value={resMeetingDate}
                  onChange={(e) => setResMeetingDate(e.target.value)}
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
              <div>
                <label className="block text-[10px] text-amber-200/80 mb-1">Members Present (Min 2) *</label>
                <input
                  type="number"
                  min={2}
                  required
                  value={resMembersPresent}
                  onChange={(e) => setResMembersPresent(e.target.value)}
                  className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] text-amber-200/80 mb-1">Resolution Subject / Title *</label>
              <input
                type="text"
                required
                minLength={4}
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                placeholder="e.g., Monthly Skill Training Batch & Rural Outreach Resolution"
                className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
            </div>
            <div>
              <label className="block text-[10px] text-amber-200/80 mb-1">Resolution Text (Min 15 chars) *</label>
              <textarea
                rows={3}
                required
                minLength={15}
                value={resText}
                onChange={(e) => setResText(e.target.value)}
                placeholder="Resolved unanimously by the committee present with full quorum..."
                className="w-full px-3 py-2 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={resProposer}
                onChange={(e) => setResProposer(e.target.value)}
                placeholder="Proposed By (Name) *"
                className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
              <input
                type="text"
                required
                value={resSeconder}
                onChange={(e) => setResSeconder(e.target.value)}
                placeholder="Seconded By (Name) *"
                className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl cursor-pointer inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Lock &amp; Submit Monthly Committee Resolution</span>
            </button>
          </form>

          <div className="space-y-2">
            <h4 className="font-bold text-amber-300">Submitted Monthly Resolutions</h4>
            {(dashboard?.monthlyResolutions || []).map((r) => (
              <div key={r.report_id} className="bg-black/35 p-3 rounded-xl border border-amber-900/40 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-amber-300">{r.resolution_number}</span> ·{' '}
                    <strong className="text-white">{r.resolution_title}</strong>
                  </div>
                  {isMainAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setReviewTarget({
                          reportType: 'monthly_resolution',
                          reportId: r.report_id,
                          committeeId: r.committee_id
                        });
                        setReviewRemarks('');
                      }}
                      className="px-2.5 py-1 rounded bg-emerald-600/25 border border-emerald-500/40 text-emerald-200 text-[10px] font-bold cursor-pointer"
                    >
                      Verify / Remark
                    </button>
                  )}
                </div>
                <p className="text-amber-100/90">{r.resolution_text}</p>
                <div className="text-[11px] text-amber-300/80">
                  Month: {r.report_month} · Meeting: {r.meeting_date} · Quorum: {r.members_present_count} members · Proposer: {r.proposer_name} · Seconder: {r.seconder_name}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MISSING DAILY REPORT REGISTER */}
      {effectiveTab === 'missing_register' && canAccessCommitteeAdmin && (
        <div className="space-y-3">
          <div className="bg-black/35 p-3.5 rounded-xl border border-red-800/50 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-black text-red-300">
                Missing Daily Report Compliance Register — {dashboard?.missingDailyRegister.date}
              </h4>
              <p className="text-[11px] text-amber-200/80">
                Automatically flags active committees across National / State / District / Mandal / Village tiers without a submitted Daily Work Sheet for the selected date.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-red-500/20 border border-red-500/40 text-red-200 font-black">
              {dashboard?.missingDailyRegister.missingCount ?? 0} Pending
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {(dashboard?.missingDailyRegister.missingCommittees || []).map((c) => (
              <div key={c.committee_id} className="bg-black/35 p-3 rounded-xl border border-amber-900/40 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono font-bold text-amber-300 truncate">{c.committee_id}</div>
                  <div className="font-bold text-white truncate">{c.committee_name}</div>
                  <div className="text-[11px] text-amber-200/70 truncate">
                    {c.level.toUpperCase()} · {[c.village, c.mandal, c.district, c.state].filter(Boolean).join(', ')}
                  </div>
                </div>
                <span className="px-2 py-1 rounded bg-red-950/70 border border-red-500/40 text-red-300 text-[10px] font-bold shrink-0">
                  MISSING DAILY SHEET
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* NON-SEQUENTIAL COMMITTEE IDS REGISTRY */}
      {effectiveTab === 'register_id' && canAccessCommitteeAdmin && (
        <div className="space-y-4">
          <form onSubmit={handleRegisterCommittee} className="bg-black/35 p-4 rounded-xl border border-amber-900/50 space-y-3">
            <div className="font-black text-amber-300">
              Register / Allocate Non-Sequential CSPRNG Committee ID (5 Tiers)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={regCommitteeName}
                onChange={(e) => setRegCommitteeName(e.target.value)}
                placeholder="Committee Title (optional — auto-named if empty)"
                className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
              <input
                type="text"
                value={regChairmanName}
                onChange={(e) => setRegChairmanName(e.target.value)}
                placeholder="Designated Chairman Name (optional)"
                className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl cursor-pointer inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Allocate Unique Non-Sequential Committee ID</span>
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-1">
            {(dashboard?.committees || []).map((c) => (
              <div key={c.committee_id} className="bg-black/35 p-3 rounded-xl border border-amber-900/40">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-amber-300">{c.committee_id}</span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-200 text-[10px] font-bold uppercase">
                    {c.level}
                  </span>
                </div>
                <div className="font-bold text-white mt-0.5">{c.committee_name}</div>
                <div className="text-[11px] text-amber-200/75">
                  {[c.village, c.mandal, c.district, c.state].filter(Boolean).join(', ')}
                  {c.chairman_name ? ` · Chair: ${c.chairman_name}` : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Super Main Admin Append-Only Review Modal for Legacy 1-Page Sheets */}
      {reviewTarget && isMainAdmin && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReview}
            className="bg-[#241208] border-2 border-emerald-500/60 rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl"
          >
            <div className="flex items-center gap-2 font-black text-emerald-300 text-sm">
              <ClipboardCheck className="w-5 h-5" />
              <span>Super Main Admin Append-Only Review ({reviewTarget.reportId})</span>
            </div>
            <select
              value={reviewStatus}
              onChange={(e) => setReviewStatus(e.target.value as any)}
              className="w-full px-3 py-2 bg-black/50 border border-amber-800/50 rounded-xl text-amber-100"
            >
              <option value="Verified">Verified</option>
              <option value="Noted">Noted</option>
              <option value="Clarification Requested">Clarification Requested</option>
            </select>
            <textarea
              rows={3}
              required
              minLength={3}
              value={reviewRemarks}
              onChange={(e) => setReviewRemarks(e.target.value)}
              placeholder="Enter official review remarks (stored append-only without modifying locked report)..."
              className="w-full px-3 py-2 bg-black/50 border border-amber-800/50 rounded-xl text-amber-100"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="px-3 py-1.5 rounded-lg bg-black/50 text-amber-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
              >
                Save Review Remark
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
