import React, { useState } from 'react';
import { SubCompanyConfig } from '../../../types';
import {
  Gem,
  UtensilsCrossed,
  Briefcase,
  HardHat,
  Building,
  HeartPulse,
  Landmark,
  ShieldCheck,
  CheckCircle,
  FileCheck,
  Send,
  UserCheck
} from 'lucide-react';

/* =========================================================================
   1. KOTA GEMS & JEWELLERY: Catalogue & Business Opportunities
   ========================================================================= */
export const KotaGemsJewellerySection: React.FC<{ company: SubCompanyConfig; activeTab: 'products' | 'opportunities' }> = ({
  company,
  activeTab
}) => {
  const products = [
    { name: 'Royal Heritage Temple Gold Choker', category: 'Gold Jewellery', material: '22K Gold Jewellery Showcase, Ruby Accents', price: '₹1,45,000', status: 'Catalog Preview' },
    { name: 'Eternal Solitaire Diamond Pendant', category: 'Diamond Jewellery', material: 'Diamond Pendant Design Overview', price: '₹88,000', status: 'Catalog Preview' },
    { name: 'Auspicious Navaratna Gemstone Ring', category: 'Gemstones', material: '9 Planetary Gemstones in Gold Design', price: '₹54,000', status: 'Catalog Preview' },
    { name: 'Contemporary Silver Filigree Bridal Set', category: 'Silver Jewellery', material: '925 Sterling Silver, Hand-Carved', price: '₹32,000', status: 'Catalog Preview' }
  ];

  if (activeTab === 'opportunities') {
    return (
      <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-3 py-1 rounded-full">
            Self-Employment Pathways
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title mt-2">
            Gems & Jewellery Business Opportunities
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto mt-1">
            Enabling local entrepreneurs and retail partners to establish hallmarked jewellery display counters with low overheads and full inventory guarantee.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-amber-200 shadow-xs">
            <h3 className="font-bold text-slate-900 text-base mb-2 font-serif-title">1. Authorized Retail Partner</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Display hallmarked gold, silver, and diamond designs at Parliamentary and Taluka levels with central stock insurance and buyback protection.
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-amber-200 shadow-xs">
            <h3 className="font-bold text-slate-900 text-base mb-2 font-serif-title">2. Gemology &amp; Craft Training</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Skill orientation in gemstone identification, quality inspection, and customer advisory (certifications subject to verification).
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-amber-200 shadow-xs">
            <h3 className="font-bold text-slate-900 text-base mb-2 font-serif-title">3. Artisan & Goldsmith Network</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Providing craft workshops, modern casting equipment, and guaranteed orders for traditional jewellers and casting artisans.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <div className="text-center mb-10">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-3 py-1 rounded-full">
          Curated Collections
        </span>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title mt-2">
          Hallmarked Jewellery Catalogue
        </h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto mt-1">
          Purity, hallmarking, and grading details remain subject to applicable verification at launch.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((item, idx) => (
          <div key={idx} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-semibold text-amber-700 uppercase">{item.category}</span>
              <h4 className="font-bold text-slate-900 text-sm mt-1">{item.name}</h4>
              <p className="text-xs text-slate-500 mt-2">{item.material}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="font-mono font-bold text-slate-900 text-sm">{item.price}</span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-medium">
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* =========================================================================
   2. KOTA FOOD COURT: Menus & Centres
   ========================================================================= */
export const KotaFoodCourtSection: React.FC<{ company: SubCompanyConfig; activeTab: 'menu' | 'centres' }> = ({
  company,
  activeTab
}) => {
  const dishes = [
    { name: 'Traditional South Indian Thali', category: 'South Indian', price: '₹120', desc: 'Steamed Sona Masoori rice, sambar, rasam, 2 poriyals, curd, papad, payasam.' },
    { name: 'Royal North Indian Paneer Platter', category: 'North Indian', price: '₹160', desc: 'Paneer butter masala, dal makhani, 2 butter tandoori rotis, jeera rice, salad.' },
    { name: 'Crispy Butter Masala Dosa', category: 'Snacks & Tiffins', price: '₹70', desc: 'Golden roasted crepe served with 3 signature chutneys and spiced potato roast.' },
    { name: 'Cold-Pressed Sugarcane & Pomegranate Juice', category: 'Fresh Juices', price: '₹50', desc: '100% natural, hygienic extraction with zero added preservatives.' }
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <span className="text-xs font-bold uppercase tracking-wider text-orange-700 bg-orange-50 px-3 py-1 rounded-full">
          Wholesome Flavours
        </span>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title mt-2">
          Kota Food Court Culinary Menu & Outlets
        </h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto mt-1">
          Hygienic pure vegetarian multi-cuisine dining operated by local hospitality entrepreneurs (registrations subject to verification).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {dishes.map((d, idx) => (
          <div key={idx} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex justify-between items-start">
            <div className="flex-1 pr-4">
              <span className="text-[11px] font-semibold text-orange-700 uppercase">{d.category}</span>
              <h4 className="font-bold text-slate-900 text-sm mt-1">{d.name}</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{d.desc}</p>
            </div>
            <span className="font-mono font-bold text-slate-900 text-sm bg-orange-50 text-orange-800 px-2.5 py-1 rounded-lg">
              {d.price}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* =========================================================================
   3. KOTA MANPOWER & SECURITY: Job Seeker Form & Client Enquiries
   ========================================================================= */
export const KotaManpowerSection: React.FC<{ company: SubCompanyConfig; activeTab: 'careers' | 'client' }> = ({
  company,
  activeTab
}) => {
  const [candidateName, setCandidateName] = useState('');
  const [candidateMobile, setCandidateMobile] = useState('');
  const [desiredRole, setDesiredRole] = useState('Security Guard / Supervisor');
  const [jobRef, setJobRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setJobRef(`JOB-${Math.floor(10000 + Math.random() * 90000)}`);
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
          Employment & Manpower Solutions
        </span>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-serif-title mt-2">
          {activeTab === 'careers' ? 'Job Seeker Registration Portal' : 'Corporate Manpower Enquiry Desk'}
        </h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto mt-1">
          {activeTab === 'careers'
            ? 'Connect with verified job openings across security, administration, housekeeping, and commercial logistics.'
            : 'Request disciplined, vetted workforce personnel for offices, commercial centres, and events.'}
        </p>
      </div>

      {jobRef ? (
        <div className="bg-white rounded-2xl border-2 border-emerald-500 p-8 text-center shadow-md">
          <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
          <h3 className="text-xl font-bold text-slate-900 font-serif-title">
            Application Registered Successfully!
          </h3>
          <p className="text-xs text-slate-600 mt-1">Your Job Application Reference Number:</p>
          <div className="font-mono text-2xl font-bold text-blue-700 my-2">{jobRef}</div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Our recruitment cell will review your profile and contact {candidateMobile} for training and deployment schedules.
          </p>
          <button
            onClick={() => setJobRef(null)}
            className="mt-6 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg"
          >
            Submit Another Application
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Legal Name *</label>
              <input
                type="text"
                required
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="Applicant Name"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number *</label>
              <input
                type="tel"
                required
                value={candidateMobile}
                onChange={(e) => setCandidateMobile(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Job Category *</label>
            <select
              value={desiredRole}
              onChange={(e) => setDesiredRole(e.target.value)}
              className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg"
            >
              <option>Security Guard / Supervisor</option>
              <option>Administrative Assistant / Data Entry Operator</option>
              <option>Facility & Housekeeping Specialist</option>
              <option>Industrial Skilled Operator / Technician</option>
              <option>Hospital Non-Clinical Support Staff</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-xl transition"
          >
            Register Profile with Central Recruitment Cell
          </button>
        </form>
      )}
    </div>
  );
};

/* =========================================================================
   4. NAVA NIDHI MULTIPURPOSE LIMITED (NBFC): Compliance & Social Impact
   ========================================================================= */
export const NavaNidhiNBFCSection: React.FC<{ company: SubCompanyConfig }> = ({ company }) => {
  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-12">
      {/* 6 Pillars of Noble Resources Foundation */}
      <div className="bg-white p-6 sm:p-10 rounded-2xl border border-slate-200 shadow-xs">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            Chairman Navamma P.S. Vision
          </span>
          <h3 className="text-2xl font-bold text-slate-900 font-serif-title mt-2">
            Noble Resources Foundation – Six Impact Pillars
          </h3>
          <p className="text-xs text-slate-500 mt-1 italic">
            "True leadership is about creating a path for others to rise alongside you."
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-center">
          {[
            { title: '1. Education Support', desc: 'Promoting community learning and school excellence' },
            { title: '2. Women Welfare', desc: 'Empowering self-help groups and women micro-enterprises' },
            { title: '3. Health & Wellbeing', desc: 'Grassroots wellness checkups and family nutrition' },
            { title: '4. Community Dev', desc: 'Sustainable rural infrastructure and village hubs' },
            { title: '5. Skill Development', desc: 'Vocational mastery and digital entrepreneurship' },
            { title: '6. Support Underprivileged', desc: 'Direct humanitarian relief and social inclusion' }
          ].map((pillar, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="font-bold text-slate-900 text-xs">{pillar.title}</h4>
              <p className="text-[11px] text-slate-500 mt-1">{pillar.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-slate-700 uppercase tracking-widest">
          <span>Foundation Motto:</span>
          <span className="text-emerald-700">Educate · Empower · Support · Develop · Care · Inspire</span>
        </div>
      </div>

      {/* Advance Information & Governance Disclosures */}
      <div className="bg-slate-900 text-slate-300 p-6 sm:p-8 rounded-2xl text-xs space-y-3">
        <div className="flex items-center gap-2 text-white font-bold text-sm">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span>Advance Information &amp; Approval Status Notice</span>
        </div>
        <p className="leading-relaxed">
          Nava Nidhi Multipurpose Limited is currently displayed as advance information prior to official launch. Registration, corporate status, and regulatory approval details remain subject to verification and statutory clearance before commencement of activities.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-[11px] text-slate-400 border-t border-slate-800">
          <div>• Advance Information Only — Planned Official Launch: March / April 2027</div>
          <div>• Activities Commence Strictly After Official Launch &amp; Required Approvals</div>
          <div>• Zero Public Money Collection or Deposit Solicitation</div>
          <div>• Official Grievance &amp; Verification Desk at Central Headquarters</div>
        </div>
      </div>
    </div>
  );
};
