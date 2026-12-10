import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  FileText,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle
} from 'lucide-react';

interface ActionItemRow {
  decision: string;
  actionItem: string;
  responsibleMember: string;
  deadline: string;
}

interface MeetingDocumentMeta {
  doc_id: string;
  meeting_id: string;
  committee_id: string;
  report_month: string;
  book_page_number: string;
  resolution_serial_number: string;
  meeting_reference: string;
  document_date: string;
  capture_source: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  uploaded_by: string;
  uploaded_at: string;
}

interface MonthlyMeetingRecord {
  meeting_id: string;
  committee_id: string;
  geo_id: string;
  level: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
  report_month: string;
  meeting_date: string;
  meeting_time: string;
  location: string;
  chairman_name: string;
  secretary_name: string;
  presentMembers: string[];
  absentMembers: string[];
  agenda: string;
  discussion_details: string;
  resolution_number: string;
  resolution_description: string;
  decisionsActionItems: ActionItemRow[];
  digital_minutes_text: string;
  is_scheduled_only: number;
  is_within_window: number;
  is_late_submission: number;
  approval_status: string;
  review_remarks: string;
  reviewed_by: string;
  reviewed_at: string;
  submitted_by: string;
  submitted_at: string;
  documents: MeetingDocumentMeta[];
  monthlyStatus: string;
  reminderMessage: string;
}

interface Props {
  authHeaders: Record<string, string>;
  locationPayload: {
    level: 'national' | 'state' | 'district' | 'mandal' | 'village';
    state: string;
    district: string;
    mandal: string;
    village: string;
  };
  targetMonth: string;
  isMainAdmin: boolean;
  onRefreshDashboard: () => Promise<void>;
  onFeedback: (msg: { type: 'success' | 'error'; text: string } | null) => void;
}

