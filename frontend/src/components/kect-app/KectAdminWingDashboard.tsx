import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  ShieldCheck,
  UserPlus,
  Edit3,
  Camera,
  KeyRound,
  Lock,
  LogOut,
  CheckCircle2,
  XCircle,
  Trash2,
  Eye,
  EyeOff,
  Phone,
  Mail,
  Calendar,
  MapPin,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { KECT_ALL_36_STATES_UT } from '../../data/kectStatesAndPcs';
import { KectAdminWingMember, KectAdminWingPermissions } from '../../types/kectTypes';
import { useKect } from './KectContext';
import { KectChairmanPlaceholderSvg } from './KectUniqueGeoArtwork';
import { AdminGalleryManager } from '../admin/AdminGalleryManager';

interface KectAdminWingDashboardProps {
  mode?: 'team_portal' | 'main_admin_tab';
  onOpenStateChairmen?: () => void;
}

const DEFAULT_PERMS: KectAdminWingPermissions = {
  canViewStateChairmen: false,
  canManageGeoMedia: false,
  canViewApplications: false,
  canViewOwnAccount: true
};

export const KectAdminWingDashboard: React.FC<KectAdminWingDashboardProps> = ({
  mode = 'team_portal',
  onOpenStateChairmen
}) => {
  const {
    adminSession,
    isMainAdminVerified,
    adminWingPublic,
    adminWingMembers,
    fetchAdminWingPublic,
    fetchAdminWingPrivate,
    createAdminWingMember,
    updateAdminWingMember,
    updateAdminWingPhoto,
    setAdminWingStatus,
    resetAdminWingPassword,
    deleteAdminWingMember,
    loginMemberOrChairman,
    logoutKectAdmin,
    changeOwnPassword,
    verifyForgotPassword,
    completeForgotPasswordReset,
    unifiedApplications,
    refreshAdminData
  } = useKect();

  const isMainAdmin = Boolean(adminSession?.role === 'main_admin' && isMainAdminVerified);
  const isMemberUser = adminSession?.role === 'admin_member';
  const isChairmanUser = adminSession?.role === 'state_chairman';

  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Add / Edit Drawer State (Main Admin)
  const [formOpen, setFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<KectAdminWingMember | null>(null);
  const [slotInput, setSlotInput] = useState<number>(1);
  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('');
  const [department, setDepartment] = useState('');
  const [memberCode, setMemberCode] = useState('');
  const [stateName, setStateName] = useState('Andhra Pradesh');
  const [districtName, setDistrictName] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [email, setEmail] = useState('');
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().slice(0, 10));
  const [isActive, setIsActive] = useState(true);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [photoInput, setPhotoInput] = useState('');
  const [photoAction, setPhotoAction] = useState<'keep' | 'replace' | 'remove'>('keep');
  const [permissions, setPermissions] = useState<KectAdminWingPermissions>(DEFAULT_PERMS);

  // Inline modals (no window.alert / window.confirm)
  const [photoTarget, setPhotoTarget] = useState<KectAdminWingMember | null>(null);
  const [quickPhotoUrl, setQuickPhotoUrl] = useState('');
  const [resetTarget, setResetTarget] = useState<KectAdminWingMember | null>(null);
  const [tempResetPwd, setTempResetPwd] = useState('');
  const [removeTarget, setRemoveTarget] = useState<KectAdminWingMember | null>(null);
  const [showGalleryModal, setShowGalleryModal] = useState(false);

  useEffect(() => {
    if (!showGalleryModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGalleryModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGalleryModal]);

  // Member Login + Change Password + Forgot Password
  const [showAuthModal, setShowAuthModal] = useState<'none' | 'login' | 'forgot'>('none');
  const [loginUser, setLoginUser] = useState('');
  const [loginPwd, setLoginPwd] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Self password change
  const [currPwd, setCurrPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [selfContact, setSelfContact] = useState('');
  const [selfEmail, setSelfEmail] = useState('');

  // Forgot password verified steps
  const [fpUser, setFpUser] = useState('');
  const [fpMemberCode, setFpMemberCode] = useState('');
  const [fpContact, setFpContact] = useState('');
  const [fpResetToken, setFpResetToken] = useState<string | null>(null);
  const [fpFullName, setFpFullName] = useState('');
  const [fpNewPwd, setFpNewPwd] = useState('');
  const [fpConfirmPwd, setFpConfirmPwd] = useState('');

  useEffect(() => {
    fetchAdminWingPublic().catch(() => {});
  }, [fetchAdminWingPublic]);

  useEffect(() => {
    if (isMainAdmin || isMemberUser) {
      fetchAdminWingPrivate().catch(() => {});
    }
    if (isMemberUser && adminSession?.permissions?.canViewApplications) {
      refreshAdminData().catch(() => {});
    }
  }, [isMainAdmin, isMemberUser, adminSession?.permissions?.canViewApplications, fetchAdminWingPrivate, refreshAdminData]);

  const ownMemberRecord = useMemo(() => {
    if (!isMemberUser || !adminSession?.memberId) return null;
    return adminWingMembers.find((m) => m.id === adminSession.memberId) || null;
  }, [isMemberUser, adminSession?.memberId, adminWingMembers]);

  useEffect(() => {
    if (ownMemberRecord) {
      setSelfContact(ownMemberRecord.contactDetails);
      setSelfEmail(ownMemberRecord.email);
    }
  }, [ownMemberRecord]);

  const districtsForState = useMemo(() => {
    const st = KECT_ALL_36_STATES_UT.find((s) => s.name === stateName);
    if (!st) return [];
    const set = new Set<string>();
    st.parliamentaryConstituencies.forEach((pc) => pc.districts.forEach((d) => set.add(d)));
    return Array.from(set).sort();
  }, [stateName]);

  const openAddForm = (slot?: number) => {
    const used = new Set(adminWingMembers.map((m) => m.slotNumber));
    const freeSlot = slot || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].find((s) => !used.has(s)) || 1;
    setEditingMember(null);
    setSlotInput(freeSlot);
    setFullName('');
    setDesignation('');
    setDepartment('');
    setMemberCode(`KECT-ADM-${String(freeSlot).padStart(2, '0')}`);
    setStateName('Andhra Pradesh');
    setDistrictName('');
    setContactDetails('');
    setEmail('');
    setJoiningDate(new Date().toISOString().slice(0, 10));
    setIsActive(true);
    setUsernameInput('');
    setPasswordInput('');
    setPhotoInput('');
    setPhotoAction('keep');
    setPermissions({ ...DEFAULT_PERMS });
    setFormOpen(true);
    setBanner(null);
  };

  const openEditForm = (m: KectAdminWingMember) => {
    setEditingMember(m);
    setSlotInput(m.slotNumber);
    setFullName(m.fullName);
    setDesignation(m.designation);
    setDepartment(m.department);
    setMemberCode(m.memberCode);
    setStateName(m.state);
    setDistrictName(m.district);
    setContactDetails(m.contactDetails);
    setEmail(m.email);
    setJoiningDate(m.joiningDate);
    setIsActive(m.isActive);
    setUsernameInput(m.username);
    setPasswordInput('');
    setPhotoInput(m.photoUrl);
    setPhotoAction('keep');
    setPermissions(m.permissions);
    setFormOpen(true);
    setBanner(null);
  };

  const readImageFile = (file: File, cb: (dataUrl: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') cb(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setBanner(null);
    try {
      if (editingMember) {
        await updateAdminWingMember(editingMember.id, {
          fullName,
          designation,
          department,
          memberCode,
          state: stateName,
          district: districtName,
          contactDetails,
          email,
          joiningDate,
          isActive,
          username: usernameInput,
          password: passwordInput.trim() || undefined,
          photoUrl: photoAction === 'replace' ? photoInput : undefined,
          photoAction,
          permissions
        });
        setBanner({ type: 'success', text: `Updated Slot #${editingMember.slotNumber} (${fullName}) cleanly.` });
      } else {
        await createAdminWingMember({
          slotNumber: slotInput,
          memberCode,
          fullName,
          designation,
          department,
          state: stateName,
          district: districtName,
          contactDetails,
          email,
          joiningDate,
          photoUrl: photoInput.trim() || undefined,
          isActive,
          username: usernameInput,
          password: passwordInput,
          permissions
        });
        setBanner({ type: 'success', text: `Created Administration Member in Slot #${slotInput} (${fullName}).` });
      }
      setFormOpen(false);
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Unable to save member.' });
    } finally {
      setBusy(false);
    }
  };

  const handleQuickPhotoSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoTarget || !quickPhotoUrl.trim()) return;
    setBusy(true);
    setBanner(null);
    try {
      await updateAdminWingPhoto(photoTarget.id, quickPhotoUrl.trim(), 'replace');
      setBanner({ type: 'success', text: `Updated photograph for ${photoTarget.fullName}.` });
      setPhotoTarget(null);
      setQuickPhotoUrl('');
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Photo update failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStatus = async (m: KectAdminWingMember) => {
    setBusy(true);
    setBanner(null);
    try {
      await setAdminWingStatus(m.id, !m.isActive);
      setBanner({
        type: 'success',
        text: `${m.fullName} is now ${!m.isActive ? 'ACTIVE' : 'INACTIVE'}.`
      });
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Status update failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmResetPwd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setBusy(true);
    setBanner(null);
    try {
      await resetAdminWingPassword(resetTarget.id, tempResetPwd);
      setBanner({
        type: 'success',
        text: `Temporary password reset for ${resetTarget.fullName}. Existing sessions invalidated.`
      });
      setResetTarget(null);
      setTempResetPwd('');
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Password reset failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    setBusy(true);
    setBanner(null);
    try {
      await deleteAdminWingMember(removeTarget.id);
      setBanner({ type: 'success', text: `Removed ${removeTarget.fullName} from Slot #${removeTarget.slotNumber}.` });
      setRemoveTarget(null);
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Remove failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleMemberLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setAuthError(null);
    try {
      const sess = await loginMemberOrChairman({ username: loginUser, password: loginPwd });
      setShowAuthModal('none');
      setLoginUser('');
      setLoginPwd('');
      setBanner({
        type: 'success',
        text: `Signed in as ${sess.displayName} (${sess.role === 'state_chairman' ? 'State Chairman' : 'Administration Member'}).`
      });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSelfPasswordChange = async (e: React.FormEvent) => {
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
      setBanner({ type: 'success', text: 'Your password was updated securely.' });
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Unable to update password.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSelfProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownMemberRecord) return;
    setBusy(true);
    setBanner(null);
    try {
      await updateAdminWingMember(ownMemberRecord.id, {
        contactDetails: selfContact,
        email: selfEmail,
        photoAction: 'keep'
      });
      setBanner({ type: 'success', text: 'Your contact profile was updated.' });
    } catch (err) {
      setBanner({ type: 'error', text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setAuthError(null);
    try {
      const res = await verifyForgotPassword({
        username: fpUser,
        memberCode: fpMemberCode,
        contactOrEmail: fpContact
      });
      setFpResetToken(res.resetToken);
      setFpFullName(res.fullName);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Identity verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fpResetToken) return;
    if (fpNewPwd !== fpConfirmPwd) {
      setAuthError('New password and confirmation do not match.');
      return;
    }
    setBusy(true);
    setAuthError(null);
    try {
      await completeForgotPasswordReset({ resetToken: fpResetToken, newPassword: fpNewPwd });
      setShowAuthModal('login');
      setFpResetToken(null);
      setFpUser('');
      setFpMemberCode('');
      setFpContact('');
      setFpNewPwd('');
      setFpConfirmPwd('');
      setBanner({ type: 'success', text: 'Password reset verified & completed. Sign in with your new password.' });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setBusy(false);
    }
  };

  const slotsArray = useMemo(() => {
    const map = new Map<number, KectAdminWingMember>();
    adminWingMembers.forEach((m) => map.set(m.slotNumber, m));
    return Array.from({ length: 10 }, (_, idx) => ({
      slot: idx + 1,
      member: map.get(idx + 1) || null
    }));
  }, [adminWingMembers]);

  return (
    <div className="space-y-5 text-xs">
      {/* Header Bar */}
      <div className="bg-[#2a150b] border border-amber-700/45 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-mono text-amber-300 font-bold">
            KECT INDIA · OUR TEAM → ADMINISTRATION WING (10-MEMBER CONSOLE)
          </div>
          <h3 className="text-lg sm:text-xl font-black text-white">
            Administration Wing ({isMainAdmin ? `${adminWingMembers.length} / 10 Filled` : `${adminWingPublic.length} Active Members`})
          </h3>
          <p className="text-amber-200/80 max-w-2xl">
            {isMainAdmin
              ? 'Full Main Admin control over all 10 Administration Wing seats, photographs, role permissions, active statuses, and credential resets.'
              : isMemberUser
              ? `Signed in as ${adminSession?.displayName}. Manage your personal credentials and authorized responsibilities.`
              : isChairmanUser
              ? `Signed in as State Chairman (${adminSession?.assignedState}). Open your State Chairman workspace or change password below.`
              : 'Verified active Administration Wing members are displayed publicly without exposing private contacts or credentials.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isMainAdmin ? (
            <>
              {adminWingMembers.length < 10 && (
                <button
                  type="button"
                  onClick={() => openAddForm()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Add Member ({10 - adminWingMembers.length} Left)</span>
                </button>
              )}
              {onOpenStateChairmen && (
                <button
                  type="button"
                  onClick={onOpenStateChairmen}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-black/45 hover:bg-black/65 border border-amber-500/40 text-amber-200 font-bold cursor-pointer"
                >
                  All-India State Chairmen (36) →
                </button>
              )}
            </>
          ) : isMemberUser || isChairmanUser ? (
            <>
              {(adminSession?.permissions?.canViewStateChairmen || isChairmanUser) && onOpenStateChairmen && (
                <button
                  type="button"
                  onClick={onOpenStateChairmen}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                >
                  Open Authorized State Chairmen
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowGalleryModal(true)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-950/60 hover:bg-amber-900/70 border border-amber-500/40 text-amber-200 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ImageIcon className="w-4 h-4 text-amber-300" />
                <span>View Gallery &amp; Docs (View-Only)</span>
              </button>
              <button
                type="button"
                onClick={logoutKectAdmin}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-red-900/50 hover:bg-red-800/70 border border-red-600/40 text-red-100 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            mode === 'team_portal' && (
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setShowAuthModal('login');
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Lock className="w-4 h-4" />
                <span>Member / Chairman Login</span>
              </button>
            )
          )}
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

      {/* MAIN ADMIN: ADD / EDIT FORM DRAWER */}
      {isMainAdmin && formOpen && (
        <form
          onSubmit={handleSaveMember}
          className="bg-[#241208] border border-amber-500/50 rounded-2xl p-5 space-y-4 shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-amber-900/40 pb-3">
            <h4 className="text-base font-black text-amber-100">
              {editingMember
                ? `Edit Slot #${editingMember.slotNumber} — ${editingMember.fullName}`
                : `Add Administration Member (Slot #${slotInput} of 10)`}
            </h4>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-2.5 py-1 bg-black/50 text-amber-300 rounded-lg cursor-pointer"
            >
              ✕ Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-amber-300 font-bold mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Member Full Name"
                className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
              />
            </div>
            <div>
              <label className="block text-amber-300 font-bold mb-1">Designation *</label>
              <input
                type="text"
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g. Executive Secretary"
                className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
              />
            </div>
            <div>
              <label className="block text-amber-300 font-bold mb-1">Department *</label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Trust Operations"
                className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
              />
            </div>
            <div>
              <label className="block text-amber-300 font-bold mb-1">Member ID *</label>
              <input
                type="text"
                required
                value={memberCode}
                onChange={(e) => setMemberCode(e.target.value.toUpperCase())}
                placeholder="KECT-ADM-01"
                className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 font-mono"
              />
            </div>
            <div>
              <label className="block text-amber-300 font-bold mb-1">State / UT *</label>
              <select
                value={stateName}
                onChange={(e) => {
                  setStateName(e.target.value);
                  setDistrictName('');
                }}
                className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
              >
                {KECT_ALL_36_STATES_UT.map((s) => (
                  <option key={s.code} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-amber-300 font-bold mb-1">District *</label>
              {districtsForState.length > 0 ? (
                <select
                  required
                  value={districtName}
                  onChange={(e) => setDistrictName(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                >
                  <option value="">Select District</option>
                  {districtsForState.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={districtName}
                  onChange={(e) => setDistrictName(e.target.value)}
                  placeholder="Enter District"
                  className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
              )}
            </div>
            <div>
              <label className="block text-amber-300 font-bold mb-1">Contact Number *</label>
              <input
                type="text"
                required
                value={contactDetails}
                onChange={(e) => setContactDetails(e.target.value)}
                placeholder="+91 9XXXXXXXXX"
                className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
              />
            </div>
            <div>
              <label className="block text-amber-300 font-bold mb-1">Official Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="member@kectindia.org"
                className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
              />
            </div>
            <div>
              <label className="block text-amber-300 font-bold mb-1">Joining Date *</label>
              <input
                type="date"
                required
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
              />
            </div>
          </div>

          {/* Credentials & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-amber-900/40">
            <div>
              <label className="block text-amber-300 font-bold mb-1">Login Username *</label>
              <input
                type="text"
                required
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                placeholder="e.g. adm.ramesh"
                className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 font-mono"
              />
            </div>
            <div>
              <label className="block text-amber-300 font-bold mb-1">
                {editingMember ? 'New Password (leave blank to keep current)' : 'Temporary Password (min 8 chars) *'}
              </label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  required={!editingMember}
                  minLength={editingMember ? 0 : 8}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder={editingMember ? 'Unchanged' : 'Enter temporary password'}
                  className="w-full min-h-[40px] pl-3 pr-9 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-2.5 top-2.5 text-amber-400 cursor-pointer"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-amber-300 font-bold mb-1">Account Status</label>
              <select
                value={isActive ? 'active' : 'inactive'}
                onChange={(e) => setIsActive(e.target.value === 'active')}
                className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
              >
                <option value="active">Active (Authorized & Published)</option>
                <option value="inactive">Inactive (Login Blocked & Hidden)</option>
              </select>
            </div>
          </div>

          {/* Photo Preservation Control */}
          <div className="bg-black/35 p-3.5 rounded-xl border border-amber-900/40 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-amber-200">Official Photograph</span>
              <div className="flex flex-wrap gap-2">
                {editingMember && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoAction('keep');
                      setPhotoInput(editingMember.photoUrl);
                    }}
                    className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                      photoAction === 'keep'
                        ? 'bg-amber-500 text-stone-950 border-amber-400'
                        : 'bg-black/40 text-amber-200 border-amber-900/50'
                    }`}
                  >
                    Keep Current Photo
                  </button>
                )}
                <label className="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer">
                  Upload Photo File
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        readImageFile(f, (dataUrl) => {
                          setPhotoInput(dataUrl);
                          setPhotoAction('replace');
                        });
                      }
                    }}
                  />
                </label>
                {editingMember?.photoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoAction('remove');
                      setPhotoInput('');
                    }}
                    className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                      photoAction === 'remove'
                        ? 'bg-red-700 text-white border-red-500'
                        : 'bg-black/40 text-red-300 border-red-900/50'
                    }`}
                  >
                    Remove Photo
                  </button>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-14 h-16 rounded-lg overflow-hidden border border-amber-500/40 bg-slate-900 shrink-0">
                {photoInput ? (
                  <img src={photoInput} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <KectChairmanPlaceholderSvg label="No Photo" />
                )}
              </div>
              <input
                type="text"
                value={photoAction === 'replace' ? photoInput : ''}
                onChange={(e) => {
                  setPhotoInput(e.target.value);
                  setPhotoAction(e.target.value.trim() ? 'replace' : 'keep');
                }}
                placeholder="Or paste direct image URL to replace existing photograph"
                className="flex-1 min-h-[38px] px-3 py-1.5 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
              />
            </div>
          </div>

          {/* Authorized Capabilities (RBAC Permissions) */}
          <div className="bg-black/35 p-3.5 rounded-xl border border-amber-900/40 space-y-2">
            <div className="font-bold text-amber-200">Main Admin Delegated Permissions</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <label className="flex items-center gap-2 p-2 rounded-lg bg-black/40 border border-amber-900/40 cursor-pointer">
                <input
                  type="checkbox"
                  checked={permissions.canViewStateChairmen}
                  onChange={(e) => setPermissions((p) => ({ ...p, canViewStateChairmen: e.target.checked }))}
                />
                <span className="text-amber-100">View State Chairmen (Read-Only)</span>
              </label>
              <label className="flex items-center gap-2 p-2 rounded-lg bg-black/40 border border-amber-900/40 cursor-pointer">
                <input
                  type="checkbox"
                  checked={permissions.canManageGeoMedia}
                  onChange={(e) => setPermissions((p) => ({ ...p, canManageGeoMedia: e.target.checked }))}
                />
                <span className="text-amber-100">Manage Geo Media Updates</span>
              </label>
              <label className="flex items-center gap-2 p-2 rounded-lg bg-black/40 border border-amber-900/40 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(permissions.canViewApplications)}
                  onChange={(e) => setPermissions((p) => ({ ...p, canViewApplications: e.target.checked }))}
                />
                <span className="text-amber-100">View Applications (Read-Only)</span>
              </label>
              <label className="flex items-center gap-2 p-2 rounded-lg bg-black/40 border border-amber-900/40 cursor-pointer">
                <input
                  type="checkbox"
                  checked={permissions.canViewOwnAccount}
                  onChange={(e) => setPermissions((p) => ({ ...p, canViewOwnAccount: e.target.checked }))}
                />
                <span className="text-amber-100">Personal Account & Password</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-black/50 text-amber-200 font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[40px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black cursor-pointer disabled:opacity-50"
            >
              {busy ? 'Saving...' : editingMember ? 'Update Member Record' : 'Create Administration Member'}
            </button>
          </div>
        </form>
      )}

      {/* MAIN ADMIN VIEW: ALL 10 SLOTS (1..10) */}
      {isMainAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {slotsArray.map(({ slot, member }) =>
            member ? (
              <div
                key={member.id}
                className="bg-[#2d170d] border border-amber-700/45 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-16 h-20 rounded-xl overflow-hidden border-2 border-amber-500/60 bg-slate-900 shrink-0">
                    {member.photoUrl ? (
                      <img src={member.photoUrl} alt={member.fullName} className="w-full h-full object-cover" />
                    ) : (
                      <KectChairmanPlaceholderSvg label={`Slot #${slot}`} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold text-amber-300 tabular-nums">
                        SLOT #{slot} · {member.memberCode}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          member.isActive
                            ? 'bg-emerald-900/60 text-emerald-200 border border-emerald-500/40'
                            : 'bg-red-900/60 text-red-200 border border-red-500/40'
                        }`}
                      >
                        {member.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-white truncate">{member.fullName}</h4>
                    <p className="text-amber-300 font-semibold truncate">{member.designation}</p>
                    <p className="text-amber-200/75 truncate">{member.department}</p>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-amber-200/80 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-amber-400" />
                        {member.district}, {member.state}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Calendar className="w-3 h-3 text-amber-400" />
                        {member.joiningDate}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-amber-300/85">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {member.contactDetails}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {member.email}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-sky-300">
                      Login: @{member.username} {member.mustChangePassword ? '· Temp Password Pending Change' : '· Secured'}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-amber-900/40 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditForm(member)}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-stone-950 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoTarget(member);
                      setQuickPhotoUrl(member.photoUrl);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500 text-sky-200 hover:text-stone-950 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" /> Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(member)}
                    className="px-2.5 py-1.5 rounded-lg bg-black/45 hover:bg-black/70 border border-amber-800/60 text-amber-100 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {member.isActive ? <XCircle className="w-3.5 h-3.5 text-red-400" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    <span>{member.isActive ? 'Deactivate' : 'Activate'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResetTarget(member);
                      setTempResetPwd('');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-black/45 hover:bg-black/70 border border-amber-800/60 text-amber-200 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" /> Reset Password
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemoveTarget(member)}
                    className="ml-auto px-2.5 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-800 text-red-200 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <div
                key={`vacant-${slot}`}
                className="bg-[#23120a] border border-dashed border-amber-800/50 rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-mono text-[10px] text-amber-400 font-bold tabular-nums">SLOT #{slot} OF 10</div>
                  <div className="text-sm font-bold text-amber-100/80">Vacant Administration Wing Seat</div>
                </div>
                <button
                  type="button"
                  onClick={() => openAddForm(slot)}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-stone-950 font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Assign Slot #{slot}
                </button>
              </div>
            )
          )}
        </div>
      )}

      {/* INDIVIDUAL MEMBER / STATE CHAIRMAN SELF-ACCOUNT PANEL */}
      {(isMemberUser || isChairmanUser) && !isMainAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {isMemberUser && ownMemberRecord && (
            <form
              onSubmit={handleSelfProfileSave}
              className="bg-[#2d170d] border border-amber-600/45 rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-16 h-20 rounded-xl overflow-hidden border-2 border-amber-400 bg-slate-900 shrink-0">
                  {ownMemberRecord.photoUrl ? (
                    <img src={ownMemberRecord.photoUrl} alt={ownMemberRecord.fullName} className="w-full h-full object-cover" />
                  ) : (
                    <KectChairmanPlaceholderSvg label="Own Photo" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="font-mono text-[10px] text-emerald-300 font-bold">
                    OWN PRIVATE ACCOUNT · {ownMemberRecord.memberCode}
                  </span>
                  <h4 className="text-base font-black text-white">{ownMemberRecord.fullName}</h4>
                  <p className="text-amber-300 font-semibold">{ownMemberRecord.designation}</p>
                  <p className="text-amber-200/75">
                    {ownMemberRecord.department} · {ownMemberRecord.district}, {ownMemberRecord.state}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-amber-300 font-bold mb-1">Contact Phone</label>
                  <input
                    type="text"
                    required
                    value={selfContact}
                    onChange={(e) => setSelfContact(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                  />
                </div>
                <div>
                  <label className="block text-amber-300 font-bold mb-1">Official Email</label>
                  <input
                    type="email"
                    required
                    value={selfEmail}
                    onChange={(e) => setSelfEmail(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="px-3 py-2 rounded-lg bg-black/50 border border-amber-700/50 text-amber-200 font-bold cursor-pointer">
                  Change Own Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        readImageFile(f, (dataUrl) => {
                          updateAdminWingPhoto(ownMemberRecord.id, dataUrl, 'replace')
                            .then(() => setBanner({ type: 'success', text: 'Your profile photo was updated.' }))
                            .catch((err) => setBanner({ type: 'error', text: err.message }));
                        });
                      }
                    }}
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black cursor-pointer"
                >
                  Save Contact Details
                </button>
              </div>
            </form>
          )}

          {/* Change Own Password Card */}
          <form
            onSubmit={handleSelfPasswordChange}
            className="bg-[#2d170d] border border-amber-600/45 rounded-2xl p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-base font-black text-white flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-amber-400" />
                <span>Change Account Password</span>
              </h4>
              {adminSession?.mustChangePassword && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500 text-stone-950">
                  ACTION REQUIRED
                </span>
              )}
            </div>
            <p className="text-amber-200/75">
              Update your individual password anytime. Passwords are stored salted &amp; scrypt-hashed—never readable in plaintext.
            </p>
            <input
              type="password"
              required
              placeholder="Current Password"
              value={currPwd}
              onChange={(e) => setCurrPwd(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="password"
                required
                minLength={8}
                placeholder="New Password (8+ chars)"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="Confirm New Password"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black cursor-pointer"
            >
              Update My Password
            </button>
          </form>
        </div>
      )}

      {/* AUTHORIZED ADMIN MEMBER READ-ONLY APPLICATIONS VIEW */}
      {isMemberUser && !isMainAdmin && adminSession?.permissions?.canViewApplications && (
        <div className="bg-[#2d170d] border border-emerald-600/40 rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-mono text-emerald-300 font-bold uppercase">
                Delegated Read-Only Permission · Applications Register
              </div>
              <h4 className="text-sm font-black text-white">
                Submitted Applications Summary ({unifiedApplications.length} Records)
              </h4>
            </div>
            <span className="text-[10px] font-mono text-amber-300/80">
              Read-Only · Approvals &amp; DB Locked to Main Admin
            </span>
          </div>
          {unifiedApplications.length === 0 ? (
            <p className="text-amber-200/75">No applications currently queued.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
              {unifiedApplications.slice(0, 30).map((app) => (
                <div
                  key={app.applicationId}
                  className="bg-black/40 border border-amber-900/50 rounded-xl p-3 space-y-1 text-[11px]"
                >
                  <div className="flex items-center justify-between gap-1 font-mono text-[10px]">
                    <span className="text-amber-300 font-bold truncate">{app.applicationId}</span>
                    <span className="text-emerald-300 font-bold">{app.status}</span>
                  </div>
                  <div className="font-bold text-white truncate">{app.fullName}</div>
                  <div className="text-amber-200/80 truncate">{app.type}</div>
                  <div className="text-amber-300/70 truncate">
                    {app.district}, {app.state}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PUBLIC ROSTER (Shown to public visitors, non-main-admin members alongside their own panel, never private data) */}
      {!isMainAdmin && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-black text-amber-100">
              Active Administration Wing Roster ({adminWingPublic.length} / 10 Appointed)
            </h4>
            <span className="text-[11px] font-mono text-amber-300/75">Public Active Profiles Only</span>
          </div>
          {adminWingPublic.length === 0 ? (
            <div className="bg-[#29150c] border border-amber-900/40 rounded-2xl p-8 text-center space-y-2">
              <Users className="w-9 h-9 text-amber-400/75 mx-auto" />
              <div className="text-sm font-bold text-amber-100">
                Administration Wing Roster Awaits Main Admin Upload
              </div>
              <p className="text-amber-200/75 max-w-md mx-auto">
                Up to 10 Administration Wing Members appear here once appointed and activated inside the Main Admin Dashboard.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {adminWingPublic.map((m) => (
                <div
                  key={m.id}
                  className="bg-[#331c12] border border-amber-700/45 rounded-2xl p-4 flex items-start gap-3.5"
                >
                  <div className="w-16 h-20 rounded-xl overflow-hidden border-2 border-amber-500/60 bg-slate-900 shrink-0">
                    {m.photoUrl ? (
                      <img src={m.photoUrl} alt={m.fullName} className="w-full h-full object-cover" />
                    ) : (
                      <KectChairmanPlaceholderSvg label={`Slot #${m.slotNumber}`} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-mono text-[10px] text-emerald-300 font-bold tabular-nums">
                      SLOT #{m.slotNumber} · {m.memberCode}
                    </div>
                    <h5 className="text-sm font-black text-white truncate">{m.fullName}</h5>
                    <p className="text-amber-300 font-semibold truncate">{m.designation}</p>
                    <p className="text-amber-200/80 truncate">{m.department}</p>
                    <p className="text-[11px] text-amber-300/75 truncate">
                      {m.district}, {m.state} · Joined {m.joiningDate}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* INLINE MODALS */}
      {photoTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleQuickPhotoSave}
            className="bg-[#241208] border border-amber-500/60 rounded-2xl max-w-md w-full p-5 space-y-3"
          >
            <h4 className="text-base font-black text-white">
              Update Photograph — {photoTarget.fullName}
            </h4>
            <div className="flex items-center gap-3">
              <div className="w-16 h-20 rounded-xl overflow-hidden border border-amber-500/50 bg-slate-900 shrink-0">
                {quickPhotoUrl ? <img src={quickPhotoUrl} alt="Preview" className="w-full h-full object-cover" /> : <KectChairmanPlaceholderSvg />}
              </div>
              <label className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer">
                Choose Image File
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) readImageFile(f, setQuickPhotoUrl);
                  }}
                />
              </label>
            </div>
            <input
              type="text"
              value={quickPhotoUrl}
              onChange={(e) => setQuickPhotoUrl(e.target.value)}
              placeholder="Or paste photo URL"
              className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPhotoTarget(null)}
                className="px-3.5 py-2 rounded-lg bg-black/50 text-amber-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy || !quickPhotoUrl.trim()}
                className="px-4 py-2 rounded-lg bg-amber-500 text-stone-950 font-black cursor-pointer disabled:opacity-50"
              >
                Save Photo
              </button>
            </div>
          </form>
        </div>
      )}

      {resetTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmResetPwd}
            className="bg-[#241208] border border-amber-500/60 rounded-2xl max-w-md w-full p-5 space-y-3"
          >
            <h4 className="text-base font-black text-white">
              Reset Password — {resetTarget.fullName}
            </h4>
            <p className="text-amber-200/80">
              Enter a new temporary password (minimum 8 characters). This immediately invalidates active sessions and prompts the member to update their password after sign-in.
            </p>
            <input
              type="password"
              required
              minLength={8}
              value={tempResetPwd}
              onChange={(e) => setTempResetPwd(e.target.value)}
              placeholder="New temporary password (min 8 chars)"
              className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 font-mono"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="px-3.5 py-2 rounded-lg bg-black/50 text-amber-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-lg bg-amber-500 text-stone-950 font-black cursor-pointer"
              >
                Reset Temporary Password
              </button>
            </div>
          </form>
        </div>
      )}

      {removeTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#241208] border border-red-500/60 rounded-2xl max-w-md w-full p-5 space-y-3">
            <h4 className="text-base font-black text-red-200">
              Remove Slot #{removeTarget.slotNumber} — {removeTarget.fullName}?
            </h4>
            <p className="text-amber-200/80">
              This will permanently remove their Administration Wing slot ({removeTarget.memberCode}) and revoke login access.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRemoveTarget(null)}
                className="px-3.5 py-2 rounded-lg bg-black/50 text-amber-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleConfirmRemove}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black cursor-pointer"
              >
                Confirm Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {showAuthModal !== 'none' && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#241208] border border-amber-500/60 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="text-base font-black text-white">
                {showAuthModal === 'login'
                  ? 'Administration Member / State Chairman Sign In'
                  : 'Verified Password Reset'}
              </h4>
              <button
                type="button"
                onClick={() => setShowAuthModal('none')}
                className="px-2 py-1 rounded bg-black/50 text-amber-300 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {authError && (
              <div className="p-2.5 rounded-lg bg-red-950/60 border border-red-500/50 text-red-200">
                {authError}
              </div>
            )}

            {showAuthModal === 'login' ? (
              <form onSubmit={handleMemberLogin} className="space-y-3">
                <div>
                  <label className="block text-amber-300 font-bold mb-1">Username</label>
                  <input
                    type="text"
                    required
                    value={loginUser}
                    onChange={(e) => setLoginUser(e.target.value)}
                    placeholder="Enter your assigned username"
                    className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-amber-300 font-bold mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={loginPwd}
                    onChange={(e) => setLoginPwd(e.target.value)}
                    placeholder="Enter password"
                    className="w-full min-h-[42px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setFpResetToken(null);
                      setShowAuthModal('forgot');
                    }}
                    className="text-amber-300 underline font-semibold cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black cursor-pointer"
                  >
                    {busy ? 'Signing in...' : 'Sign In'}
                  </button>
                </div>
              </form>
            ) : !fpResetToken ? (
              <form onSubmit={handleVerifyForgot} className="space-y-3">
                <p className="text-amber-200/80">
                  Verify your identity using your Username, Member ID, and registered Email or Contact Number.
                </p>
                <input
                  type="text"
                  required
                  value={fpUser}
                  onChange={(e) => setFpUser(e.target.value)}
                  placeholder="Assigned Username"
                  className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 font-mono"
                />
                <input
                  type="text"
                  required
                  value={fpMemberCode}
                  onChange={(e) => setFpMemberCode(e.target.value.toUpperCase())}
                  placeholder="Member ID (e.g. KECT-ADM-01)"
                  className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 font-mono"
                />
                <input
                  type="text"
                  required
                  value={fpContact}
                  onChange={(e) => setFpContact(e.target.value)}
                  placeholder="Registered Contact Number or Email"
                  className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAuthModal('login')}
                    className="text-amber-300 underline cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-500 text-stone-950 font-black cursor-pointer"
                  >
                    {busy ? 'Verifying...' : 'Verify Account'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCompleteForgot} className="space-y-3">
                <div className="p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-200">
                  Verified Identity: <strong>{fpFullName}</strong>. Set your new password below.
                </div>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={fpNewPwd}
                  onChange={(e) => setFpNewPwd(e.target.value)}
                  placeholder="New Password (min 8 chars)"
                  className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={fpConfirmPwd}
                  onChange={(e) => setFpConfirmPwd(e.target.value)}
                  placeholder="Confirm New Password"
                  className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white font-black cursor-pointer"
                >
                  {busy ? 'Resetting...' : 'Complete Password Reset'}
                </button>
              </form>
            )}
          </div>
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
