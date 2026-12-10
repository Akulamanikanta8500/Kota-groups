import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Headset,
  MessageSquare,
  Ticket,
  Search,
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Paperclip,
  Send,
  Download,
  PhoneCall,
  Video,
  ArrowLeft
} from 'lucide-react';
import { INITIAL_TILES } from '../../../data/initialData';
import { MainNavTab, TeamSubSection } from '../MainNavbar';
import {
  TECHNICAL_SUPPORT_CATEGORIES,
  TechWingAvailability,
  TechWingChatSession,
  TechWingTicket
} from './technicalWingTypes';
import { TechnicalWingLiveChatCall } from './TechnicalWingLiveChatCall';
import { TechnicalWingAdminPanel } from './TechnicalWingAdminPanel';
import { apiUrl } from '../../../utils/apiConfig';
import { readJsonResponse, tryReadJsonResponse } from '../../../utils/safeJson';

interface TechnicalWingViewProps {
  onSelectTab: (tab: MainNavTab, options?: { teamSub?: TeamSubSection }) => void;
}

type TechnicalWingTab = 'live_chat' | 'submit_ticket' | 'track_ticket' | 'admin';

const ALLOWED_TICKET_EXTS = new Set(['pdf', 'jpg', 'jpeg', 'png', 'webp', 'doc', 'docx', 'txt']);