const STATUS_BADGE_CLASS: Record<string, string> = {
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

export const KectCommitteeMeetingSection: React.FC<Props> = ({
  authHeaders,
  locationPayload,
  targetMonth,
  isMainAdmin,
  onRefreshDashboard,
  onFeedback
}) => {
  const [meetings, setMeetings] = useState<MonthlyMeetingRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Structured Meeting + Digital Minutes Form
  const [reportMonth, setReportMonth] = useState(targetMonth);
  const [meetingDate, setMeetingDate] = useState(() => `${targetMonth}-05`);
  const [meetingTime, setMeetingTime] = useState('10:30');
  const [location, setLocation] = useState('');
  const [chairmanName, setChairmanName] = useState('');
  const [secretaryName, setSecretaryName] = useState('');
  const [presentText, setPresentText] = useState('');
  const [absentText, setAbsentText] = useState('');
  const [agenda, setAgenda] = useState('');
  const [discussionDetails, setDiscussionDetails] = useState('');
  const [resolutionNumber, setResolutionNumber] = useState('');
  const [resolutionDescription, setResolutionDescription] = useState('');
  const [digitalMinutesText, setDigitalMinutesText] = useState('');
  const [actionItems, setActionItems] = useState<ActionItemRow[]>([
    { decision: '', actionItem: '', responsibleMember: '', deadline: '' }
  ]);

  // Resolution Book Document Upload modal/inline state
  const [uploadTargetMeeting, setUploadTargetMeeting] = useState<MonthlyMeetingRecord | null>(null);
  const [bookPageNumber, setBookPageNumber] = useState('');
  const [resSerialNumber, setResSerialNumber] = useState('');
  const [meetingRefInput, setMeetingRefInput] = useState('');
  const [docDate, setDocDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [captureSource, setCaptureSource] = useState<'camera' | 'gallery' | 'pdf'>('gallery');
  const [pendingFiles, setPendingFiles] = useState<
    Array<{ fileName: string; mimeType: string; dataUrl: string; sizeBytes: number }>
  >([]);
  const [uploadingDocs, setUploadingDocs] = useState(false);

  // Preview Attachment Modal
  const [previewDoc, setPreviewDoc] = useState<{
    file_name: string;
    mime_type: string;
    data_url: string;
    book_page_number: string;
    resolution_serial_number: string;
  } | null>(null);

  // Super Main Admin Review Decision Modal
  const [decisionTarget, setDecisionTarget] = useState<MonthlyMeetingRecord | null>(null);
  const [decisionRemarks, setDecisionRemarks] = useState('');

  useEffect(() => {
    setReportMonth(targetMonth);
  }, [targetMonth]);

  const loadMeetings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ month: targetMonth });
      const resp = await fetch(`/api/kect/reports/meetings?${qs.toString()}`, { headers: authHeaders });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Failed to load monthly meetings.');
      setMeetings(Array.isArray(body.meetings) ? body.meetings : []);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Unable to fetch meetings.' });
    } finally {
      setLoading(false);
    }
  }, [authHeaders, targetMonth, onFeedback]);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  const meetingDay = Number(meetingDate.slice(8, 10) || 0);
  const isWithinWindow =
    meetingDate.startsWith(reportMonth + '-') && meetingDay >= 1 && meetingDay <= 10;

  const saveMeeting = async (actionMode: 'schedule' | 'draft' | 'submit') => {
    onFeedback(null);
    try {
      const resp = await fetch('/api/kect/reports/meetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          ...locationPayload,
          reportMonth,
          meetingDate,
          meetingTime,
          location,
          chairmanName,
          secretaryName,
          presentMembersText: presentText,
          absentMembersText: absentText,
          agenda,
          discussionDetails,
          resolutionNumber,
          resolutionDescription,
          decisionsActionItems: actionItems,
          digitalMinutesText,
          actionMode
        })
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Unable to save monthly meeting.');

      onFeedback({
        type: 'success',
        text:
          actionMode === 'schedule'
            ? `Meeting scheduled (${body.meeting.meeting_id}). Conduct between 1st–10th & submit minutes + book scan.`
            : actionMode === 'draft'
            ? `Meeting draft saved (${body.meeting.meeting_id}).`
            : `Monthly meeting & structured digital minutes submitted (${body.meeting.meeting_id}).`
      });
      await Promise.all([loadMeetings(), onRefreshDashboard()]);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Meeting save failed.' });
    }
  };

  const loadEditIntoForm = (m: MonthlyMeetingRecord) => {
    setReportMonth(m.report_month);
    setMeetingDate(m.meeting_date);
    setMeetingTime(m.meeting_time || '10:30');
    setLocation(m.location || '');
    setChairmanName(m.chairman_name || '');
    setSecretaryName(m.secretary_name || '');
    setPresentText((m.presentMembers || []).join(', '));
    setAbsentText((m.absentMembers || []).join(', '));
    setAgenda(m.agenda || '');
    setDiscussionDetails(m.discussion_details || '');
    setResolutionNumber(m.resolution_number || '');
    setResolutionDescription(m.resolution_description || '');
    setDigitalMinutesText(m.digital_minutes_text || '');
    setActionItems(
      m.decisionsActionItems && m.decisionsActionItems.length > 0
        ? m.decisionsActionItems
        : [{ decision: '', actionItem: '', responsibleMember: '', deadline: '' }]
    );
  };

  const handleBookFileSelect = async (
    filesList: FileList | null,
    sourceType: 'camera' | 'gallery' | 'pdf'
  ) => {
    if (!filesList || filesList.length === 0) return;
    setCaptureSource(sourceType);
    const loaded: Array<{ fileName: string; mimeType: string; dataUrl: string; sizeBytes: number }> = [];
    for (const f of Array.from(filesList)) {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result || ''));
        r.onerror = () => reject(new Error('File read failed'));
        r.readAsDataURL(f);
      });
      loaded.push({
        fileName: f.name,
        mimeType: f.type || (sourceType === 'pdf' ? 'application/pdf' : 'image/jpeg'),
        dataUrl,
        sizeBytes: f.size
      });
    }
    setPendingFiles((prev) => [...prev, ...loaded]);
  };

  const submitResolutionBookPages = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTargetMeeting || pendingFiles.length === 0) return;
    setUploadingDocs(true);
    onFeedback(null);
    try {
      const resp = await fetch(`/api/kect/reports/meetings/${uploadTargetMeeting.meeting_id}/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          bookPageNumber,
          resolutionSerialNumber: resSerialNumber,
          meetingReference: meetingRefInput || uploadTargetMeeting.meeting_id,
          documentDate: docDate,
          captureSource,
          files: pendingFiles
        })
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Resolution book upload failed.');
      onFeedback({
        type: 'success',
        text: `Uploaded ${body.documents.length} physical Resolution Book page(s) linked to ${uploadTargetMeeting.meeting_id}.`
      });
      setUploadTargetMeeting(null);
      setPendingFiles([]);
      setBookPageNumber('');
      setResSerialNumber('');
      await Promise.all([loadMeetings(), onRefreshDashboard()]);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Upload failed.' });
    } finally {
      setUploadingDocs(false);
    }
  };

  const handleOpenPreview = async (docId: string) => {
    try {
      const resp = await fetch(`/api/kect/reports/attachments/meeting-doc/${docId}`, {
        headers: authHeaders
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Unable to fetch resolution book document.');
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
          entityType: 'meeting',
          entityId: decisionTarget.meeting_id,
          decision,
          remarks: decisionRemarks.trim()
        })
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Decision failed.');
      onFeedback({
        type: 'success',
        text: `Meeting ${decisionTarget.meeting_id} marked as ${decision}.`
      });
      setDecisionTarget(null);
      setDecisionRemarks('');
      await Promise.all([loadMeetings(), onRefreshDashboard()]);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Failed to update status.' });
    }
  };

  const handleMainAdminDelete = async (entityType: 'meeting' | 'meeting_doc', id: string) => {
    if (!isMainAdmin) return;
    try {
      const resp = await fetch(`/api/kect/reports/admin/${entityType}/${id}`, {
        method: 'DELETE',
        headers: authHeaders
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Delete failed.');
      onFeedback({ type: 'success', text: `Record ${id} deleted by Super Main Admin (Audit Logged).` });
      await Promise.all([loadMeetings(), onRefreshDashboard()]);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  return (
    <div className="space-y-4">
      {/* Mandatory 1st–10th Schedule Banner */}
      <div
        className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
          isWithinWindow
            ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
            : 'bg-orange-950/50 border-orange-500/50 text-orange-200'
        }`}
      >
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 shrink-0" />
          <span>
            <strong>Mandatory Schedule (1st to 10th of Every Month):</strong>{' '}
            {isWithinWindow
              ? `Meeting date ${meetingDate} falls inside ${reportMonth}-01 to ${reportMonth}-10 window.`
              : `Warning: ${meetingDate} is outside ${reportMonth}-01 to ${reportMonth}-10 window and will be flagged as Late Submission.`}
          </span>
        </div>
        <button
          type="button"
          onClick={loadMeetings}
          className="px-2.5 py-1 rounded-lg bg-black/40 border border-amber-700/40 text-amber-200 font-bold flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync Meetings</span>
        </button>
      </div>

      {/* Structured Monthly Meeting & Digital Minutes Editor */}
      <div className="bg-black/35 p-4 rounded-xl border border-amber-900/50 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-black text-amber-300 flex items-center gap-1.5">
            <ClipboardList className="w-4 h-4" />
            <span>Monthly Committee Meeting &amp; Structured Digital Minutes Editor</span>
          </h4>
          <span className="text-[11px] font-mono text-amber-300/80">
            Target Scope: {locationPayload.level.toUpperCase()} · {[locationPayload.village, locationPayload.mandal, locationPayload.district, locationPayload.state].filter(Boolean).join(', ')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">Meeting Month &amp; Year *</label>
            <input
              type="month"
              value={reportMonth}
              onChange={(e) => setReportMonth(e.target.value)}
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>
          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">Meeting Date *</label>
            <input
              type="date"
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>
          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">Meeting Time *</label>
            <input
              type="time"
              value={meetingTime}
              onChange={(e) => setMeetingTime(e.target.value)}
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>
          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">Meeting Location *</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Committee Hall / Office Address"
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            value={chairmanName}
            onChange={(e) => setChairmanName(e.target.value)}
            placeholder="Chairman Name *"
            className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
          />
          <input
            type="text"
            value={secretaryName}
            onChange={(e) => setSecretaryName(e.target.value)}
            placeholder="Secretary Name"
            className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">
              Present Members (comma or newline separated, min 2 to submit)
            </label>
            <textarea
              rows={2}
              value={presentText}
              onChange={(e) => setPresentText(e.target.value)}
              placeholder="e.g., Ramesh Kumar, S. Lakshmi, K. Prasad..."
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>
          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">Absent Members (comma separated)</label>
            <textarea
              rows={2}
              value={absentText}
              onChange={(e) => setAbsentText(e.target.value)}
              placeholder="Members on leave / absent..."
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">Meeting Agenda *</label>
            <textarea
              rows={2}
              value={agenda}
              onChange={(e) => setAgenda(e.target.value)}
              placeholder="1. Review previous work · 2. Welfare & skill batches · 3. Monthly accounts..."
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>
          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">Discussion Details *</label>
            <textarea
              rows={2}
              value={discussionDetails}
              onChange={(e) => setDiscussionDetails(e.target.value)}
              placeholder="Detailed record of member points, field needs & committee deliberations..."
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">Resolution Number (auto if blank)</label>
            <input
              type="text"
              value={resolutionNumber}
              onChange={(e) => setResolutionNumber(e.target.value)}
              placeholder="e.g., RES-DIS-202611-01"
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100 font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[10px] text-amber-200/80 mb-1">Complete Resolution Description *</label>
            <input
              type="text"
              value={resolutionDescription}
              onChange={(e) => setResolutionDescription(e.target.value)}
              placeholder="Resolved unanimously that the committee authorizes and executes..."
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>
        </div>

        {/* Decisions & Action Items Table Builder */}
        <div className="space-y-2 bg-black/30 p-3 rounded-xl border border-amber-900/40">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amber-300 text-[11px]">
              Decisions &amp; Action Items (Responsible Member &amp; Deadline)
            </span>
            <button
              type="button"
              onClick={() =>
                setActionItems((prev) => [...prev, { decision: '', actionItem: '', responsibleMember: '', deadline: '' }])
              }
              className="px-2 py-1 rounded bg-amber-500/20 border border-amber-500/40 text-amber-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Action Row</span>
            </button>
          </div>
          {actionItems.map((row, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                placeholder="Decision Taken"
                value={row.decision}
                onChange={(e) =>
                  setActionItems((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, decision: e.target.value } : x))
                  )
                }
                className="px-2.5 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
              <input
                type="text"
                placeholder="Action Item"
                value={row.actionItem}
                onChange={(e) =>
                  setActionItems((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, actionItem: e.target.value } : x))
                  )
                }
                className="px-2.5 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
              <input
                type="text"
                placeholder="Responsible Member"
                value={row.responsibleMember}
                onChange={(e) =>
                  setActionItems((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, responsibleMember: e.target.value } : x))
                  )
                }
                className="px-2.5 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
              <input
                type="date"
                value={row.deadline}
                onChange={(e) =>
                  setActionItems((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, deadline: e.target.value } : x))
                  )
                }
                className="px-2.5 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
            </div>
          ))}
        </div>

        {/* Structured Digital Minutes Editor */}
        <div>
          <label className="block text-[10px] text-amber-200/80 mb-1">
            Structured Digital Minutes (Complete Official Minutes Record) *
          </label>
          <textarea
            rows={4}
            value={digitalMinutesText}
            onChange={(e) => setDigitalMinutesText(e.target.value)}
            placeholder="Record formal opening by Chairman, roll call, agenda-wise proceedings, resolution confirmation, proposer & seconder confirmation, and closing sign-off..."
            className="w-full px-3 py-2 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => saveMeeting('schedule')}
            className="px-3.5 py-2 bg-indigo-600/80 hover:bg-indigo-500 text-white font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
          >
            <Calendar className="w-4 h-4" />
            <span>Schedule Meeting</span>
          </button>
          <button
            type="button"
            onClick={() => saveMeeting('draft')}
            className="px-3.5 py-2 bg-black/50 hover:bg-white/10 border border-amber-500/40 text-amber-200 font-bold rounded-xl cursor-pointer"
          >
            Save Minutes Draft
          </button>
          <button
            type="button"
            onClick={() => saveMeeting('submit')}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl cursor-pointer inline-flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Submit Meeting &amp; Digital Minutes</span>
          </button>
        </div>
      </div>

      {/* Physical Resolution Book Upload Drawer */}
      {uploadTargetMeeting && (
        <form
          onSubmit={submitResolutionBookPages}
          className="bg-[#2b1409] p-4 rounded-xl border-2 border-amber-500/70 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-black text-amber-300">
              Upload Physical Resolution Book Pages — Linked to Meeting {uploadTargetMeeting.meeting_id} ({uploadTargetMeeting.report_month})
            </h4>
            <button
              type="button"
              onClick={() => {
                setUploadTargetMeeting(null);
                setPendingFiles([]);
              }}
              className="text-amber-300 font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input
              type="text"
              required
              value={bookPageNumber}
              onChange={(e) => setBookPageNumber(e.target.value)}
              placeholder="Book Page Number *"
              className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
            <input
              type="text"
              required
              value={resSerialNumber}
              onChange={(e) => setResSerialNumber(e.target.value)}
              placeholder="Resolution Serial No. *"
              className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100 font-mono"
            />
            <input
              type="text"
              required
              value={meetingRefInput}
              onChange={(e) => setMeetingRefInput(e.target.value)}
              placeholder="Meeting Reference *"
              className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100 font-mono"
            />
            <input
              type="date"
              required
              value={docDate}
              onChange={(e) => setDocDate(e.target.value)}
              className="px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="min-h-[42px] px-3.5 py-2 rounded-xl bg-amber-500/20 border border-amber-400/60 text-amber-100 font-bold flex items-center gap-1.5 cursor-pointer">
              <Camera className="w-4 h-4 text-amber-300" />
              <span>Camera Capture</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleBookFileSelect(e.target.files, 'camera')}
              />
            </label>
            <label className="min-h-[42px] px-3.5 py-2 rounded-xl bg-black/45 border border-amber-700/60 text-amber-100 font-bold flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-4 h-4 text-amber-300" />
              <span>Gallery Multiple Images</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => handleBookFileSelect(e.target.files, 'gallery')}
              />
            </label>
            <label className="min-h-[42px] px-3.5 py-2 rounded-xl bg-black/45 border border-amber-700/60 text-amber-100 font-bold flex items-center gap-1.5 cursor-pointer">
              <FileText className="w-4 h-4 text-amber-300" />
              <span>Upload PDF Copy</span>
              <input
                type="file"
                accept="application/pdf"
                multiple
                className="hidden"
                onChange={(e) => handleBookFileSelect(e.target.files, 'pdf')}
              />
            </label>
          </div>

          {pendingFiles.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {pendingFiles.map((pf, i) => (
                <div
                  key={`${pf.fileName}-${i}`}
                  className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-amber-800/50 flex items-center gap-2 text-[11px]"
                >
                  <span className="truncate max-w-[180px]">{pf.fileName}</span>
                  <button
                    type="button"
                    onClick={() => setPendingFiles((prev) => prev.filter((_, idx) => idx !== i))}
                    className="text-red-300 font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            type="submit"
            disabled={uploadingDocs || pendingFiles.length === 0}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl cursor-pointer disabled:opacity-50"
          >
            {uploadingDocs ? 'Uploading Pages...' : `Upload ${pendingFiles.length} Resolution Book File(s)`}
          </button>
        </form>
      )}

      {/* Meetings + Linked Physical Resolution Book Records List */}
      <div className="space-y-2.5">
        <h4 className="font-bold text-amber-300">
          Monthly Meetings, Digital Minutes &amp; Physical Resolution Book Records ({meetings.length})
        </h4>
        {meetings.length === 0 ? (
          <div className="p-5 bg-black/25 rounded-xl border border-amber-900/40 text-amber-300/75 text-center">
            No monthly meetings recorded yet under your visible jurisdiction for this period.
          </div>
        ) : (
          meetings.map((m) => (
            <div key={m.meeting_id} className="bg-black/35 p-3.5 rounded-xl border border-amber-900/50 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-black text-amber-300">{m.meeting_id}</span>
                  <span className="px-2 py-0.5 rounded bg-black/50 border border-amber-800/50 font-mono text-[10px] text-amber-200">
                    {m.committee_id}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      STATUS_BADGE_CLASS[m.monthlyStatus] || 'bg-amber-500/20 text-amber-200 border-amber-500/40'
                    }`}
                  >
                    {m.monthlyStatus}
                  </span>
                  {Boolean(m.is_late_submission) && (
                    <span className="px-2 py-0.5 rounded bg-orange-950/70 border border-orange-500/50 text-orange-200 text-[10px] font-bold">
                      AFTER 10TH (LATE)
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {m.approval_status !== 'Approved' && (
                    <>
                      <button
                        type="button"
                        onClick={() => loadEditIntoForm(m)}
                        className="px-2.5 py-1 rounded-lg bg-black/50 border border-amber-700/50 text-amber-200 text-[11px] font-bold cursor-pointer"
                      >
                        Edit / Update
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUploadTargetMeeting(m);
                          setResSerialNumber(m.resolution_number || '');
                          setMeetingRefInput(m.meeting_id);
                          setDocDate(m.meeting_date || new Date().toISOString().slice(0, 10));
                        }}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/50 text-amber-200 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Upload Book Pages ({m.documents.length})</span>
                      </button>
                    </>
                  )}
                  {isMainAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setDecisionTarget(m);
                          setDecisionRemarks('');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600/25 border border-emerald-500/50 text-emerald-200 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3 h-3" />
                        <span>Review / Decide</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMainAdminDelete('meeting', m.meeting_id)}
                        className="px-2 py-1 rounded-lg bg-red-950/60 border border-red-500/40 text-red-200 text-[11px] cursor-pointer"
                        title="Super Main Admin Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="text-[11px] text-amber-200/80">
                <strong>Date:</strong> {m.meeting_date} {m.meeting_time} · <strong>Location:</strong> {m.location} ·{' '}
                <strong>Chairman:</strong> {m.chairman_name}
                {m.secretary_name ? ` · Secretary: ${m.secretary_name}` : ''} ·{' '}
                <strong>Present:</strong> {m.presentMembers.length} · <strong>Absent:</strong> {m.absentMembers.length}
              </div>

              {m.resolution_description && (
                <div className="bg-black/30 p-2.5 rounded-lg border border-amber-900/40 space-y-1">
                  <div className="font-bold text-amber-300">
                    Resolution {m.resolution_number}: {m.resolution_description}
                  </div>
                  <p className="text-amber-100/90 whitespace-pre-wrap">{m.digital_minutes_text}</p>
                  {m.decisionsActionItems.length > 0 && (
                    <div className="pt-1 space-y-0.5 text-[11px] text-emerald-200/90">
                      {m.decisionsActionItems.map((ai, i) => (
                        <div key={i}>
                          • Decision: {ai.decision} → Action: {ai.actionItem} ({ai.responsibleMember || 'Assigned'}, Due: {ai.deadline || 'TBD'})
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Side-by-side Physical Resolution Book Attachments */}
              {m.documents.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {m.documents.map((d) => (
                    <div
                      key={d.doc_id}
                      className="px-2.5 py-1.5 rounded-lg bg-[#2a150b] border border-amber-700/40 flex items-center gap-2 text-[11px]"
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      <span>
                        Pg <strong>{d.book_page_number}</strong> · Ser <strong>{d.resolution_serial_number}</strong> ({d.capture_source.toUpperCase()})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenPreview(d.doc_id)}
                        className="px-2 py-0.5 rounded bg-sky-600/30 border border-sky-500/40 text-sky-200 font-bold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </button>
                      {isMainAdmin && (
                        <button
                          type="button"
                          onClick={() => handleMainAdminDelete('meeting_doc', d.doc_id)}
                          className="text-red-300 hover:text-red-100 cursor-pointer"
                          title="Delete page (Main Admin)"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {m.review_remarks && (
                <div className="text-[11px] text-amber-200/90 bg-black/40 px-2.5 py-1.5 rounded border border-amber-700/40">
                  <strong>Super Main Admin Review ({m.approval_status}):</strong> {m.review_remarks}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Preview Resolution Book Document Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="bg-[#241208] border-2 border-amber-500/60 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-amber-900/50 flex items-center justify-between">
              <div>
                <div className="font-black text-amber-300">{previewDoc.file_name}</div>
                <div className="text-[11px] text-amber-200/80">
                  Book Page {previewDoc.book_page_number} · Resolution Serial {previewDoc.resolution_serial_number}
                </div>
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

      {/* Super Main Admin Approve / Reject / Request Correction Modal */}
      {decisionTarget && isMainAdmin && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#241208] border-2 border-emerald-500/60 rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl">
            <h4 className="font-black text-emerald-300 text-sm">
              Super Main Admin Decision — Meeting {decisionTarget.meeting_id}
            </h4>
            <textarea
              rows={3}
              value={decisionRemarks}
              onChange={(e) => setDecisionRemarks(e.target.value)}
              placeholder="Enter approval remarks or specific correction instructions..."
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
                <span>Approve Meeting</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
