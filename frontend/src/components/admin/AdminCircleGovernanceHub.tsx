import React, { useState, useEffect, useCallback } from 'react';
import { Database, ShieldCheck, RefreshCw, ArrowRight, Lock } from 'lucide-react';
import { SUB_COMPANIES_DATA } from '../../data/initialData';
import { CircleGovernanceSummary, EXCLUDED_GOVERNANCE_CIRCLES } from '../company/views/circleGovernanceTypes';
import { CircleGovernancePortal } from '../company/views/CircleGovernancePortal';
import { apiUrl } from '../../utils/apiConfig';
import { readJsonResponse, tryReadJsonResponse } from '../../utils/safeJson';
import { useApp } from '../../context/AppContext';

export const AdminCircleGovernanceHub: React.FC = () => {
  const { mainAdminServerToken, mainAdminServerName, adminServerRole } = useApp();
  const [circles, setCircles] = useState<CircleGovernanceSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCircleId, setSelectedCircleId] = useState<string>('arian_trade_agency');

  // Optional shared Main Admin token in React memory when authenticated here
  const [mainAdminToken, setMainAdminToken] = useState<string | null>(() =>
    mainAdminServerToken && (!adminServerRole || adminServerRole === 'main_admin')
      ? mainAdminServerToken
      : null
  );
  const [mainAdminName, setMainAdminName] = useState<string | null>(() =>
    mainAdminServerToken && (!adminServerRole || adminServerRole === 'main_admin')
      ? mainAdminServerName
      : null
  );
  const [maEmail, setMaEmail] = useState('');
  const [maPassword, setMaPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authErr, setAuthErr] = useState<string | null>(null);

  useEffect(() => {
    if (mainAdminServerToken && (!adminServerRole || adminServerRole === 'main_admin')) {
      setMainAdminToken((prev) => prev || mainAdminServerToken);
      setMainAdminName((prev) => prev || mainAdminServerName);
    }
  }, [mainAdminServerToken, mainAdminServerName, adminServerRole]);

  const loadAllCircleSummaries = useCallback(async () => {
    setLoading(true);
    try {
      const headers: Record<string, string> = {};
      if (mainAdminToken) headers.Authorization = `Bearer ${mainAdminToken}`;
      const resp = await fetch(apiUrl('/api/circle-governance/circles'), { headers });
      if (resp.ok) {
        const body = await tryReadJsonResponse<{ circles?: CircleGovernanceSummary[] }>(resp);
        if (!body) return;
        const eligible: CircleGovernanceSummary[] = (body.circles || []).filter(
          (c: CircleGovernanceSummary) => !EXCLUDED_GOVERNANCE_CIRCLES.has(c.circleId)
        );
        setCircles(eligible);
        if (eligible.length > 0 && !eligible.some((c) => c.circleId === selectedCircleId)) {
          setSelectedCircleId(eligible[0].circleId);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [mainAdminToken, selectedCircleId]);

  useEffect(() => {
    loadAllCircleSummaries();
  }, [loadAllCircleSummaries]);

  const handleMainAdminUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr(null);
    setAuthBusy(true);
    try {
      const resp = await fetch(apiUrl('/api/kect/admin/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'main_admin',
          email: maEmail.trim(),
          password: maPassword
        })
      });
      const body = await readJsonResponse(resp, 'Main Admin sign-in failed.');
      if (!resp.ok) throw new Error(body.error || 'Main Admin sign-in failed.');
      if (body.mfaRequired || !body.token) {
        throw new Error(
          'Multi-factor authentication is enabled. Please sign in through the Main Admin Login Portal to complete 2FA verification.'
        );
      }
      setMainAdminToken(body.token);
      setMainAdminName(body.displayName);
      setMaPassword('');
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const selectedCompanyConfig =
    SUB_COMPANIES_DATA[selectedCircleId] || SUB_COMPANIES_DATA.arian_trade_agency;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5" />
            <span>18 Eligible Circle Databases · Excluded: KECT INDIA &amp; Indians Power</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            KOTA GROUP INDIA — Three-Level Circle Approval Control Center
          </h2>
          <p className="text-xs text-slate-600">
            Each eligible circle operates an isolated SQLite database. Select any circle below to inspect its entries, review Level 1 (CEO) &amp; Level 2 (Managing Partner) sign-offs, and grant exclusive Level 3 Main Admin Final Approval.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAllCircleSummaries}
          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start lg:self-auto shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh All 18 Circle DBs</span>
        </button>
      </div>

      {/* Optional Main Admin Server Verification Bar for Cross-Circle Final Approval */}
      {!mainAdminToken ? (
        <form
          onSubmit={handleMainAdminUnlock}
          className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-end gap-3"
        >
          <div className="flex-1 space-y-1">
            <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-blue-600" />
              <span>Authenticate Main Admin Server Session (Required for Final Approvals Across Circles)</span>
            </div>
            {authErr && <p className="text-xs text-red-700 font-medium">{authErr}</p>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:w-[440px]">
            <input
              type="email"
              required
              value={maEmail}
              onChange={(e) => setMaEmail(e.target.value)}
              placeholder="Main Admin Email"
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white"
            />
            <input
              type="password"
              required
              value={maPassword}
              onChange={(e) => setMaPassword(e.target.value)}
              placeholder="Main Admin Password"
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={authBusy}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold rounded-lg cursor-pointer whitespace-nowrap"
          >
            {authBusy ? 'Verifying...' : 'Unlock Level 3 Main Admin'}
          </button>
        </form>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex items-center justify-between gap-2 text-xs text-blue-900">
          <div className="flex items-center gap-2 font-medium">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Main Admin Server Session Active: <strong>{mainAdminName}</strong> · Level 3 Final Approval unlocked for all 18 eligible circles.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setMainAdminToken(null);
              setMainAdminName(null);
            }}
            className="px-2.5 py-1 bg-white border border-blue-300 rounded text-blue-800 font-semibold hover:bg-blue-100 cursor-pointer"
          >
            Lock Session
          </button>
        </div>
      )}

      {/* 18 Isolated Circle Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {circles.map((c) => {
          const isSelected = c.circleId === selectedCircleId;
          return (
            <button
              key={c.circleId}
              type="button"
              onClick={() => setSelectedCircleId(c.circleId)}
              className={`text-left rounded-xl border p-3.5 transition cursor-pointer flex flex-col justify-between gap-2 ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-white text-slate-900 border-slate-200 hover:border-slate-400'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{c.circleName}</div>
                  <div className={`text-[11px] font-mono ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    {c.dbFile}
                  </div>
                </div>
                <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tabular-nums">
                <span className="text-orange-500">Pending: {c.counts.pending}</span>
                <span className={isSelected ? 'text-emerald-300' : 'text-emerald-700'}>
                  L1/L2: {c.counts.ceoApproved + c.counts.mpApproved}
                </span>
                <span className={isSelected ? 'text-blue-300' : 'text-blue-700'}>
                  Final: {c.counts.finalApproved}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Selected Circle Isolated Workspace */}
      {selectedCompanyConfig && (
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <CircleGovernancePortal
            key={selectedCompanyConfig.id}
            company={selectedCompanyConfig}
            initialMainAdminToken={mainAdminToken}
            initialMainAdminName={mainAdminName}
          />
        </div>
      )}
    </div>
  );
};
