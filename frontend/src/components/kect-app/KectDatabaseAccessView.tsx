import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Database,
  Lock,
  ShieldAlert,
  ShieldCheck,
  KeyRound,
  Search,
  Download,
  Trash2,
  Edit3,
  Check,
  X,
  LogOut,
  RefreshCw,
  Eye,
  RotateCcw,
  ExternalLink,
  HardDrive,
  Archive,
  CheckCircle2,
  AlertTriangle,
  UploadCloud
} from 'lucide-react';
import { useKect } from './KectContext';
import { useApp } from '../../context/AppContext';
import { KectMainAdminAuthPanel } from './KectMainAdminAuthPanel';
import {
  BackupSnapshotRecord,
  BackupVerificationResult,
  KotaGroupDb02Summary,
  ManagedDatabaseInspectionItem,
  ManagedDbHealthItem
} from '../../types/kectTypes';

interface KectDatabaseAccessViewProps {
  onOpenDashboardSecurity?: () => void;
}

const TABLE_LABELS: Array<{ id: string; label: string; editable?: boolean; deletable?: boolean }> = [
  { id: 'applications', label: 'Registrations & Applications', editable: true, deletable: true },
  { id: 'team_members', label: 'Approved Our Team', deletable: true },
  { id: 'cod_records', label: 'COD & ID Cards Registry', deletable: true },
  { id: 'village_projects', label: 'Geo & Village Projects', editable: true, deletable: true },
  { id: 'state_pc_records', label: 'State & PC Records', deletable: true },
  { id: 'geo_chairmen', label: 'Committee Chairmen', editable: true, deletable: true },
  { id: 'geo_committee_members', label: 'Geo Committee Members', deletable: true },
  { id: 'geo_media_items', label: 'Geo Photos & Videos', deletable: true },
  { id: 'geo_live_cameras', label: 'Office Live Cameras', deletable: true },
  { id: 'geo_units', label: 'Geo Units Registry', deletable: true },
  { id: 'notifications', label: 'Notification Logs', deletable: true },
  { id: 'documents', label: 'Protected Documents Meta', deletable: true },
  { id: 'public_submissions', label: 'Public Complaints & Suggestions', deletable: true },
  { id: 'audit_logs', label: 'Immutable Audit Logs' }
];

function getRowPk(table: string, row: Record<string, unknown>): string {
  switch (table) {
    case 'applications':
      return String(row.application_id || '');
    case 'team_members':
      return String(row.member_id || '');
    case 'cod_records':
      return String(row.cod_number || '');
    case 'geo_chairmen':
    case 'geo_units':
      return String(row.geo_id || '');
    case 'public_submissions':
      return String(row.communication_id || '');
    default:
      return String(
        row.id ||
          row.dataset_key ||
          row.config_key ||
          row.company_id ||
          row.snapshot_id ||
          row.challenge_id ||
          row.scope_key ||
          row.geo_key ||
          row.phone_e164 ||
          row.entry_id ||
          row.circle_id ||
          row.key ||
          row.token ||
          ''
      );
  }
}

