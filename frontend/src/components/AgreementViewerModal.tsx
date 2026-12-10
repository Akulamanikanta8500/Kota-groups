import React, { useState } from 'react';
import { PartnerAgreement } from '../types';
import { useApp } from '../context/AppContext';
import {
  Printer,
  MessageCircle,
  Mail,
  X,
  CheckCircle,
  ShieldCheck,
  Copy,
  Check,
  Send,
  FileCheck,
  Lock,
  Unlock,
  Download,
  History,
  AlertCircle
} from 'lucide-react';

interface AgreementViewerModalProps {
  agreement: PartnerAgreement | null;
  onClose: () => void;
  onUpdateStatus?: (agreementId: string, status: PartnerAgreement['status']) => void;
  onOpenAdmin?: () => void;
}

export const AgreementViewerModal: React.FC<AgreementViewerModalProps> = ({
  agreement,
  onClose,
  onUpdateStatus,
  onOpenAdmin
}) => {
  const {
    agreements,
    isAdminLoggedIn,
    submitSecondPartyDetails,
    finalApproveAgreement,
    recordAgreementChannelEvent
  } = useApp();

  const liveAgreement = agreement
    ? agreements.find((a) => a.id === agreement.id || a.agreementNo === agreement.agreementNo) ||
      agreement
    : null;

  const [copiedLink, setCopiedLink] = useState(false);
  const [candidateDeclaration, setCandidateDeclaration] = useState(false);
  const [spFullName, setSpFullName] = useState('');
  const [spGuardianName, setSpGuardianName] = useState('');
  const [spOrgName, setSpOrgName] = useState('');
  const [spMobile, setSpMobile] = useState('');
  const [spEmail, setSpEmail] = useState('');
  const [spAddress, setSpAddress] = useState('');
  const [spIdNumber, setSpIdNumber] = useState('');
  const [spSignature, setSpSignature] = useState('');
  const [isAccepting, setIsAccepting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [showAuditLog, setShowAuditLog] = useState(false);

  if (!liveAgreement) return null;

  const isUnlocked =
    liveAgreement.status === 'Final Approved' || liveAgreement.status === 'Completed';
  const hasSecondParty = Boolean(liveAgreement.secondPartyDetails);

  const showNotice = (msg: string) => {
    setNoticeMsg(msg);
    setTimeout(() => setNoticeMsg(null), 4000);
  };

  const handlePrint = () => {
    if (!isUnlocked) {
      setFormError(
        'Print and PDF Export are locked until Second Party details are submitted and Main Admin grants Final Approval.'
      );
      return;
    }
    if (!isAdminLoggedIn) {
      setFormError(
        'Direct Print is restricted to authenticated Super Main Admin. Use Official Certificate Download.'
      );
      return;
    }
    recordAgreementChannelEvent(liveAgreement.id, 'Official PDF / Print Executed');
    window.print();
  };

  const handleDownloadCertificate = () => {
    if (!isUnlocked) {
      setFormError(
        'Official Agreement Download is locked until Final Admin Approval is granted.'
      );
      return;
    }
    const htmlDoc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Official Agreement - ${liveAgreement.agreementNo}</title>
<style>
  body { font-family: Arial, sans-serif; color: #022c22; margin: 36px; line-height: 1.6; }
  .header { text-align: center; border-bottom: 3px solid #064e3b; padding-bottom: 16px; margin-bottom: 24px; }
  .meta { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; background: #ecfdf5; padding: 14px; border: 1px solid #047857; margin-bottom: 20px; }
  .content { white-space: pre-line; background: #fff; padding: 18px; border: 1px solid #cbd5e1; margin-bottom: 24px; }
  .box { background: #f8fafc; border: 1px solid #94a3b8; padding: 14px; margin-bottom: 20px; }
  .badge { display: inline-block; background: #064e3b; color: #fbbf24; padding: 4px 10px; font-weight: bold; border-radius: 4px; }
</style>
</head>
<body>
  <div class="header">
    <div class="badge">KOTA GROUP INDIA · FINAL APPROVED AGREEMENT</div>
    <h1>${liveAgreement.companyName}</h1>
    <p>In Association with KOTA GROUP INDIA (Partnership Firm Registration No. 29/2017) &amp; KECT</p>
  </div>
  <div class="meta">
    <div><strong>Agreement No:</strong> ${liveAgreement.agreementNo}</div>
    <div><strong>Assigned ID:</strong> ${liveAgreement.partnerId}</div>
    <div><strong>Category:</strong> ${liveAgreement.categoryLabel}</div>
    <div><strong>Jurisdiction:</strong> ${liveAgreement.geographicalArea}</div>
    <div><strong>Generated Date:</strong> ${liveAgreement.generatedDate}</div>
    <div><strong>Final Approved At:</strong> ${liveAgreement.finalApprovedAt || 'Verified'}</div>
  </div>
  <div class="content">${liveAgreement.templateContent}</div>
  ${
    liveAgreement.secondPartyDetails
      ? `<div class="box">
          <h3>Second Party Executed Details</h3>
          <p><strong>Full Name:</strong> ${liveAgreement.secondPartyDetails.fullName}</p>
          <p><strong>Father/Mother Name:</strong> ${liveAgreement.secondPartyDetails.fatherOrMotherName}</p>
          <p><strong>Organization:</strong> ${liveAgreement.secondPartyDetails.organizationName}</p>
          <p><strong>Mobile:</strong> ${liveAgreement.secondPartyDetails.mobile} | <strong>Email:</strong> ${liveAgreement.secondPartyDetails.email}</p>
          <p><strong>Address:</strong> ${liveAgreement.secondPartyDetails.address}</p>
          <p><strong>ID Proof Reference:</strong> ${liveAgreement.secondPartyDetails.idProofNumber}</p>
          <p><strong>Digital Signature:</strong> ${liveAgreement.secondPartyDetails.signatureName} (${liveAgreement.secondPartyDetails.submittedAt})</p>
        </div>`
      : ''
  }
  <p><strong>Authenticated By:</strong> ${liveAgreement.finalApprovedBy || 'Main Admin, KOTA GROUP INDIA'}</p>
</body>
</html>`;
    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${liveAgreement.agreementNo}-Verified-Agreement.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    recordAgreementChannelEvent(liveAgreement.id, 'Downloaded Verified Official Agreement File');
    showNotice('Verified Official Agreement downloaded.');
  };

  const secureLink = `${window.location.origin}/#agreement-${liveAgreement.agreementNo}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(secureLink);
    setCopiedLink(true);
    recordAgreementChannelEvent(liveAgreement.id, 'Agreement Secure Link Copied', 'link');
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleSecondPartySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const finalName = spFullName.trim() || liveAgreement.partnerName;
    const finalMobile = spMobile.trim() || liveAgreement.applicantMobile;
    const finalEmail = spEmail.trim() || liveAgreement.applicantEmail;
    const finalOrg = spOrgName.trim() || liveAgreement.companyName;

    if (!spGuardianName.trim() || !spAddress.trim() || !spIdNumber.trim()) {
      setFormError(
        'Please enter Father/Mother Name, Complete Address, and Government ID Proof Reference Number.'
      );
      return;
    }
    if (!candidateDeclaration) {
      setFormError('Please check the legal declaration box confirming all agreement terms.');
      return;
    }
    if (!spSignature.trim()) {
      setFormError('Please type your Full Name as binding Digital Signature.');
      return;
    }

    setIsAccepting(true);
    setTimeout(() => {
      submitSecondPartyDetails(liveAgreement.id, {
        fullName: finalName,
        fatherOrMotherName: spGuardianName.trim(),
        organizationName: finalOrg,
        mobile: finalMobile,
        email: finalEmail,
        address: spAddress.trim(),
        idProofNumber: spIdNumber.trim(),
        signatureName: spSignature.trim(),
        submittedAt: new Date().toISOString()
      });
      setIsAccepting(false);
      showNotice(
        'Second Party section completed! Forwarded to Main Admin for Final Approval to unlock PDF download.'
      );
    }, 250);
  };

  const handleFinalApprove = () => {
    setFormError(null);
    finalApproveAgreement(liveAgreement.id);
    showNotice('Final Admin Approval granted! Printing and Download are now unlocked.');
  };

  const whatsappMessage = encodeURIComponent(
    `Dear ${liveAgreement.partnerName},\n\nCongratulations! Your registration with KOTA GROUP INDIA (${liveAgreement.categoryLabel}) has reached Official Agreement stage.\n\nAssigned ID: ${liveAgreement.partnerId}\nAgreement Number: ${liveAgreement.agreementNo}\nCircle / Jurisdiction: ${liveAgreement.geographicalArea}\nSecure Link: ${secureLink}\n\nPlease open the Agreement link in KOTA GROUP INDIA App to complete your Second Party section.\n\nRegards,\nMain Admin, KOTA GROUP INDIA`
  );
  const hasUnmaskedWhatsapp = Boolean(
    liveAgreement.applicantWhatsapp &&
      !/[X*]/i.test(liveAgreement.applicantWhatsapp) &&
      liveAgreement.applicantWhatsapp.replace(/\D/g, '').length >= 10
  );
  const whatsappUrl = `https://wa.me/${
    hasUnmaskedWhatsapp && liveAgreement.applicantWhatsapp
      ? liveAgreement.applicantWhatsapp.replace(/\D/g, '')
      : ''
  }?text=${whatsappMessage}`;

  const emailSubject = encodeURIComponent(
    `Official Partner Agreement - ${liveAgreement.agreementNo} | KOTA GROUP INDIA`
  );
  const emailBody = encodeURIComponent(
    `Dear ${liveAgreement.partnerName},\n\nYour application with KOTA GROUP INDIA has received Stage-1 Approval.\n\nAgreement Ref: ${liveAgreement.agreementNo}\nAssigned ID: ${liveAgreement.partnerId}\nJurisdiction: ${liveAgreement.geographicalArea}\nOpen Agreement Link: ${secureLink}\n\nNote: Copy/Print/PDF remain locked until Second Party submission and Final Admin Approval.\n\nSincerely,\nMain Admin, KOTA GROUP INDIA`
  );
  const hasUnmaskedEmail = Boolean(
    liveAgreement.applicantEmail && !liveAgreement.applicantEmail.includes('*')
  );
  const emailUrl = `mailto:${hasUnmaskedEmail ? liveAgreement.applicantEmail : ''}?subject=${emailSubject}&body=${emailBody}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden my-4 max-h-[94vh] flex flex-col">
        {/* Header toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3.5 bg-[#022c22] text-white shrink-0 border-b-2 border-[#fbbf24]">
          <div className="flex items-center gap-3 min-w-0">
            <ShieldCheck className="w-6 h-6 text-[#fbbf24] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black truncate">
                Two-Stage Official Agreement
              </h3>
              <p className="text-[11px] text-[#fde68a] font-mono truncate">
                {liveAgreement.agreementNo} · ID: {liveAgreement.partnerId}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold bg-[#064e3b] hover:bg-[#047857] text-[#fbbf24] rounded-lg border border-[#fbbf24]/40 cursor-pointer"
              title="Copy secure agreement link"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              disabled={!isUnlocked}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-lg border transition ${
                isUnlocked
                  ? 'bg-[#fbbf24] text-[#022c22] border-[#fde68a] cursor-pointer hover:brightness-105'
                  : 'bg-emerald-950/60 text-emerald-400/50 border-emerald-800 cursor-not-allowed'
              }`}
              title={
                isUnlocked
                  ? 'Print or Save as PDF'
                  : 'Locked until Final Admin Approval'
              }
            >
              {isUnlocked ? <Printer className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{isUnlocked ? 'Print / PDF' : 'PDF Locked'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCertificate}
              disabled={!isUnlocked}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-lg border transition ${
                isUnlocked
                  ? 'bg-emerald-600 text-white border-emerald-400 cursor-pointer hover:bg-emerald-500'
                  : 'bg-emerald-950/60 text-emerald-400/50 border-emerald-800 cursor-not-allowed'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download</span>
            </button>

            {hasUnmaskedWhatsapp && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  recordAgreementChannelEvent(
                    liveAgreement.id,
                    'Shared Agreement via WhatsApp Intent',
                    'whatsapp'
                  )
                }
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>
            )}

            {hasUnmaskedEmail && (
              <a
                href={emailUrl}
                onClick={() =>
                  recordAgreementChannelEvent(
                    liveAgreement.id,
                    'Dispatched Agreement via Email Client',
                    'email'
                  )
                }
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-lg"
              >
                <Mail className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Email</span>
              </a>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-emerald-200 hover:text-white rounded-lg hover:bg-[#064e3b] cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status & Stage Security Bar */}
        <div className="px-4 sm:px-6 py-2.5 bg-emerald-50 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-600 font-semibold">Workflow Stage:</span>
            <span
              className={`font-black uppercase px-2.5 py-0.5 rounded-full border text-[11px] ${
                isUnlocked
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                  : 'bg-amber-100 text-amber-900 border-amber-400'
              }`}
            >
              {liveAgreement.status}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 text-[#fbbf24] font-bold text-[10px]">
              <Lock className="w-3 h-3" />
              <span>Original Terms Read-Only Locked</span>
            </span>
            {!isUnlocked ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300 font-bold text-[10px]">
                <Lock className="w-3 h-3" />
                <span>Copy / Print / PDF Locked Until Final Approval</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[10px]">
                <Unlock className="w-3 h-3" />
                <span>PDF &amp; Print Unlocked</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowAuditLog(!showAuditLog)}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#064e3b] hover:underline cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>Access Logs ({liveAgreement.accessLogs?.length || 0})</span>
          </button>
        </div>

        {noticeMsg && (
          <div className="px-4 py-2 bg-emerald-700 text-white text-xs font-bold text-center">
            {noticeMsg}
          </div>
        )}
        {formError && (
          <div className="px-4 py-2 bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {showAuditLog && (
          <div className="px-4 sm:px-6 py-3 bg-slate-900 text-emerald-100 text-[11px] max-h-36 overflow-y-auto border-b border-slate-700 space-y-1 shrink-0">
            <div className="font-bold text-[#fbbf24] uppercase tracking-wider text-[10px]">
              Agreement Verification &amp; Delivery Audit Trail
            </div>
            {(liveAgreement.accessLogs || []).map((log, i) => (
              <div key={i} className="flex flex-wrap justify-between gap-2 border-b border-slate-800 pb-1">
                <span>
                  <strong className="text-white">{log.event}</strong> — {log.actor}
                </span>
                <span className="font-mono text-slate-400">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Agreement Document Body */}
        <div
          id="printable-agreement"
          onCopy={(e) => {
            if (!isUnlocked) {
              e.preventDefault();
              setFormError(
                'Document copy is disabled until Second Party submission and Final Admin Approval are complete.'
              );
            }
          }}
          onContextMenu={(e) => {
            if (!isUnlocked) e.preventDefault();
          }}
          className={`p-4 sm:p-8 overflow-y-auto flex-1 bg-slate-100 ${
            isUnlocked ? 'agreement-print-unlocked' : 'agreement-protected'
          }`}
        >
          <div className="max-w-3xl mx-auto bg-white p-6 sm:p-10 border-2 border-[#064e3b] rounded-xl shadow-sm space-y-6 relative">
            {/* Watermark on Locked State */}
            {!isUnlocked && (
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-[11px] text-amber-900 font-bold text-center">
                DRAFT SECURITY MODE: Copy, Print &amp; PDF Download are disabled pending Second Party completion and Final Admin Approval.
              </div>
            )}

            {/* Header Crest */}
            <div className="text-center border-b-2 border-[#064e3b] pb-5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3 rounded-2xl overflow-hidden border-2 border-[#fbbf24] shadow bg-[#064e3b] flex items-center justify-center">
                <img
                  src="./assets/aistudio/kg_log_5b02f426.jpeg"
                  alt="KOTA GROUP INDIA Official Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="inline-block px-3 py-1 bg-[#022c22] text-[#fbbf24] text-[10px] font-black tracking-widest uppercase rounded mb-2">
                STAGE-1 LOCKED OFFICIAL CHARTER &amp; AGREEMENT
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#022c22] font-display uppercase">
                {liveAgreement.companyName}
              </h1>
              <p className="text-xs text-slate-600 mt-1 uppercase tracking-wider font-bold">
                KOTA GROUP INDIA (Partnership Firm Registration No. 29/2017) · Democratic Management &amp; Welfare System
              </p>
            </div>

            {/* Certificate Meta Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs">
              <div>
                <span className="text-slate-500 block text-[11px]">Agreement No</span>
                <span className="font-bold text-slate-900 font-mono">
                  {liveAgreement.agreementNo}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Assigned ID</span>
                <span className="font-bold text-[#064e3b] font-mono">
                  {liveAgreement.partnerId}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Category</span>
                <span className="font-bold text-slate-900">{liveAgreement.categoryLabel}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Jurisdiction / Circle</span>
                <span className="font-bold text-slate-900">{liveAgreement.geographicalArea}</span>
              </div>
            </div>

            {/* Stage 1 Read-Only Locked Content */}
            <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-300 text-slate-800 text-xs sm:text-sm leading-relaxed whitespace-pre-line font-sans">
              {liveAgreement.templateContent}
            </div>

            {/* Stage 2: Second Party Completed Readout OR Editable Applicant Form */}
            {hasSecondParty && liveAgreement.secondPartyDetails ? (
              <div className="p-5 rounded-xl bg-emerald-50 border-2 border-emerald-500 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
                  <span className="font-black text-emerald-950 text-sm flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>Stage 2: Applicant Second Party Executed Details</span>
                  </span>
                  <span className="text-[11px] font-mono text-emerald-800">
                    Signed: {new Date(liveAgreement.secondPartyDetails.submittedAt).toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-slate-800">
                  <p>
                    <strong>Second Party Name:</strong> {liveAgreement.secondPartyDetails.fullName}
                  </p>
                  <p>
                    <strong>Father&apos;s / Mother&apos;s Name:</strong>{' '}
                    {liveAgreement.secondPartyDetails.fatherOrMotherName}
                  </p>
                  <p>
                    <strong>Organization:</strong>{' '}
                    {liveAgreement.secondPartyDetails.organizationName}
                  </p>
                  <p>
                    <strong>ID Proof Reference:</strong>{' '}
                    {liveAgreement.secondPartyDetails.idProofNumber}
                  </p>
                  <p>
                    <strong>Mobile / Email:</strong> {liveAgreement.secondPartyDetails.mobile} ·{' '}
                    {liveAgreement.secondPartyDetails.email}
                  </p>
                  <p>
                    <strong>Digital Signature:</strong>{' '}
                    <span className="font-serif-title italic font-bold text-[#064e3b]">
                      {liveAgreement.secondPartyDetails.signatureName}
                    </span>
                  </p>
                </div>
                <p className="text-slate-700">
                  <strong>Address:</strong> {liveAgreement.secondPartyDetails.address}
                </p>

                {!isUnlocked && (
                  <div className="pt-3 border-t border-emerald-300 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[11px] font-bold text-amber-900">
                      Awaiting Main Admin Stage-2 Final Approval to unlock Print &amp; PDF Download.
                    </span>
                    {isAdminLoggedIn ? (
                      <button
                        type="button"
                        onClick={handleFinalApprove}
                        className="px-4 py-2 rounded-lg bg-[#022c22] hover:bg-[#064e3b] text-[#fbbf24] font-black text-xs flex items-center gap-1.5 cursor-pointer shadow"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Grant Final Admin Approval &amp; Unlock PDF</span>
                      </button>
                    ) : (
                      onOpenAdmin && (
                        <button
                          type="button"
                          onClick={onOpenAdmin}
                          className="px-4 py-2 rounded-lg bg-slate-900 text-[#fbbf24] font-bold text-xs cursor-pointer"
                        >
                          Login as Main Admin to Grant Final Approval
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            ) : (
              <form
                onSubmit={handleSecondPartySubmit}
                className="p-5 rounded-xl border-2 border-dashed border-[#047857] bg-emerald-50/70 text-xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 pb-2">
                  <span className="font-black text-[#022c22] text-sm flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-[#047857]" />
                    <span>Stage 2: Editable Applicant Second Party Section</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px]">
                    Applicant Action Required
                  </span>
                </div>

                <p className="text-slate-700 leading-relaxed">
                  While the First Party &amp; Original Agreement clauses above are read-only locked, fill out your verified Second Party details and digital signature below to advance toward Final Admin Approval.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Applicant Full Legal Name
                    </label>
                    <input
                      type="text"
                      value={spFullName || liveAgreement.partnerName}
                      onChange={(e) => setSpFullName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Father&apos;s / Mother&apos;s Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={spGuardianName}
                      onChange={(e) => setSpGuardianName(e.target.value)}
                      placeholder="Guardian / Parent legal name"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Organization / NGO Name
                    </label>
                    <input
                      type="text"
                      value={spOrgName || liveAgreement.companyName}
                      onChange={(e) => setSpOrgName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      ID Proof Number (Aadhaar / PAN / Reg No.) *
                    </label>
                    <input
                      type="text"
                      required
                      value={spIdNumber}
                      onChange={(e) => setSpIdNumber(e.target.value)}
                      placeholder="e.g. AADHAAR-XXXX or PAN"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Mobile Number</label>
                    <input
                      type="tel"
                      value={spMobile || liveAgreement.applicantMobile}
                      onChange={(e) => setSpMobile(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={spEmail || liveAgreement.applicantEmail}
                      onChange={(e) => setSpEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Permanent / Office Address *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={spAddress}
                    onChange={(e) => setSpAddress(e.target.value)}
                    placeholder="House No, Street, Mandal/Taluka, District, State, PIN"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                  />
                </div>

                <label className="flex items-start gap-2 cursor-pointer text-slate-800 font-semibold">
                  <input
                    type="checkbox"
                    checked={candidateDeclaration}
                    onChange={(e) => setCandidateDeclaration(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    I confirm that the original KOTA GROUP INDIA terms above remain intact and I accept all contractual obligations as the authorized Second Party signatory.
                  </span>
                </label>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    required
                    value={spSignature}
                    onChange={(e) => setSpSignature(e.target.value)}
                    placeholder="Type Full Legal Name as Digital Signature..."
                    className="flex-1 px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900"
                  />
                  <button
                    type="submit"
                    disabled={isAccepting}
                    className="px-5 py-2.5 bg-[#064e3b] hover:bg-[#047857] text-[#fbbf24] font-black rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {isAccepting ? 'Submitting...' : 'Submit Second Party Details'}
                    </span>
                  </button>
                </div>

                {onUpdateStatus && isAdminLoggedIn && (
                  <div className="pt-2 border-t border-emerald-200 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleFinalApprove}
                      className="px-3.5 py-1.5 rounded-lg bg-[#022c22] text-[#fbbf24] font-bold text-[11px] cursor-pointer"
                    >
                      Admin Override: Grant Final Approval Now
                    </button>
                  </div>
                )}
              </form>
            )}

            {/* Official Final Seal Banner */}
            {isUnlocked && (
              <div className="p-4 rounded-xl bg-[#022c22] text-white border-2 border-[#fbbf24] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <CheckCircle className="w-5 h-5 text-[#fbbf24] shrink-0" />
                  <div>
                    <p className="font-black text-[#fbbf24]">
                      FINAL ADMIN APPROVAL COMPLETED — AGREEMENT RECORDED
                    </p>
                    <p className="text-emerald-200 text-[11px]">
                      Authorized by {liveAgreement.finalApprovedBy || 'Main Admin'} · Print &amp; PDF Download Unlocked
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-[#fde68a]">
                  {liveAgreement.finalApprovedAt
                    ? new Date(liveAgreement.finalApprovedAt).toLocaleDateString()
                    : liveAgreement.generatedDate}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
