import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Lock,
  ShieldCheck,
  Ticket,
  Users,
  MessageSquare,
  ShieldAlert,
  UserPlus,
  Send,
  Download,
  RefreshCw,
  LogOut,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { INITIAL_TILES } from '../../../data/initialData';
import {
  TECHNICAL_SUPPORT_CATEGORIES,
  TechWingAbuseReport,
  TechWingAdminAuth,
  TechWingBlockedUser,
  TechWingChatSession,
  TechWingStaffMember,
  TechWingTicket
} from './technicalWingTypes';
import { TechnicalWingLiveChatCall } from './TechnicalWingLiveChatCall';
import { apiUrl } from '../../../utils/apiConfig';
import { readJsonResponse, tryReadJsonResponse } from '../../../utils/safeJson';

interface TechnicalWingAdminPanelProps {
  onAvailabilityRefresh: () => void;
}

export const TechnicalWingAdminPanel: React.FC<TechnicalWingAdminPanelProps> = ({
  onAvailabilityRefresh
}) => {
  const [adminAuth, setAdminAuth] = useState<TechWingAdminAuth | null>(null);
  const [staffChatSession, setStaffChatSession] = useState<TechWingChatSession | null>(null);

  // Auth form state
  const [loginRole, setLoginRole] = useState<'main_admin' | 'tech_support_staff'>('main_admin');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard tabs
  const [adminTab, setAdminTab] = useState<'tickets' | 'live_chat' | 'staff' | 'safety'>('tickets');

  // Data
  const [tickets, setTickets] = useState<TechWingTicket[]>([]);
  const [staffList, setStaffList] = useState<TechWingStaffMember[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<TechWingBlockedUser[]>([]);
  const [reports, setReports] = useState<TechWingAbuseReport[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Filters & selected ticket
  const [statusFilter, setStatusFilter] = useState('all');
  const [circleFilter, setCircleFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicketId, setSelectedTicketId] = useState<string>('');
  const [replyText, setReplyText] = useState('');
  const [replyBusy, setReplyBusy] = useState(false);

  // New staff form
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffDesig, setNewStaffDesig] = useState('Technical Support Engineer');
  const [newStaffSpec, setNewStaffSpec] = useState('All Circles & Live Support');
  const [newStaffUser, setNewStaffUser] = useState('');
  const [newStaffPass, setNewStaffPass] = useState('');
  const [creatingStaff, setCreatingStaff] = useState(false);

  // Manual block form
  const [blockMobile, setBlockMobile] = useState('');
  const [blockReason, setBlockReason] = useState('');

  const circleOptions = useMemo(
    () => [
      { id: 'general_kota_platform', name: 'KOTA GROUP INDIA – General Platform' },
      ...[...INITIAL_TILES].sort((a, b) => a.order - b.order).map((t) => ({ id: t.id, name: t.name }))
    ],
    []
  );

  const loadAdminData = useCallback(
    async (auth: TechWingAdminAuth) => {
      setLoadingData(true);
      try {
        const headers = { Authorization: `Bearer ${auth.token}` };
        const [ticketsResp, staffResp, safetyResp] = await Promise.all([
          fetch(apiUrl('/api/tech-wing/admin/tickets'), { headers }),
          fetch(apiUrl('/api/tech-wing/admin/staff'), { headers }),
          fetch(apiUrl('/api/tech-wing/admin/safety'), { headers })
        ]);
        if (ticketsResp.ok) {
          const tBody = await tryReadJsonResponse<{ tickets?: TechWingTicket[] }>(ticketsResp);
          const list: TechWingTicket[] = tBody?.tickets || [];
          setTickets(list);
          if (!selectedTicketId && list.length > 0) {
            setSelectedTicketId(list[0].ticketId);
          }
        }
        if (staffResp.ok) {
          const sBody = await tryReadJsonResponse<{ staff?: TechWingStaffMember[] }>(staffResp);
          if (sBody) setStaffList(sBody.staff || []);
        }
        if (safetyResp.ok) {
          const sfBody = await tryReadJsonResponse<{
            blocked?: TechWingBlockedUser[];
            reports?: TechWingAbuseReport[];
          }>(safetyResp);
          if (sfBody) {
            setBlockedUsers(sfBody.blocked || []);
            setReports(sfBody.reports || []);
          }
        }
      } finally {
        setLoadingData(false);
      }
    },
    [selectedTicketId]
  );

  const connectStaffChat = useCallback(
    async (auth: TechWingAdminAuth) => {
      try {
        const resp = await fetch(apiUrl('/api/tech-wing/staff-chat-connect'), {
          method: 'POST',
          headers: { Authorization: `Bearer ${auth.token}` }
        });
        if (!resp.ok) return;
        const body = await tryReadJsonResponse<{ session?: TechWingChatSession }>(resp);
        if (body?.session) {
          setStaffChatSession(body.session);
        }
        onAvailabilityRefresh();
      } catch {
        // ignore
      }
    },
    [onAvailabilityRefresh]
  );

  useEffect(() => {
    if (adminAuth) {
      loadAdminData(adminAuth);
    }
  }, [adminAuth, loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      if (loginRole === 'main_admin') {
        const resp = await fetch(apiUrl('/api/kect/admin/login'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: identifier.trim(),
            password,
            role: 'main_admin'
          })
        });
        const body = await readJsonResponse(resp, 'Main Admin sign-in failed.');
        if (!resp.ok) throw new Error(body.error || 'Main Admin sign-in failed.');
        if (body.mfaRequired || !body.token) {
          throw new Error(
            'Multi-factor authentication is enabled. Please sign in through the Main Admin Login Portal to complete 2FA verification.'
          );
        }
        const auth: TechWingAdminAuth = {
          token: body.token,
          role: 'main_admin',
          displayName: body.displayName,
          participantId: 'MAIN-ADMIN-HO',
          email: body.email
        };
        setAdminAuth(auth);
        setPassword('');
        await connectStaffChat(auth);
      } else {
        const resp = await fetch(apiUrl('/api/tech-wing/staff-login'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: identifier.trim(),
            password
          })
        });
        const body = await readJsonResponse(resp, 'Support Staff sign-in failed.');
        if (!resp.ok) throw new Error(body.error || 'Support Staff sign-in failed.');
        const auth: TechWingAdminAuth = {
          token: body.token,
          role: 'tech_support_staff',
          displayName: body.displayName,
          participantId: body.participantId
        };
        setAdminAuth(auth);
        setStaffChatSession(body.chatSession);
        setPassword('');
        onAvailabilityRefresh();
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = () => {
    setAdminAuth(null);
    setStaffChatSession(null);
    setTickets([]);
    setStaffList([]);
    setBlockedUsers([]);
    setReports([]);
    onAvailabilityRefresh();
  };

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (circleFilter !== 'all' && t.circleId !== circleFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${t.ticketId} ${t.circleName} ${t.category} ${t.fullName} ${t.mobile} ${t.subject}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tickets, statusFilter, circleFilter, categoryFilter, searchQuery]);

  const activeTicket = useMemo(
    () => filteredTickets.find((t) => t.ticketId === selectedTicketId) || filteredTickets[0] || null,
    [filteredTickets, selectedTicketId]
  );

  const handleUpdateTicket = async (
    ticketId: string,
    patch: { status?: string; assignedStaffId?: string; note?: string }
  ) => {
    if (!adminAuth) return;
    setActionError(null);
    setActionMsg(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/tech-wing/admin/tickets/${encodeURIComponent(ticketId)}`),
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${adminAuth.token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(patch)
        }
      );
      const body = await readJsonResponse(resp, 'Update failed.');
      if (!resp.ok) throw new Error(body.error || 'Update failed.');
      setTickets((prev) => prev.map((t) => (t.ticketId === ticketId ? body.ticket : t)));
      setActionMsg(`Ticket ${ticketId} updated.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Ticket update failed.');
    }
  };

  const handlePostStaffReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminAuth || !activeTicket || !replyText.trim()) return;
    setReplyBusy(true);
    setActionError(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/tech-wing/tickets/${encodeURIComponent(activeTicket.ticketId)}/reply`),
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${adminAuth.token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ messageText: replyText.trim() })
        }
      );
      const body = await readJsonResponse(resp, 'Failed to post response.');
      if (!resp.ok) throw new Error(body.error || 'Failed to post response.');
      setTickets((prev) =>
        prev.map((t) => (t.ticketId === activeTicket.ticketId ? body.ticket : t))
      );
      setReplyText('');
      setActionMsg(`Response sent to ${activeTicket.ticketId}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Reply failed.');
    } finally {
      setReplyBusy(false);
    }
  };

  const handleDownloadTicketAttachment = async (ticketId: string, fallbackName: string) => {
    if (!adminAuth) return;
    try {
      const resp = await fetch(
        apiUrl(`/api/tech-wing/tickets/${encodeURIComponent(ticketId)}/attachment`),
        { headers: { Authorization: `Bearer ${adminAuth.token}` } }
      );
      const body = await readJsonResponse(resp, 'Download failed.');
      if (!resp.ok) throw new Error(body.error || 'Download failed.');
      const a = document.createElement('a');
      a.href = body.dataUrl;
      a.download = body.fileName || fallbackName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not download attachment.');
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminAuth) return;
    setActionError(null);
    setCreatingStaff(true);
    try {
      const resp = await fetch(apiUrl('/api/tech-wing/admin/staff'), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminAuth.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fullName: newStaffName.trim(),
          designation: newStaffDesig.trim(),
          specialization: newStaffSpec.trim(),
          username: newStaffUser.trim(),
          password: newStaffPass
        })
      });
      const body = await readJsonResponse(resp, 'Failed to add support staff.');
      if (!resp.ok) throw new Error(body.error || 'Failed to add support staff.');
      setStaffList((prev) => [...prev, body.staff]);
      setNewStaffName('');
      setNewStaffUser('');
      setNewStaffPass('');
      setActionMsg(`Added Technical Support Staff: ${body.staff.fullName}`);
      onAvailabilityRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not create staff account.');
    } finally {
      setCreatingStaff(false);
    }
  };

  const handleToggleStaffActive = async (staff: TechWingStaffMember) => {
    if (!adminAuth) return;
    setActionError(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/tech-wing/admin/staff/${encodeURIComponent(staff.id)}`),
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${adminAuth.token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ isActive: !staff.isActive })
        }
      );
      const body = await readJsonResponse(resp, 'Status update failed.');
      if (!resp.ok) throw new Error(body.error || 'Status update failed.');
      setStaffList((prev) =>
        prev.map((s) => (s.id === staff.id ? { ...s, isActive: body.isActive } : s))
      );
      onAvailabilityRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleBlockMobile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminAuth || !blockMobile.trim()) return;
    setActionError(null);
    try {
      const resp = await fetch(apiUrl('/api/tech-wing/admin/block'), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminAuth.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          mobile: blockMobile.trim(),
          reason: blockReason.trim() || 'Blocked by Technical Wing Administration'
        })
      });
      const body = await readJsonResponse(resp, 'Failed to block user.');
      if (!resp.ok) throw new Error(body.error || 'Failed to block user.');
      setBlockedUsers((prev) => [body.blocked, ...prev]);
      setBlockMobile('');
      setBlockReason('');
      setActionMsg('User blocked from Technical Support chat and ticket intake.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Block failed.');
    }
  };

  const handleUnblock = async (id: string) => {
    if (!adminAuth) return;
    try {
      const resp = await fetch('/api/tech-wing/admin/unblock', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminAuth.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id })
      });
      if (!resp.ok) return;
      setBlockedUsers((prev) => prev.filter((b) => b.id !== id));
    } catch {
      // ignore
    }
  };

  const handleReviewReport = async (id: string, status: 'Reviewed' | 'Dismissed') => {
    if (!adminAuth) return;
    try {
      const resp = await fetch(`/api/tech-wing/admin/reports/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${adminAuth.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });
      if (!resp.ok) return;
      setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    } catch {
      // ignore
    }
  };

  if (!adminAuth) {
    return (
      <div className="max-w-lg mx-auto bg-[#064e3b] border-2 border-[#fbbf24]/50 rounded-2xl p-6 space-y-5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#022c22] border border-[#fbbf24] flex items-center justify-center text-[#fbbf24]">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-white">Support Administration Console</h3>
            <p className="text-xs text-[#a7f3d0]">
              Authorized Main Admin or Technical Support Staff sign-in required.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-[#022c22] rounded-xl border border-emerald-800">
          <button
            type="button"
            onClick={() => {
              setLoginRole('main_admin');
              setAuthError(null);
            }}
            className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              loginRole === 'main_admin' ? 'bg-[#fbbf24] text-[#022c22]' : 'text-[#a7f3d0]'
            }`}
          >
            Main Admin
          </button>
          <button
            type="button"
            onClick={() => {
              setLoginRole('tech_support_staff');
              setAuthError(null);
            }}
            className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              loginRole === 'tech_support_staff' ? 'bg-[#fbbf24] text-[#022c22]' : 'text-[#a7f3d0]'
            }`}
          >
            Technical Staff
          </button>
        </div>

        {authError && (
          <div className="p-3 rounded-xl bg-rose-950/90 border border-rose-700 text-xs text-rose-100 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-[#fde68a] mb-1">
              {loginRole === 'main_admin' ? 'Authorized Main Admin Email' : 'Staff Username'}
            </label>
            <input
              type={loginRole === 'main_admin' ? 'email' : 'text'}
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={loginRole === 'main_admin' ? 'Enter Main Admin email' : 'Enter staff username'}
              className="w-full h-10 px-3.5 rounded-xl bg-[#022c22] border border-emerald-700 text-xs text-white focus:outline-none focus:border-[#fbbf24]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#fde68a] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full h-10 px-3.5 rounded-xl bg-[#022c22] border border-emerald-700 text-xs text-white focus:outline-none focus:border-[#fbbf24]"
            />
          </div>

          <button
            type="submit"
            disabled={authBusy}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-[#fbbf24] to-[#d97706] text-[#022c22] text-xs font-black shadow cursor-pointer"
          >
            {authBusy ? 'Authenticating...' : 'Sign In to Technical Support Admin'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Authenticated Admin Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#064e3b] border border-[#fbbf24]/50 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#022c22] border border-[#fbbf24] flex items-center justify-center text-[#fbbf24]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white">{adminAuth.displayName}</h3>
            <p className="text-[11px] text-[#a7f3d0]">
              Role: <strong className="text-[#fbbf24]">{adminAuth.role === 'main_admin' ? 'Main Admin' : 'Technical Support Staff'}</strong> · ID:{' '}
              <span className="font-mono">{adminAuth.participantId}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadAdminData(adminAuth)}
            className="px-3 py-2 rounded-xl bg-[#022c22] border border-emerald-700 text-xs font-bold text-[#ecfdf5] flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Refresh Queue</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="px-3 py-2 rounded-xl bg-rose-950 border border-rose-700 text-xs font-bold text-rose-100 flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#022c22] border border-emerald-800 rounded-xl">
        {[
          { id: 'tickets', label: `Support Tickets (${tickets.length})`, icon: Ticket },
          { id: 'live_chat', label: 'Live Chat & Calls (KECT Network)', icon: MessageSquare },
          { id: 'staff', label: `Support Staff (${staffList.length})`, icon: Users },
          { id: 'safety', label: `Blocking & Abuse (${reports.filter((r) => r.status === 'Open').length})`, icon: ShieldAlert }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = adminTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAdminTab(tab.id as typeof adminTab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                active ? 'bg-[#fbbf24] text-[#022c22]' : 'text-[#ecfdf5] hover:bg-[#064e3b]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {actionError && (
        <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-700 text-xs text-rose-100 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}
      {actionMsg && (
        <div className="p-3 rounded-xl bg-emerald-950/90 border border-emerald-700 text-xs text-emerald-100 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* TAB 1: SUPPORT TICKETS */}
      {adminTab === 'tickets' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 bg-[#064e3b] border border-emerald-800 rounded-xl p-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Ticket ID, name, mobile..."
              className="h-9 px-3 rounded-lg bg-[#022c22] border border-emerald-700 text-xs text-white"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-3 rounded-lg bg-[#022c22] border border-emerald-700 text-xs text-white"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
            <select
              value={circleFilter}
              onChange={(e) => setCircleFilter(e.target.value)}
              className="h-9 px-3 rounded-lg bg-[#022c22] border border-emerald-700 text-xs text-white"
            >
              <option value="all">All KOTA Circles</option>
              {circleOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 px-3 rounded-lg bg-[#022c22] border border-emerald-700 text-xs text-white"
            >
              <option value="all">All 8 Support Categories</option>
              {TECHNICAL_SUPPORT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Ticket List */}
            <div className="lg:col-span-5 bg-[#064e3b] border border-emerald-800 rounded-xl p-3 space-y-2 max-h-[560px] overflow-y-auto">
              {filteredTickets.length === 0 ? (
                <p className="text-xs text-[#a7f3d0] py-10 text-center">
                  No technical support tickets match the selected filters.
                </p>
              ) : (
                filteredTickets.map((t) => {
                  const isSel = activeTicket?.ticketId === t.ticketId;
                  return (
                    <button
                      key={t.ticketId}
                      type="button"
                      onClick={() => setSelectedTicketId(t.ticketId)}
                      className={`w-full text-left p-3 rounded-xl border transition cursor-pointer space-y-1 ${
                        isSel
                          ? 'bg-[#022c22] border-[#fbbf24]'
                          : 'bg-[#022c22]/60 border-emerald-800 hover:bg-[#022c22]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-black text-[#fbbf24] tabular-nums">
                          {t.ticketId}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-emerald-200">
                          {t.status}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-white truncate">{t.subject}</p>
                      <p className="text-[11px] text-[#a7f3d0] truncate">
                        {t.circleName} · {t.category}
                      </p>
                      <p className="text-[10px] text-emerald-300/80 truncate">
                        {t.fullName} ({t.mobile}) · {t.assignedStaffName || 'Unassigned'}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            {/* Selected Ticket Details */}
            <div className="lg:col-span-7 bg-[#064e3b] border border-emerald-800 rounded-xl p-4 space-y-4">
              {!activeTicket ? (
                <p className="text-xs text-[#a7f3d0] py-16 text-center">
                  Select a ticket from the queue to inspect, assign, and respond.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-emerald-800">
                    <div>
                      <p className="font-mono text-xs font-black text-[#fbbf24]">{activeTicket.ticketId}</p>
                      <h4 className="text-base font-black text-white">{activeTicket.subject}</h4>
                      <p className="text-xs text-[#a7f3d0]">
                        {activeTicket.circleName} · {activeTicket.category}
                      </p>
                      <p className="text-xs text-emerald-200 mt-1">
                        Submitted by <strong>{activeTicket.fullName}</strong> · Mobile: <span className="font-mono">{activeTicket.mobile}</span>
                        {activeTicket.email ? ` · ${activeTicket.email}` : ''}
                      </p>
                    </div>
                  </div>

                  {/* Assignment & Status Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#022c22] p-3 rounded-xl border border-emerald-800">
                    <div>
                      <label className="block text-[11px] font-bold text-[#fde68a] mb-1">
                        Ticket Status
                      </label>
                      <select
                        value={activeTicket.status}
                        onChange={(e) =>
                          handleUpdateTicket(activeTicket.ticketId, { status: e.target.value })
                        }
                        className="w-full h-9 px-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-xs text-white"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#fde68a] mb-1">
                        Assign Support Staff
                      </label>
                      <select
                        value={activeTicket.assignedStaffId || ''}
                        onChange={(e) =>
                          handleUpdateTicket(activeTicket.ticketId, {
                            assignedStaffId: e.target.value
                          })
                        }
                        className="w-full h-9 px-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-xs text-white"
                      >
                        <option value="">Unassigned</option>
                        <option value="MAIN-ADMIN-HO">Sri Kota Narasimha Murthy (Main Admin)</option>
                        {staffList
                          .filter((s) => s.isActive)
                          .map((s) => (
                            <option key={s.participantId} value={s.participantId}>
                              {s.fullName} ({s.designation})
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  <div className="bg-[#022c22] p-3.5 rounded-xl border border-emerald-800 space-y-2">
                    <p className="text-[11px] font-bold text-[#fde68a] uppercase">Issue Description</p>
                    <p className="text-xs text-[#ecfdf5] whitespace-pre-wrap leading-relaxed">
                      {activeTicket.description}
                    </p>
                    {activeTicket.attachmentMeta && (
                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadTicketAttachment(
                            activeTicket.ticketId,
                            activeTicket.attachmentMeta!.fileName
                          )
                        }
                        className="mt-2 px-3 py-1.5 rounded-lg bg-[#fbbf24] text-[#022c22] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Attachment ({activeTicket.attachmentMeta.fileName})</span>
                      </button>
                    )}
                  </div>

                  {/* Replies Thread */}
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {(activeTicket.replies || []).map((rep) => (
                      <div
                        key={rep.id}
                        className={`p-3 rounded-xl border text-xs space-y-1 ${
                          rep.isAutomated
                            ? 'bg-amber-950/40 border-amber-700/60 text-amber-100'
                            : rep.senderRole === 'public_user'
                            ? 'bg-[#022c22] border-emerald-800 text-white'
                            : 'bg-emerald-950 border-emerald-600 text-emerald-100'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] opacity-80">
                          <span className="font-bold">{rep.senderName}</span>
                          <span>{new Date(rep.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="whitespace-pre-wrap">{rep.messageText}</p>
                      </div>
                    ))}
                  </div>

                  {/* Admin Reply Box */}
                  <form onSubmit={handlePostStaffReply} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write official technical resolution or response..."
                      className="flex-1 h-10 px-3 rounded-xl bg-[#022c22] border border-emerald-700 text-xs text-white"
                    />
                    <button
                      type="submit"
                      disabled={replyBusy || !replyText.trim()}
                      className="h-10 px-4 rounded-xl bg-[#fbbf24] text-[#022c22] text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{replyBusy ? 'Sending' : 'Reply'}</span>
                    </button>
                  </form>

                  {/* Audit History */}
                  <div className="bg-[#022c22] p-3 rounded-xl border border-emerald-800 space-y-1.5">
                    <p className="text-[11px] font-bold text-[#fde68a]">Support History</p>
                    {activeTicket.history.map((h, idx) => (
                      <p key={idx} className="text-[11px] text-[#a7f3d0]">
                        <span className="font-mono text-[10px]">{new Date(h.timestamp).toLocaleString()}</span> ·{' '}
                        <strong className="text-white">{h.action}</strong> ({h.actor})
                        {h.note ? ` — ${h.note}` : ''}
                      </p>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE CHAT & CALLS VIA KECT CHAT NETWORK */}
      {adminTab === 'live_chat' && (
        <div className="bg-[#064e3b] border border-emerald-800 rounded-2xl p-4 space-y-3">
          {!staffChatSession ? (
            <div className="text-center py-8 space-y-3">
              <p className="text-xs text-[#a7f3d0]">
                Connect to the KECT INDIA Chat Network as Technical Support Staff to answer live user chats and calls.
              </p>
              <button
                type="button"
                onClick={() => connectStaffChat(adminAuth)}
                className="px-4 py-2 rounded-xl bg-[#fbbf24] text-[#022c22] text-xs font-black cursor-pointer"
              >
                Connect Live Support Desk
              </button>
            </div>
          ) : (
            <TechnicalWingLiveChatCall
              session={staffChatSession}
              adminToken={adminAuth.token}
              onDisconnect={() => setStaffChatSession(null)}
              onPresenceChange={onAvailabilityRefresh}
              onNewTicketEvent={() => loadAdminData(adminAuth)}
            />
          )}
        </div>
      )}

      {/* TAB 3: STAFF MANAGEMENT */}
      {adminTab === 'staff' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {adminAuth.role === 'main_admin' && (
            <form
              onSubmit={handleCreateStaff}
              className="lg:col-span-5 bg-[#064e3b] border border-emerald-800 rounded-xl p-4 space-y-3"
            >
              <h4 className="text-sm font-black text-[#fbbf24] flex items-center gap-2">
                <UserPlus className="w-4 h-4" /> Add Technical Support Staff
              </h4>
              <input
                type="text"
                required
                value={newStaffName}
                onChange={(e) => setNewStaffName(e.target.value)}
                placeholder="Full Name"
                className="w-full h-9 px-3 rounded-lg bg-[#022c22] border border-emerald-700 text-xs text-white"
              />
              <input
                type="text"
                required
                value={newStaffDesig}
                onChange={(e) => setNewStaffDesig(e.target.value)}
                placeholder="Designation"
                className="w-full h-9 px-3 rounded-lg bg-[#022c22] border border-emerald-700 text-xs text-white"
              />
              <input
                type="text"
                required
                value={newStaffSpec}
                onChange={(e) => setNewStaffSpec(e.target.value)}
                placeholder="Specialization (e.g., Mobile App & Web)"
                className="w-full h-9 px-3 rounded-lg bg-[#022c22] border border-emerald-700 text-xs text-white"
              />
              <input
                type="text"
                required
                value={newStaffUser}
                onChange={(e) => setNewStaffUser(e.target.value)}
                placeholder="Username (lowercase, min 3 chars)"
                className="w-full h-9 px-3 rounded-lg bg-[#022c22] border border-emerald-700 text-xs text-white"
              />
              <input
                type="password"
                required
                minLength={8}
                value={newStaffPass}
                onChange={(e) => setNewStaffPass(e.target.value)}
                placeholder="Password (min 8 chars)"
                className="w-full h-9 px-3 rounded-lg bg-[#022c22] border border-emerald-700 text-xs text-white"
              />
              <button
                type="submit"
                disabled={creatingStaff}
                className="w-full h-10 rounded-xl bg-[#fbbf24] text-[#022c22] text-xs font-black cursor-pointer"
              >
                {creatingStaff ? 'Creating...' : 'Create Support Staff Account'}
              </button>
            </form>
          )}

          <div
            className={`${
              adminAuth.role === 'main_admin' ? 'lg:col-span-7' : 'lg:col-span-12'
            } bg-[#064e3b] border border-emerald-800 rounded-xl p-4 space-y-2.5`}
          >
            <h4 className="text-sm font-black text-white">Authorized Technical Support Team</h4>
            {staffList.length === 0 ? (
              <p className="text-xs text-[#a7f3d0] py-6">
                No additional Technical Support Staff created yet. Main Admin handles all requests directly or can add staff.
              </p>
            ) : (
              staffList.map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-xl bg-[#022c22] border border-emerald-800 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-white">
                      {s.fullName}{' '}
                      <span className="font-mono text-[10px] text-[#fbbf24]">({s.username})</span>
                    </p>
                    <p className="text-[11px] text-[#a7f3d0]">
                      {s.designation} · {s.specialization} · {s.online ? 'Live Online' : 'Offline'}
                    </p>
                  </div>
                  {adminAuth.role === 'main_admin' && (
                    <button
                      type="button"
                      onClick={() => handleToggleStaffActive(s)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border ${
                        s.isActive
                          ? 'bg-emerald-950 text-emerald-200 border-emerald-700'
                          : 'bg-rose-950 text-rose-200 border-rose-700'
                      }`}
                    >
                      {s.isActive ? 'Active (Click to Deactivate)' : 'Inactive (Click to Activate)'}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: BLOCKING & ABUSE REPORTS */}
      {adminTab === 'safety' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 bg-[#064e3b] border border-emerald-800 rounded-xl p-4 space-y-3">
            <h4 className="text-sm font-black text-[#fbbf24]">Block Mobile / Spam Source</h4>
            <form onSubmit={handleBlockMobile} className="space-y-2.5">
              <input
                type="text"
                required
                value={blockMobile}
                onChange={(e) => setBlockMobile(e.target.value)}
                placeholder="10-digit Mobile Number"
                className="w-full h-9 px-3 rounded-lg bg-[#022c22] border border-emerald-700 text-xs text-white"
              />
              <input
                type="text"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="Reason for blocking"
                className="w-full h-9 px-3 rounded-lg bg-[#022c22] border border-emerald-700 text-xs text-white"
              />
              <button
                type="submit"
                className="w-full h-9 rounded-xl bg-rose-600 text-white text-xs font-black cursor-pointer"
              >
                Block User
              </button>
            </form>

            <div className="pt-2 space-y-2">
              <p className="text-xs font-bold text-white">Currently Blocked ({blockedUsers.length})</p>
              {blockedUsers.map((b) => (
                <div
                  key={b.id}
                  className="p-2.5 rounded-lg bg-[#022c22] border border-rose-800/60 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-rose-200 truncate">
                      {b.participant_id || b.mobile}
                    </p>
                    <p className="text-[11px] text-[#a7f3d0] truncate">{b.reason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUnblock(b.id)}
                    className="px-2.5 py-1 rounded bg-emerald-900 text-emerald-100 text-[11px] font-bold cursor-pointer shrink-0"
                  >
                    Unblock
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#064e3b] border border-emerald-800 rounded-xl p-4 space-y-2.5">
            <h4 className="text-sm font-black text-white">Spam &amp; Abuse Reports ({reports.length})</h4>
            {reports.length === 0 ? (
              <p className="text-xs text-[#a7f3d0] py-6">No abuse or spam reports submitted.</p>
            ) : (
              reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-3 rounded-xl bg-[#022c22] border border-emerald-800 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#fbbf24]">{rep.reason}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-emerald-200">
                      {rep.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#a7f3d0]">
                    Reported by {rep.reporter_name} · Target: {rep.reported_participant_id || 'General'}
                  </p>
                  {rep.details && <p className="text-xs text-white">{rep.details}</p>}
                  {rep.status === 'Open' && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleReviewReport(rep.id, 'Reviewed')}
                        className="px-2.5 py-1 rounded bg-emerald-800 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Mark Reviewed
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewReport(rep.id, 'Dismissed')}
                        className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 text-[11px] font-bold cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
