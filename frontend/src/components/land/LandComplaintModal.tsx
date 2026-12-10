import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Send,
  Building,
  Printer
} from 'lucide-react';
import { INDIAN_STATES_DATA } from '../../data/indianStates';

interface LandComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LandComplaintModal: React.FC<LandComplaintModalProps> = ({
  isOpen,
  onClose
}) => {
  const { submitLandMisconductReport } = useApp();

  const [farmerName, setFarmerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [state, setState] = useState('Telangana');
  const [district, setDistrict] = useState('');
  const [surveyNumber, setSurveyNumber] = useState('');
  const [committeeMemberName, setCommitteeMemberName] = useState('');
  const [incidentDetails, setIncidentDetails] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmerName.trim() || !mobile.trim() || !district.trim() || !incidentDetails.trim()) {
      setError('Please provide your name, phone number, district, and details of the complaint.');
      return;
    }

    const ref = submitLandMisconductReport({
      farmerName,
      mobile,
      state,
      district,
      surveyNumber: surveyNumber || undefined,
      committeeMemberName: committeeMemberName || undefined,
      incidentDetails
    });

    setSubmittedRef(ref);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-red-200">

        {/* HEADER */}
        <div className="bg-gradient-to-r from-red-900 via-slate-900 to-red-950 text-white p-5 sm:p-6 border-b border-red-500/30">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-red-600/30 border border-red-400/40 flex items-center justify-center text-red-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-red-300 uppercase tracking-widest block">
                  KOTA GROUP INDIA · CENTRAL VIGILANCE CELL
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white font-serif-title">
                  Report Committee Misconduct & Grievances
                </h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-red-200/90 mt-2 font-medium">
            Strict Zero-Tolerance Policy: If any surveyor, coordinator, or local committee member demands bribes, commissions, or forces price cuts, report confidentially here.
          </p>
        </div>

        {/* CONTENT */}
        <div className="p-5 sm:p-6 text-slate-800">
          {submittedRef ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 font-serif-title">
                Vigilance Report Registered Confidentially
              </h4>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Your report has been encrypted and submitted directly to the Chairman & Vigilance Directorate at KOTA GROUP INDIA Head Office.
              </p>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl inline-block text-xs font-mono font-bold text-blue-700">
                Grievance Ref No: {submittedRef}
              </div>
              <p className="text-xs text-slate-500">
                You will be contacted directly by senior vigilance officers. Your identity and land proposal will remain protected.
              </p>
              <div className="pt-2">
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold transition hover:bg-slate-800 cursor-pointer"
                >
                  Close Desk
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 font-medium">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Name (Complainant) *
                  </label>
                  <input
                    type="text"
                    value={farmerName}
                    onChange={(e) => setFarmerName(e.target.value)}
                    placeholder="Farmer / Landowner Name"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Direct Mobile / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    State *
                  </label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden bg-white"
                  >
                    {INDIAN_STATES_DATA.map((s) => (
                      <option key={s.name} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    District *
                  </label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="District Name"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Survey Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={surveyNumber}
                    onChange={(e) => setSurveyNumber(e.target.value)}
                    placeholder="e.g. 142/A"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Name / Designation of Committee Member or Coordinator Involved
                </label>
                <input
                  type="text"
                  value={committeeMemberName}
                  onChange={(e) => setCommitteeMemberName(e.target.value)}
                  placeholder="e.g. Regional Inspection Member / Local Surveyor"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Details of Misconduct / Incident *
                </label>
                <textarea
                  rows={3}
                  value={incidentDetails}
                  onChange={(e) => setIncidentDetails(e.target.value)}
                  placeholder="Explain what happened: did someone ask for a commission, pressure you to accept a lower price, or delay your survey?"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                />
              </div>

              <div className="p-3 bg-red-50/70 rounded-xl border border-red-200 text-[11px] text-red-900 flex items-start gap-2">
                <Lock className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Strict Whistleblower Protection:</strong> This report bypasses local coordinators and reaches only the central management at KOTA GROUP INDIA Head Office.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Confidential Report</span>
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};
