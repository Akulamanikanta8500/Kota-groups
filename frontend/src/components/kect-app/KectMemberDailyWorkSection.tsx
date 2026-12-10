import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileText,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  XCircle
} from 'lucide-react';

interface AttachmentMeta {
  doc_id: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
}

interface MemberDailyReportRow {
  report_id: string;
  member_id: string;
  member_name: string;
  designation: string;
  committee_level: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
  report_date: string;
  work_description: string;
  members_contacted: string;
  activities_conducted: string;
  social_service_activities: string;
  new_projects_tasks: string;
  tomorrow_work_plan: string;
  approval_status: string;
  review_remarks: string;
  submitted_at: string;
  attachments: AttachmentMeta[];
}

interface MemberDailyResponse {
  memberProfile: {
    memberId: string;
    memberName: string;
    designation: string;
    committeeLevel: string;
    state: string;
    district: string;
    mandal: string;
    village: string;
    todayDate: string;
  };
  month: string;
  myReports: MemberDailyReportRow[];
  teamReports: MemberDailyReportRow[];
  monthlyWorkSummary: {
    month: string;
    totalReportsSubmitted: number;
    approvedCount: number;
    pendingReviewCount: number;
    rejectedCount: number;
    uniqueActiveDays: number;
  };
}

interface Props {
  authHeaders: Record<string, string>;
  targetMonth: string;
  isMainAdmin: boolean;
  isCommitteeAdmin: boolean;
  onRefreshDashboard?: () => Promise<void>;
  onFeedback: (msg: { type: 'success' | 'error'; text: string } | null) => void;
}

