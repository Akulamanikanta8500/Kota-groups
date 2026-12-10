import React from 'react';
import { ShieldCheck, Lock, Camera, Trash2, FileCheck2, X } from 'lucide-react';

interface KectPrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  contextTitle: string;
}

export const KectPrivacyPolicyModal: React.FC<KectPrivacyPolicyModalProps> = ({
  isOpen,
  onClose,
  contextTitle
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#241208] border border-amber-500/50 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col text-amber-50 shadow-2xl overflow-hidden">
        <div className="bg-[#1c0d07] px-5 py-3.5 border-b border-amber-900/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm sm:text-base font-bold text-amber-100">
              KECT INDIA Privacy Policy – {contextTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-black/40 text-amber-300 hover:text-white"
            aria-label="Close Privacy Policy"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm text-amber-100/90 leading-relaxed">
          <section className="space-y-1.5">
            <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
              <FileCheck2 className="w-4 h-4" />
              1. Personal Data Collection & Authorised Purpose
            </h4>
            <p className="text-xs text-amber-200/80">
              KOTA EDUCATION AND CHARITABLE TRUST (KECT INDIA, Regd. No. 176/2008) collects your applicant details,
              residential and geographical constituency details, photograph, and supporting verification documents
              solely for verifying eligibility, allocating training or welfare benefits, sending official status alerts
              via WhatsApp/Email/SMS, and issuing official identity or welfare cards upon Main Admin approval.
            </p>
          </section>

          <section className="space-y-1.5">
            <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
              <Lock className="w-4 h-4" />
              2. Secure Storage & Zero Public Exposure
            </h4>
            <p className="text-xs text-amber-200/80">
              All uploaded documents (Aadhaar/Identity proofs, Address proofs, Educational certificates, and supporting
              scans) are stored inside KECT INDIA’s protected application database and encrypted document vault. Private
              identity documents are never published on open web directories or exposed via public URLs. Only
              authorized Administrators within your jurisdiction and Main Admin Secretariat can inspect verification files.
            </p>
          </section>

          <section className="space-y-1.5">
            <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
              <Camera className="w-4 h-4" />
              3. Camera & Device File Access Permission
            </h4>
            <p className="text-xs text-amber-200/80">
              Camera permission is requested strictly when you choose the Live Camera Capture action to take your
              applicant portrait. File storage permission applies only to the PDF, JPG, or PNG files you explicitly select
              to upload. Video streams stop immediately after capturing your photo.
            </p>
          </section>

          <section className="space-y-1.5">
            <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
              <Trash2 className="w-4 h-4" />
              4. Data Retention, QR Verification & Deletion Procedures
            </h4>
            <p className="text-xs text-amber-200/80">
              Approved records are retained for statutory trust compliance and QR verification. QR verification displays
              only your name, registration/card number, approved wing/skill, and jurisdiction status—never raw Aadhaar
              numbers or uploaded files. Applicants may request data correction or deletion (for unapproved or withdrawn
              records) by contacting the Data Protection Desk at{' '}
              <span className="font-semibold text-amber-300">kotaeducation@gmail.com</span> or{' '}
              <span className="font-semibold text-amber-300">+91 8247214979</span>.
            </p>
          </section>
        </div>

        <div className="bg-[#1c0d07] px-5 py-3 border-t border-amber-900/60 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-xs"
          >
            Acknowledge & Return to Form
          </button>
        </div>
      </div>
    </div>
  );
};
