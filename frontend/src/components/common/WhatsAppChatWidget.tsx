import React, { useMemo, useState } from 'react';
import { MessageCircle, X, ShieldCheck, Send, MapPin, FileText } from 'lucide-react';
import { INDIAN_STATES } from '../../data/indianStates';
import {
  OFFICIAL_WHATSAPP_DISPLAY,
  buildOfficialWhatsAppChatUrl
} from '../../utils/whatsappHelper';
import { WhatsAppPrivacyModal } from './WhatsAppPrivacyModal';

const TOPICS = [
  'General Member Support',
  'Registration & Application ID Help',
  'Application Status / Approval Enquiry',
  'Partner / NGO Agreement Support',
  'Grievance / Head Office Assistance'
];

export const WhatsAppChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [topic, setTopic] = useState(TOPICS[0]);
  const [memberName, setMemberName] = useState('');
  const [applicationId, setApplicationId] = useState('');
  const [stateName, setStateName] = useState('');
  const [district, setDistrict] = useState('');
  const [mandal, setMandal] = useState('');
  const [village, setVillage] = useState('');
  const [customNote, setCustomNote] = useState('');

  const composedMessage = useMemo(() => {
    const loc = [village, mandal, district, stateName].filter((v) => v.trim()).join(', ');
    const lines = [
      'Namaste KOTA GROUP INDIA,',
      `Topic: ${topic}`,
      memberName.trim() ? `Name: ${memberName.trim()}` : '',
      applicationId.trim() ? `Application ID: ${applicationId.trim()}` : '',
      loc ? `Location: ${loc}` : '',
      customNote.trim() ? `Message: ${customNote.trim()}` : 'Please assist me with this request.'
    ].filter(Boolean);
    return lines.join('\n');
  }, [topic, memberName, applicationId, stateName, district, mandal, village, customNote]);

  const waHref = buildOfficialWhatsAppChatUrl(composedMessage);

  return (
    <>
      {/* Floating Official WhatsApp Chat Button (APK & Mobile-Nav Safe Positioning) */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`Chat with Kota Group India on WhatsApp ${OFFICIAL_WHATSAPP_DISPLAY}`}
        title={`WhatsApp Chat (${OFFICIAL_WHATSAPP_DISPLAY})`}
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 h-12 sm:h-13 px-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#022c22] font-black text-xs sm:text-sm shadow-2xl border-2 border-[#fbbf24] flex items-center gap-2 transition transform hover:scale-105 cursor-pointer"
      >
        <MessageCircle className="w-5 h-5 fill-[#022c22]/15 shrink-0" />
        <span className="hidden sm:inline">WhatsApp Chat</span>
      </button>

      {/* WhatsApp Chat Composer Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-55 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-[#022c22] border-t-2 sm:border-2 border-[#fbbf24] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden text-[#ecfdf5] flex flex-col max-h-[90vh]">
            <div className="bg-[#064e3b] px-5 py-4 border-b border-[#fbbf24]/40 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500 text-[#022c22] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">KOTA GROUP INDIA WhatsApp</h3>
                  <p className="text-[11px] font-mono font-bold text-[#fbbf24]">
                    Official: {OFFICIAL_WHATSAPP_DISPLAY}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#022c22] text-emerald-200 hover:text-white flex items-center justify-center cursor-pointer"
                aria-label="Close WhatsApp Chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Select Support Topic</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#064e3b] border border-emerald-700 text-white"
                >
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-[#fde68a] mb-1">Your Name</label>
                  <input
                    type="text"
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    placeholder="Optional"
                    className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#064e3b] border border-emerald-700 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#fde68a] mb-1 flex items-center gap-1">
                    <FileText className="w-3 h-3 text-[#fbbf24]" />
                    <span>Application ID</span>
                  </label>
                  <input
                    type="text"
                    value={applicationId}
                    onChange={(e) => setApplicationId(e.target.value)}
                    placeholder="e.g. KOTA-KOT-ST-1024"
                    className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#064e3b] border border-emerald-700 text-white font-mono"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#064e3b]/60 border border-emerald-800 space-y-2">
                <span className="font-bold text-[#fde68a] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>Location (Optional — State / District / Mandal / Village)</span>
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#022c22] border border-emerald-700 text-white text-[11px]"
                  >
                    <option value="">State / UT</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s.code} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="District"
                    className="px-2.5 py-1.5 rounded-lg bg-[#022c22] border border-emerald-700 text-white text-[11px]"
                  />
                  <input
                    type="text"
                    value={mandal}
                    onChange={(e) => setMandal(e.target.value)}
                    placeholder="Mandal / Taluka"
                    className="px-2.5 py-1.5 rounded-lg bg-[#022c22] border border-emerald-700 text-white text-[11px]"
                  />
                  <input
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="Village / Ward"
                    className="px-2.5 py-1.5 rounded-lg bg-[#022c22] border border-emerald-700 text-white text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Message</label>
                <textarea
                  rows={2}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Write your enquiry or question for Kota Group India..."
                  className="w-full p-2.5 rounded-xl bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#022c22] font-black text-sm flex items-center justify-center gap-2 shadow-lg transition"
              >
                <Send className="w-4 h-4" />
                <span>Chat on WhatsApp ({OFFICIAL_WHATSAPP_DISPLAY})</span>
              </a>

              <div className="pt-1 flex items-center justify-between gap-2 text-[11px] border-t border-emerald-900">
                <span className="text-[#a7f3d0]">Need to pause automated alerts?</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setPrivacyOpen(true);
                  }}
                  className="text-[#fbbf24] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Consent &amp; Privacy Controls</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <WhatsAppPrivacyModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </>
  );
};