export const KectMemberDailyWorkSection: React.FC<Props> = ({
  authHeaders,
  targetMonth,
  isMainAdmin,
  isCommitteeAdmin,
  onRefreshDashboard,
  onFeedback
}) => {
  const [viewMode, setViewMode] = useState<'submit' | 'my_reports' | 'monthly_summary' | 'team_reports'>('submit');
  const [data, setData] = useState<MemberDailyResponse | null>(null);
  const [loading, setLoading] = useState(false);

  // Form fields (Member Name, ID, Designation, Committee Level, Date are server-verified automatically)
  const [workDescription, setWorkDescription] = useState('');
  const [membersContacted, setMembersContacted] = useState('');
  const [activitiesConducted, setActivitiesConducted] = useState('');
  const [socialServiceActivities, setSocialServiceActivities] = useState('');
  const [newProjectsTasks, setNewProjectsTasks] = useState('');
  const [tomorrowWorkPlan, setTomorrowWorkPlan] = useState('');
  const [attachments, setAttachments] = useState<
    Array<{ fileName: string; mimeType: string; dataUrl: string; sizeBytes: number }>
  >([]);

  const [previewDoc, setPreviewDoc] = useState<{
    file_name: string;
    mime_type: string;
    data_url: string;
  } | null>(null);

  const [decisionTarget, setDecisionTarget] = useState<MemberDailyReportRow | null>(null);
  const [decisionRemarks, setDecisionRemarks] = useState('');

  const loadMemberDaily = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        month: targetMonth,
        scope: isCommitteeAdmin ? 'team' : 'mine'
      });
      const resp = await fetch(`/api/kect/reports/member-daily?${qs.toString()}`, {
        headers: authHeaders
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Failed to load Daily Work Reports.');
      setData(body);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Unable to fetch daily reports.' });
    } finally {
      setLoading(false);
    }
  }, [authHeaders, targetMonth, isCommitteeAdmin, onFeedback]);

  useEffect(() => {
    loadMemberDaily();
  }, [loadMemberDaily]);

  const handleFilesSelect = async (filesList: FileList | null) => {
    if (!filesList || filesList.length === 0) return;
    const loaded: Array<{ fileName: string; mimeType: string; dataUrl: string; sizeBytes: number }> = [];
    for (const f of Array.from(filesList).slice(0, 6)) {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result || ''));
        r.onerror = () => reject(new Error('File read failed'));
        r.readAsDataURL(f);
      });
      loaded.push({
        fileName: f.name,
        mimeType: f.type || 'application/octet-stream',
        dataUrl,
        sizeBytes: f.size
      });
    }
    setAttachments((prev) => [...prev, ...loaded].slice(0, 6));
  };

  const handleSubmitDaily = async (e: React.FormEvent) => {
    e.preventDefault();
    onFeedback(null);
    try {
      const resp = await fetch('/api/kect/reports/member-daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          workDescription: workDescription.trim(),
          membersContacted: membersContacted.trim(),
          activitiesConducted: activitiesConducted.trim(),
          socialServiceActivities: socialServiceActivities.trim(),
          newProjectsTasks: newProjectsTasks.trim(),
          tomorrowWorkPlan: tomorrowWorkPlan.trim(),
          attachments
        })
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Daily Work Report submission failed.');
      onFeedback({
        type: 'success',
        text: `Daily Work Report ${body.report.report_id} saved for ${data?.memberProfile.todayDate}.`
      });
      setWorkDescription('');
      setMembersContacted('');
      setActivitiesConducted('');
      setSocialServiceActivities('');
      setNewProjectsTasks('');
      setTomorrowWorkPlan('');
      setAttachments([]);
      await Promise.all([loadMemberDaily(), onRefreshDashboard ? onRefreshDashboard() : Promise.resolve()]);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Submission failed.' });
    }
  };

  const handleOpenAttachment = async (docId: string) => {
    try {
      const resp = await fetch(`/api/kect/reports/attachments/report-attachment/${docId}`, {
        headers: authHeaders
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Unable to fetch supporting document.');
      setPreviewDoc(body.document);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Preview failed.' });
    }
  };

  const handleMainAdminDecision = async (decision: 'Approved' | 'Rejected / Correction Required') => {
    if (!decisionTarget || !isMainAdmin) return;
    try {
      const resp = await fetch('/api/kect/reports/admin/decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          entityType: 'member_daily',
          entityId: decisionTarget.report_id,
          decision,
          remarks: decisionRemarks.trim()
        })
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Decision failed.');
      onFeedback({
        type: 'success',
        text: `Daily Report ${decisionTarget.report_id} marked ${decision}.`
      });
      setDecisionTarget(null);
      setDecisionRemarks('');
      await Promise.all([loadMemberDaily(), onRefreshDashboard ? onRefreshDashboard() : Promise.resolve()]);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Decision failed.' });
    }
  };

  const handleMainAdminDelete = async (reportId: string) => {
    if (!isMainAdmin) return;
    try {
      const resp = await fetch(`/api/kect/reports/admin/member_daily/${reportId}`, {
        method: 'DELETE',
        headers: authHeaders
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Delete failed.');
      onFeedback({ type: 'success', text: `Member Daily Report ${reportId} deleted by Super Main Admin.` });
      await Promise.all([loadMemberDaily(), onRefreshDashboard ? onRefreshDashboard() : Promise.resolve()]);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  const mp = data?.memberProfile;
  const ms = data?.monthlyWorkSummary;

  const renderReportCard = (r: MemberDailyReportRow) => (
    <div key={r.report_id} className="bg-black/35 p-3.5 rounded-xl border border-amber-900/45 space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-bold text-amber-300">{r.report_id}</span>
          <span className="text-emerald-300 font-bold">{r.report_date}</span>
          <span className="px-2 py-0.5 rounded bg-black/50 text-amber-200 font-mono text-[10px]">
            {r.member_name} ({r.member_id}) · {r.committee_level.toUpperCase()}
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
              r.approval_status === 'Approved'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : r.approval_status === 'Rejected / Correction Required'
                ? 'bg-red-500/20 text-red-300 border-red-500/40'
                : 'bg-amber-500/20 text-amber-200 border-amber-500/40'
            }`}
          >
            {r.approval_status}
          </span>
        </div>
        {isMainAdmin && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setDecisionTarget(r);
                setDecisionRemarks('');
              }}
              className="px-2.5 py-1 rounded bg-emerald-600/25 border border-emerald-500/40 text-emerald-200 text-[10px] font-bold cursor-pointer inline-flex items-center gap-1"
            >
              <ShieldCheck className="w-3 h-3" />
              <span>Review</span>
            </button>
            <button
              type="button"
              onClick={() => handleMainAdminDelete(r.report_id)}
              className="p-1 rounded bg-red-950/60 border border-red-500/40 text-red-200 cursor-pointer"
              title="Delete Report (Main Admin)"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      <p className="text-amber-100">{r.work_description}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-amber-200/80">
        {r.members_contacted && <div><strong>Members Contacted:</strong> {r.members_contacted}</div>}
        {r.activities_conducted && <div><strong>Activities:</strong> {r.activities_conducted}</div>}
        {r.social_service_activities && <div><strong>Social Service:</strong> {r.social_service_activities}</div>}
        {r.new_projects_tasks && <div><strong>New Projects / Tasks:</strong> {r.new_projects_tasks}</div>}
        {r.tomorrow_work_plan && <div><strong>Tomorrow Plan:</strong> {r.tomorrow_work_plan}</div>}
      </div>

      {r.attachments && r.attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {r.attachments.map((att) => (
            <button
              key={att.doc_id}
              type="button"
              onClick={() => handleOpenAttachment(att.doc_id)}
              className="px-2 py-1 rounded bg-sky-600/25 border border-sky-500/40 text-sky-200 text-[10px] font-bold cursor-pointer inline-flex items-center gap-1"
            >
              <Eye className="w-3 h-3" />
              <span>{att.file_name}</span>
            </button>
          ))}
        </div>
      )}

      {r.review_remarks && (
        <div className="text-[11px] text-amber-200/90 bg-black/40 px-2.5 py-1 rounded border border-amber-800/40">
          <strong>Super Main Admin Note:</strong> {r.review_remarks}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Sub-Views Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-black/30 p-2 rounded-xl border border-amber-900/40">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'submit', label: 'Submit Daily Report' },
            { id: 'my_reports', label: `My Daily Reports (${data?.myReports.length ?? 0})` },
            { id: 'monthly_summary', label: 'Monthly Work Summary' },
            ...(isCommitteeAdmin
              ? [{ id: 'team_reports', label: `Jurisdiction Team Reports (${data?.teamReports.length ?? 0})` }]
              : [])
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setViewMode(btn.id as any)}
              className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                viewMode === btn.id ? 'bg-amber-500 text-stone-950' : 'text-amber-200 hover:bg-white/5'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={loadMemberDaily}
          className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-amber-700/40 text-amber-200 font-bold flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync</span>
        </button>
      </div>

      {/* Automatic Verified Member Identity Card */}
      {mp && (
        <div className="bg-[#2a150b] p-3.5 rounded-xl border border-amber-700/50 grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
          <div>
            <div className="text-amber-400/80 uppercase font-bold text-[10px]">Member Name (Auto)</div>
            <div className="font-black text-white truncate">{mp.memberName}</div>
          </div>
          <div>
            <div className="text-amber-400/80 uppercase font-bold text-[10px]">Member ID (Auto)</div>
            <div className="font-mono font-bold text-amber-300 truncate">{mp.memberId}</div>
          </div>
          <div>
            <div className="text-amber-400/80 uppercase font-bold text-[10px]">Designation (Auto)</div>
            <div className="font-semibold text-amber-100 truncate">{mp.designation}</div>
          </div>
          <div>
            <div className="text-amber-400/80 uppercase font-bold text-[10px]">Committee Level (Auto)</div>
            <div className="font-bold text-emerald-300 uppercase">{mp.committeeLevel}</div>
          </div>
          <div>
            <div className="text-amber-400/80 uppercase font-bold text-[10px]">Report Date (IST Auto)</div>
            <div className="font-mono font-bold text-white">{mp.todayDate}</div>
          </div>
        </div>
      )}

      {viewMode === 'submit' && (
        <form onSubmit={handleSubmitDaily} className="bg-black/35 p-4 rounded-xl border border-amber-900/50 space-y-3">
          <div className="font-black text-amber-300 flex items-center gap-1.5">
            <UserCheck className="w-4 h-4" />
            <span>Member Daily Work Report Submission</span>
          </div>

          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">Daily Work Description (min 10 chars) *</label>
            <textarea
              rows={3}
              required
              minLength={10}
              value={workDescription}
              onChange={(e) => setWorkDescription(e.target.value)}
              placeholder="Describe today's core field coordination, public support, or committee tasks..."
              className="w-full px-3 py-2 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={membersContacted}
              onChange={(e) => setMembersContacted(e.target.value)}
              placeholder="Members Contacted (names / counts)"
              className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
            <input
              type="text"
              value={activitiesConducted}
              onChange={(e) => setActivitiesConducted(e.target.value)}
              placeholder="Activities Conducted"
              className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
            <input
              type="text"
              value={socialServiceActivities}
              onChange={(e) => setSocialServiceActivities(e.target.value)}
              placeholder="Social Service Activities"
              className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
            <input
              type="text"
              value={newProjectsTasks}
              onChange={(e) => setNewProjectsTasks(e.target.value)}
              placeholder="New Projects / Tasks Identified"
              className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>

          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">Tomorrow's Work Plan</label>
            <input
              type="text"
              value={tomorrowWorkPlan}
              onChange={(e) => setTomorrowWorkPlan(e.target.value)}
              placeholder="Scheduled follow-ups & tasks for tomorrow..."
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="px-3 py-1.5 rounded-lg bg-black/45 border border-amber-700/50 text-amber-200 font-bold inline-flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-amber-300" />
              <span>Supporting Photos / Documents ({attachments.length}/6)</span>
              <input
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => handleFilesSelect(e.target.files)}
              />
            </label>

            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl cursor-pointer inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Submit Daily Work Report</span>
            </button>
          </div>
        </form>
      )}

      {viewMode === 'my_reports' && (
        <div className="space-y-2">
          {(data?.myReports || []).length === 0 ? (
            <div className="p-5 bg-black/25 rounded-xl border border-amber-900/40 text-amber-300/75 text-center">
              You have not submitted any Daily Work Reports yet.
            </div>
          ) : (
            data!.myReports.map(renderReportCard)
          )}
        </div>
      )}

      {viewMode === 'monthly_summary' && ms && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div className="bg-black/35 p-3 rounded-xl border border-amber-900/50">
              <div className="text-[10px] text-amber-300/80 uppercase font-bold">Month</div>
              <div className="text-base font-black text-white">{ms.month}</div>
            </div>
            <div className="bg-black/35 p-3 rounded-xl border border-amber-900/50">
              <div className="text-[10px] text-amber-300/80 uppercase font-bold">Reports Submitted</div>
              <div className="text-base font-black text-amber-300 tabular-nums">{ms.totalReportsSubmitted}</div>
            </div>
            <div className="bg-black/35 p-3 rounded-xl border border-emerald-800/50">
              <div className="text-[10px] text-emerald-300 uppercase font-bold">Approved</div>
              <div className="text-base font-black text-emerald-400 tabular-nums">{ms.approvedCount}</div>
            </div>
            <div className="bg-black/35 p-3 rounded-xl border border-amber-800/50">
              <div className="text-[10px] text-amber-300 uppercase font-bold">Pending Review</div>
              <div className="text-base font-black text-amber-300 tabular-nums">{ms.pendingReviewCount}</div>
            </div>
            <div className="bg-black/35 p-3 rounded-xl border border-red-800/50">
              <div className="text-[10px] text-red-300 uppercase font-bold">Correction Req.</div>
              <div className="text-base font-black text-red-400 tabular-nums">{ms.rejectedCount}</div>
            </div>
          </div>

          <div className="space-y-2">
            {(data?.myReports || [])
              .filter((r) => r.report_date.startsWith(ms.month + '-'))
              .map(renderReportCard)}
          </div>
        </div>
      )}

      {viewMode === 'team_reports' && isCommitteeAdmin && (
        <div className="space-y-2">
          {(data?.teamReports || []).length === 0 ? (
            <div className="p-5 bg-black/25 rounded-xl border border-amber-900/40 text-amber-300/75 text-center">
              No team member daily work reports submitted in your jurisdiction for {targetMonth}.
            </div>
          ) : (
            data!.teamReports.map(renderReportCard)
          )}
        </div>
      )}

      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="bg-[#241208] border-2 border-amber-500/60 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-amber-900/50 flex items-center justify-between">
              <div className="font-black text-amber-300 flex items-center gap-1.5">
                <FileText className="w-4 h-4" />
                <span>{previewDoc.file_name}</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="px-3 py-1 rounded bg-black/50 text-amber-200 font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-black/50 flex items-center justify-center">
              {previewDoc.mime_type === 'application/pdf' ? (
                <iframe
                  title={previewDoc.file_name}
                  src={previewDoc.data_url}
                  className="w-full h-[70vh] rounded-lg bg-white"
                />
              ) : (
                <img
                  src={previewDoc.data_url}
                  alt={previewDoc.file_name}
                  className="max-w-full max-h-[70vh] object-contain rounded-lg"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {decisionTarget && isMainAdmin && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#241208] border-2 border-emerald-500/60 rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl">
            <h4 className="font-black text-emerald-300 text-sm">
              Super Main Admin Decision — Daily Work Report {decisionTarget.report_id}
            </h4>
            <textarea
              rows={3}
              value={decisionRemarks}
              onChange={(e) => setDecisionRemarks(e.target.value)}
              placeholder="Review remarks or correction instructions..."
              className="w-full px-3 py-2 bg-black/50 border border-amber-800/50 rounded-xl text-amber-100"
            />
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setDecisionTarget(null)}
                className="px-3 py-1.5 rounded-lg bg-black/50 text-amber-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleMainAdminDecision('Rejected / Correction Required')}
                className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-600 text-white font-bold cursor-pointer inline-flex items-center gap-1"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reject / Request Correction</span>
              </button>
              <button
                type="button"
                onClick={() => handleMainAdminDecision('Approved')}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer inline-flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Approve Report</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
