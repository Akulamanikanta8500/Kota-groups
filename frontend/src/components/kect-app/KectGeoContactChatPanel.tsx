import React, { useState } from 'react';
import {
  Phone,
  Mail,
  Building,
  Send,
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
  Users
} from 'lucide-react';
import { useKect } from './KectContext';
import { PublicSuggestionsComplaintsPanel } from './PublicSuggestionsComplaintsPanel';
import { KectChatNetworkView } from './KectChatNetworkView';

interface KectGeoContactChatPanelProps {
  locationTitle: string;
  levelLabel: string;
  accentHex?: string;
  initialSubMode?: 'contact' | 'public_desk' | 'member_chat';
}

export const KectGeoContactChatPanel: React.FC<KectGeoContactChatPanelProps> = ({
  locationTitle,
  levelLabel,
  accentHex = '#1F4E6D',
  initialSubMode = 'contact'
}) => {
  const { submitEnquiry } = useKect();
  const [subMode, setSubMode] = useState<'contact' | 'public_desk' | 'member_chat'>(initialSubMode);

  React.useEffect(() => {
    setSubMode(initialSubMode);
  }, [initialSubMode]);

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Welfare Enquiry');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !mobile.trim() || !message.trim()) {
      setFormError('Please provide your Name, Mobile Number, and Message.');
      return;
    }
    setFormError(null);
    const saved = submitEnquiry({
      name: fullName.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      subject: `[${locationTitle}] ${subject}`,
      message: message.trim()
    });
    setSubmittedRef(saved.refId);
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation switcher between Contact Desk, Public Desk & 5-Tier Member Chat Network */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-bold">
            {levelLabel} · Communication & Support
          </span>
          <h3 className="text-lg sm:text-xl font-black text-slate-900">
            Contact Secretariat & Chat Network — {locationTitle}
          </h3>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => setSubMode('contact')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
              subMode === 'contact'
                ? 'text-white shadow'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
            style={subMode === 'contact' ? { backgroundColor: accentHex } : undefined}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Office Contact & Enquiry</span>
          </button>

          <button
            type="button"
            onClick={() => setSubMode('public_desk')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
              subMode === 'public_desk'
                ? 'text-white shadow'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
            style={subMode === 'public_desk' ? { backgroundColor: accentHex } : undefined}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Public Suggestions & Complaints</span>
          </button>

          <button
            type="button"
            onClick={() => setSubMode('member_chat')}
            className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
              subMode === 'member_chat'
                ? 'text-white shadow'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
            style={subMode === 'member_chat' ? { backgroundColor: accentHex } : undefined}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Approved Chat Network</span>
          </button>
        </div>
      </div>

      {subMode === 'contact' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0"
                style={{ backgroundColor: accentHex }}
              >
                <Building className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-sm">
                  KOTA EDUCATION AND CHARITABLE TRUST (KECT)
                </h4>
                <p className="text-slate-600 mt-0.5">
                  Regional Coordination Desk · <strong>{locationTitle}</strong>
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Central HQ: Arilova, Visakhapatnam - 530040 · Trust Reg. No: 176/2008
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  Mobile / WhatsApp Helpline
                </div>
                <a
                  href="tel:+918247214979"
                  className="font-mono font-bold text-slate-900 text-sm block mt-0.5"
                >
                  +91 8247214979
                </a>
                <span className="text-[10px] text-emerald-700 font-semibold">24/7 Active Desk</span>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <div className="text-[10px] font-bold uppercase text-slate-500">
                  Head Office Landline
                </div>
                <a
                  href="tel:+918912784099"
                  className="font-mono font-bold text-slate-900 text-sm block mt-0.5"
                >
                  +91 891 278 4099
                </a>
                <span className="text-[10px] text-slate-500">10:00 AM – 6:00 PM IST</span>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 sm:col-span-2 flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-500">
                    Official Secretariat Email
                  </div>
                  <a
                    href="mailto:kotaeducation@gmail.com"
                    className="font-mono font-bold text-slate-900"
                  >
                    kotaeducation@gmail.com
                  </a>
                </div>
              </div>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-900">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                Enquiries submitted here route cleanly to the KECTINDIA Central & {levelLabel} Secretariat.
              </span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
            {submittedRef ? (
              <div className="p-5 bg-white rounded-xl border border-emerald-300 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-black text-slate-900 text-base">Message Registered Successfully</h4>
                <p className="text-slate-600">
                  Reference ID: <strong className="font-mono text-slate-900">{submittedRef}</strong>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRef(null);
                    setFullName('');
                    setMobile('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="px-4 py-2 rounded-lg text-white font-bold cursor-pointer"
                  style={{ backgroundColor: accentHex }}
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <h4 className="font-black text-slate-900 text-sm">
                  Send Enquiry to {locationTitle} Desk
                </h4>
                <input
                  type="text"
                  required
                  placeholder="Your Full Name *"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="10-Digit Mobile Number *"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                >
                  <option value="General Welfare Enquiry">General Welfare Enquiry</option>
                  <option value="Project Participation Request">Project Participation Request</option>
                  <option value="Committee Appointment Application">Committee Appointment Application</option>
                  <option value="Skill Development Training Admission">Skill Development Training Admission</option>
                  <option value="Medical & Hospital Assistance">Medical & Hospital Assistance</option>
                </select>
                <textarea
                  rows={3}
                  required
                  placeholder={`Write your message for ${locationTitle}... *`}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                />
                {formError && (
                  <div className="p-2 bg-red-50 border border-red-300 text-red-700 rounded-lg">
                    {formError}
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow"
                  style={{ backgroundColor: accentHex }}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {subMode === 'public_desk' && (
        <div className="bg-[#2b1810] p-4 rounded-2xl border border-amber-800/60 text-amber-50">
          <PublicSuggestionsComplaintsPanel />
        </div>
      )}

      {subMode === 'member_chat' && (
        <div className="bg-[#2b1810] p-4 rounded-2xl border border-amber-800/60 text-amber-50">
          <KectChatNetworkView />
        </div>
      )}
    </div>
  );
};
