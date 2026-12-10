import React, { useState } from 'react';
import { MainNavTab } from '../MainNavbar';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  MessageCircle,
  AlertCircle,
  ShieldCheck
} from 'lucide-react';
import { OFFICIAL_WHATSAPP_DISPLAY, buildOfficialWhatsAppChatUrl } from '../../../utils/whatsappHelper';
import { WhatsAppPrivacyModal } from '../../common/WhatsAppPrivacyModal';

interface ContactUsViewProps {
  onSelectTab: (tab: MainNavTab) => void;
  onOpenAdmin: () => void;
}

export const ContactUsView: React.FC<ContactUsViewProps> = () => {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    subject: 'NGO Application Enquiry',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refId, setRefId] = useState('');
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.mobile.trim() || !formData.message.trim()) {
      setErrorMsg('Please enter your name, 10-digit phone number, and message.');
      return;
    }
    setErrorMsg(null);
    setRefId(`KGI-MSG-${Date.now().toString().slice(-6)}`);
    setSubmitted(true);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-14 space-y-8 text-[#ecfdf5]">
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#064e3b] text-[#fde68a] rounded-lg text-xs font-bold border border-[#fbbf24]/40">
          <Phone className="w-4 h-4 text-[#fbbf24]" />
          <span>CONTACT KOTA GROUP INDIA</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white font-display">Contact Us</h1>
        <p className="text-xs sm:text-sm text-[#d1fae5]">
          Reach KOTA GROUP INDIA Central Headquarters directly by phone, WhatsApp, email, or message.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Official Contact Details Card */}
        <div className="lg:col-span-5 bg-[#064e3b] rounded-3xl border-2 border-[#fbbf24]/60 p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="border-b border-emerald-700 pb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#fbbf24]">
              Official Headquarters
            </span>
            <h2 className="text-xl font-black text-white mt-0.5">KOTA GROUP INDIA</h2>
          </div>

          <div className="space-y-5 text-xs sm:text-sm">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-[#022c22] border border-[#fbbf24]/40 text-[#fbbf24] shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <strong className="text-[#fde68a] block">Official Address</strong>
                <p className="text-white leading-relaxed mt-0.5">
                  Arilova, Visakhapatnam, Andhra Pradesh, India.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-[#022c22] border border-[#fbbf24]/40 text-[#fbbf24] shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <strong className="text-[#fde68a] block">Email</strong>
                <a
                  href="mailto:kotagroup2017@gmail.com"
                  className="text-white hover:text-[#fbbf24] underline font-bold break-all"
                >
                  kotagroup2017@gmail.com
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-[#022c22] border border-[#fbbf24]/40 text-[#fbbf24] shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <strong className="text-[#fde68a] block">Phone Number</strong>
                <a
                  href="tel:8247214979"
                  className="text-[#fbbf24] hover:underline font-mono font-black text-base"
                >
                  8247214979
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-3 border-t border-emerald-700/70">
              <div className="p-2.5 rounded-xl bg-[#022c22] border border-[#fbbf24]/40 text-[#fbbf24] shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <strong className="text-[#fde68a] block">Working Hours</strong>
                <p className="text-[#d1fae5]">Monday – Saturday: 09:30 AM – 06:30 PM IST</p>
              </div>
            </div>
          </div>

          <a
            href={buildOfficialWhatsAppChatUrl('Namaste KOTA GROUP INDIA, I would like to connect via WhatsApp.')}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] py-2.5 bg-emerald-500 hover:bg-emerald-400 text-[#022c22] font-black text-xs rounded-xl flex items-center justify-center gap-2 transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat on WhatsApp ({OFFICIAL_WHATSAPP_DISPLAY})</span>
          </a>

          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="w-full py-2 rounded-xl bg-[#022c22] hover:bg-[#043b2e] border border-[#fbbf24]/40 text-[#fde68a] font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#fbbf24]" />
            <span>Manage WhatsApp Consent &amp; Privacy Controls</span>
          </button>
        </div>

        {/* Direct Enquiry Form */}
        <div className="lg:col-span-7 bg-[#064e3b] rounded-3xl border border-[#fbbf24]/40 p-6 sm:p-8 shadow-xl space-y-5">
          <div className="border-b border-emerald-700 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#fbbf24]">
              Direct Inquiry
            </span>
            <h3 className="text-xl font-black text-white">Send a Message to Main Admin</h3>
          </div>

          {submitted ? (
            <div className="bg-[#022c22] border-2 border-[#fbbf24] rounded-2xl p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#fbbf24] text-[#022c22] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="text-base font-black text-white">Message Sent Successfully!</h4>
              <p className="text-xs text-[#d1fae5]">
                Reference ID: <strong className="text-[#fbbf24] font-mono">{refId}</strong>
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setFormData({ name: '', mobile: '', email: '', subject: 'NGO Application Enquiry', message: '' });
                }}
                className="min-h-[42px] px-5 py-2 bg-[#fbbf24] text-[#022c22] font-black text-xs rounded-xl cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 bg-rose-950 border border-rose-500 rounded-xl text-xs text-rose-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#fde68a] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Your Full Name"
                    className="w-full px-3.5 py-2.5 text-xs bg-[#022c22] border border-emerald-700 rounded-xl text-white focus:outline-hidden focus:border-[#fbbf24]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#fde68a] mb-1">Mobile / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={formData.mobile}
                    onChange={(e) =>
                      setFormData({ ...formData, mobile: e.target.value.replace(/\D/g, '') })
                    }
                    placeholder="10-digit number"
                    className="w-full px-3.5 py-2.5 text-xs bg-[#022c22] border border-emerald-700 rounded-xl text-white focus:outline-hidden focus:border-[#fbbf24]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#fde68a] mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-xs bg-[#022c22] border border-emerald-700 rounded-xl text-white focus:outline-hidden focus:border-[#fbbf24]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#fde68a] mb-1">Subject</label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#022c22] border border-emerald-700 rounded-xl text-white focus:outline-hidden focus:border-[#fbbf24]"
                  >
                    <option value="NGO Application Enquiry">NGO Application Enquiry</option>
                    <option value="Partner Circle Registration">Partner Circle Registration</option>
                    <option value="Departmental Stores / Housing / Mfg">
                      Departmental Stores / Housing / Mfg
                    </option>
                    <option value="General Support">General Support</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#fde68a] mb-1">Message *</label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Write your query or message..."
                  className="w-full px-3.5 py-2.5 text-xs bg-[#022c22] border border-emerald-700 rounded-xl text-white focus:outline-hidden focus:border-[#fbbf24]"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] py-3 bg-gradient-to-r from-[#fbbf24] to-[#d97706] hover:brightness-105 text-[#022c22] font-black text-sm rounded-xl shadow flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Official Message</span>
              </button>
            </form>
          )}
        </div>
      </div>

      <WhatsAppPrivacyModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </div>
  );
};
