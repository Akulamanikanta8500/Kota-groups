import React, { useEffect, useState } from 'react';
import { Download, Printer, ShieldCheck, Lock, Award, FileText, AlertTriangle, QrCode } from 'lucide-react';
import { KectUnifiedApplication } from '../../types/kectTypes';
import {
  downloadKectApprovalCertificatePdf,
  downloadKectOfficialCardPdf,
  downloadKectReceiptPdf,
  generateKectQrDataUrl,
  getOfficialCardTemplateMeta
} from '../../utils/kectCardPdf';

import { useKect } from './KectContext';

interface KectCardPreviewProps {
  application: KectUnifiedApplication;
}

export const KectCardPreview: React.FC<KectCardPreviewProps> = ({ application }) => {
  const { isMainAdminVerified } = useKect();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [showOfficialTemplateRef, setShowOfficialTemplateRef] = useState(false);

  const isApproved = application.status === 'Approved';
  const cardStatus = application.cardStatus || 'Active';
  const isRevokedOrSuspended = cardStatus === 'Suspended' || cardStatus === 'Revoked';

  const templateMeta = getOfficialCardTemplateMeta(application);
  const codOrId = application.codNumber || application.issuedCardNumber || application.applicationId;
  const verifyTarget =
    application.codNumber
      ? `${window.location.origin}/#kect-verify-${encodeURIComponent(application.codNumber)}`
      : application.verificationUrl || application.trackingLink;

  useEffect(() => {
    let active = true;
    generateKectQrDataUrl(verifyTarget)
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [verifyTarget]);

  const handleDownloadPdf = async (mode: 'receipt' | 'a4' | 'idcard' | 'cert') => {
    try {
      setStatusFeedback(null);
      if (mode === 'receipt') {
        await downloadKectReceiptPdf(application);
        setStatusFeedback('Application Receipt PDF downloaded.');
      } else if (mode === 'a4') {
        await downloadKectOfficialCardPdf(application, 'a4');
        setStatusFeedback('Printable A4 Official Card PDF downloaded.');
      } else if (mode === 'idcard') {
        await downloadKectOfficialCardPdf(application, 'idcard');
        setStatusFeedback('CR80 Standard ID Card Front & Back PDF downloaded.');
      } else if (mode === 'cert') {
        await downloadKectApprovalCertificatePdf(application);
        setStatusFeedback('Official Main Admin Approval Certificate PDF downloaded.');
      }
    } catch (err) {
      setStatusFeedback(err instanceof Error ? err.message : 'Unable to generate PDF.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Action Toolbar */}
      <div className="bg-[#351e13] p-4 rounded-xl border border-amber-900/50 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h4 className="text-sm sm:text-base font-bold text-amber-100">{templateMeta.title}</h4>
          <p className="text-xs text-amber-300/80 flex flex-wrap items-center gap-2">
            <span>
              App ID: <span className="font-mono font-bold text-amber-200">{application.applicationId}</span>
            </span>
            {application.codNumber && (
              <span>
                · COD: <span className="font-mono font-bold text-emerald-300">{application.codNumber}</span>
              </span>
            )}
            <span>
              · Status:{' '}
              <span className={`font-bold ${isApproved ? 'text-emerald-400' : 'text-amber-300'}`}>
                {application.status}
              </span>
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleDownloadPdf('receipt')}
            className="min-h-[40px] px-3 py-2 bg-black/50 border border-amber-500/40 hover:bg-white/5 text-amber-200 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Download Receipt PDF</span>
          </button>

          {isApproved ? (
            <>
              <button
                type="button"
                onClick={() => handleDownloadPdf('a4')}
                className="min-h-[40px] px-3 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Card PDF (A4)</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadPdf('idcard')}
                className="min-h-[40px] px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CR80 ID Card PDF</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadPdf('cert')}
                className="min-h-[40px] px-3 py-2 bg-amber-900/70 border border-amber-400/50 hover:bg-amber-800 text-amber-100 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Approval Certificate</span>
              </button>
              <button
                type="button"
                onClick={() => setShowOfficialTemplateRef(!showOfficialTemplateRef)}
                className="min-h-[40px] px-3 py-2 bg-black/50 border border-amber-500/40 hover:bg-white/5 text-amber-200 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>{showOfficialTemplateRef ? 'Hide Master Template' : 'Official Master Template'}</span>
              </button>
              {isMainAdminVerified && !isRevokedOrSuspended && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[40px] px-3 py-2 bg-black/50 border border-amber-500/40 hover:bg-white/5 text-amber-200 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Card</span>
                </button>
              )}
            </>
          ) : (
            <div className="px-3 py-2 bg-amber-950/60 border border-amber-500/40 rounded-xl text-xs text-amber-200 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Official ID/Welfare Card & COD unlock strictly after Main Admin Approval</span>
            </div>
          )}
        </div>
      </div>

      {statusFeedback && (
        <div className="bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs px-4 py-2.5 rounded-xl">
          {statusFeedback}
        </div>
      )}

      {isApproved && isRevokedOrSuspended && (
        <div className="bg-red-950/70 border-2 border-red-500/70 text-red-100 text-xs px-4 py-3 rounded-xl flex items-center gap-2.5">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
          <div>
            <strong>CARD {cardStatus.toUpperCase()} BY MAIN ADMIN:</strong> Verification currently reports{' '}
            <span className="font-mono font-bold">{codOrId}</span> as <strong>{cardStatus}</strong>. Contact KECT Central Secretariat.
          </div>
        </div>
      )}

      {isApproved && showOfficialTemplateRef && (
        <div className="bg-black/45 p-4 rounded-2xl border border-amber-600/40 space-y-2">
          <div className="flex items-center justify-between text-xs text-amber-200">
            <span className="font-bold">Official Uploaded Card Template Reference — {templateMeta.templateLabel}</span>
            <span className="font-mono text-[11px] text-amber-400">Issuing Authority: KECTINDIA</span>
          </div>
          <img
            src={templateMeta.templateImageUrl}
            alt={`${templateMeta.templateLabel} Official Template`}
            className="w-full max-w-2xl mx-auto rounded-xl border border-amber-500/40 object-contain"
          />
        </div>
      )}

      {/* Card Visual: Issued ONLY when Approved */}
      {!isApproved ? (
        <div className="bg-[#241208] border border-amber-700/50 rounded-2xl p-6 text-center space-y-2">
          <Lock className="w-8 h-8 text-amber-400 mx-auto" />
          <h5 className="text-sm font-bold text-amber-100">
            Official Card & COD Generation Locked Until Main Admin Approval
          </h5>
          <p className="text-xs text-amber-200/80 max-w-xl mx-auto">
            Your application (<span className="font-mono text-amber-300">{application.applicationId}</span>) is currently{' '}
            <strong className="text-amber-300">{application.status}</strong>. You may download your Acknowledgement
            Receipt above now. Once Main Admin approves your record, your unique COD Number and Official{' '}
            <strong>{templateMeta.templateLabel}</strong> (Front & Back + PDFs) will generate automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* FRONT OF CARD (Styled directly after the 6 Official KECT Card Templates) */}
          <div className="bg-slate-50 rounded-2xl border-2 border-stone-800 shadow-2xl overflow-hidden text-stone-900 flex flex-col justify-between min-h-[380px]">
            {/* Top Colored Trust Banner */}
            <div
              className="px-4 py-3 text-white flex items-center justify-between gap-2"
              style={{ backgroundColor: templateMeta.primaryHex }}
            >
              <div>
                <h4 className="text-xs sm:text-sm font-black tracking-wide leading-tight">
                  KOTA EDUCATION AND CHARITABLE TRUST
                </h4>
                <p className="text-[10px] opacity-90 font-semibold">
                  Purpose of charity service only · Regd. No: 176/2008
                </p>
              </div>
              <img
                src="/assets/aistudio/kect_logo_dcfa81a4.jpeg"
                alt="KECT Seal"
                className="w-10 h-10 rounded-full border-2 border-white bg-white object-cover shrink-0"
              />
            </div>

            {/* Card Type Headline */}
            <div className="text-center pt-2 px-3 flex items-center justify-between border-b border-stone-200 pb-1.5">
              <span className="text-[10px] font-mono font-bold text-stone-600">
                COD: {codOrId}
              </span>
              <span
                className="text-xs font-black tracking-wider uppercase"
                style={{ color: application.type === 'welfare_card' ? '#0e7490' : '#b91c1c' }}
              >
                {application.type === 'welfare_card' ? 'WELFARE CARD' : 'IDENTITY CARD'}
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                  cardStatus === 'Active'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {cardStatus.toUpperCase()}
              </span>
            </div>

            {/* Photo & Core Candidate Fields */}
            <div className="p-4 flex flex-col items-center space-y-2.5 flex-1">
              <img
                src={application.photoUrl || '/assets/tiles/founder_kota_narasimha_murthy.jpg'}
                alt={application.fullName}
                className={`${
                  application.type === 'welfare_card'
                    ? 'w-24 h-24 rounded-full border-[3px] border-amber-500'
                    : 'w-24 h-28 rounded-lg border-2 border-stone-700'
                } object-cover bg-white shadow`}
              />

              <div className="w-full space-y-1 text-xs">
                <div className="flex justify-between gap-2 border-b border-stone-200 pb-0.5">
                  <span className="font-bold text-stone-600">Name:</span>
                  <span className="font-black text-stone-950 text-right truncate">{application.fullName}</span>
                </div>
                <div className="flex justify-between gap-2 border-b border-stone-200 pb-0.5">
                  <span className="font-bold text-stone-600">Designation:</span>
                  <span className="font-semibold text-stone-900 text-right truncate">
                    {application.skillName || application.committeeDesignation || 'Welfare Cardholder'}
                  </span>
                </div>
                <div className="flex justify-between gap-2 border-b border-stone-200 pb-0.5">
                  <span className="font-bold text-stone-600">KECT Card / COD No:</span>
                  <span className="font-mono font-bold text-stone-900 text-right truncate">{codOrId}</span>
                </div>
                <div className="flex justify-between gap-2 border-b border-stone-200 pb-0.5">
                  <span className="font-bold text-stone-600">Village / Mandal:</span>
                  <span className="text-stone-900 text-right truncate">
                    {application.village}, {application.mandal}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-bold text-stone-600">District / State:</span>
                  <span className="text-stone-900 text-right truncate">
                    {application.district}, {application.state}
                  </span>
                </div>
              </div>
            </div>

            {/* Signatory & Official Footer Strip */}
            <div className="px-4 pb-2 flex items-end justify-between text-[10px]">
              <div>
                <div className="font-bold text-stone-800">G.E.J. SANTHI PRIYA</div>
                <div className="text-stone-600">Managing Trustee · KECT</div>
              </div>
              <div className="text-right">
                <div className="italic font-serif font-bold text-stone-900">Sri Kota Narasimha Murthy</div>
                <div className="text-stone-600 font-semibold border-t border-stone-400 pt-0.5">Authorized Signature</div>
              </div>
            </div>

            <div
              className="px-4 py-1.5 text-center text-white text-xs font-black tracking-wide"
              style={{ backgroundColor: templateMeta.primaryHex }}
            >
              {templateMeta.footerPillText}
            </div>
          </div>

          {/* BACK OF CARD */}
          <div className="bg-slate-50 rounded-2xl border-2 border-stone-800 shadow-2xl overflow-hidden text-stone-900 flex flex-col justify-between min-h-[380px]">
            <div
              className="px-4 py-2.5 text-white flex items-center justify-between text-xs"
              style={{ backgroundColor: templateMeta.primaryHex }}
            >
              <span className="font-bold">KOTA EDUCATION AND CHARITABLE TRUST</span>
              <span className="font-mono text-[10px]">VALID TILL {application.validTill}</span>
            </div>

            <div className="p-4 space-y-2.5 text-xs flex-1">
              <div className="grid grid-cols-1 gap-1.5 bg-white p-3 rounded-xl border border-stone-200">
                <div className="flex justify-between gap-2">
                  <span className="font-bold text-stone-600">Father's / Husband's Name:</span>
                  <span className="text-stone-900 font-semibold">{application.fatherOrHusbandName || '—'}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-bold text-stone-600">Date of Birth:</span>
                  <span className="text-stone-900">{application.dob || '—'}</span>
                </div>
                {application.type === 'welfare_card' && (
                  <>
                    <div className="flex justify-between gap-2">
                      <span className="font-bold text-stone-600">Occupation:</span>
                      <span className="text-stone-900 font-semibold">{application.occupation || '—'}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="font-bold text-stone-600">Annual Income:</span>
                      <span className="text-stone-900">
                        {application.annualFamilyIncome ? `Rs. ${application.annualFamilyIncome}` : '—'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="font-bold text-stone-600">Total Family / Dependents:</span>
                      <span className="text-stone-900 truncate max-w-[160px] text-right">
                        {application.familyDetails || '—'}
                      </span>
                    </div>
                  </>
                )}
                <div className="flex justify-between gap-2">
                  <span className="font-bold text-stone-600">Blood Group:</span>
                  <span className="font-bold text-red-700">{application.bloodGroup || 'O+ (Self-Declared)'}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-bold text-stone-600">App / Card Ref:</span>
                  <span className="font-mono text-stone-800">
                    {application.applicationId} / {application.issuedCardNumber || '—'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-bold text-stone-600">Date of Issue:</span>
                  <span className="font-semibold text-emerald-700">
                    {(application.approvedAt || application.submittedAt).slice(0, 10)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="font-bold text-stone-600">Issuing Authority:</span>
                  <span className="font-bold text-stone-900">KECTINDIA (Main Admin)</span>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-[11px] text-stone-700 leading-snug">
                <strong>Central HQ:</strong> D.No. 13-322/3, Above Union Bank of India, Arilova, Visakhapatnam - 530040.
                Helpline: 0891-2709755 / +91 8247214979 · info@kectindia.com
                {application.type === 'welfare_card' && ' · Validity: 5 Years from Date of Issue.'}
              </div>
            </div>

            {/* QR Verification Block */}
            <div className="px-4 pb-3 flex items-center justify-between gap-3">
              <div className="text-[11px] text-stone-700 space-y-0.5">
                <div className="font-bold text-stone-900 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>COD QR Verification</span>
                </div>
                <p>Scan QR to verify COD status ({cardStatus}) publicly. No Aadhaar or private contact exposed.</p>
                <div className="font-mono text-[10px] text-stone-500">{codOrId}</div>
              </div>
              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt="COD Verification QR"
                  className="w-20 h-20 rounded-lg border border-stone-300 bg-white p-1 shrink-0"
                />
              )}
            </div>

            <div
              className="px-4 py-1.5 text-center text-white text-xs font-bold flex items-center justify-between"
              style={{ backgroundColor: templateMeta.primaryHex }}
            >
              <span>KECT INDIA</span>
              <span>www.kectindia.com</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