export const KectDatabaseAccessView: React.FC<KectDatabaseAccessViewProps> = ({
  onOpenDashboardSecurity
}) => {
  const {
    adminSession,
    isMainAdminVerified,
    mainAdminStatus,
    dbAccessStatus,
    dbAccessToken,
    fetchDbAccessStatus,
    loginDbAccess,
    logoutDbAccess,
    setOrResetDbPassword,
    fetchDbDatabases,
    fetchDbRecords,
    updateDbRecord,
    deleteDbRecord,
    exportDbRecords,
    fetchDbHealthInventory,
    fetchBackupSnapshots,
    createVerifiedBackup,
    verifyBackupSnapshot,
    restoreBackupSnapshot,
    fetchDb02Status
  } = useKect();
  const { syncToKotaGroupDb02, kotaGroupDb02SyncInfo } = useApp();

  const isMainAdmin = Boolean(adminSession && adminSession.role === 'main_admin' && isMainAdminVerified);
  const isDbUnlocked = Boolean(isMainAdmin && dbAccessToken && dbAccessStatus.authorized);

  // Login Form
  const [mainAdminEmail, setMainAdminEmail] = useState('');
  const [mainAdminPassword, setMainAdminPassword] = useState('');
  const [dbPassword, setDbPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);
  const [showAuthHelperModal, setShowAuthHelperModal] = useState(false);

  // Multi-Database Inspection & Console State
  const [managedDatabases, setManagedDatabases] = useState<ManagedDatabaseInspectionItem[]>([]);
  const [selectedDbKey, setSelectedDbKey] = useState<string>('kect_india');
  const [selectedTable, setSelectedTable] = useState<string>('applications');
  const [availableTables, setAvailableTables] = useState<string[]>([]);
  const [tableCounts, setTableCounts] = useState<Record<string, number>>({});
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loadingRows, setLoadingRows] = useState(false);
  const [consoleError, setConsoleError] = useState<string | null>(null);
  const [consoleFeedback, setConsoleFeedback] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [inspectedRow, setInspectedRow] = useState<Record<string, unknown> | null>(null);

  // Edit & Delete State
  const [editingPk, setEditingPk] = useState<string | null>(null);
  const [editFieldA, setEditFieldA] = useState('');
  const [editFieldB, setEditFieldB] = useState('');
  const [confirmDeletePk, setConfirmDeletePk] = useState<string | null>(null);

  // Inline Password Manager (unlocked Main Admin only)
  const [showPwdManager, setShowPwdManager] = useState(false);
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdFeedback, setPwdFeedback] = useState<string | null>(null);
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [confirmResetPwd, setConfirmResetPwd] = useState(false);

  // Stage 1 Multi-Database Health, DB 02 & Verified Backups Console
  const [consoleTab, setConsoleTab] = useState<'tables' | 'multi_db_backups'>('tables');
  const [dbInventory, setDbInventory] = useState<ManagedDbHealthItem[]>([]);
  const [backupSnapshots, setBackupSnapshots] = useState<BackupSnapshotRecord[]>([]);
  const [db02Summary, setDb02Summary] = useState<KotaGroupDb02Summary | null>(null);
  const [backupLoading, setBackupLoading] = useState(false);
  const [backupActionBusy, setBackupActionBusy] = useState(false);
  const [backupScope, setBackupScope] = useState('all');
  const [backupReason, setBackupReason] = useState('Super Main Admin Verified Backup');
  const [verifyReport, setVerifyReport] = useState<{
    snapshotId: string;
    result: BackupVerificationResult;
  } | null>(null);
  const [restoreTargetSnapshot, setRestoreTargetSnapshot] = useState<BackupSnapshotRecord | null>(null);
  const [restorePhrase, setRestorePhrase] = useState('');
  const [restoreSelectedKeys, setRestoreSelectedKeys] = useState<string[]>([]);

  useEffect(() => {
    fetchDbAccessStatus();
  }, [fetchDbAccessStatus]);

  const loadMultiDbAndBackups = useCallback(async () => {
    if (!isDbUnlocked) return;
    setBackupLoading(true);
    setConsoleError(null);
    try {
      const [snapRes, invRes, db02Res] = await Promise.all([
        fetchBackupSnapshots(),
        fetchDbHealthInventory(),
        fetchDb02Status()
      ]);
      setBackupSnapshots(snapRes.snapshots || []);
      setDbInventory(invRes.databases || snapRes.databases || []);
      setDb02Summary(db02Res);
    } catch (err) {
      setConsoleError(err instanceof Error ? err.message : 'Unable to load multi-database health & backups.');
    } finally {
      setBackupLoading(false);
    }
  }, [isDbUnlocked, fetchBackupSnapshots, fetchDbHealthInventory, fetchDb02Status]);

  useEffect(() => {
    if (isDbUnlocked && consoleTab === 'multi_db_backups') {
      void loadMultiDbAndBackups();
    }
  }, [isDbUnlocked, consoleTab, loadMultiDbAndBackups]);

  const loadManagedDatabases = useCallback(async () => {
    if (!isDbUnlocked) return;
    try {
      const res = await fetchDbDatabases();
      setManagedDatabases(res.databases || []);
    } catch {
      // non-fatal
    }
  }, [isDbUnlocked, fetchDbDatabases]);

  useEffect(() => {
    if (isDbUnlocked) {
      void loadManagedDatabases();
    }
  }, [isDbUnlocked, loadManagedDatabases]);

  const loadTable = useCallback(
    async (tbl: string, dbKeyOverride?: string) => {
      if (!isDbUnlocked) return;
      const activeDb = dbKeyOverride || selectedDbKey;
      setLoadingRows(true);
      setConsoleError(null);
      try {
        const res = await fetchDbRecords(tbl, activeDb);
        setTableCounts(res.counts || {});
        setAvailableTables(res.tables || Object.keys(res.counts || {}));
        if (res.table && res.table !== tbl) {
          setSelectedTable(res.table);
        }
        setRows(res.rows || []);
      } catch (err) {
        setConsoleError(err instanceof Error ? err.message : 'Unable to load table records.');
      } finally {
        setLoadingRows(false);
      }
    },
    [isDbUnlocked, fetchDbRecords, selectedDbKey]
  );

  useEffect(() => {
    if (isDbUnlocked) {
      void loadTable(selectedTable, selectedDbKey);
    }
  }, [isDbUnlocked, selectedTable, selectedDbKey, loadTable]);

  const selectedDbMeta = useMemo(
    () => managedDatabases.find((d) => d.dbKey === selectedDbKey) || null,
    [managedDatabases, selectedDbKey]
  );

  const displayedTables = useMemo(() => {
    if (selectedDbKey === 'kect_india') {
      return TABLE_LABELS;
    }
    const tableList = availableTables.length > 0 ? availableTables : Object.keys(tableCounts);
    return tableList.map((id) => ({
      id,
      label: id.replace(/_/g, ' '),
      editable: false,
      deletable: false
    }));
  }, [selectedDbKey, availableTables, tableCounts]);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [rows, searchTerm]);

  const activeTableMeta = useMemo(
    () =>
      displayedTables.find((t) => t.id === selectedTable) || {
        id: selectedTable,
        label: selectedTable,
        editable: false,
        deletable: false
      },
    [displayedTables, selectedTable]
  );

  const handleDbLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginBusy(true);
    try {
      await loginDbAccess({
        mainAdminEmail: isMainAdmin ? undefined : mainAdminEmail.trim(),
        mainAdminPassword: isMainAdmin ? undefined : mainAdminPassword,
        dbPassword
      });
      setMainAdminPassword('');
      setDbPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Database access denied.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleExport = async (tableScope: string, dbScope: string = selectedDbKey) => {
    setConsoleError(null);
    try {
      const payload = await exportDbRecords(tableScope, dbScope);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kota-secure-export-${dbScope}-${tableScope}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setConsoleFeedback(`Protected sanitized export completed (${dbScope} / ${tableScope}).`);
    } catch (err) {
      setConsoleError(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  const handleStartEdit = (row: Record<string, unknown>) => {
    const pk = getRowPk(selectedTable, row);
    setEditingPk(pk);
    if (selectedTable === 'applications') {
      setEditFieldA(String(row.status || 'Pending Approval'));
      setEditFieldB(String(row.village || ''));
    } else if (selectedTable === 'village_projects') {
      setEditFieldA(String(row.status || 'Approved'));
      setEditFieldB(String(row.title || ''));
    } else if (selectedTable === 'geo_chairmen') {
      setEditFieldA(String(row.chairman_name || 'xxxxx'));
      setEditFieldB('');
    }
  };

  const handleSaveEdit = async (pk: string) => {
    setConsoleError(null);
    try {
      if (selectedTable === 'applications') {
        await updateDbRecord('applications', pk, { status: editFieldA, village: editFieldB });
      } else if (selectedTable === 'village_projects') {
        await updateDbRecord('village_projects', pk, { status: editFieldA, title: editFieldB });
      } else if (selectedTable === 'geo_chairmen') {
        await updateDbRecord('geo_chairmen', pk, { chairmanName: editFieldA });
      }
      setEditingPk(null);
      setConsoleFeedback(`Updated record ${pk} in ${selectedTable}.`);
      await loadTable(selectedTable);
    } catch (err) {
      setConsoleError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDeleteRow = async (pk: string) => {
    setConsoleError(null);
    try {
      await deleteDbRecord(selectedTable, pk);
      setConfirmDeletePk(null);
      setConsoleFeedback(`Deleted record ${pk} from ${selectedTable}.`);
      await loadTable(selectedTable);
    } catch (err) {
      setConsoleError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    setPwdFeedback(null);
    if (newPwd.length < 8) {
      setPwdError('Database Access Password must be at least 8 characters long.');
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdError('Passwords do not match.');
      return;
    }
    try {
      await setOrResetDbPassword('set', newPwd);
      setNewPwd('');
      setConfirmPwd('');
      setPwdFeedback('Database Access Password updated. Please sign in again with the new password.');
    } catch (err) {
      setPwdError(err instanceof Error ? err.message : 'Failed to update password.');
    }
  };

  const handleResetPassword = async () => {
    setPwdError(null);
    setPwdFeedback(null);
    try {
      await setOrResetDbPassword('reset');
      setConfirmResetPwd(false);
      setPwdFeedback('Database Access Password cleared and database locked until a new password is created by Main Admin.');
    } catch (err) {
      setPwdError(err instanceof Error ? err.message : 'Failed to reset password.');
    }
  };

  const handleSyncDb02 = async () => {
    if (!adminSession?.token) return;
    setBackupActionBusy(true);
    setConsoleError(null);
    setConsoleFeedback(null);
    try {
      const res = await syncToKotaGroupDb02(adminSession.token);
      if (!res.synced) {
        throw new Error(res.error || 'Database 02 synchronization failed.');
      }
      setConsoleFeedback(`KOTA GROUP INDIA Database 02 synchronized (${res.upsertedCount ?? 0} record sets upserted).`);
      await loadMultiDbAndBackups();
    } catch (err) {
      setConsoleError(err instanceof Error ? err.message : 'Database 02 sync failed.');
    } finally {
      setBackupActionBusy(false);
    }
  };

  const handleCreateBackup = async () => {
    setBackupActionBusy(true);
    setConsoleError(null);
    setConsoleFeedback(null);
    try {
      const res = await createVerifiedBackup(backupScope, backupReason.trim() || 'Manual Super Main Admin Backup');
      setBackupSnapshots(res.snapshots || []);
      setConsoleFeedback(`Verified hot backup snapshot created cleanly (scope: ${backupScope}).`);
      await loadMultiDbAndBackups();
    } catch (err) {
      setConsoleError(err instanceof Error ? err.message : 'Failed to create verified backup.');
    } finally {
      setBackupActionBusy(false);
    }
  };

  const handleVerifySnapshot = async (snapshotId: string) => {
    setBackupActionBusy(true);
    setConsoleError(null);
    try {
      const result = await verifyBackupSnapshot(snapshotId);
      setVerifyReport({ snapshotId, result });
      setConsoleFeedback(
        result.verified
          ? `Snapshot ${snapshotId} passed 100% SHA-256 & SQLite integrity_check verification.`
          : `Snapshot ${snapshotId} verification detected mismatches — check report below.`
      );
      await loadMultiDbAndBackups();
    } catch (err) {
      setConsoleError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setBackupActionBusy(false);
    }
  };

  const handleConfirmRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restoreTargetSnapshot) return;
    setBackupActionBusy(true);
    setConsoleError(null);
    setConsoleFeedback(null);
    try {
      const res = await restoreBackupSnapshot(
        restoreTargetSnapshot.snapshotId,
        restorePhrase.trim(),
        restoreSelectedKeys.length > 0 && restoreSelectedKeys.length < restoreTargetSnapshot.files.length
          ? restoreSelectedKeys
          : undefined
      );
      setDbInventory(res.databases || []);
      setBackupSnapshots(res.snapshots || []);
      setConsoleFeedback(
        `Restored ${res.restoredDatabases.length} database(s) cleanly. Automatic pre-restore safety rollback snapshot saved as ${res.preRestoreRollbackSnapshotId}.`
      );
      setRestoreTargetSnapshot(null);
      setRestorePhrase('');
      setRestoreSelectedKeys([]);
      await loadTable(selectedTable);
    } catch (err) {
      setConsoleError(err instanceof Error ? err.message : 'Restore failed.');
    } finally {
      setBackupActionBusy(false);
    }
  };

  if (!isDbUnlocked) {
    return (
      <div className="max-w-xl mx-auto py-4 space-y-5">
        <div className="bg-[#241208] border-2 border-amber-500/60 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
          <div className="text-center space-y-2.5">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center mx-auto text-amber-300 shadow-lg">
              <Database className="w-8 h-8" />
            </div>
            <span className="inline-block text-[11px] font-mono px-3 py-1 rounded-full bg-red-950/70 text-red-200 border border-red-500/40 font-bold">
              RESTRICTED ACCESS · MAIN ADMIN ONLY
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-amber-100">
              KECTINDIA Registration & Records Database Access
            </h2>
            <p className="text-xs text-amber-200/80 leading-relaxed">
              Protected portal for the live KECTINDIA SQLite registry. Public visitors, registered members, State Admins, and District Admins are strictly denied access to view, edit, download, or delete records.
            </p>
          </div>

          {!mainAdminStatus.initialized && !isMainAdmin ? (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-500/50 text-xs text-amber-100">
                Main Admin password setup has not been completed yet. Complete First-Time Main Admin Initialization below before unlocking the Database Console.
              </div>
              <KectMainAdminAuthPanel compact />
            </div>
          ) : !dbAccessStatus.configured ? (
            <div className="bg-amber-950/60 border border-amber-500/50 rounded-2xl p-4 space-y-3 text-xs text-amber-100">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <div className="font-black text-amber-300">
                    Database Access Password Not Configured Yet
                  </div>
                  <p className="text-amber-200/85 leading-relaxed">
                    No default or hardcoded password exists for KECTINDIA Database Access. Only an authenticated Main Admin can create, change, or reset the Database Access Password inside the Dashboard.
                  </p>
                </div>
              </div>
              {!isMainAdmin && (
                <button
                  type="button"
                  onClick={() => setShowAuthHelperModal(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <Lock className="w-4 h-4" />
                  <span>Sign In as Main Admin to Configure Database Password</span>
                </button>
              )}
              {isMainAdmin && onOpenDashboardSecurity && (
                <button
                  type="button"
                  onClick={onOpenDashboardSecurity}
                  className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Open Dashboard → Set Database Access Password</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handleDbLogin} className="space-y-4 text-xs">
              {!isMainAdmin && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-amber-300 font-bold mb-1.5">
                      Main Admin Login Email *
                    </label>
                    <input
                      type="email"
                      required
                      autoComplete="username"
                      placeholder="Authorized Main Admin Email"
                      value={mainAdminEmail}
                      onChange={(e) => setMainAdminEmail(e.target.value)}
                      className="w-full px-4 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-amber-300 font-bold">
                        Main Admin Password *
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowAuthHelperModal(true)}
                        className="text-[11px] font-bold text-amber-300 hover:text-amber-100 underline cursor-pointer"
                      >
                        Forgot / Reset Password?
                      </button>
                    </div>
                    <input
                      type="password"
                      required
                      autoComplete="current-password"
                      placeholder="Enter Main Admin Password"
                      value={mainAdminPassword}
                      onChange={(e) => setMainAdminPassword(e.target.value)}
                      className="w-full px-4 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100 font-mono focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              )}

              {isMainAdmin && (
                <div className="p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Main Admin Session Verified: {adminSession?.displayName}</span>
                </div>
              )}

              <div>
                <label className="block text-amber-300 font-bold mb-1.5">
                  Database Access Password *
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter Database Access Password created by Main Admin"
                  value={dbPassword}
                  onChange={(e) => setDbPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-black/60 border border-amber-900/60 rounded-xl text-amber-100 font-mono focus:outline-none focus:border-amber-400"
                />
              </div>

              {loginError && (
                <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/60 text-red-200 text-xs">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginBusy}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-60"
              >
                <Lock className="w-4 h-4" />
                <span>{loginBusy ? 'Verifying Credentials...' : 'Unlock KECTINDIA Database'}</span>
              </button>
            </form>
          )}

          {showAuthHelperModal && !isMainAdmin && (
            <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
              <KectMainAdminAuthPanel
                onSuccess={() => setShowAuthHelperModal(false)}
                onCancel={() => setShowAuthHelperModal(false)}
              />
            </div>
          )}

          <div className="pt-2 border-t border-amber-900/40 text-[11px] text-amber-300/70 flex items-center justify-between gap-2">
            <span>All records preserved in .data/kect_india.db</span>
            <span className="font-mono">RBAC: MAIN_ADMIN_ONLY</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-10">
      {/* Database Access Top Header */}
      <div className="bg-[#1c0d07] p-4 sm:p-5 rounded-2xl border-2 border-amber-500/60 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-300 shrink-0">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-black text-amber-100">
                KECTINDIA Protected Database Console
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                MAIN ADMIN UNLOCKED
              </span>
            </div>
            <p className="text-xs text-amber-300/75">
              Authorized Main Admin: {adminSession?.displayName} · Inspecting:{' '}
              <span className="font-mono text-amber-200">
                {selectedDbMeta?.dbFile || `${selectedDbKey}.db`}
              </span>
              {dbAccessStatus.expiresAt && (
                <> · Unlock expires {new Date(dbAccessStatus.expiresAt).toLocaleTimeString()}</>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowPwdManager(!showPwdManager)}
            className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Change / Reset Password</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport(selectedTable, selectedDbKey)}
            className="px-3 py-2 rounded-xl bg-black/50 hover:bg-white/10 text-amber-200 border border-amber-700/50 font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Table</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport('all', selectedDbKey)}
            className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Selected DB</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport('all', 'all')}
            className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export All {managedDatabases.length || 25} DBs</span>
          </button>
          <button
            type="button"
            onClick={logoutDbAccess}
            className="px-3 py-2 rounded-xl bg-red-950/70 hover:bg-red-900 text-red-200 border border-red-500/40 font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock Database</span>
          </button>
        </div>
      </div>

      {/* Password Management Drawer */}
      {showPwdManager && (
        <div className="bg-[#241208] p-4 rounded-2xl border border-amber-500/50 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-amber-200 flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-amber-400" />
              <span>Main Admin Database Password Authority</span>
            </h3>
            <button
              type="button"
              onClick={() => setShowPwdManager(false)}
              className="text-amber-300 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          </div>
          <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="password"
              required
              minLength={8}
              placeholder="New Database Password (min 8 chars)"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              className="px-3 py-2 bg-black/50 border border-amber-800/60 rounded-xl text-amber-100 font-mono"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Confirm New Password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              className="px-3 py-2 bg-black/50 border border-amber-800/60 rounded-xl text-amber-100 font-mono"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
              >
                Update Password
              </button>
              {!confirmResetPwd ? (
                <button
                  type="button"
                  onClick={() => setConfirmResetPwd(true)}
                  className="px-3 py-2 rounded-xl bg-red-950/70 hover:bg-red-900 text-red-200 border border-red-500/40 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetPassword}
                  className="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black cursor-pointer"
                >
                  Confirm Clear
                </button>
              )}
            </div>
          </form>
          {pwdError && <div className="text-red-300">{pwdError}</div>}
          {pwdFeedback && <div className="text-emerald-300">{pwdFeedback}</div>}
        </div>
      )}

      {consoleError && (
        <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/60 text-red-200 text-xs">
          {consoleError}
        </div>
      )}
      {consoleFeedback && (
        <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 text-xs">
          {consoleFeedback}
        </div>
      )}

      {/* Stage 1 Console Mode Switcher */}
      <div className="flex flex-wrap gap-2 bg-[#241208] p-2 rounded-2xl border border-amber-900/50">
        <button
          type="button"
          onClick={() => setConsoleTab('tables')}
          className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 cursor-pointer transition-colors ${
            consoleTab === 'tables'
              ? 'bg-amber-500 text-stone-950 shadow'
              : 'bg-black/40 text-amber-200 hover:bg-black/60'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Multi-DB Inspector ({managedDatabases.length || 25} Databases)</span>
        </button>
        <button
          type="button"
          onClick={() => setConsoleTab('multi_db_backups')}
          className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 cursor-pointer transition-colors ${
            consoleTab === 'multi_db_backups'
              ? 'bg-amber-500 text-stone-950 shadow'
              : 'bg-black/40 text-amber-200 hover:bg-black/60'
          }`}
        >
          <HardDrive className="w-3.5 h-3.5" />
          <span>All-DB Health, DB 02 &amp; Verified Backups</span>
        </button>
      </div>

      {consoleTab === 'multi_db_backups' ? (
        <div className="space-y-4">
          {/* Action Toolbar */}
          <div className="bg-[#241208] p-4 rounded-2xl border border-amber-900/50 space-y-3 text-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-amber-900/40 pb-3">
              <div>
                <h3 className="text-sm sm:text-base font-black text-amber-100 flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-amber-400" />
                  <span>Independent Multi-Database Isolation &amp; Disaster Recovery</span>
                </h3>
                <p className="text-[11px] text-amber-300/75">
                  Physical SQLite isolation: Master Security Vault, KECTINDIA (DB 01), KOTA GROUP INDIA (DB 02), 18 Isolated Circle DBs, and Support Cache.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={backupActionBusy || backupLoading}
                  onClick={() => void handleSyncDb02()}
                  className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Sync Local KOTA GROUP → DB 02</span>
                </button>
                <button
                  type="button"
                  disabled={backupLoading}
                  onClick={() => void loadMultiDbAndBackups()}
                  className="px-3 py-2 rounded-xl bg-black/50 hover:bg-white/10 text-amber-200 border border-amber-700/50 font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${backupLoading ? 'animate-spin' : ''}`} />
                  <span>Refresh Inventory</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-bold text-amber-300 mb-1">Backup Scope</label>
                <select
                  value={backupScope}
                  onChange={(e) => setBackupScope(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-amber-800/60 text-amber-100"
                >
                  <option value="all">All Registered Databases ({dbInventory.length || 22})</option>
                  {dbInventory.map((item) => (
                    <option key={item.dbKey} value={item.dbKey}>
                      {item.label} ({item.dbFile})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-5">
                <label className="block text-[11px] font-bold text-amber-300 mb-1">Snapshot Reason / Audit Note</label>
                <input
                  type="text"
                  value={backupReason}
                  onChange={(e) => setBackupReason(e.target.value)}
                  placeholder="Reason for snapshot"
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-amber-800/60 text-amber-100"
                />
              </div>
              <div className="sm:col-span-3 sm:pt-5">
                <button
                  type="button"
                  disabled={backupActionBusy}
                  onClick={() => void handleCreateBackup()}
                  className="w-full px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>{backupActionBusy ? 'Working...' : 'Create Verified Snapshot'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* KOTA GROUP INDIA Database 02 Summary */}
          {db02Summary && (
            <div className="bg-[#241208] p-4 rounded-2xl border border-amber-900/50 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                    DATABASE 02 · {db02Summary.dbFile}
                  </span>
                  <h4 className="text-sm font-black text-amber-100 mt-1">
                    {db02Summary.firmName} (Firm Reg. No. {db02Summary.firmRegNumber})
                  </h4>
                </div>
                <div className="text-[11px] text-amber-300/80 font-mono">
                  Last Sync/Update: {kotaGroupDb02SyncInfo?.syncedAt || db02Summary.updatedAt || 'Pending'}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                {Object.entries(db02Summary.counts || {}).map(([key, count]) => (
                  <div key={key} className="p-2 rounded-xl bg-black/40 border border-amber-900/40">
                    <div className="text-[10px] text-amber-300/75 truncate">{key}</div>
                    <div className="text-sm font-black font-mono text-amber-100 tabular-nums">{count}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Multi-Database Health Inventory */}
          <div className="bg-[#241208] p-4 rounded-2xl border border-amber-900/50 space-y-3 text-xs">
            <h4 className="text-sm font-black text-amber-100">
              All Isolated SQLite Databases ({dbInventory.length})
            </h4>
            {backupLoading && dbInventory.length === 0 ? (
              <div className="p-6 text-center text-amber-300/80">Inspecting SQLite database files...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                {dbInventory.map((item) => {
                  const isOk = item.integrityCheck.toLowerCase() === 'ok';
                  return (
                    <div
                      key={item.dbKey}
                      className="p-3 rounded-xl bg-black/40 border border-amber-900/40 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono uppercase text-amber-400">{item.kind}</div>
                          <div className="font-bold text-amber-100 truncate">{item.label}</div>
                          <div className="text-[11px] font-mono text-amber-300/70 truncate">{item.dbFile}</div>
                        </div>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold shrink-0 ${
                            isOk
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-red-950/70 text-red-200 border border-red-500/50'
                          }`}
                        >
                          {isOk ? 'OK' : item.integrityCheck}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-amber-200/80 pt-1 border-t border-amber-900/30">
                        <span>{item.tableCount} tables</span>
                        <span>{item.rowCountTotal} rows</span>
                        <span>{(item.sizeBytes / 1024).toFixed(1)} KB</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Verification Drill Report */}
          {verifyReport && (
            <div className="bg-[#1b2e1e] p-4 rounded-2xl border border-emerald-500/50 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="font-black text-emerald-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>
                    SHA-256 &amp; Integrity Verification Report — {verifyReport.snapshotId} (
                    {verifyReport.result.verified ? 'ALL PASS' : 'FAILED'})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setVerifyReport(null)}
                  className="text-emerald-200 hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-48 overflow-y-auto">
                {verifyReport.result.results.map((r) => (
                  <div
                    key={r.dbKey}
                    className="px-2.5 py-1.5 rounded-lg bg-black/40 border border-emerald-900/50 flex items-center justify-between font-mono text-[11px]"
                  >
                    <span className="truncate text-emerald-100">{r.dbKey}</span>
                    <span className={r.sha256Match && r.integrityCheck === 'ok' ? 'text-emerald-300' : 'text-red-300'}>
                      {r.sha256Match ? 'SHA OK' : 'SHA ERR'} · {r.integrityCheck}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Verified Snapshots History & Safe Restore */}
          <div className="bg-[#241208] p-4 rounded-2xl border border-amber-900/50 space-y-3 text-xs">
            <h4 className="text-sm font-black text-amber-100">
              Verified Hot-Backup Snapshots ({backupSnapshots.length})
            </h4>
            {backupSnapshots.length === 0 ? (
              <div className="p-6 text-center bg-black/30 rounded-xl border border-amber-900/40 text-amber-300/75">
                No snapshots recorded yet. Click "Create Verified Snapshot" above.
              </div>
            ) : (
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {backupSnapshots.map((snap) => (
                  <div
                    key={snap.snapshotId}
                    className="p-3 rounded-xl bg-black/40 border border-amber-900/40 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-black text-amber-200">{snap.snapshotId}</span>
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          {snap.kind}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                            snap.integrityVerified
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-red-950/70 text-red-200 border border-red-500/40'
                          }`}
                        >
                          {snap.integrityVerified ? 'SHA-256 VERIFIED' : 'UNVERIFIED'}
                        </span>
                      </div>
                      <div className="text-amber-100 font-semibold truncate">{snap.reason}</div>
                      <div className="text-[11px] font-mono text-amber-300/75">
                        Scope: {snap.scope} · {snap.dbCount} DB(s) · {(snap.totalBytes / 1024).toFixed(1)} KB · Created:{' '}
                        {new Date(snap.createdAt).toLocaleString()}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={backupActionBusy || !snap.filesPresentOnDisk}
                        onClick={() => void handleVerifySnapshot(snap.snapshotId)}
                        className="px-3 py-1.5 rounded-lg bg-sky-900/60 hover:bg-sky-800 text-sky-100 border border-sky-500/40 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Verify Integrity</span>
                      </button>
                      <button
                        type="button"
                        disabled={backupActionBusy || !snap.filesPresentOnDisk}
                        onClick={() => {
                          setRestoreTargetSnapshot(snap);
                          setRestorePhrase('');
                          setRestoreSelectedKeys(snap.files.map((f) => f.dbKey));
                        }}
                        className="px-3 py-1.5 rounded-lg bg-red-950/70 hover:bg-red-900 text-red-100 border border-red-500/50 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restore</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Guarded Restore Confirmation Modal */}
          {restoreTargetSnapshot && (
            <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
              <form
                onSubmit={handleConfirmRestore}
                className="max-w-lg w-full bg-[#241208] border-2 border-red-500/70 rounded-3xl p-6 space-y-4 text-xs shadow-2xl"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-base font-black text-red-200">
                      Confirm Verified Database Restoration
                    </h4>
                    <p className="text-amber-200/80 mt-1 leading-relaxed">
                      Restoring snapshot <strong className="font-mono text-amber-100">{restoreTargetSnapshot.snapshotId}</strong> will
                      first take an automatic <strong className="text-emerald-300">pre_restore safety rollback snapshot</strong>, then
                      verify SHA-256 checksums and atomically replace the selected live SQLite database files.
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 max-h-40 overflow-y-auto p-3 rounded-xl bg-black/40 border border-amber-900/40">
                  <div className="text-[11px] font-bold text-amber-300 mb-1">
                    Databases included ({restoreSelectedKeys.length}/{restoreTargetSnapshot.files.length}):
                  </div>
                  {restoreTargetSnapshot.files.map((f) => {
                    const checked = restoreSelectedKeys.includes(f.dbKey);
                    return (
                      <label key={f.dbKey} className="flex items-center gap-2 text-amber-100 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setRestoreSelectedKeys((prev) => Array.from(new Set([...prev, f.dbKey])));
                            } else {
                              setRestoreSelectedKeys((prev) => prev.filter((k) => k !== f.dbKey));
                            }
                          }}
                        />
                        <span className="font-mono text-[11px]">{f.dbKey}</span>
                        <span className="text-amber-300/70 truncate">({f.rowCountTotal} rows)</span>
                      </label>
                    );
                  })}
                </div>

                <div>
                  <label className="block text-amber-300 font-bold mb-1.5">
                    Type <span className="font-mono text-red-300">RESTORE_VERIFIED_SNAPSHOT</span> to confirm *
                  </label>
                  <input
                    type="text"
                    required
                    value={restorePhrase}
                    onChange={(e) => setRestorePhrase(e.target.value)}
                    placeholder="RESTORE_VERIFIED_SNAPSHOT"
                    className="w-full px-3 py-2 bg-black/60 border border-red-500/60 rounded-xl text-amber-100 font-mono"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRestoreTargetSnapshot(null);
                      setRestorePhrase('');
                    }}
                    className="px-4 py-2 rounded-xl bg-black/50 text-amber-200 border border-amber-800/60 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={backupActionBusy || restorePhrase.trim() !== 'RESTORE_VERIFIED_SNAPSHOT' || restoreSelectedKeys.length === 0}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black cursor-pointer disabled:opacity-50"
                  >
                    {backupActionBusy ? 'Restoring...' : 'Execute Verified Restore'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      ) : (
        /* Workspace Split: Table Selector + High-Density Data Grid */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <aside className="lg:col-span-3 bg-[#241208] p-3 rounded-2xl border border-amber-900/50 space-y-2.5 h-fit">
          <div className="space-y-1.5 border-b border-amber-900/40 pb-2.5">
            <label className="block px-1 text-[11px] font-black text-amber-300 uppercase tracking-wider">
              Target Database ({managedDatabases.length || 1})
            </label>
            <select
              value={selectedDbKey}
              onChange={(e) => {
                const nextDbKey = e.target.value;
                const nextDb = managedDatabases.find((d) => d.dbKey === nextDbKey);
                const nextDefaultTable =
                  nextDbKey === 'kect_india' ? 'applications' : nextDb?.tables?.[0] || '';
                setSelectedDbKey(nextDbKey);
                setSelectedTable(nextDefaultTable);
                setEditingPk(null);
                setConfirmDeletePk(null);
                setInspectedRow(null);
                setSearchTerm('');
              }}
              className="w-full px-2.5 py-2 rounded-xl bg-black/60 border border-amber-700/60 text-amber-100 text-xs font-bold"
            >
              {managedDatabases.length === 0 ? (
                <option value="kect_india">KECTINDIA (Database 01)</option>
              ) : (
                managedDatabases.map((d) => (
                  <option key={d.dbKey} value={d.dbKey}>
                    {d.label} ({d.rowCountTotal} rows)
                  </option>
                ))
              )}
            </select>
            {selectedDbKey !== 'kect_india' && (
              <div className="px-2 py-1 rounded-lg bg-sky-950/60 border border-sky-500/40 text-[10px] text-sky-200 font-semibold">
                Read-only sanitized inspection · Secret hashes/tokens stripped
              </div>
            )}
          </div>

          <div className="px-2 py-1 text-[11px] font-black text-amber-300 uppercase tracking-wider">
            Tables ({displayedTables.length})
          </div>
          {displayedTables.map((tbl) => {
            const count = tableCounts[tbl.id] ?? 0;
            const active = selectedTable === tbl.id;
            return (
              <button
                key={tbl.id}
                type="button"
                onClick={() => {
                  setSelectedTable(tbl.id);
                  setEditingPk(null);
                  setConfirmDeletePk(null);
                  setInspectedRow(null);
                }}
                className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-stone-950'
                    : 'bg-black/30 text-amber-100 hover:bg-black/50 border border-amber-900/30'
                }`}
              >
                <span className="truncate text-left">{tbl.label}</span>
                <span
                  className={`font-mono text-[11px] px-1.5 py-0.5 rounded tabular-nums shrink-0 ${
                    active ? 'bg-stone-950/20 text-stone-950' : 'bg-black/50 text-amber-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </aside>

        <section className="lg:col-span-9 bg-[#241208] p-4 rounded-2xl border border-amber-900/50 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-amber-900/40 pb-3">
            <div>
              <h3 className="text-sm sm:text-base font-black text-amber-100">
                {activeTableMeta.label} ({filteredRows.length})
              </h3>
              <p className="text-[11px] font-mono text-amber-300/70">
                Database: {selectedDbKey} · Table: {selectedTable}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative text-xs">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-amber-400" />
                <input
                  type="text"
                  placeholder="Filter rows..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100 w-52 sm:w-64"
                />
              </div>
              <button
                type="button"
                onClick={() => loadTable(selectedTable, selectedDbKey)}
                className="p-2 rounded-xl bg-black/50 hover:bg-white/10 text-amber-300 border border-amber-900/50 cursor-pointer"
                title="Refresh table"
              >
                <RefreshCw className={`w-4 h-4 ${loadingRows ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {loadingRows ? (
            <div className="p-8 text-center text-xs text-amber-300/80">Loading protected records...</div>
          ) : filteredRows.length === 0 ? (
            <div className="p-8 text-center bg-black/30 rounded-xl border border-amber-900/40 text-xs text-amber-300/75">
              No records currently exist in <strong>{selectedTable}</strong>.
            </div>
          ) : (
            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {filteredRows.map((row, idx) => {
                const pk = getRowPk(selectedTable, row) || `row-${idx}`;
                const isEditing = editingPk === pk;
                const isConfirmDelete = confirmDeletePk === pk;
                const summaryTitle = String(
                  row.title ||
                    row.chairman_name ||
                    row.full_name ||
                    row.entry ||
                    row.subject ||
                    row.application_id ||
                    row.geo_id ||
                    pk
                );
                const summaryMeta = [
                  row.state,
                  row.district,
                  row.mandal,
                  row.village,
                  row.status,
                  row.category,
                  row.role,
                  row.channel,
                  row.updated_at || row.created_at || row.timestamp || row.submitted_at
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <div
                    key={pk}
                    className="p-3 bg-black/40 rounded-xl border border-amber-900/40 space-y-2 text-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-amber-300 font-bold truncate">
                            {pk}
                          </span>
                        </div>
                        <div className="font-bold text-amber-100 truncate">{summaryTitle}</div>
                        {summaryMeta && (
                          <div className="text-[11px] text-amber-300/75 truncate">{summaryMeta}</div>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setInspectedRow(inspectedRow === row ? null : row)}
                          className="px-2.5 py-1 rounded-lg bg-black/50 hover:bg-white/10 text-amber-200 border border-amber-800/50 flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>

                        {activeTableMeta.editable && !isEditing && (
                          <button
                            type="button"
                            onClick={() => handleStartEdit(row)}
                            className="px-2.5 py-1 rounded-lg bg-sky-900/60 hover:bg-sky-800 text-sky-100 border border-sky-500/40 flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                        )}

                        {activeTableMeta.deletable && !isConfirmDelete && (
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePk(pk)}
                            className="px-2.5 py-1 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-200 border border-red-500/40 flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        )}

                        {isConfirmDelete && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteRow(pk)}
                              className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePk(null)}
                              className="px-2 py-1 rounded-lg bg-black/60 text-amber-200 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {isEditing && (
                      <div className="pt-2 border-t border-amber-900/40 flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={editFieldA}
                          onChange={(e) => setEditFieldA(e.target.value)}
                          placeholder={selectedTable === 'geo_chairmen' ? 'Chairman Name' : 'Status'}
                          className="px-2.5 py-1.5 bg-black/60 border border-amber-700 rounded-lg text-amber-100"
                        />
                        {selectedTable !== 'geo_chairmen' && (
                          <input
                            type="text"
                            value={editFieldB}
                            onChange={(e) => setEditFieldB(e.target.value)}
                            placeholder={selectedTable === 'applications' ? 'Village' : 'Project Title'}
                            className="flex-1 min-w-[160px] px-2.5 py-1.5 bg-black/60 border border-amber-700 rounded-lg text-amber-100"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(pk)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPk(null)}
                          className="px-2.5 py-1.5 rounded-lg bg-black/60 text-amber-300 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {inspectedRow === row && (
                      <pre className="p-3 bg-black/70 border border-amber-900/50 rounded-lg text-[11px] font-mono text-amber-200 overflow-x-auto max-h-60">
                        {JSON.stringify(row, null, 2)}
                      </pre>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
      )}
    </div>
  );
};
