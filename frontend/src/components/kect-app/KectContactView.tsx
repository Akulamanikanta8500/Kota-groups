import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle2,
  Building,
  ShieldCheck,
  MessageSquare,
  HelpCircle,
  Sparkles,
  ExternalLink
} from 'lucide-react';

import { useKect } from './KectContext';

export const KectContactView: React.FC = () => {
  const { submitEnquiry } = useKect();
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    subject: 'General Welfare Enquiry',
    message: ''
  });

  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.mobile || !formData.message) {
      setFormError('Please fill out all required fields (Full Name, Mobile Number, and Message).');
      return;
    }
    setFormError(null);

    const saved = submitEnquiry(formData);
    setSubmittedRef(saved.refId);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#241208] via-[#33170b] to-[#241208] p-5 rounded-2xl border border-amber-900/40 text-amber-50 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-medium">
                National Helpline & Secretariat
              </span>
              <h2 className="text-xl font-bold text-amber-100 tracking-wide mt-0.5">
                Contact & Central Secretariat
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs text-amber-300/80 bg-black/30 px-3 py-1.5 rounded-lg border border-amber-900/30">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Official Headquarters • Arilova, Visakhapatnam</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Info Cards */}
        <div className="space-y-4">
          {/* Main HQ Card */}
          <div className="bg-[#331c12] p-5 rounded-2xl border border-amber-600/40 space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-amber-100 text-base">
                  KOTA EDUCATION AND CHARITABLE TRUST (KECT)
                </h3>
                <p className="text-xs text-amber-300/70">Central All-India Headquarters</p>
                <div className="mt-2 text-xs text-amber-200/90 leading-relaxed">
                  <p className="font-medium text-amber-100">Arilova, Visakhapatnam</p>
                  <p>Andhra Pradesh - 530040, India</p>
                  <p className="text-[11px] text-amber-400/80 mt-1">Trust Registration No: 176/2008 • Under Indian Trusts Act, 1882</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-amber-900/40 text-xs">
              <div className="bg-black/30 p-3 rounded-xl border border-amber-900/30">
                <span className="text-[10px] text-amber-400/80 block uppercase font-semibold">Direct Mobile / WhatsApp</span>
                <a href="tel:+918247214979" className="font-mono font-bold text-amber-200 hover:text-amber-100 block mt-0.5">
                  +91 8247214979
                </a>
                <span className="text-[10px] text-emerald-400 block mt-0.5">24/7 Helpline Active</span>
              </div>

              <div className="bg-black/30 p-3 rounded-xl border border-amber-900/30">
                <span className="text-[10px] text-amber-400/80 block uppercase font-semibold">Head Office Landline</span>
                <a href="tel:+918912784099" className="font-mono font-bold text-amber-200 hover:text-amber-100 block mt-0.5">
                  +91 891 278 4099
                </a>
                <span className="text-[10px] text-amber-300/70 block mt-0.5">10:00 AM – 6:00 PM IST</span>
              </div>

              <div className="bg-black/30 p-3 rounded-xl border border-amber-900/30 sm:col-span-2">
                <span className="text-[10px] text-amber-400/80 block uppercase font-semibold">Official Trust Email</span>
                <a href="mailto:kotaeducation@gmail.com" className="font-mono font-bold text-amber-200 hover:text-amber-100 block mt-0.5">
                  kotaeducation@gmail.com
                </a>
                <span className="text-[10px] text-amber-300/70 block mt-0.5">For donations, applications, MoU proposals & inquiries</span>
              </div>
            </div>
          </div>

          {/* Timings & Zonal Helpline */}
          <div className="bg-[#351e13] p-5 rounded-2xl border border-amber-900/40 space-y-3">
            <h4 className="font-bold text-sm text-amber-200 flex items-center space-x-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Office Working Hours & Emergency Desks</span>
            </h4>
            <div className="space-y-2 text-xs text-amber-200/80">
              <div className="flex justify-between border-b border-amber-900/30 pb-1.5">
                <span>Central Secretarial Office</span>
                <span className="text-amber-100 font-medium">Monday – Saturday: 9:30 AM – 6:30 PM</span>
              </div>
              <div className="flex justify-between border-b border-amber-900/30 pb-1.5">
                <span>Free Medical Tele-Desk</span>
                <span className="text-emerald-400 font-medium">All 7 Days: 8:00 AM – 8:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span>Sunday Public Grievance Forum</span>
                <span className="text-amber-100 font-medium">Sunday: 10:00 AM – 2:00 PM</span>
              </div>
            </div>
          </div>
        </div>

        {/* Working Enquiry & Grievance Form */}
        <div className="bg-[#331c12] p-5 sm:p-6 rounded-2xl border border-amber-600/40 space-y-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-amber-100 text-base">Submit Enquiry or Grievance</h3>
              <p className="text-xs text-amber-300/70">Routing directly to the Managing Trustee Secretariat</p>
            </div>
          </div>

          {submittedRef ? (
            <div className="p-6 bg-black/50 rounded-xl border border-emerald-500/40 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-amber-100">Enquiry Successfully Dispatched!</h4>
              <p className="text-xs text-amber-200/80">
                Your message has been registered in the central secretariat portal.
              </p>
              <div className="p-2.5 bg-black/60 rounded-lg inline-block font-mono text-sm font-bold text-amber-300 border border-amber-600/40">
                Tracking Reference: {submittedRef}
              </div>
              <p className="text-[11px] text-amber-400/80">
                Our central coordinator will review and contact you on {formData.mobile} within 24 working hours.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRef(null);
                  setFormData({ name: '', mobile: '', email: '', subject: 'General Welfare Enquiry', message: '' });
                }}
                className="mt-3 px-4 py-2 bg-amber-500 text-stone-950 font-bold rounded-lg text-xs hover:bg-amber-400"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-amber-300 font-medium mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anand Murthy"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-amber-300 font-medium mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="10-digit Mobile"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-amber-300 font-medium mb-1">Email ID</label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-amber-300 font-medium mb-1">Category / Department *</label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100 focus:outline-none focus:border-amber-400"
                >
                  <option value="General Welfare Enquiry">General Welfare Enquiry</option>
                  <option value="7 Cottage Skill Training Admission">7 Cottage Skill Training Admission</option>
                  <option value="Committee Appointment Application">Committee Appointment Application</option>
                  <option value="Health Card & Hospital Assistance">Health Card & Hospital Assistance</option>
                  <option value="Donation & CSR Partnership">Donation & CSR Partnership</option>
                  <option value="Grievance / Corruption Complaint">Grievance / Corruption Complaint</option>
                </select>
              </div>

              <div>
                <label className="block text-amber-300 font-medium mb-1">Your Detailed Message / Request *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe your enquiry, location, or request..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100 focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              {formError && (
                <div className="p-2.5 bg-red-950/60 border border-red-500/40 rounded-lg text-red-300 text-xs">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold rounded-xl text-xs sm:text-sm hover:from-amber-400 hover:to-amber-500 shadow-md flex items-center justify-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>Submit Official Message</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
