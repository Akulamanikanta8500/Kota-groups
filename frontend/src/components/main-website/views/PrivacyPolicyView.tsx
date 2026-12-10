import React, { useState } from 'react';
import { MainNavTab, TeamSubSection } from '../MainNavbar';
import { Shield, Lock, Camera, FileCheck, Phone, Mail, MapPin, ArrowLeft, MessageCircle } from 'lucide-react';
import { OFFICIAL_WHATSAPP_DISPLAY } from '../../../utils/whatsappHelper';
import { WhatsAppPrivacyModal } from '../../common/WhatsAppPrivacyModal';

interface PrivacyPolicyViewProps {
  onSelectTab: (tab: MainNavTab, options?: { teamSub?: TeamSubSection }) => void;
}

export const PrivacyPolicyView: React.FC<PrivacyPolicyViewProps> = ({ onSelectTab }) => {
  const [waPrivacyOpen, setWaPrivacyOpen] = useState(false);
  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-12 space-y-6">
      <button
        type="button"
        onClick={() => onSelectTab('home')}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#fbbf24] hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      <div className="bg-[#064e3b] border-2 border-[#fbbf24]/50 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex items-start gap-4 border-b border-emerald-800 pb-4">
          <div className="w-12 h-12 rounded-xl bg-[#022c22] border border-[#fbbf24] flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-[#fbbf24]" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white font-display">
              Privacy Policy &amp; Data Protection Charter
            </h1>
            <p className="text-xs text-[#fde68a] mt-1">
              KOTA GROUP INDIA Mobile Application · Play Store &amp; Digital Personal Data Protection Compliance
            </p>
          </div>
        </div>

        <div className="space-y-5 text-xs sm:text-sm text-[#ecfdf5] leading-relaxed">
          <section className="space-y-1.5">
            <h2 className="text-base font-black text-[#fbbf24] flex items-center gap-2">
              <FileCheck className="w-4 h-4" />
              <span>1. Information Collected During Registrations</span>
            </h2>
            <p>
              When applicants submit Partner or NGO registration forms in KOTA GROUP INDIA, the app collects applicant legal details (Full Name, Parent/Guardian Name, Date of Birth, Mobile/WhatsApp Number, Email, Geographical Circle, Qualification, Experience, and Residential/Office Address) strictly for verification and Two-Stage Contractual Agreement processing by Main Admin.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-black text-[#fbbf24] flex items-center gap-2">
              <Camera className="w-4 h-4" />
              <span>2. Camera &amp; Document Upload Permissions</span>
            </h2>
            <p>
              Android <code className="text-[#fde68a]">CAMERA</code> access and local file picker permissions are requested solely when a user actively chooses to capture a passport photograph, NGO activity photo, or upload KYC identity/address/registration certificates inside the Registration flow. The application never captures photos or accesses files in the background.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-black text-[#fbbf24] flex items-center gap-2">
              <Lock className="w-4 h-4" />
              <span>3. Document Security, Two-Stage Agreements &amp; Zero Ad Tracking</span>
            </h2>
            <p>
              KOTA GROUP INDIA contains zero third-party advertising SDKs or behavioral trackers. Original Stage-1 Partner Agreements are read-only locked by Main Admin; copying, printing, and PDF certificate downloads are restricted until Second Party verification and Final Admin Approval are completed. Registration data persists securely in encrypted/sandboxed application storage and HTTPS communications.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-black text-[#fbbf24] flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              <span>4. Official WhatsApp Business Notifications &amp; Consent Controls</span>
            </h2>
            <p>
              Automated WhatsApp messages (Registration Received, Application ID Generated, Approval, Rejection, and Application Status updates) are sent strictly via the Official WhatsApp Business Platform API under KOTA GROUP INDIA&apos;s official contact number (<strong className="font-mono text-[#fde68a]">{OFFICIAL_WHATSAPP_DISPLAY}</strong>) only when the applicant has provided consent. Members can opt out, customize specific alert categories, or mask their phone number in delivery logs at any time.
            </p>
            <button
              type="button"
              onClick={() => setWaPrivacyOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#fbbf24] text-[#022c22] font-black text-xs cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Open WhatsApp Consent &amp; Privacy Controls</span>
            </button>
          </section>

          <section className="p-4 rounded-xl bg-[#022c22] border border-emerald-800 space-y-2">
            <h3 className="text-sm font-black text-[#fbbf24]">
              5. Grievance Redressal &amp; Data Deletion Contact
            </h3>
            <p className="text-xs text-[#a7f3d0]">
              To request record correction, verification audit, or removal of uploaded documents, contact the Main Admin Compliance Desk:
            </p>
            <div className="space-y-1 text-xs pt-1">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#fbbf24]" />
                <span>Arilova, Visakhapatnam, Andhra Pradesh, India.</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#fbbf24]" />
                <a href="mailto:kotagroup2017@gmail.com" className="text-[#fde68a] underline">
                  kotagroup2017@gmail.com
                </a>
              </p>
              <p className="flex items-center gap-2 font-mono">
                <Phone className="w-3.5 h-3.5 text-[#fbbf24]" />
                <a href="tel:8247214979" className="text-[#fde68a] font-bold">
                  +91 8247214979
                </a>
              </p>
            </div>
          </section>
        </div>
      </div>

      <WhatsAppPrivacyModal isOpen={waPrivacyOpen} onClose={() => setWaPrivacyOpen(false)} />
    </div>
  );
};
