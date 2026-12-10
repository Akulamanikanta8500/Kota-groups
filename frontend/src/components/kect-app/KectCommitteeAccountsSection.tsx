import React, { useCallback, useEffect, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Download,
  Eye,
  Printer,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle
} from 'lucide-react';
import { jsPDF } from 'jspdf';

interface CommitteeRef {
  committee_id: string;
  committee_name: string;
  level: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
}

interface LedgerEntryRow {
  entry_id: string;
  committee_id: string;
  report_month: string;
  entry_type: 'income' | 'expense';
  entry_date: string;
  voucher_or_receipt_no: string;
  category_or_source: string;
  description: string;
  payment_mode: 'Cash' | 'Bank';
  amount: number;
  attachment_doc_id: string;
  attachment_file_name: string;
  approval_status: 'Pending Approval' | 'Approved' | 'Rejected / Correction Required';
  review_remarks: string;
  submitted_by: string;
  submitted_at: string;
}

interface LedgerResponse {
  month: string;
  committee: CommitteeRef | null;
  committees: CommitteeRef[];
  profile: {
    opening_balance: number;
    cash_opening_balance: number;
    bank_opening_balance: number;
    notes: string;
  } | null;
  entries: LedgerEntryRow[];
  approvedSummary: {
    openingBalance: number;
    cashOpeningBalance: number;
    bankOpeningBalance: number;
    approvedIncome: number;
    approvedExpense: number;
    approvedClosingBalance: number;
    approvedCashBalance: number;
    approvedBankBalance: number;
    approvedCount: number;
  };
  unapprovedSummary: {
    pendingIncome: number;
    pendingExpense: number;
    pendingCount: number;
    rejectedIncome: number;
    rejectedExpense: number;
    rejectedCount: number;
    unapprovedEntriesExcluded: boolean;
  };
}

interface Props {
  authHeaders: Record<string, string>;
  targetMonth: string;
  isMainAdmin: boolean;
  onRefreshDashboard: () => Promise<void>;
  onFeedback: (msg: { type: 'success' | 'error'; text: string } | null) => void;
}

