import React, { useState, useEffect, useMemo } from 'react';
import {
  Lock,
  KeyRound,
  LogOut,
  ShieldCheck,
  UserCheck,
  MapPin,
  Camera,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ClipboardCheck,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { useKect } from './KectContext';
import { KectChairmanPlaceholderSvg } from './KectUniqueGeoArtwork';
import { KectCommitteeReportingPanel } from './KectCommitteeReportingPanel';
import { AdminGalleryManager } from '../admin/AdminGalleryManager';

interface KectMemberAuthPortalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateState?: (stateName: string) => void;
  onOpenTeamTab?: () => void;
}

export const KectMemberAuthPortal: React.FC<KectMemberAuthPortalProps> = ({
  isOpen,
  onClose,
  onNavigateState,
  onOpenTeamTab
}) => {
  const {
    adminSession,
    adminWingMembers,
    stateChairmenAdmin,
    unifiedApplications,
    fetchAdminWingPrivate,
    fetchStateChairmenAdmin,
    refreshAdminData,
    updateAdminWingMember,
    updateAdminWingPhoto,
    saveStateChairmanRecord,
    loginMemberOrChairman,
    logoutKectAdmin,
    changeOwnPassword,
    verifyForgotPassword,
    completeForgotPasswordReset
  } = useKect();

  const isMemberUser = adminSession?.role === 'admin_member';
  const isChairmanUser = adminSession?.role === 'state_chairman';
  const isAuthenticated = isMemberUser || isChairmanUser;

  const [authTab, setAuthTab] = useState<'login' | 'forgot'>('login');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sign-in form
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  // Forgot password verified workflow
  const [fpUsername, setFpUsername] = useState('');
  const [fpMemberCode, setFpMemberCode] = useState('');
  const [fpContactOrEmail, setFpContactOrEmail] = useState('');
  const [fpToken, setFpToken] = useState<string | null>(null);
  const [fpFullName, setFpFullName] = useState('');
  const [fpExpiresAt, setFpExpiresAt] = useState('');
  const [fpNewPwd, setFpNewPwd] = useState('');
  const [fpConfirmPwd, setFpConfirmPwd] = useState('');

  // Change own password
  const [currPwd, setCurrPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  // Self contact edits
  const [selfContact, setSelfContact] = useState('');
  const [selfEmail, setSelfEmail] = useState('');
  const [showDailyReportDrawer, setShowDailyReportDrawer] = useState(false);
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
    if (!isOpen) return;
    setErrorMsg(null);
    if (isMemberUser) {
      fetchAdminWingPrivate().catch(() => {});
      if (adminSession?.permissions?.canViewApplications) {
        refreshAdminData().catch(() => {});
      }
      if (adminSession?.permissions?.canViewStateChairmen) {
        fetchStateChairmenAdmin().catch(() => {});
      }
    } else if (isChairmanUser) {
      fetchStateChairmenAdmin().catch(() => {});
    }
  }, [
    isOpen,
    isMemberUser,
    isChairmanUser,
    adminSession?.permissions?.canViewApplications,
    adminSession?.permissions?.canViewStateChairmen,
    fetchAdminWingPrivate,
    fetchStateChairmenAdmin,
    refreshAdminData
  ]);

  const ownWingMember = useMemo(() => {
    if (!isMemberUser || !adminSession?.memberId) return null;
    return adminWingMembers.find((m) => m.id === adminSession.memberId) || null;
  }, [isMemberUser, adminSession?.memberId, adminWingMembers]);

  const ownChairman = useMemo(() => {
    if (!isChairmanUser || !adminSession?.assignedState) return null;
    return (
      stateChairmenAdmin.find(
        (c) => c.state.toLowerCase() === adminSession.assignedState!.toLowerCase()
      ) || null
    );
  }, [isChairmanUser, adminSession?.assignedState, stateChairmenAdmin]);

  useEffect(() => {
    if (ownWingMember) {
      setSelfContact(ownWingMember.contactDetails || '');
      setSelfEmail(ownWingMember.email || '');
    } else if (ownChairman) {
      setSelfContact(ownChairman.contactDetails || '');
      setSelfEmail(ownChairman.email || '');
    }
  }, [ownWingMember, ownChairman]);

  if (!isOpen) return null;

  const readFileDataUrl = (file: File, cb: (url: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') cb(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const sess = await loginMemberOrChairman({ username: username.trim(), password });
      setUsername('');
      setPassword('');
      setSuccessMsg(
        `Signed in as ${sess.displayName} (${
          sess.role === 'state_chairman' ? `State Chairman · ${sess.assignedState}` : 'Administration Member'
        }).`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await verifyForgotPassword({
        username: fpUsername.trim(),
        memberCode: fpMemberCode.trim().toUpperCase(),
        contactOrEmail: fpContactOrEmail.trim()
      });
      setFpToken(res.resetToken);
      setFpFullName(res.fullName);
      setFpExpiresAt(res.expiresAt);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Identity verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fpToken) return;
    if (fpNewPwd !== fpConfirmPwd) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      await completeForgotPasswordReset({ resetToken: fpToken, newPassword: fpNewPwd });
      setFpToken(null);
      setFpUsername('');
      setFpMemberCode('');
      setFpContactOrEmail('');
      setFpNewPwd('');
      setFpConfirmPwd('');
      setAuthTab('login');
      setSuccessMsg('Password reset completed. Sign in with your new password.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await changeOwnPassword({ currentPassword: currPwd, newPassword: newPwd });
      setCurrPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setSuccessMsg('Your account password has been updated securely.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to change password.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveOwnProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      if (isMemberUser && ownWingMember) {
        await updateAdminWingMember(ownWingMember.id, {
          contactDetails: selfContact.trim(),
          email: selfEmail.trim(),
          photoAction: 'keep'
        });
        setSuccessMsg('Your Administration Wing contact profile has been updated.');
      } else if (isChairmanUser && adminSession?.assignedState) {
        await saveStateChairmanRecord(adminSession.assignedState, {
          contactDetails: selfContact.trim(),
          email: selfEmail.trim(),
          photoAction: 'keep'
        });
        await fetchStateChairmenAdmin();
        setSuccessMsg(`Updated profile for ${adminSession.assignedState} State Chairman.`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Profile update failed.');
    } finally {
      setBusy(false);
    }
  };

  const activePhotoUrl = isMemberUser ? ownWingMember?.photoUrl : ownChairman?.photoUrl;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#241208] border-2 border-amber-500/70 rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden text-amber-50 shadow-2xl text-xs">
        {/* Modal Header */}
        <div className="bg-[#180a04] px-5 py-4 border-b border-amber-900/50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
              {isAuthenticated ? <UserCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono text-amber-300 font-bold uppercase">
                KECTINDIA · INDIVIDUAL ACCOUNT WORKSPACE
              </div>
              <h3 className="text-sm sm:text-base font-black text-white truncate">
                {isAuthenticated
                  ? `${adminSession?.displayName} · ${
                      isChairmanUser ? `State Chairman (${adminSession?.assignedState})` : 'Administration Member'
                    }`
                  : 'Administration Member & State Chairman Sign In'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-black/50 hover:bg-black/80 text-amber-300 hover:text-white font-bold cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 flex items-center justify-between gap-2">
              <span>{errorMsg}</span>
              <button type="button" onClick={() => setErrorMsg(null)} className="font-bold cursor-pointer">
                ✕
              </button>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{successMsg}</span>
              </span>
              <button type="button" onClick={() => setSuccessMsg(null)} className="font-bold cursor-pointer">
                ✕
              </button>
            </div>
          )}

          {!isAuthenticated ? (
            <div className="space-y-4">
              {/* Auth Mode Toggle */}
              <div className="flex gap-2 bg-black/40 p-1 rounded-xl border border-amber-900/40">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setAuthTab('login');
                  }}
                  className={`flex-1 min-h-[42px] rounded-lg font-black cursor-pointer transition-colors ${
                    authTab === 'login' ? 'bg-amber-500 text-stone-950' : 'text-amber-200 hover:bg-white/5'
                  }`}
                >
                  Individual Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setFpToken(null);
                    setAuthTab('forgot');
                  }}
                  className={`flex-1 min-h-[42px] rounded-lg font-black cursor-pointer transition-colors ${
                    authTab === 'forgot' ? 'bg-amber-500 text-stone-950' : 'text-amber-200 hover:bg-white/5'
                  }`}
                >
                  Forgot Password (Verified Reset)
                </button>
              </div>

              {authTab === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-3.5 bg-black/30 p-4 rounded-2xl border border-amber-900/40">
                  <p className="text-amber-200/80">
                    Sign in using the individual Username and Password assigned by the KECTINDIA Main Admin. Database Access and Main Admin controls remain strictly locked to Main Admin.
                  </p>
                  <div>
                    <label className="block text-amber-300 font-bold mb-1">Assigned Username</label>
                    <input
                      type="text"
                      required
                      autoFocus
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. adm.ramesh or chairman_ap"
                      className="w-full min-h-[42px] px-3.5 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-amber-300 font-bold mb-1">Password</label>
                    <div className="relative">
                      <input
                        type={showPwd ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full min-h-[42px] pl-3.5 pr-10 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPwd((v) => !v)}
                        className="absolute right-3 top-2.5 text-amber-400 cursor-pointer"
                      >
                        {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={busy}
                      className="min-h-[44px] px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black cursor-pointer disabled:opacity-50"
                    >
                      {busy ? 'Authenticating...' : 'Sign In Securely'}
                    </button>
                  </div>
                </form>
              ) : !fpToken ? (
                <form onSubmit={handleVerifyForgot} className="space-y-3 bg-black/30 p-4 rounded-2xl border border-amber-900/40">
                  <p className="text-amber-200/80">
                    Identity Verification Required: Supply your exact Username, Member ID, and registered Email or Contact Number to receive a single-use 10-minute reset token.
                  </p>
                  <input
                    type="text"
                    required
                    value={fpUsername}
                    onChange={(e) => setFpUsername(e.target.value)}
                    placeholder="Username *"
                    className="w-full min-h-[42px] px-3.5 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100 font-mono"
                  />
                  <input
                    type="text"
                    required
                    value={fpMemberCode}
                    onChange={(e) => setFpMemberCode(e.target.value.toUpperCase())}
                    placeholder="Member ID * (e.g. KECT-ADM-01)"
                    className="w-full min-h-[42px] px-3.5 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100 font-mono"
                  />
                  <input
                    type="text"
                    required
                    value={fpContactOrEmail}
                    onChange={(e) => setFpContactOrEmail(e.target.value)}
                    placeholder="Registered Email or Mobile Number *"
                    className="w-full min-h-[42px] px-3.5 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                  />
                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={busy}
                      className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black cursor-pointer"
                    >
                      {busy ? 'Verifying...' : 'Verify Identity'}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleCompleteForgot} className="space-y-3 bg-black/30 p-4 rounded-2xl border border-emerald-600/40">
                  <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200">
                    Identity verified for <strong>{fpFullName}</strong>. Token valid until {fpExpiresAt.slice(11, 19)} UTC.
                  </div>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={fpNewPwd}
                    onChange={(e) => setFpNewPwd(e.target.value)}
                    placeholder="New Password (minimum 8 characters)"
                    className="w-full min-h-[42px] px-3.5 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={fpConfirmPwd}
                    onChange={(e) => setFpConfirmPwd(e.target.value)}
                    placeholder="Confirm New Password"
                    className="w-full min-h-[42px] px-3.5 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busy}
                      className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black cursor-pointer"
                    >
                      {busy ? 'Updating...' : 'Set New Password'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            /* AUTHENTICATED MEMBER / STATE CHAIRMAN WORKSPACE */
            <div className="space-y-4">
              {adminSession?.mustChangePassword && (
                <div className="p-3.5 rounded-xl bg-amber-500/20 border border-amber-400 text-amber-100 flex items-center gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
                  <span>
                    Temporary password active. Please set your personal password below before sharing or continuing sessions.
                  </span>
                </div>
              )}

              {/* Quick Authorized Actions Bar */}
              <div className="bg-black/35 p-3.5 rounded-2xl border border-amber-900/45 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  {isChairmanUser && adminSession?.assignedState && onNavigateState && (
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateState(adminSession.assignedState!);
                        onClose();
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black flex items-center gap-1.5 cursor-pointer"
                    >
                      <MapPin className="w-4 h-4" />
                      <span>Open {adminSession.assignedState} State Website</span>
                    </button>
                  )}
                  {onOpenTeamTab && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenTeamTab();
                        onClose();
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-black/50 hover:bg-black/70 border border-amber-700/50 text-amber-200 font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Open Our Team Workspace</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowDailyReportDrawer((v) => !v)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl font-black flex items-center gap-1.5 cursor-pointer border ${
                      showDailyReportDrawer
                        ? 'bg-emerald-500 text-stone-950 border-emerald-300'
                        : 'bg-emerald-950/60 hover:bg-emerald-900/70 border-emerald-500/40 text-emerald-200'
                    }`}
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    <span>{showDailyReportDrawer ? 'Hide Daily Work Report' : 'Open My Daily Work Report'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGalleryModal(true)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-950/60 hover:bg-amber-900/70 border border-amber-500/40 text-amber-200 font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4 text-amber-300" />
                    <span>Gallery &amp; Docs (View-Only)</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await logoutKectAdmin();
                    onClose();
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-600/40 text-red-200 font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>

              {showDailyReportDrawer && (
                <div className="bg-black/30 p-3 rounded-2xl border border-emerald-500/40">
                  <KectCommitteeReportingPanel
                    defaultLevel={isChairmanUser ? 'state' : 'national'}
                    defaultState={isChairmanUser ? adminSession?.assignedState || undefined : 'India'}
                    initialTab="member_daily"
                    memberOnlyMode
                  />
                </div>
              )}

              {/* Own Contact & Photo + Change Password */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <form
                  onSubmit={handleSaveOwnProfile}
                  className="bg-[#2d170d] p-4 rounded-2xl border border-amber-700/45 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-16 h-20 rounded-xl overflow-hidden border-2 border-amber-400 bg-slate-900 shrink-0">
                      {activePhotoUrl ? (
                        <img src={activePhotoUrl} alt={adminSession?.displayName} className="w-full h-full object-cover object-top" />
                      ) : (
                        <KectChairmanPlaceholderSvg label="Profile" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-mono text-emerald-300 font-bold">
                        {isChairmanUser ? `STATE: ${adminSession?.assignedState}` : `SLOT #${ownWingMember?.slotNumber || '—'}`}
                      </span>
                      <h4 className="font-black text-sm text-white truncate">{adminSession?.displayName}</h4>
                      <p className="text-amber-300 truncate">
                        {isChairmanUser ? ownChairman?.designation || 'State Committee Chairman' : ownWingMember?.designation}
                      </p>
                      <p className="text-[11px] text-amber-200/70 font-mono">
                        Username: @{adminSession?.username}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-amber-300 font-bold mb-1">Contact Number</label>
                    <input
                      type="text"
                      required
                      value={selfContact}
                      onChange={(e) => setSelfContact(e.target.value)}
                      className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-amber-300 font-bold mb-1">Official Email</label>
                    <input
                      type="email"
                      required
                      value={selfEmail}
                      onChange={(e) => setSelfEmail(e.target.value)}
                      className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <label className="min-h-[40px] px-3 py-2 rounded-lg bg-black/50 border border-amber-700/50 text-amber-200 font-bold flex items-center gap-1.5 cursor-pointer">
                      <Camera className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          readFileDataUrl(f, async (dataUrl) => {
                            try {
                              if (isMemberUser && ownWingMember) {
                                await updateAdminWingPhoto(ownWingMember.id, dataUrl, 'replace');
                              } else if (isChairmanUser && adminSession?.assignedState) {
                                await saveStateChairmanRecord(adminSession.assignedState, {
                                  photoUrl: dataUrl,
                                  photoAction: 'replace'
                                });
                                await fetchStateChairmenAdmin();
                              }
                              setSuccessMsg('Photograph updated and previous copy preserved in archive.');
                            } catch (err) {
                              setErrorMsg(err instanceof Error ? err.message : 'Photo upload failed.');
                            }
                          });
                        }}
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={busy}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black cursor-pointer"
                    >
                      Save Contact
                    </button>
                  </div>
                </form>

                <form
                  onSubmit={handleChangePassword}
                  className="bg-[#2d170d] p-4 rounded-2xl border border-amber-700/45 space-y-3"
                >
                  <div className="flex items-center gap-2 font-black text-sm text-white">
                    <KeyRound className="w-4 h-4 text-amber-400" />
                    <span>Change Own Password</span>
                  </div>
                  <p className="text-amber-200/75">
                    Passwords are stored salted &amp; scrypt-hashed—never readable or displayed in plaintext.
                  </p>
                  <input
                    type="password"
                    required
                    placeholder="Current Password"
                    value={currPwd}
                    onChange={(e) => setCurrPwd(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="New Password (min 8 chars)"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="Confirm New Password"
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/60 rounded-lg text-white"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black cursor-pointer"
                  >
                    Update Password
                  </button>
                </form>
              </div>

              {/* Member Delegated Permissions Summary + Read-Only Applications if permitted */}
              {isMemberUser && adminSession?.permissions && (
                <div className="bg-black/35 p-4 rounded-2xl border border-amber-900/45 space-y-2.5">
                  <div className="font-bold text-amber-200">Assigned Role Capabilities</div>
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-200">
                      Own Account: Enabled
                    </span>
                    {adminSession.permissions.canViewStateChairmen && (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-200">
                        View State Chairmen ({stateChairmenAdmin.length}): Enabled
                      </span>
                    )}
                    {adminSession.permissions.canManageGeoMedia && (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-200">
                        Geo Project/Gallery Media Upload: Enabled
                      </span>
                    )}
                    {adminSession.permissions.canViewApplications && (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-200">
                        Applications View ({unifiedApplications.length}): Read-Only
                      </span>
                    )}
                  </div>

                  {adminSession.permissions.canViewApplications && unifiedApplications.length > 0 && (
                    <div className="pt-2 space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-amber-300 text-[11px]">
                        <FileText className="w-3.5 h-3.5" />
                        <span>Latest Submitted Applications (Read-Only)</span>
                      </div>
                      <div className="max-h-40 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {unifiedApplications.slice(0, 12).map((app) => (
                          <div key={app.applicationId} className="p-2.5 rounded-lg bg-black/45 border border-amber-900/40">
                            <div className="flex justify-between font-mono text-[10px] text-amber-300">
                              <span>{app.applicationId}</span>
                              <span>{app.status}</span>
                            </div>
                            <div className="font-bold text-white truncate">{app.fullName}</div>
                            <div className="text-[10px] text-amber-200/75 truncate">
                              {app.type} · {app.state}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showGalleryModal && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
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
