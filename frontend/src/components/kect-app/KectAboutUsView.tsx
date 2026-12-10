import React, { useState } from 'react';
import {
  ShieldCheck,
  Award,
  Calendar,
  Building,
  FileText,
  Printer,
  Eye,
  X
} from 'lucide-react';
import { useKect } from './KectContext';
import { KECT_STATUTORY_PROFILE, KectDocumentRecord } from '../../data/kectInitialData';
import { LeadershipVoicePlayer } from '../accessibility/LeadershipVoicePlayer';

export const KectAboutUsView: React.FC = () => {
  const { documents, isMainAdminVerified } = useKect();
  const [inspectDoc, setInspectDoc] = useState<KectDocumentRecord | null>(null);

  return (
    <div className="space-y-6 pb-20 text-[#fdf6ec]">
      {/* Title Header */}
      <div className="text-center space-y-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-[#fde047] bg-[#3d2318] px-3 py-1 rounded-full border border-[#ca8a04]/40">
          Official Biography & Manifesto
        </span>
        <h1 className="text-xl sm:text-2xl font-black text-white font-display">
          About KECT INDIA
        </h1>
        <p className="text-xs text-amber-200/90 max-w-xl mx-auto">
          {KECT_STATUTORY_PROFILE.trustName} · Established in {KECT_STATUTORY_PROFILE.foundedYear} by {KECT_STATUTORY_PROFILE.managingTrustee}
        </p>
      </div>

      {/* Founder Biography Card */}
      <div className="bg-[#361e14] rounded-2xl p-5 sm:p-6 border border-[#ca8a04]/40 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row items-center gap-5 border-b border-[#ca8a04]/30 pb-5">
          <div className="w-28 h-32 rounded-2xl overflow-hidden bg-slate-900 border-2 border-[#fde047] shrink-0 shadow-lg">
            <img
              src="/assets/tiles/founder_kota_narasimha_murthy.jpg"
              alt="Sri Kota Narasimha Murthy"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#fde047] bg-[#4a2b1d] px-2.5 py-0.5 rounded-full border border-[#ca8a04]/30">
              Personal Memoir
            </span>
            <h2 className="text-lg sm:text-xl font-black text-white">
              “My Life Journey – My Mission Is Economic and Social Equality for the Poor”
            </h2>
            <p className="text-xs text-amber-200 font-bold">
              {KECT_STATUTORY_PROFILE.managingTrustee} · Founder & Managing Trustee
            </p>
            <p className="text-[11px] text-amber-100/70">
              Potavaram Village, P. Gannavaram Mandal, Dr. B. R. Ambedkar Konaseema District, Andhra Pradesh, India.
            </p>
          </div>
        </div>

        <LeadershipVoicePlayer
          id="kect-about-founder-memoir"
          speakerName="Sri Kota Narasimha Murthy"
          speakerRole="Founder & Managing Trustee"
          roleTone="founder"
          variant="dark"
          messageText="My Life Journey and Vision by Kota Narasimha Murthy, Founder and Managing Trustee of KECT INDIA. Born into a humble agricultural labor family in Potavaram Village, Andhra Pradesh, I experienced poverty and hardship firsthand. Those experiences strengthened my determination to ensure constitutional equality and economic dignity reach every poor family. Temporary relief is not enough; families need education, skill development, healthcare, self-employment, and equal economic participation. My ultimate goal is an India where every family, irrespective of caste, religion, or region, lives with dignity, self-reliance, and equal opportunity. The upliftment of the poor is my mission. Economic equality is my vision. Public service is my commitment. Jai Hind."
        />

        {/* Full Essay */}
        <div className="space-y-4 text-xs text-amber-100/90 leading-relaxed">
          <p>
            My name is <strong>Kota Narasimha Murthy</strong>, the second child of <strong>Kota Arjuna</strong> and <strong>Kota Adilakshmi</strong>, from Potavaram Village, P. Gannavaram Mandal, Dr. B. R. Ambedkar Konaseema District, Andhra Pradesh, India.
          </p>
          <p>
            I was born into a very humble family. My parents worked as agricultural laborers. Our family lived in a small thatched hut built on government land. My childhood and early life were filled with poverty, financial difficulties, social discrimination, humiliation, and numerous challenges.
          </p>
          <p>
            Growing up in these circumstances allowed me to understand the struggles of poor families and the difficulties faced by people who lack financial resources and opportunities. Every hardship I experienced and every humiliation I faced strengthened my determination to work towards creating a better society.
          </p>

          <div className="bg-[#2e1910] p-4 rounded-xl border border-[#ca8a04]/30 space-y-2">
            <h4 className="font-extrabold text-[#fde047] text-xs uppercase tracking-wider">
              The Experiences Behind My Vision
            </h4>
            <p>
              The Constitution of India guarantees every citizen equality, dignity, freedom, and fundamental rights. However, one question has always remained in my mind: <em>Are these constitutional rights truly reaching the last person in society?</em>
            </p>
            <p>
              Providing temporary financial assistance and free welfare schemes to poor people is not enough. They must also receive opportunities to become economically independent and live with dignity and self-respect.
            </p>
            <p>
              Poverty, hunger, unemployment, lack of educational opportunities, and inadequate healthcare facilities require permanent solutions rather than temporary relief.
            </p>
          </div>

          <div className="bg-[#2e1910] p-4 rounded-xl border border-[#ca8a04]/30 space-y-2">
            <h4 className="font-extrabold text-[#fde047] text-xs uppercase tracking-wider">
              My Determination – Building a Voice for the Poor
            </h4>
            <p>
              These experiences inspired me to establish a comprehensive social, economic, and political platform that stands firmly with poor, disadvantaged, and weaker sections of society.
            </p>
            <p>
              Poor people should not remain merely beneficiaries of government welfare schemes. They must have opportunities to become economically self-reliant and participate equally in social development, administration, and democratic governance.
            </p>
            <p>
              Through this platform, I aim to bring education, employment, skill development, healthcare, self-employment, industrial development, and economic opportunities within the reach of disadvantaged families.
            </p>
          </div>

          <div className="bg-gradient-to-r from-[#4a2b1d] via-[#361e14] to-[#4a2b1d] p-4 rounded-xl border-2 border-[#fde047]/60 text-center space-y-2 shadow-md">
            <h4 className="font-black text-sm text-[#fde047] uppercase tracking-wider">
              My Ultimate Vision
            </h4>
            <p className="italic text-xs font-semibold text-white leading-relaxed">
              “My ultimate goal is to build an India where every poor family, irrespective of caste, religion, region, or social background, enjoys economic independence, social dignity, equal opportunities, and access to their constitutional rights.”
            </p>
            <div className="pt-2 text-xs font-black text-amber-200">
              The Upliftment of the Poor Is My Mission. Economic Equality Is My Vision. Public Service Is My Commitment.
            </div>
            <span className="inline-block mt-1 font-black text-sm text-[#fde047] tracking-widest">
              JAI HIND!
            </span>
          </div>
        </div>
      </div>

      {/* Key Organization Milestones */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#361e14] p-4 rounded-xl border border-[#ca8a04]/40 space-y-1">
          <Calendar className="w-5 h-5 text-[#fde047] mb-1" />
          <h4 className="font-extrabold text-xs text-white">2008 – KECT Established</h4>
          <p className="text-[11px] text-amber-100/70">
            Registered Public Charitable Trust (Reg. No. 176/2008) for rural empowerment and education.
          </p>
        </div>

        <div className="bg-[#361e14] p-4 rounded-xl border border-[#ca8a04]/40 space-y-1">
          <Building className="w-5 h-5 text-[#fde047] mb-1" />
          <h4 className="font-extrabold text-xs text-white">Independent Trust Governance</h4>
          <p className="text-[11px] text-amber-100/70">
            KECTINDIA Trust (Reg. No. 176/2008) maintains independent legal registration, Trust management, 15 charitable projects, and isolated kect_india.db separate from Business Circles, while sharing Common Founder Sri Kota Narasimha Murthy.
          </p>
        </div>

        <div className="bg-[#361e14] p-4 rounded-xl border border-[#ca8a04]/40 space-y-1">
          <Award className="w-5 h-5 text-[#fde047] mb-1" />
          <h4 className="font-extrabold text-xs text-white">Pan-India Grassroots Reach</h4>
          <p className="text-[11px] text-amber-100/70">
            Active across all 28 States &amp; 8 Union Territories with 20 National Committees and 7 Cottage Sectors.
          </p>
        </div>
      </div>

      {/* Statutory Documents, Certificates & Archive Vault */}
      <div className="bg-[#2e1910] rounded-2xl p-5 border border-[#ca8a04]/40 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#ca8a04]/30 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#fde047]" />
            <div>
              <h3 className="font-black text-sm text-white">
                Statutory Documents, Certificates & Archive Vault ({documents.length})
              </h3>
              <p className="text-[11px] text-amber-200/80">
                Registered under {KECT_STATUTORY_PROFILE.governingAct} · Regd. {KECT_STATUTORY_PROFILE.registrationNumber}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 w-fit">
            KECT Circle Document Archive
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="bg-[#361e14] p-3.5 rounded-xl border border-[#ca8a04]/30 flex flex-col justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-black/40 text-[#fde047] border border-[#ca8a04]/30">
                    {doc.category}
                  </span>
                  <span className="text-[10px] font-mono text-amber-300/80">{doc.referenceNo}</span>
                </div>
                <h4 className="font-bold text-xs text-white flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#fde047] shrink-0" />
                  <span>{doc.title}</span>
                </h4>
                <p className="text-[11px] text-amber-100/75 line-clamp-2">{doc.summary}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#ca8a04]/20 text-[10px] text-amber-300/80">
                <span>Issued: {doc.issueDate}</span>
                <button
                  type="button"
                  onClick={() => setInspectDoc(doc)}
                  className="px-2.5 py-1 bg-[#fde047] text-[#2b1810] font-black rounded-lg flex items-center gap-1 cursor-pointer hover:bg-amber-300"
                >
                  <Eye className="w-3 h-3" />
                  <span>Inspect Record</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Inspect Statutory Document Modal */}
      {inspectDoc && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#2b1810] border-2 border-[#fde047] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-[#fdf6ec] relative">
            <button
              onClick={() => setInspectDoc(null)}
              className="absolute top-4 right-4 text-amber-300 hover:text-white p-1 rounded-lg bg-black/40 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="space-y-1 border-b border-[#ca8a04]/40 pb-3">
              <span className="text-[10px] font-bold uppercase text-[#fde047]">
                {inspectDoc.category} · {inspectDoc.id}
              </span>
              <h3 className="text-base font-black text-white">{inspectDoc.title}</h3>
              <p className="text-xs font-mono text-amber-300">Ref No: {inspectDoc.referenceNo}</p>
            </div>
            <div className="space-y-2 text-xs text-amber-100/90">
              <p><strong>Issuing Authority:</strong> {inspectDoc.issuedBy}</p>
              <p><strong>Issue / Effective Date:</strong> {inspectDoc.issueDate}</p>
              <div className="p-3 bg-black/40 rounded-xl border border-[#ca8a04]/30 leading-relaxed">
                {inspectDoc.summary}
              </div>
              {inspectDoc.fileUrl && (
                <div className="p-2 bg-black/40 rounded-xl border border-[#ca8a04]/30">
                  <img
                    src={inspectDoc.fileUrl}
                    alt={inspectDoc.title}
                    className="max-h-56 w-auto mx-auto rounded-lg object-contain"
                  />
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              {isMainAdminVerified && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-black/50 border border-[#ca8a04]/50 text-[#fde047] text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Extract</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setInspectDoc(null)}
                className="px-4 py-2 bg-[#fde047] text-[#2b1810] text-xs font-black rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