export const KectCommitteeAccountsSection: React.FC<Props> = ({
  authHeaders,
  targetMonth,
  isMainAdmin,
  onRefreshDashboard,
  onFeedback
}) => {
  const [selectedCid, setSelectedCid] = useState('');
  const [ledger, setLedger] = useState<LedgerResponse | null>(null);
  const [loading, setLoading] = useState(false);

  // Opening Cash/Bank balances
  const [cashOpening, setCashOpening] = useState('0');
  const [bankOpening, setBankOpening] = useState('0');
  const [balanceNotes, setBalanceNotes] = useState('');

  // Income / Expense entry form
  const [entryType, setEntryType] = useState<'income' | 'expense'>('income');
  const [entryDate, setEntryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [voucherOrReceiptNo, setVoucherOrReceiptNo] = useState('');
  const [categoryOrSource, setCategoryOrSource] = useState('');
  const [description, setDescription] = useState('');
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'Bank'>('Cash');
  const [amount, setAmount] = useState('');
  const [attachmentFile, setAttachmentFile] = useState<{
    fileName: string;
    mimeType: string;
    dataUrl: string;
    sizeBytes: number;
  } | null>(null);

  // Preview Attachment Modal
  const [previewDoc, setPreviewDoc] = useState<{
    file_name: string;
    mime_type: string;
    data_url: string;
  } | null>(null);

  // Main Admin Decision Modal
  const [decisionTarget, setDecisionTarget] = useState<LedgerEntryRow | null>(null);
  const [decisionRemarks, setDecisionRemarks] = useState('');

  const loadLedger = useCallback(
    async (overrideCid?: string) => {
      setLoading(true);
      try {
        const qs = new URLSearchParams({ month: targetMonth });
        const cid = overrideCid !== undefined ? overrideCid : selectedCid;
        if (cid) qs.set('committeeId', cid);
        const resp = await fetch(`/api/kect/reports/accounts/ledger?${qs.toString()}`, {
          headers: authHeaders
        });
        const body = await resp.json();
        if (!resp.ok) throw new Error(body.error || 'Failed to load monthly accounts ledger.');
        setLedger(body);
        if (body.committee?.committee_id && !cid) {
          setSelectedCid(body.committee.committee_id);
        }
        if (body.profile) {
          setCashOpening(String(body.profile.cash_opening_balance ?? 0));
          setBankOpening(String(body.profile.bank_opening_balance ?? 0));
          setBalanceNotes(String(body.profile.notes ?? ''));
        }
      } catch (err) {
        onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Unable to load ledger.' });
      } finally {
        setLoading(false);
      }
    },
    [authHeaders, targetMonth, selectedCid, onFeedback]
  );

  useEffect(() => {
    loadLedger();
  }, [loadLedger]);

  const handleSaveOpeningBalances = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ledger?.committee) return;
    onFeedback(null);
    try {
      const resp = await fetch('/api/kect/reports/accounts/balance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          committeeId: ledger.committee.committee_id,
          reportMonth: targetMonth,
          cashOpeningBalance: Number(cashOpening || 0),
          bankOpeningBalance: Number(bankOpening || 0),
          notes: balanceNotes
        })
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Unable to update balances.');
      onFeedback({
        type: 'success',
        text: `Opening Balances updated for ${ledger.committee.committee_id} (${targetMonth}).`
      });
      await Promise.all([loadLedger(ledger.committee.committee_id), onRefreshDashboard()]);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Balance update failed.' });
    }
  };

  const handleAddLedgerEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ledger?.committee) return;
    onFeedback(null);
    try {
      const resp = await fetch('/api/kect/reports/accounts/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          committeeId: ledger.committee.committee_id,
          reportMonth: targetMonth,
          entryType,
          entryDate,
          voucherOrReceiptNo: voucherOrReceiptNo.trim(),
          categoryOrSource: categoryOrSource.trim(),
          description: description.trim(),
          paymentMode,
          amount: Number(amount),
          attachment: attachmentFile || undefined
        })
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Failed to add financial entry.');
      onFeedback({
        type: 'success',
        text: `${entryType === 'income' ? 'Income Receipt' : 'Expense Voucher'} ${body.entry.entry_id} added as Pending Approval (excluded from Approved Balance until Super Main Admin approves).`
      });
      setVoucherOrReceiptNo('');
      setCategoryOrSource('');
      setDescription('');
      setAmount('');
      setAttachmentFile(null);
      await Promise.all([loadLedger(ledger.committee.committee_id), onRefreshDashboard()]);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Entry failed.' });
    }
  };

  const handleSelectAttachment = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAttachmentFile({
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        dataUrl: String(reader.result || ''),
        sizeBytes: file.size
      });
    };
    reader.readAsDataURL(file);
  };

  const handlePreviewAttachment = async (docId: string) => {
    try {
      const resp = await fetch(`/api/kect/reports/attachments/report-attachment/${docId}`, {
        headers: authHeaders
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Unable to fetch receipt/bill attachment.');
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
          entityType: 'ledger_entry',
          entityId: decisionTarget.entry_id,
          decision,
          remarks: decisionRemarks.trim()
        })
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Approval action failed.');
      onFeedback({
        type: 'success',
        text: `Financial Entry ${decisionTarget.entry_id} marked ${decision}.`
      });
      setDecisionTarget(null);
      setDecisionRemarks('');
      await Promise.all([loadLedger(), onRefreshDashboard()]);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Decision failed.' });
    }
  };

  const handleMainAdminDeleteEntry = async (entryId: string) => {
    if (!isMainAdmin) return;
    try {
      const resp = await fetch(`/api/kect/reports/admin/ledger_entry/${entryId}`, {
        method: 'DELETE',
        headers: authHeaders
      });
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || 'Delete failed.');
      onFeedback({ type: 'success', text: `Ledger entry ${entryId} deleted by Super Main Admin.` });
      await Promise.all([loadLedger(), onRefreshDashboard()]);
    } catch (err) {
      onFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  const handleDownloadOfficialPdf = () => {
    if (!ledger?.committee) return;
    const doc = new jsPDF();
    const s = ledger.approvedSummary;
    const u = ledger.unapprovedSummary;

    doc.setFontSize(14);
    doc.text('KECT INDIA — OFFICIAL MONTHLY ACCOUNTS STATEMENT', 14, 18);
    doc.setFontSize(10);
    doc.text(`Committee: ${ledger.committee.committee_name} (${ledger.committee.committee_id})`, 14, 26);
    doc.text(
      `Jurisdiction: ${ledger.committee.level.toUpperCase()} · ${[
        ledger.committee.village,
        ledger.committee.mandal,
        ledger.committee.district,
        ledger.committee.state
      ]
        .filter(Boolean)
        .join(', ')}`,
      14,
      32
    );
    doc.text(`Statement Month: ${ledger.month}   Generated: ${new Date().toISOString().slice(0, 10)}`, 14, 38);

    doc.setFontSize(11);
    doc.text('APPROVED ACCOUNTS SUMMARY (Only Super Main Admin Approved Entries Included)', 14, 48);
    doc.setFontSize(10);
    doc.text(`Opening Balance: INR ${s.openingBalance.toFixed(2)} (Cash: ${s.cashOpeningBalance.toFixed(2)} | Bank: ${s.bankOpeningBalance.toFixed(2)})`, 14, 56);
    doc.text(`+ Approved Total Income: INR ${s.approvedIncome.toFixed(2)}`, 14, 62);
    doc.text(`- Approved Total Expenses: INR ${s.approvedExpense.toFixed(2)}`, 14, 68);
    doc.text(`= Approved Closing Balance: INR ${s.approvedClosingBalance.toFixed(2)} (Cash: ${s.approvedCashBalance.toFixed(2)} | Bank: ${s.approvedBankBalance.toFixed(2)})`, 14, 74);
    doc.text(`Excluded Pending/Unapproved Entries: ${u.pendingCount} pending, ${u.rejectedCount} rejected (INR 0.00 included in approved totals)`, 14, 82);

    let y = 94;
    doc.setFontSize(11);
    doc.text('APPROVED INCOME & EXPENDITURE ENTRIES', 14, y);
    y += 7;
    doc.setFontSize(9);
    const approvedRows = ledger.entries.filter((e) => e.approval_status === 'Approved');
    if (approvedRows.length === 0) {
      doc.text('No Super Main Admin approved entries recorded for this month.', 14, y);
    } else {
      for (const row of approvedRows) {
        if (y > 275) {
          doc.addPage();
          y = 18;
        }
        const sign = row.entry_type === 'income' ? '+' : '-';
        doc.text(
          `${row.entry_date} | ${row.voucher_or_receipt_no} | ${row.entry_type.toUpperCase()} (${row.payment_mode}) | ${row.category_or_source} | ${sign}INR ${row.amount.toFixed(2)}`,
          14,
          y
        );
        y += 6;
      }
    }
    doc.save(`KECT-Monthly-Statement-${ledger.committee.committee_id}-${ledger.month}.pdf`);
  };

  const s = ledger?.approvedSummary;
  const u = ledger?.unapprovedSummary;

  return (
    <div className="space-y-4">
      {/* Separate Per-Committee Selector */}
      <div className="bg-black/35 p-3.5 rounded-xl border border-amber-900/50 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Calculator className="w-4 h-4 text-amber-300" />
          <span className="font-bold text-amber-200">Select Committee Account:</span>
          <select
            value={selectedCid}
            onChange={(e) => {
              setSelectedCid(e.target.value);
              loadLedger(e.target.value);
            }}
            className="px-3 py-1.5 bg-black/60 border border-amber-800/50 rounded-lg text-amber-100 max-w-xs"
          >
            {(ledger?.committees || []).map((c) => (
              <option key={c.committee_id} value={c.committee_id}>
                {c.committee_name} ({c.level.toUpperCase()})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadLedger()}
            className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-amber-700/40 text-amber-200 font-bold flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadOfficialPdf}
            disabled={!ledger?.committee}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Official PDF Report</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/50 text-amber-200 font-bold flex items-center gap-1.5 cursor-pointer print:hidden"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Statement</span>
          </button>
        </div>
      </div>

      {/* Approved Accounts Calculation Cards (Strictly Approved Entries Only) */}
      {s && u && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-2.5">
            <div className="bg-black/35 border border-amber-900/50 rounded-xl p-3">
              <div className="text-[10px] text-amber-300/80 uppercase font-bold">Opening Balance</div>
              <div className="text-base font-black text-white tabular-nums mt-0.5">₹{s.openingBalance.toFixed(2)}</div>
            </div>
            <div className="bg-black/35 border border-emerald-800/50 rounded-xl p-3">
              <div className="text-[10px] text-emerald-300 uppercase font-bold">Approved Income (+)</div>
              <div className="text-base font-black text-emerald-400 tabular-nums mt-0.5">₹{s.approvedIncome.toFixed(2)}</div>
            </div>
            <div className="bg-black/35 border border-red-800/50 rounded-xl p-3">
              <div className="text-[10px] text-red-300 uppercase font-bold">Approved Expenses (-)</div>
              <div className="text-base font-black text-red-400 tabular-nums mt-0.5">₹{s.approvedExpense.toFixed(2)}</div>
            </div>
            <div className="bg-emerald-950/40 border border-emerald-500/50 rounded-xl p-3">
              <div className="text-[10px] text-emerald-200 uppercase font-bold">Approved Closing (=)</div>
              <div className="text-base font-black text-emerald-300 tabular-nums mt-0.5">₹{s.approvedClosingBalance.toFixed(2)}</div>
            </div>
            <div className="bg-black/35 border border-amber-800/50 rounded-xl p-3">
              <div className="text-[10px] text-amber-200/80 uppercase font-bold">Cash Balance</div>
              <div className="text-base font-black text-amber-200 tabular-nums mt-0.5">₹{s.approvedCashBalance.toFixed(2)}</div>
            </div>
            <div className="bg-black/35 border border-sky-800/50 rounded-xl p-3">
              <div className="text-[10px] text-sky-300 uppercase font-bold">Bank Balance</div>
              <div className="text-base font-black text-sky-300 tabular-nums mt-0.5">₹{s.approvedBankBalance.toFixed(2)}</div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-amber-950/50 border border-amber-500/40 text-amber-200 text-[11px] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Governance Audit Rule:</strong> Unapproved entries are NEVER treated as approved accounts. Formula uses strictly Super Main Admin approved entries (Opening + Approved Income − Approved Expenses = Approved Closing Balance).
            </span>
            <span className="font-mono text-amber-300">
              Excluded Pending: {u.pendingCount} (Income ₹{u.pendingIncome.toFixed(2)} / Expense ₹{u.pendingExpense.toFixed(2)}) · Rejected: {u.rejectedCount}
            </span>
          </div>
        </div>
      )}

      {/* Opening Cash & Bank Balance Config + Income / Expense Entry Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <form
          onSubmit={handleSaveOpeningBalances}
          className="bg-black/35 p-4 rounded-xl border border-amber-900/50 space-y-2.5"
        >
          <div className="font-black text-amber-300">Opening Cash &amp; Bank Balances ({targetMonth})</div>
          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">Cash Opening Balance (₹)</label>
            <input
              type="number"
              step="0.01"
              min={0}
              value={cashOpening}
              onChange={(e) => setCashOpening(e.target.value)}
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>
          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">Bank Opening Balance (₹)</label>
            <input
              type="number"
              step="0.01"
              min={0}
              value={bankOpening}
              onChange={(e) => setBankOpening(e.target.value)}
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>
          <div>
            <label className="block text-[10px] text-amber-200/80 mb-1">Account Remarks</label>
            <input
              type="text"
              value={balanceNotes}
              onChange={(e) => setBalanceNotes(e.target.value)}
              placeholder="Carry-forward notes..."
              className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-200 font-bold cursor-pointer"
          >
            Save Opening Cash / Bank Balances
          </button>
        </form>

        <form
          onSubmit={handleAddLedgerEntry}
          className="lg:col-span-2 bg-black/35 p-4 rounded-xl border border-amber-900/50 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-black text-amber-300">
              Record {entryType === 'income' ? 'Income Receipt' : 'Expense Voucher'} (Starts Pending Approval)
            </div>
            <div className="flex gap-1.5 bg-black/40 p-1 rounded-lg border border-amber-800/50">
              <button
                type="button"
                onClick={() => setEntryType('income')}
                className={`px-3 py-1 rounded font-bold cursor-pointer ${
                  entryType === 'income' ? 'bg-emerald-600 text-white' : 'text-amber-200'
                }`}
              >
                Income Entry
              </button>
              <button
                type="button"
                onClick={() => setEntryType('expense')}
                className={`px-3 py-1 rounded font-bold cursor-pointer ${
                  entryType === 'expense' ? 'bg-red-600 text-white' : 'text-amber-200'
                }`}
              >
                Expense Entry
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[10px] text-amber-200/80 mb-1">Date *</label>
              <input
                type="date"
                required
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
            </div>
            <div>
              <label className="block text-[10px] text-amber-200/80 mb-1">
                {entryType === 'income' ? 'Receipt Number *' : 'Voucher Number *'}
              </label>
              <input
                type="text"
                required
                value={voucherOrReceiptNo}
                onChange={(e) => setVoucherOrReceiptNo(e.target.value)}
                placeholder={entryType === 'income' ? 'RCPT-001' : 'VCH-001'}
                className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100 font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] text-amber-200/80 mb-1">
                {entryType === 'income' ? 'Source *' : 'Expense Category *'}
              </label>
              <input
                type="text"
                required
                value={categoryOrSource}
                onChange={(e) => setCategoryOrSource(e.target.value)}
                placeholder={entryType === 'income' ? 'Member Contribution / Donation' : 'Meeting / Welfare / Stationery'}
                className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block text-[10px] text-amber-200/80 mb-1">Description *</label>
              <input
                type="text"
                required
                minLength={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Complete transaction details..."
                className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
            </div>
            <div>
              <label className="block text-[10px] text-amber-200/80 mb-1">Mode</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as 'Cash' | 'Bank')}
                className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              >
                <option value="Cash">Cash</option>
                <option value="Bank">Bank</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-amber-200/80 mb-1">Amount (₹) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-1.5 bg-black/50 border border-amber-800/50 rounded-lg text-amber-100"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="px-3 py-1.5 rounded-lg bg-black/45 border border-amber-700/50 text-amber-200 font-bold inline-flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-amber-300" />
              <span>
                {attachmentFile
                  ? attachmentFile.fileName
                  : entryType === 'income'
                  ? 'Attach Receipt (JPG/PNG/PDF)'
                  : 'Attach Bill / Voucher (JPG/PNG/PDF)'}
              </span>
              <input
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleSelectAttachment(e.target.files?.[0] || null)}
              />
            </label>

            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl cursor-pointer inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Record {entryType === 'income' ? 'Income' : 'Expense'} Entry</span>
            </button>
          </div>
        </form>
      </div>

      {/* Ledger Entries Statement */}
      <div className="space-y-2">
        <h4 className="font-bold text-amber-300">
          Monthly Income &amp; Expenditure Ledger ({ledger?.entries.length || 0} entries)
        </h4>
        {(ledger?.entries || []).length === 0 ? (
          <div className="p-5 bg-black/25 rounded-xl border border-amber-900/40 text-amber-300/75 text-center">
            No itemized income or expense entries recorded for this committee &amp; month yet.
          </div>
        ) : (
          (ledger?.entries || []).map((row) => (
            <div
              key={row.entry_id}
              className="bg-black/35 p-3 rounded-xl border border-amber-900/40 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-amber-300">{row.entry_id}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      row.entry_type === 'income'
                        ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40'
                        : 'bg-red-950/60 text-red-300 border border-red-500/40'
                    }`}
                  >
                    {row.entry_type} · {row.payment_mode}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      row.approval_status === 'Approved'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : row.approval_status === 'Rejected / Correction Required'
                        ? 'bg-red-500/20 text-red-300 border-red-500/40'
                        : 'bg-amber-500/20 text-amber-200 border-amber-500/40'
                    }`}
                  >
                    {row.approval_status}
                  </span>
                </div>
                <div className="text-amber-100 font-semibold">
                  {row.entry_date} · No: <span className="font-mono">{row.voucher_or_receipt_no}</span> ·{' '}
                  {row.category_or_source} — {row.description}
                </div>
                {row.review_remarks && (
                  <div className="text-[11px] text-amber-300/80">Admin Note: {row.review_remarks}</div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`font-black text-sm tabular-nums ${
                    row.entry_type === 'income' ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {row.entry_type === 'income' ? '+' : '-'}₹{row.amount.toFixed(2)}
                </span>
                {row.attachment_doc_id && (
                  <button
                    type="button"
                    onClick={() => handlePreviewAttachment(row.attachment_doc_id)}
                    className="px-2 py-1 rounded bg-sky-600/25 border border-sky-500/40 text-sky-200 text-[10px] font-bold cursor-pointer inline-flex items-center gap-1"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Receipt/Bill</span>
                  </button>
                )}
                {isMainAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setDecisionTarget(row);
                        setDecisionRemarks('');
                      }}
                      className="px-2.5 py-1 rounded bg-emerald-600/25 border border-emerald-500/50 text-emerald-200 text-[10px] font-bold cursor-pointer inline-flex items-center gap-1"
                    >
                      <ShieldCheck className="w-3 h-3" />
                      <span>Approve / Reject</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMainAdminDeleteEntry(row.entry_id)}
                      className="p-1.5 rounded bg-red-950/60 border border-red-500/40 text-red-200 cursor-pointer"
                      title="Super Main Admin Delete"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Attachment Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="bg-[#241208] border-2 border-amber-500/60 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-amber-900/50 flex items-center justify-between">
              <div className="font-black text-amber-300">{previewDoc.file_name}</div>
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

      {/* Super Main Admin Financial Approval / Rejection Modal */}
      {decisionTarget && isMainAdmin && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#241208] border-2 border-emerald-500/60 rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl">
            <h4 className="font-black text-emerald-300 text-sm">
              Super Main Admin Financial Verification — {decisionTarget.entry_id} (₹{decisionTarget.amount.toFixed(2)})
            </h4>
            <textarea
              rows={3}
              value={decisionRemarks}
              onChange={(e) => setDecisionRemarks(e.target.value)}
              placeholder="Verification note or rejection/correction reason..."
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
                <span>Approve Entry</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
