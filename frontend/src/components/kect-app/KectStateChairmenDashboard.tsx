import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Edit3,
  Camera,
  CheckCircle2,
  XCircle,
  KeyRound,
  Lock,
  LogOut,
  Phone,
  Mail,
  Calendar,
  MapPin,
  Eye,
  EyeOff,
  Award,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { KECT_ALL_36_STATES_UT } from '../../data/kectStatesAndPcs';
import { KectApprovalState, KectGeoChairman } from '../../types/kectTypes';
import { useKect } from './KectContext';
import { KectChairmanPlaceholderSvg } from './KectUniqueGeoArtwork';
import { AdminGalleryManager } from '../admin/AdminGalleryManager';

interface KectStateChairmenDashboardProps {
  mode?: 'public_portal' | 'main_admin_tab';
  onOpenStateLayout?: (stateName: string) => void;
}

export const KectStateChairmenDashboard: React.FC<KectStateChairmenDashboardProps> = ({
  mode = 'public_portal',
  onOpenStateLayout
}) => {
  const {
    adminSession,
    isMainAdminVerified,
    stateChairmenPublic,
    stateChairmenAdmin,
    fetchStateChairmenPublic,
    fetchStateChairmenAdmin,
    saveStateChairmanRecord,
    changeOwnPassword,
    logoutKectAdmin
  } = useKect();

  const isMainAdmin = Boolean(adminSession?.role === 'main_admin' && isMainAdminVerified);
  const isStateChairmanUser = adminSession?.role === 'state_chairman';
  const canMemberViewAdminList = Boolean(
    adminSession?.role === 'admin_member' && adminSession.permissions?.canViewStateChairmen
  );
  const hasPrivilegedRead = isMainAdmin || isStateChairmanUser || canMemberViewAdminList;

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending' | 'vacant'>('all');
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Edit Drawer State (Main Admin or own State Chairman)
  const [editingStateName, setEditingStateName] = useState<string | null>(null);
  const [chairmanName, setChairmanName] = useState('XXXXX');
  const [designation, setDesignation] = useState('State Committee Chairman');
  const [memberId, setMemberId] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [email, setEmail] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [approvalStatus, setApprovalStatus] = useState<KectApprovalState>('Pending');
  const [isActive, setIsActive] = useState(true);
  const [photoInput, setPhotoInput] = useState('');
  const [photoAction, setPhotoAction] = useState<'keep' | 'replace' | 'remove'>('keep');
  const [existingHasPhoto, setExistingHasPhoto] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  // State Chairman Self Password Change
  const [currPwd, setCurrPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showGalleryModal, setShowGalleryModal] = useState(false);

  useEffect(() => {
    if (!showGalleryModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGalleryModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGalleryModal]);

  useEffect(() => {
    fetchStateChairmenPublic().catch(() => {});
  }, [fetchStateChairmenPublic]);

  useEffect(() => {
    if (hasPrivilegedRead) {
      fetchStateChairmenAdmin().catch(() => {});
    }
  }, [hasPrivilegedRead, fetchStateChairmenAdmin]);

  const adminByState = useMemo(() => {
    const map = new Map<string, KectGeoChairman>();
    stateChairmenAdmin.forEach((c) => {
      map.set(c.state.toLowerCase(), c);
    });
    return map;
  }, [stateChairmenAdmin]);

  const publicByState = useMemo(() => {
    const map = new Map<string, (typeof stateChairmenPublic)[number]>();
    stateChairmenPublic.forEach((c) => {
      map.set(c.state.toLowerCase(), c);
    });
    return map;
  }, [stateChairmenPublic]);

  // Unified 36 States + UTs view
  const unifiedStates = useMemo(() => {
    return KECT_ALL_36_STATES_UT.map((st) => {
      const adminRec = adminByState.get(st.name.toLowerCase());
      const pubRec = publicByState.get(st.name.toLowerCase());

      if (hasPrivilegedRead) {
        const nameVal = adminRec
          ? adminRec.chairmanName?.trim() || 'XXXXX'
          : pubRec?.isAppointed
          ? pubRec.chairmanName
          : 'XXXXX';
        const approvalVal = adminRec
          ? adminRec.approvalStatus || 'Pending'
          : pubRec?.isAppointed
          ? 'Approved'
          : 'Pending';
        const activeVal = adminRec ? adminRec.isActive !== false : true;
        const isAppointed =
          nameVal !== 'XXXXX' && approvalVal === 'Approved' && activeVal;
        const isVacant = adminRec ? nameVal === 'XXXXX' : !pubRec?.isAppointed;
        return {
          meta: st,
          chairmanName: nameVal,
          designation: adminRec?.designation || pubRec?.designation || 'State Committee Chairman',
          memberId: adminRec?.memberId || pubRec?.memberId || '',
          contactDetails: adminRec?.contactDetails || '',
          email: adminRec?.email || '',
          appointmentDate: adminRec?.appointmentDate || pubRec?.appointmentDate || '',
          approvalStatus: approvalVal as KectApprovalState,
          isActive: activeVal,
          photoUrl: adminRec?.photoUrl || pubRec?.photoUrl || '',
          hasCredentials: Boolean(adminRec?.hasCredentials),
          username: adminRec?.username || '',
          isAppointed,
          isVacant,
          updatedAt: adminRec?.updatedAt || ''
        };
      }

      const nameVal = pubRec?.isAppointed ? pubRec.chairmanName : 'XXXXX';
      return {
        meta: st,
        chairmanName: nameVal,
        designation: pubRec?.designation || 'STATE COMMITTEE CHAIRMAN',
        memberId: pubRec?.memberId || '',
        contactDetails: '',
        email: '',
        appointmentDate: pubRec?.appointmentDate || '',
        approvalStatus: (pubRec?.isAppointed ? 'Approved' : 'Pending') as KectApprovalState,
        isActive: true,
        photoUrl: pubRec?.photoUrl || '',
        hasCredentials: false,
        username: '',
        isAppointed: Boolean(pubRec?.isAppointed),
        isVacant: !pubRec?.isAppointed,
        updatedAt: ''
      };
    });
  }, [adminByState, publicByState, hasPrivilegedRead]);

  const counts = useMemo(() => {
    const appointed = unifiedStates.filter((s) => s.isAppointed).length;
    const pending = unifiedStates.filter((s) => !s.isVacant && !s.isAppointed).length;
    const vacant = unifiedStates.filter((s) => s.isVacant).length;
    return { total: unifiedStates.length, appointed, pending, vacant };
  }, [unifiedStates]);

  const filteredStates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return unifiedStates.filter((item) => {
      if (isStateChairmanUser && adminSession?.assignedState) {
        if (item.meta.name.toLowerCase() !== adminSession.assignedState.toLowerCase()) {
          return false;
        }
      }
      if (statusFilter === 'approved' && !item.isAppointed) return false;
      if (statusFilter === 'pending' && (item.isAppointed || item.isVacant)) return false;
      if (statusFilter === 'vacant' && !item.isVacant) return false;
      if (!q) return true;
      return (
        item.meta.name.toLowerCase().includes(q) ||
        item.meta.code.toLowerCase().includes(q) ||
        item.meta.capital.toLowerCase().includes(q) ||
        item.chairmanName.toLowerCase().includes(q) ||
        item.memberId.toLowerCase().includes(q)
      );
    });
  }, [unifiedStates, searchQuery, statusFilter, isStateChairmanUser, adminSession?.assignedState]);

  const openEditDrawer = (stateName: string) => {
    const rec = adminByState.get(stateName.toLowerCase());
    setEditingStateName(stateName);
    setChairmanName(rec?.chairmanName || 'XXXXX');
    setDesignation(rec?.designation || 'State Committee Chairman');
    setMemberId(rec?.memberId || '');
    setContactDetails(rec?.contactDetails || '');
    setEmail(rec?.email || '');
    setAppointmentDate(rec?.appointmentDate || new Date().toISOString().slice(0, 10));
    setApprovalStatus(rec?.approvalStatus || 'Approved');
    setIsActive(rec?.isActive !== false);
    setPhotoInput(rec?.photoUrl || '');
    setExistingHasPhoto(Boolean(rec?.photoUrl));
    setPhotoAction('keep');
    setUsernameInput(rec?.username || '');
    setPasswordInput('');
    setShowPwd(false);
    setBanner(null);
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) {
        setPhotoInput(ev.target.result as string);
        setPhotoAction('replace');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveChairman = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStateName) return;
    if (isMainAdmin && passwordInput.trim() && passwordInput.trim().length < 8) {
      setBanner({ type: 'error', text: 'Chairman login password must be at least 8 characters long.' });
      return;
    }

    setBusy(true);
    setBanner(null);
    try {
      if (isMainAdmin) {
        await saveStateChairmanRecord(editingStateName, {
          chairmanName: chairmanName.trim() || 'XXXXX',
          designation: designation.trim() || 'State Committee Chairman',
          memberId: memberId.trim().toUpperCase() || undefined,
          contactDetails: contactDetails.trim() || undefined,
          email: email.trim() || undefined,
          appointmentDate: appointmentDate.trim() || undefined,
          approvalStatus,
          isActive,
          photoAction,
          photoUrl: photoAction === 'replace' ? photoInput.trim() : undefined,
          username: usernameInput.trim() ? usernameInput.trim().toLowerCase() : undefined,
          password: passwordInput.trim() || undefined
        });
      } else if (isStateChairmanUser) {
        await saveStateChairmanRecord(editingStateName, {
          contactDetails: contactDetails.trim(),
          email: email.trim(),
          photoAction,
          photoUrl: photoAction === 'replace' ? photoInput.trim() : undefined
        });
      }
      await fetchStateChairmenAdmin();
      setEditingStateName(null);
      setBanner({
        type: 'success',
        text: `Saved ${editingStateName} State Committee Chairman record. Public State Layout and Our Team directory updated.`
      });
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Unable to save State Chairman record.' });
    } finally {
      setBusy(false);
    }
  };

  const handleQuickApproval = async (
    stateName: string,
    nextStatus: KectApprovalState,
    nextActive?: boolean
  ) => {
    if (!isMainAdmin) return;
    setBusy(true);
    setBanner(null);
    try {
      const existing = adminByState.get(stateName.toLowerCase());
      await saveStateChairmanRecord(stateName, {
        approvalStatus: nextStatus,
        isActive: typeof nextActive === 'boolean' ? nextActive : existing?.isActive !== false,
        photoAction: 'keep'
      });
      await fetchStateChairmenAdmin();
      setBanner({
        type: 'success',
        text: `${stateName} Chairman updated (${nextStatus}${
          typeof nextActive === 'boolean' ? `, ${nextActive ? 'Active' : 'Inactive'}` : ''
        }).`
      });
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Status update failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleChangeOwnPwd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) {
      setBanner({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    setBusy(true);
    setBanner(null);
    try {
      await changeOwnPassword({ currentPassword: currPwd, newPassword: newPwd });
      setCurrPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setBanner({ type: 'success', text: 'Your State Chairman account password has been updated.' });
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Password change failed.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Header & KPI Strip */}
      <div className="bg-[#2a150b] border border-amber-700/45 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-mono text-amber-300 font-bold">
              KECT INDIA · ALL-INDIA STATE COMMITTEE CHAIRMEN (36 STATES & UNION TERRITORIES)
            </div>
            <h3 className="text-lg sm:text-xl font-black text-white">
              {isMainAdmin
                ? 'State Committee Chairman Management Console (36 States & UTs)'
                : isStateChairmanUser
                ? `State Chairman Desk — ${adminSession?.assignedState}`
                : 'All-India State Committee Chairmen Directory'}
            </h3>
            <p className="text-amber-200/80 max-w-3xl">
              {isMainAdmin
                ? 'Manage appointments, photographs, Member IDs, approvals, active statuses, and login credentials across all 28 States and 8 Union Territories. Only Approved & Active Chairmen publish to State Layouts and Our Team.'
                : isStateChairmanUser
                ? 'Authorized State Chairman view for your assigned State/UT. You may update your contact details, photograph, and personal password.'
                : canMemberViewAdminList
                ? 'Authorized Administration Member read-only roster of All-India State Committee Chairmen.'
                : 'Showing Approved & Active State Committee Chairmen across India. Unappointed states preserve privacy with XXXXX placeholder.'}
            </p>
          </div>

          {isStateChairmanUser && mode === 'public_portal' && (
            <div className="flex flex-wrap items-center gap-2 self-start">
              <button
                type="button"
                onClick={() => setShowGalleryModal(true)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-950/60 hover:bg-amber-900/70 border border-amber-500/40 text-amber-200 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ImageIcon className="w-4 h-4 text-amber-300" />
                <span>View Gallery &amp; Docs (View-Only)</span>
              </button>
              <button
                type="button"
                onClick={logoutKectAdmin}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-red-900/50 hover:bg-red-800/70 border border-red-600/40 text-red-100 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out Chairman</span>
              </button>
            </div>
          )}
        </div>

        {/* Tabular KPI Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-black/40 border border-amber-900/50 rounded-xl p-3">
            <div className="text-[10px] text-amber-300/75 uppercase font-mono">Total Jurisdictions</div>
            <div className="text-lg font-black font-mono tabular-nums text-white">{counts.total}</div>
          </div>
          <div className="bg-black/40 border border-emerald-700/40 rounded-xl p-3">
            <div className="text-[10px] text-emerald-300/85 uppercase font-mono">Approved &amp; Active</div>
            <div className="text-lg font-black font-mono tabular-nums text-emerald-300">{counts.appointed}</div>
          </div>
          <div className="bg-black/40 border border-amber-600/40 rounded-xl p-3">
            <div className="text-[10px] text-amber-300/85 uppercase font-mono">
              {hasPrivilegedRead ? 'Pending / Inactive' : 'Under Review'}
            </div>
            <div className="text-lg font-black font-mono tabular-nums text-amber-300">{counts.pending}</div>
          </div>
          <div className="bg-black/40 border border-slate-700/50 rounded-xl p-3">
            <div className="text-[10px] text-slate-300/80 uppercase font-mono">Vacant (XXXXX)</div>
            <div className="text-lg font-black font-mono tabular-nums text-slate-200">{counts.vacant}</div>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          className={`px-4 py-3 rounded-xl border flex items-center justify-between gap-2 ${
            banner.type === 'success'
              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
              : 'bg-red-950/60 border-red-500/50 text-red-200'
          }`}
        >
          <span>{banner.text}</span>
          <button type="button" onClick={() => setBanner(null)} className="font-bold cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Search & Filter Controls */}
      {!isStateChairmanUser && (
        <div className="bg-[#351e13] p-3.5 rounded-xl border border-amber-900/45 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-amber-400" />
            <input
              type="text"
              placeholder="Search State, UT, Capital, Chairman Name or Member ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[44px] pl-9 pr-3 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `All (${counts.total})` },
                { id: 'approved', label: `Approved (${counts.appointed})` },
                ...(hasPrivilegedRead ? [{ id: 'pending' as const, label: `Pending (${counts.pending})` }] : []),
                { id: 'vacant', label: `Vacant (${counts.vacant})` }
              ] as Array<{ id: 'all' | 'approved' | 'pending' | 'vacant'; label: string }>
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setStatusFilter(btn.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl font-bold cursor-pointer transition-colors ${
                  statusFilter === btn.id
                    ? 'bg-amber-500 text-stone-950'
                    : 'bg-black/45 text-amber-200 border border-amber-900/50 hover:bg-white/5'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Admin / State Chairman Edit Form Modal */}
      {editingStateName && (isMainAdmin || isStateChairmanUser) && (
        <form
          onSubmit={handleSaveChairman}
          className="bg-[#241208] border-2 border-amber-500 rounded-2xl p-5 space-y-4 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-amber-900/50 pb-3">
            <div>
              <span className="text-[10px] font-mono text-amber-300 font-bold uppercase">
                Canonical Jurisdiction Key: state:{editingStateName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
              </span>
              <h4 className="text-base font-black text-white">
                {isMainAdmin
                  ? `Configure State Committee Chairman — ${editingStateName}`
                  : `Update Permitted Profile — ${editingStateName}`}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setEditingStateName(null)}
              className="w-9 h-9 rounded-lg bg-black/50 text-amber-300 hover:text-white font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            {/* Photo Upload Block */}
            <div className="md:col-span-4 bg-black/35 border border-amber-900/50 rounded-xl p-3.5 space-y-2.5 text-center">
              <div className="w-28 h-28 mx-auto rounded-xl overflow-hidden border-2 border-amber-400 bg-slate-900">
                {photoAction !== 'remove' && photoInput ? (
                  <img src={photoInput} alt={chairmanName} className="w-full h-full object-cover object-top" />
                ) : (
                  <KectChairmanPlaceholderSvg label="Awaited" />
                )}
              </div>
              <div className="text-[11px] text-amber-200/80 font-mono">
                Photo Action: <strong className="text-amber-300 uppercase">{photoAction}</strong>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="min-h-[40px] px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-black flex items-center justify-center gap-1.5 cursor-pointer">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{existingHasPhoto ? 'Change Photograph' : 'Upload Photograph'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoFileChange} />
                </label>
                {existingHasPhoto && photoAction !== 'keep' && (
                  <button
                    type="button"
                    onClick={() => {
                      const prev = adminByState.get(editingStateName.toLowerCase())?.photoUrl || '';
                      setPhotoInput(prev);
                      setPhotoAction('keep');
                    }}
                    className="min-h-[36px] px-2.5 py-1 rounded-lg bg-black/50 text-amber-200 border border-amber-800/50 font-semibold cursor-pointer"
                  >
                    Keep Existing Photo
                  </button>
                )}
                {(photoInput || existingHasPhoto) && photoAction !== 'remove' && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoInput('');
                      setPhotoAction('remove');
                    }}
                    className="min-h-[36px] px-2.5 py-1 rounded-lg bg-red-950/60 text-red-200 border border-red-700/40 font-semibold cursor-pointer"
                  >
                    Remove Photograph
                  </button>
                )}
              </div>
            </div>

            {/* Form Fields */}
            <div className="md:col-span-8 space-y-3">
              {isMainAdmin && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-amber-300 font-bold mb-1">Chairman Full Name</label>
                    <input
                      type="text"
                      value={chairmanName}
                      onChange={(e) => setChairmanName(e.target.value)}
                      placeholder="Full Name or XXXXX"
                      className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-amber-300 font-bold mb-1">Designation</label>
                    <input
                      type="text"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      placeholder="State Committee Chairman"
                      className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-amber-300 font-bold mb-1">Member ID</label>
                    <input
                      type="text"
                      value={memberId}
                      onChange={(e) => setMemberId(e.target.value)}
                      placeholder="e.g. KECT-SC-AP-01"
                      className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-amber-300 font-bold mb-1">Appointment Date</label>
                    <input
                      type="date"
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-amber-300 font-bold mb-1">Contact Details (Private)</label>
                  <input
                    type="text"
                    value={contactDetails}
                    onChange={(e) => setContactDetails(e.target.value)}
                    placeholder="Official Mobile Number"
                    className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-amber-300 font-bold mb-1">Official Email (Private)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="chairman@example.org"
                    className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white"
                  />
                </div>
              </div>

              {isMainAdmin && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] text-amber-300 font-bold mb-1">Approval Status</label>
                      <select
                        value={approvalStatus}
                        onChange={(e) => setApprovalStatus(e.target.value as KectApprovalState)}
                        className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white"
                      >
                        <option value="Pending">Pending (Hidden on Public Layout)</option>
                        <option value="Approved">Approved (Publish to State &amp; Our Team)</option>
                        <option value="Rejected">Rejected (Hidden on Public Layout)</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <label className="w-full min-h-[40px] px-3 py-2 bg-black/40 border border-amber-900/60 rounded-lg flex items-center justify-between cursor-pointer">
                        <span className="font-bold text-amber-100">Active Jurisdiction Status</span>
                        <input
                          type="checkbox"
                          checked={isActive}
                          onChange={(e) => setIsActive(e.target.checked)}
                          className="w-4 h-4 accent-amber-500"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Optional Chairman Login Credentials */}
                  <div className="p-3.5 rounded-xl bg-black/40 border border-amber-800/45 space-y-2.5">
                    <div className="flex items-center gap-1.5 font-bold text-amber-200">
                      <KeyRound className="w-4 h-4 text-amber-400" />
                      <span>Optional State Chairman Portal Login Credentials</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-amber-300/80 mb-1">Login Username</label>
                        <input
                          type="text"
                          value={usernameInput}
                          onChange={(e) => setUsernameInput(e.target.value)}
                          placeholder="e.g. chairman_ap"
                          className="w-full min-h-[40px] px-3 py-2 bg-black/60 border border-amber-900/60 rounded-lg text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-amber-300/80 mb-1">
                          Temporary Password (min 8 chars, leave blank to keep existing)
                        </label>
                        <div className="relative">
                          <input
                            type={showPwd ? 'text' : 'password'}
                            value={passwordInput}
                            onChange={(e) => setPasswordInput(e.target.value)}
                            placeholder="Set / Reset Password"
                            className="w-full min-h-[40px] pl-3 pr-9 py-2 bg-black/60 border border-amber-900/60 rounded-lg text-white font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPwd((v) => !v)}
                            className="absolute right-2.5 top-2.5 text-amber-400 hover:text-white cursor-pointer"
                          >
                            {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingStateName(null)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-black/50 text-amber-200 border border-amber-900/50 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black cursor-pointer disabled:opacity-50"
                >
                  {busy ? 'Saving...' : 'Save State Chairman Record'}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* State Chairman Own Password Reset Block */}
      {isStateChairmanUser && (
        <form
          onSubmit={handleChangeOwnPwd}
          className="bg-[#241208] border border-amber-700/45 rounded-2xl p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center gap-2 font-black text-amber-100 text-sm">
            <Lock className="w-4 h-4 text-amber-400" />
            <span>
              Change Your State Chairman Password {adminSession?.mustChangePassword ? '(Action Recommended)' : ''}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="password"
              required
              placeholder="Current Password"
              value={currPwd}
              onChange={(e) => setCurrPwd(e.target.value)}
              className="min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New Password (min 8 chars)"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              className="min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Confirm New Password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              className="min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black cursor-pointer"
            >
              Update Password
            </button>
          </div>
        </form>
      )}

      {/* 36 States & Union Territories Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStates.map((row) => (
          <div
            key={row.meta.code}
            className={`rounded-2xl border p-4 space-y-3 transition-colors ${
              row.isAppointed
                ? 'bg-[#2c170d] border-emerald-500/45'
                : 'bg-[#241208] border-amber-900/45'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-amber-400/70 bg-slate-900 shrink-0">
                {row.photoUrl && (hasPrivilegedRead || row.isAppointed) ? (
                  <img
                    src={row.photoUrl}
                    alt={`${row.meta.name} Chairman`}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <KectChairmanPlaceholderSvg label="XXXXX" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center justify-between gap-1.5 text-[10px] font-mono">
                  <span className="text-amber-300 font-bold truncate">
                    {row.meta.code} · {row.meta.type.toUpperCase()}
                  </span>
                  <span
                    className={`font-bold shrink-0 ${
                      row.isAppointed
                        ? 'text-emerald-400'
                        : row.approvalStatus === 'Rejected'
                        ? 'text-red-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {row.isAppointed
                      ? 'APPROVED'
                      : hasPrivilegedRead && !row.isVacant
                      ? `${row.approvalStatus.toUpperCase()}${!row.isActive ? ' · OFF' : ''}`
                      : 'VACANT'}
                  </span>
                </div>
                <h4 className="text-sm font-black text-white truncate">{row.meta.name}</h4>
                <div data-no-translate="true" className="text-sm font-bold text-amber-300 truncate">{row.chairmanName}</div>
                <div className="text-[11px] text-amber-100/75 truncate">{row.designation}</div>
              </div>
            </div>

            <div className="bg-black/35 border border-amber-900/40 rounded-xl p-2.5 space-y-1 text-[11px] text-amber-100/85">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                  Capital: {row.meta.capital}
                </span>
                {row.memberId && (
                  <span className="font-mono text-emerald-300 font-bold shrink-0">{row.memberId}</span>
                )}
              </div>

              {row.appointmentDate && (
                <div className="flex items-center gap-1 text-amber-200/80">
                  <Calendar className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>Appointed: {row.appointmentDate}</span>
                </div>
              )}

              {/* Private fields visible ONLY to authorized Main Admin / permitted roles */}
              {hasPrivilegedRead && (
                <div className="pt-1 border-t border-amber-900/40 space-y-0.5 text-[10px] text-amber-300/85">
                  {row.contactDetails && (
                    <div className="flex items-center gap-1 truncate">
                      <Phone className="w-3 h-3 shrink-0" />
                      <span>{row.contactDetails}</span>
                    </div>
                  )}
                  {row.email && (
                    <div className="flex items-center gap-1 truncate">
                      <Mail className="w-3 h-3 shrink-0" />
                      <span>{row.email}</span>
                    </div>
                  )}
                  {isMainAdmin && row.username && (
                    <div className="flex items-center gap-1 font-mono text-sky-300">
                      <KeyRound className="w-3 h-3 shrink-0" />
                      <span>Login: {row.username}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {(isMainAdmin ||
                (isStateChairmanUser &&
                  adminSession?.assignedState?.toLowerCase() === row.meta.name.toLowerCase())) && (
                <button
                  type="button"
                  onClick={() => openEditDrawer(row.meta.name)}
                  className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{isMainAdmin ? (row.isVacant ? 'Appoint' : 'Edit') : 'Edit Profile'}</span>
                </button>
              )}

              {isMainAdmin && !row.isVacant && row.approvalStatus !== 'Approved' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleQuickApproval(row.meta.name, 'Approved', true)}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer"
                  title="Approve & Publish"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve</span>
                </button>
              )}

              {isMainAdmin && !row.isVacant && row.approvalStatus === 'Approved' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleQuickApproval(row.meta.name, row.isActive ? 'Approved' : 'Approved', !row.isActive)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border font-bold cursor-pointer ${
                    row.isActive
                      ? 'bg-black/40 border-amber-700/50 text-amber-200 hover:bg-red-950/60'
                      : 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                  }`}
                >
                  {row.isActive ? 'Deactivate' : 'Activate'}
                </button>
              )}

              {isMainAdmin && !row.isVacant && row.approvalStatus === 'Pending' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleQuickApproval(row.meta.name, 'Rejected', false)}
                  className="min-h-[44px] px-2.5 py-2 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-700/40 text-red-200 cursor-pointer"
                  title="Reject Nomination"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              )}

              {onOpenStateLayout && (
                <button
                  type="button"
                  onClick={() => onOpenStateLayout(row.meta.name)}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-black/45 hover:bg-black/70 border border-amber-700/40 text-amber-200 font-bold cursor-pointer"
                >
                  Open State →
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredStates.length === 0 && (
        <div className="bg-[#241208] border border-amber-900/45 rounded-2xl p-8 text-center text-amber-200/75 space-y-2">
          <Award className="w-8 h-8 text-amber-400 mx-auto" />
          <div className="font-bold text-white">No States / Union Territories match your current filter.</div>
        </div>
      )}

      {showGalleryModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
          onClick={() => setShowGalleryModal(false)}
        >
          <div
            className="w-full max-w-6xl max-h-[92vh] overflow-y-auto bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-2xl p-4 sm:p-6 space-y-4 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h4 className="font-bold text-base text-slate-900">
                  Official Gallery &amp; Documents (View-Only Access)
                </h4>
                <p className="text-xs text-slate-600">
                  Browse approved public photos, videos, and PDF documents across KOTA GROUP INDIA, KECTINDIA, and Business Circles.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGalleryModal(false)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>
            <AdminGalleryManager
              overrideToken={adminSession?.token}
              overrideRole={adminSession?.role}
              overrideDisplayName={adminSession?.displayName}
            />
          </div>
        </div>
      )}
    </div>
  );
};