export const TechnicalWingView: React.FC<TechnicalWingViewProps> = ({ onSelectTab }) => {
  const [activeSubTab, setActiveSubTab] = useState<TechnicalWingTab>('live_chat');
  const [availability, setAvailability] = useState<TechWingAvailability | null>(null);

  // Guest Live Chat Auth state
  const [guestSession, setGuestSession] = useState<TechWingChatSession | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestMobile, setGuestMobile] = useState('');
  const [guestCircle, setGuestCircle] = useState('KOTA GROUP INDIA – General Platform');
  const [guestAuthBusy, setGuestAuthBusy] = useState(false);
  const [guestAuthError, setGuestAuthError] = useState<string | null>(null);

  // Submit Ticket state
  const [ticketCircleId, setTicketCircleId] = useState('general_kota_platform');
  const [ticketCategory, setTicketCategory] = useState<string>(TECHNICAL_SUPPORT_CATEGORIES[0]);
  const [ticketName, setTicketName] = useState('');
  const [ticketMobile, setTicketMobile] = useState('');
  const [ticketEmail, setTicketEmail] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');
  const [ticketAttachment, setTicketAttachment] = useState<{
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    dataUrl: string;
  } | null>(null);
  const [ticketBusy, setTicketBusy] = useState(false);
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<TechWingTicket | null>(null);
  const ticketFileRef = useRef<HTMLInputElement | null>(null);

  // Track Ticket state
  const [trackId, setTrackId] = useState('');
  const [trackMobile, setTrackMobile] = useState('');
  const [trackBusy, setTrackBusy] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackedTicket, setTrackedTicket] = useState<TechWingTicket | null>(null);
  const [trackReplyText, setTrackReplyText] = useState('');
  const [trackReplyBusy, setTrackReplyBusy] = useState(false);

  const circleOptions = useMemo(
    () => [
      { id: 'general_kota_platform', name: 'KOTA GROUP INDIA – General Platform' },
      ...[...INITIAL_TILES].sort((a, b) => a.order - b.order).map((t) => ({ id: t.id, name: t.name }))
    ],
    []
  );

  const fetchAvailability = useCallback(async () => {
    try {
      const resp = await fetch(apiUrl('/api/tech-wing/availability'));
      if (!resp.ok) return;
      const data = await tryReadJsonResponse<TechWingAvailability>(resp);
      if (data) setAvailability(data);
    } catch {
      // ignore transient network check
    }
  }, []);

  useEffect(() => {
    fetchAvailability();
    const timer = setInterval(fetchAvailability, 20000);
    return () => clearInterval(timer);
  }, [fetchAvailability]);

  const handleGuestConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuestAuthError(null);
    setGuestAuthBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/tech-wing/guest-auth'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: guestName.trim(),
          mobile: guestMobile.trim(),
          circleName: guestCircle
        })
      });
      const body = await readJsonResponse(resp, 'Could not connect to KECT Chat Network.');
      if (!resp.ok) throw new Error(body.error || 'Could not connect to KECT Chat Network.');
      setGuestSession(body.session);
    } catch (err) {
      setGuestAuthError(err instanceof Error ? err.message : 'Connection failed.');
    } finally {
      setGuestAuthBusy(false);
    }
  };

  const handleSelectTicketFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setTicketError(null);

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_TICKET_EXTS.has(ext)) {
      setTicketError(`Unsupported file ".${ext}". Allowed: PDF, JPG, JPEG, PNG, WEBP, DOC, DOCX, TXT.`);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setTicketError('Attachment exceeds 10MB limit.');
      return;
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });
    setTicketAttachment({
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      sizeBytes: file.size,
      dataUrl
    });
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketError(null);
    setTicketBusy(true);
    try {
      const selectedCircle = circleOptions.find((c) => c.id === ticketCircleId) || circleOptions[0];
      const resp = await fetch(apiUrl('/api/tech-wing/tickets'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          circleId: selectedCircle.id,
          circleName: selectedCircle.name,
          category: ticketCategory,
          fullName: ticketName.trim(),
          mobile: ticketMobile.trim(),
          email: ticketEmail.trim(),
          subject: ticketSubject.trim(),
          description: ticketDesc.trim(),
          attachment: ticketAttachment
        })
      });
      const body = await readJsonResponse(resp, 'Failed to submit technical support request.');
      if (!resp.ok) throw new Error(body.error || 'Failed to submit technical support request.');
      setSubmittedTicket(body.ticket);
      setTrackId(body.ticket.ticketId);
      setTrackMobile(ticketMobile.trim());
      setTicketSubject('');
      setTicketDesc('');
      setTicketAttachment(null);
    } catch (err) {
      setTicketError(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setTicketBusy(false);
    }
  };

  const handleTrackLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    setTrackBusy(true);
    try {
      const resp = await fetch(
        apiUrl(
          `/api/tech-wing/tickets/track?ticketId=${encodeURIComponent(trackId.trim())}&mobile=${encodeURIComponent(trackMobile.trim())}`
        )
      );
      const body = await readJsonResponse(resp, 'Ticket lookup failed.');
      if (!resp.ok) throw new Error(body.error || 'Ticket lookup failed.');
      setTrackedTicket(body.ticket);
    } catch (err) {
      setTrackedTicket(null);
      setTrackError(err instanceof Error ? err.message : 'Unable to fetch ticket status.');
    } finally {
      setTrackBusy(false);
    }
  };

  const handlePublicTicketReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackedTicket || !trackReplyText.trim()) return;
    setTrackError(null);
    setTrackReplyBusy(true);
    try {
      const resp = await fetch(
        apiUrl(`/api/tech-wing/tickets/${encodeURIComponent(trackedTicket.ticketId)}/reply`),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mobile: trackMobile.trim(),
            messageText: trackReplyText.trim()
          })
        }
      );
      const body = await readJsonResponse(resp, 'Could not post follow-up reply.');
      if (!resp.ok) throw new Error(body.error || 'Could not post follow-up reply.');
      setTrackedTicket(body.ticket);
      setTrackReplyText('');
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Reply failed.');
    } finally {
      setTrackReplyBusy(false);
    }
  };

  const handleDownloadTrackedAttachment = async () => {
    if (!trackedTicket) return;
    try {
      const resp = await fetch(
        apiUrl(
          `/api/tech-wing/tickets/${encodeURIComponent(trackedTicket.ticketId)}/attachment?mobile=${encodeURIComponent(trackMobile.trim())}`
        )
      );
      const body = await readJsonResponse(resp, 'Download failed.');
      if (!resp.ok) throw new Error(body.error || 'Download failed.');
      const a = document.createElement('a');
      a.href = body.dataUrl;
      a.download = body.fileName || 'attachment';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Attachment download failed.');
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6 pb-24 md:pb-14">
      {/* Top Breadcrumb Return */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="px-3 py-1.5 rounded-lg bg-[#064e3b] hover:bg-[#047857] border border-emerald-700 text-xs font-bold text-[#fde68a] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to KOTA GROUP INDIA Home</span>
        </button>
        <span className="text-xs text-[#a7f3d0]">
          Unified Technical Support · Connected to KECT INDIA Chat Network
        </span>
      </div>

      {/* Hero & Honest 24/7 Availability Banner */}
      <section className="bg-[#064e3b] border-2 border-[#fbbf24]/50 rounded-2xl p-5 sm:p-7 space-y-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2.5 text-[#fbbf24] text-xs font-black uppercase tracking-wider">
              <Headset className="w-4 h-4" />
              <span>KOTA GROUP INDIA · TECHNICAL WING</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-display">
              24/7 Technical Support &amp; Live Communication Desk
            </h2>
            <p className="text-xs sm:text-sm text-[#ecfdf5] leading-relaxed">
              Dedicated technical assistance for all KOTA GROUP INDIA circles, mobile apps, websites,
              registration workflows, database/server systems, email &amp; WhatsApp integrations, and
              real-time audio/video communication powered directly by the existing KECT INDIA Chat Network.
            </p>
          </div>

          {/* Honest Live Availability Panel */}
          <div className="bg-[#022c22] border border-emerald-800 rounded-xl p-4 space-y-2.5 min-w-[260px] shrink-0">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-bold text-[#a7f3d0]">Human Support Agents</span>
              <span
                className={`px-2.5 py-0.5 rounded text-[11px] font-black border ${
                  availability?.humanSupportOnline
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-500'
                    : 'bg-slate-900 text-slate-300 border-slate-700'
                }`}
              >
                {availability?.humanSupportOnline
                  ? `${availability.humanAgentsOnlineCount} Live Online`
                  : 'Currently Offline'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-bold text-[#a7f3d0]">24/7 Automated Desk</span>
              <span className="px-2.5 py-0.5 rounded text-[11px] font-black bg-emerald-950 text-[#fbbf24] border border-[#fbbf24]/50">
                Active 24/7
              </span>
            </div>

            <div className="pt-1 border-t border-emerald-900 text-[11px] text-emerald-200/90 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#fbbf24] shrink-0" />
              <span>
                Human Hours: {availability?.standardHumanHoursLabel || '09:00 AM – 09:00 PM IST'} · Auto-acknowledgement active 24/7
              </span>
            </div>
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-emerald-800">
          {[
            { id: 'live_chat', label: 'Live Chat, Audio & Video Calls', icon: MessageSquare },
            { id: 'submit_ticket', label: 'Submit Technical Support Request', icon: Ticket },
            { id: 'track_ticket', label: 'Track Ticket / Complaint', icon: Search },
            { id: 'admin', label: 'Support Administration', icon: ShieldCheck }
          ].map((t) => {
            const Icon = t.icon;
            const active = activeSubTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveSubTab(t.id as TechnicalWingTab)}
                className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#fbbf24] text-[#022c22] shadow'
                    : 'bg-[#022c22] text-[#ecfdf5] border border-emerald-800 hover:bg-[#047857]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: PUBLIC LIVE CHAT & 1-TO-1 CALLS VIA EXISTING KECT CHAT NETWORK */}
      {activeSubTab === 'live_chat' && (
        <section className="bg-[#064e3b] border border-emerald-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl">
          {!guestSession ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-3">
                <h3 className="text-lg font-black text-white">
                  Connect to KECT INDIA Chat Network
                </h3>
                <p className="text-xs text-[#ecfdf5] leading-relaxed">
                  Public users can connect securely to our Technical Wing team using the existing
                  KECT INDIA Chat Network without creating a duplicate account. Your session is
                  privately isolated so you only communicate with Technical Support Engineers and Head Office.
                </p>
                <ul className="space-y-2 text-xs text-[#a7f3d0]">
                  <li className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#fbbf24] shrink-0" />
                    <span>Real-time private text messaging</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <PhoneCall className="w-4 h-4 text-[#fbbf24] shrink-0" />
                    <span>1-to-1 Audio Calls with Accept / Reject / End Call</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-[#fbbf24] shrink-0" />
                    <span>1-to-1 Video Calls &amp; screen/document sharing</span>
                  </li>
                </ul>
              </div>

              <form
                onSubmit={handleGuestConnect}
                className="lg:col-span-7 bg-[#022c22] border border-emerald-800 rounded-xl p-5 space-y-4"
              >
                <h4 className="text-sm font-black text-[#fbbf24]">
                  Start Private Technical Support Session
                </h4>

                {guestAuthError && (
                  <div className="p-3 rounded-xl bg-rose-950/90 border border-rose-700 text-xs text-rose-100 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{guestAuthError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#fde68a] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full h-10 px-3 rounded-xl bg-[#064e3b] border border-emerald-700 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#fde68a] mb-1">
                      10-Digit Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      pattern="[6-9][0-9]{9}"
                      maxLength={10}
                      value={guestMobile}
                      onChange={(e) => setGuestMobile(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="10-digit mobile"
                      className="w-full h-10 px-3 rounded-xl bg-[#064e3b] border border-emerald-700 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#fde68a] mb-1">
                    Select Circle / Platform Module
                  </label>
                  <select
                    value={guestCircle}
                    onChange={(e) => setGuestCircle(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#064e3b] border border-emerald-700 text-xs text-white"
                  >
                    {circleOptions.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={guestAuthBusy}
                  className="w-full h-11 rounded-xl bg-gradient-to-r from-[#fbbf24] to-[#d97706] text-[#022c22] text-xs font-black shadow cursor-pointer"
                >
                  {guestAuthBusy
                    ? 'Connecting to KECT Chat Network...'
                    : 'Enter Live Technical Support Chat & Calls'}
                </button>
              </form>
            </div>
          ) : (
            <TechnicalWingLiveChatCall
              session={guestSession}
              onDisconnect={() => setGuestSession(null)}
              onPresenceChange={fetchAvailability}
            />
          )}
        </section>
      )}

      {/* TAB 2: SUBMIT TECHNICAL SUPPORT REQUEST (ALL CIRCLES + 8 CATEGORIES) */}
      {activeSubTab === 'submit_ticket' && (
        <section className="bg-[#064e3b] border border-emerald-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl">
          <div>
            <h3 className="text-lg font-black text-white">
              Submit Technical Support Request (All Circles)
            </h3>
            <p className="text-xs text-[#a7f3d0]">
              Generates an official Ticket ID immediately. Automated 24/7 acknowledgement is posted whenever human staff are offline or outside standard support hours.
            </p>
          </div>

          {submittedTicket && (
            <div className="p-4 rounded-xl bg-[#022c22] border-2 border-[#fbbf24] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-black text-[#fbbf24] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Ticket Created: {submittedTicket.ticketId}</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTrackedTicket(submittedTicket);
                    setActiveSubTab('track_ticket');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#fbbf24] text-[#022c22] text-xs font-black cursor-pointer"
                >
                  Track This Ticket
                </button>
              </div>
              <p className="text-xs text-white">
                {submittedTicket.circleName} · {submittedTicket.category} · Status:{' '}
                <strong>{submittedTicket.status}</strong>
              </p>
              {submittedTicket.autoAckNote && (
                <p className="text-xs text-[#fde68a] bg-amber-950/50 border border-amber-800/70 rounded-lg p-2.5">
                  {submittedTicket.autoAckNote}
                </p>
              )}
            </div>
          )}

          {ticketError && (
            <div className="p-3 rounded-xl bg-rose-950/90 border border-rose-700 text-xs text-rose-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{ticketError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitTicket} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#fde68a] mb-1">
                  KOTA GROUP INDIA Circle *
                </label>
                <select
                  value={ticketCircleId}
                  onChange={(e) => setTicketCircleId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#022c22] border border-emerald-700 text-xs text-white"
                >
                  {circleOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#fde68a] mb-1">
                  Technical Support Category *
                </label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#022c22] border border-emerald-700 text-xs text-white"
                >
                  {TECHNICAL_SUPPORT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#fde68a] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={ticketName}
                  onChange={(e) => setTicketName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full h-10 px-3 rounded-xl bg-[#022c22] border border-emerald-700 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#fde68a] mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  value={ticketMobile}
                  onChange={(e) => setTicketMobile(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="10-digit mobile"
                  className="w-full h-10 px-3 rounded-xl bg-[#022c22] border border-emerald-700 text-xs text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#fde68a] mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={ticketEmail}
                  onChange={(e) => setTicketEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-10 px-3 rounded-xl bg-[#022c22] border border-emerald-700 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#fde68a] mb-1">
                Issue Subject *
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={150}
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder="Brief summary of the technical issue"
                className="w-full h-10 px-3 rounded-xl bg-[#022c22] border border-emerald-700 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#fde68a] mb-1">
                Detailed Technical Description *
              </label>
              <textarea
                required
                minLength={10}
                maxLength={3000}
                rows={4}
                value={ticketDesc}
                onChange={(e) => setTicketDesc(e.target.value)}
                placeholder="Describe steps, error messages, device/browser, or module details..."
                className="w-full p-3 rounded-xl bg-[#022c22] border border-emerald-700 text-xs text-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <input
                  ref={ticketFileRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.txt"
                  onChange={handleSelectTicketFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => ticketFileRef.current?.click()}
                  className="h-10 px-3.5 rounded-xl bg-[#022c22] border border-emerald-700 text-xs font-bold text-[#fde68a] flex items-center gap-2 cursor-pointer"
                >
                  <Paperclip className="w-4 h-4 text-[#fbbf24]" />
                  <span>
                    {ticketAttachment
                      ? `Attached: ${ticketAttachment.fileName}`
                      : 'Attach Screenshot / Document (Optional)'}
                  </span>
                </button>
                {ticketAttachment && (
                  <button
                    type="button"
                    onClick={() => setTicketAttachment(null)}
                    className="text-xs text-rose-300 font-bold cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={ticketBusy}
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-[#fbbf24] to-[#d97706] text-[#022c22] text-xs font-black shadow cursor-pointer"
              >
                {ticketBusy ? 'Submitting Ticket...' : 'Submit Technical Support Ticket'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* TAB 3: TRACK TICKET / COMPLAINT */}
      {activeSubTab === 'track_ticket' && (
        <section className="bg-[#064e3b] border border-emerald-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl">
          <div>
            <h3 className="text-lg font-black text-white">
              Track Support Ticket &amp; Complaint Status
            </h3>
            <p className="text-xs text-[#a7f3d0]">
              Enter your Ticket ID and registered 10-digit mobile number to view progress, automated or engineer replies, and post follow-ups.
            </p>
          </div>

          <form onSubmit={handleTrackLookup} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={trackId}
              onChange={(e) => setTrackId(e.target.value)}
              placeholder="Ticket ID (e.g., TECH-2026-000001)"
              className="h-10 px-3.5 rounded-xl bg-[#022c22] border border-emerald-700 text-xs text-white font-mono uppercase"
            />
            <input
              type="tel"
              required
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              value={trackMobile}
              onChange={(e) => setTrackMobile(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="Registered 10-digit mobile"
              className="h-10 px-3.5 rounded-xl bg-[#022c22] border border-emerald-700 text-xs text-white font-mono"
            />
            <button
              type="submit"
              disabled={trackBusy}
              className="h-10 px-4 rounded-xl bg-[#fbbf24] text-[#022c22] text-xs font-black cursor-pointer"
            >
              {trackBusy ? 'Checking...' : 'Check Ticket Status'}
            </button>
          </form>

          {trackError && (
            <div className="p-3 rounded-xl bg-rose-950/90 border border-rose-700 text-xs text-rose-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{trackError}</span>
            </div>
          )}

          {trackedTicket && (
            <div className="bg-[#022c22] border border-emerald-800 rounded-xl p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-emerald-800">
                <div>
                  <p className="font-mono text-xs font-black text-[#fbbf24]">
                    {trackedTicket.ticketId}
                  </p>
                  <h4 className="text-base font-black text-white">{trackedTicket.subject}</h4>
                  <p className="text-xs text-[#a7f3d0]">
                    {trackedTicket.circleName} · {trackedTicket.category}
                  </p>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 rounded-lg bg-[#064e3b] border border-[#fbbf24]/60 text-xs font-black text-[#fbbf24]">
                    {trackedTicket.status}
                  </span>
                  <p className="text-[11px] text-[#a7f3d0] mt-1">
                    Assigned: {trackedTicket.assignedStaffName || 'Pending Assignment'}
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#ecfdf5] whitespace-pre-wrap leading-relaxed">
                {trackedTicket.description}
              </p>

              {trackedTicket.attachmentMeta && (
                <button
                  type="button"
                  onClick={handleDownloadTrackedAttachment}
                  className="px-3 py-1.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-xs font-bold text-[#fde68a] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>Download Submitted Attachment ({trackedTicket.attachmentMeta.fileName})</span>
                </button>
              )}

              <div className="space-y-2">
                <p className="text-xs font-bold text-[#fde68a]">Support Conversation Thread</p>
                {(trackedTicket.replies || []).length === 0 ? (
                  <p className="text-xs text-[#a7f3d0]">No replies posted yet.</p>
                ) : (
                  (trackedTicket.replies || []).map((rep) => (
                    <div
                      key={rep.id}
                      className={`p-3 rounded-xl border text-xs space-y-1 ${
                        rep.isAutomated
                          ? 'bg-amber-950/40 border-amber-700/60 text-amber-100'
                          : 'bg-[#064e3b] border-emerald-700 text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] text-[#a7f3d0]">
                        <span className="font-bold text-[#fbbf24]">{rep.senderName}</span>
                        <span>{new Date(rep.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="whitespace-pre-wrap">{rep.messageText}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handlePublicTicketReply} className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  value={trackReplyText}
                  onChange={(e) => setTrackReplyText(e.target.value)}
                  placeholder="Add a follow-up message to your ticket..."
                  className="flex-1 h-10 px-3 rounded-xl bg-[#064e3b] border border-emerald-700 text-xs text-white"
                />
                <button
                  type="submit"
                  disabled={trackReplyBusy || !trackReplyText.trim()}
                  className="h-10 px-4 rounded-xl bg-[#fbbf24] text-[#022c22] text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{trackReplyBusy ? 'Sending' : 'Send Follow-up'}</span>
                </button>
              </form>
            </div>
          )}
        </section>
      )}

      {/* TAB 4: SUPPORT ADMINISTRATION DASHBOARD */}
      {activeSubTab === 'admin' && (
        <section>
          <TechnicalWingAdminPanel onAvailabilityRefresh={fetchAvailability} />
        </section>
      )}
    </div>
  );
};
