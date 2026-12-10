import React, { useState, useMemo } from 'react';
import {
  Users,
  Award,
  Search,
  ShieldCheck,
  Building,
  Mail,
  Phone,
  Filter,
  Layers,
  MapPin,
  QrCode
} from 'lucide-react';
import {
  KECT_ADMINISTRATION_BOARD,
  KECT_NATIONAL_COMMITTEES,
  KECT_COMMITTEE_DESIGNATIONS
} from '../../data/kectInitialData';
import { useKect } from './KectContext';
import { APPROVED_PUBLIC_EMAIL_KECT, APPROVED_PUBLIC_PHONE, maskEmailDisplay, maskPhoneDisplay } from '../../utils/privacyMask';
import { KectAdminWingDashboard } from './KectAdminWingDashboard';
import { KectStateChairmenDashboard } from './KectStateChairmenDashboard';

interface TeamMember {
  id: string;
  name: string;
  designation: string;
  department: string;
  committee?: string;
  level: 'Administration' | 'National' | 'State' | 'District' | 'Mandal' | 'Village';
  location: string;
  experience?: string;
  phone?: string;
  email?: string;
  photoUrl: string;
  status: 'Active' | 'Elected' | 'Confirmed';
  bio?: string;
}

interface KectTeamViewProps {
  onOpenStateLayout?: (stateName: string) => void;
}

export const KectTeamView: React.FC<KectTeamViewProps> = ({ onOpenStateLayout }) => {
  const { approvedTeam, verifyQrRecord } = useKect();

  const [activeTab, setActiveTab] = useState<
    'approved_directory' | 'admin' | 'state_chairmen' | 'national' | 'hierarchy' | 'verify_qr'
  >('approved_directory');
  const [selectedCommittee, setSelectedCommittee] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [geoStateFilter, setGeoStateFilter] = useState<string>('all');
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  // QR Verification Lookup
  const [qrInput, setQrInput] = useState('');
  const [qrResult, setQrResult] = useState<Record<string, unknown> | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);

  const administrationTeam: TeamMember[] = KECT_ADMINISTRATION_BOARD.map((member) => ({
    ...member,
    level: 'Administration' as const
  }));

  const nationalCommittees = KECT_NATIONAL_COMMITTEES;

  const sampleNationalMembers: TeamMember[] = useMemo(
    () =>
      nationalCommittees.flatMap((comm, commIdx) =>
        KECT_COMMITTEE_DESIGNATIONS.map((desigTitle, desigIdx) => {
          const id = `NAT-${String(commIdx + 1).padStart(2, '0')}-${String(desigIdx + 1).padStart(2, '0')}`;
          const firstNames = [
            'Dr. Ramesh', 'Smt. Ananya', 'Sri Mahendra', 'Sri Suresh', 'Prof. Arvind',
            'Smt. Meenakshi', 'Sri Sudhir', 'Sri Rajesh', 'Dr. Sunita', 'Sri Prabhakar',
            'Sri Devendra', 'Smt. Kavitha', 'Sri Manoj', 'Sri Ashok', 'Smt. Sujatha',
            'Sri Naresh', 'Sri Vijay', 'Dr. Hemant', 'Smt. Pushpa', 'Sri Jagadish'
          ];
          const lastNames = [
            'Verma', 'Sharma', 'Patel', 'Reddy', 'Deshmukh', 'Choudhury', 'Iyer', 'Nair',
            'Singh', 'Gupta', 'Rao', 'Yadav', 'Joshi', 'Mukherjee', 'Bose', 'Pillai'
          ];
          const fn = firstNames[(commIdx * 3 + desigIdx) % firstNames.length];
          const ln = lastNames[(commIdx * 5 + desigIdx * 2) % lastNames.length];
          const zones = ['New Delhi', 'Hyderabad', 'Kolkata', 'Mumbai', 'Lucknow', 'Bengaluru', 'Bhopal', 'Chandigarh', 'Chennai', 'Guwahati'];
          const location = `${zones[(commIdx + desigIdx) % zones.length]}, India`;

          return {
            id,
            name: `${fn} ${ln}`,
            designation: desigTitle,
            department: comm,
            committee: comm,
            level: 'National' as const,
            location,
            experience: `${10 + (commIdx % 8)} Years Dedicated Public Experience`,
            phone: APPROVED_PUBLIC_PHONE,
            email: APPROVED_PUBLIC_EMAIL_KECT,
            photoUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
            status: 'Active' as const,
            bio: `Appointed to guide national policy, vocational implementation, and monitor district welfare progress for the ${comm} division.`
          };
        })
      ),
    [nationalCommittees]
  );

  const filteredNational = sampleNationalMembers.filter((m) => {
    const matchComm = selectedCommittee === 'all' || m.committee === selectedCommittee;
    const matchSearch =
      searchQuery.trim() === '' ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.designation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.committee && m.committee.toLowerCase().includes(searchQuery.toLowerCase())) ||
      m.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchComm && matchSearch;
  });

  const approvedStatesList = useMemo(
    () => Array.from(new Set(approvedTeam.map((m) => m.state))).sort(),
    [approvedTeam]
  );

  const filteredApprovedDirectory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return approvedTeam.filter((m) => {
      const matchState = geoStateFilter === 'all' || m.state === geoStateFilter;
      const matchQ =
        !q ||
        m.fullName.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q) ||
        m.categoryOrSkill.toLowerCase().includes(q) ||
        m.district.toLowerCase().includes(q) ||
        m.mandal.toLowerCase().includes(q) ||
        m.village.toLowerCase().includes(q) ||
        m.memberId.toLowerCase().includes(q);
      return matchState && matchQ;
    });
  }, [approvedTeam, geoStateFilter, searchQuery]);

  const handleVerifyQr = async (e: React.FormEvent) => {
    e.preventDefault();
    setQrError(null);
    setQrResult(null);
    if (!qrInput.trim()) return;
    const res = await verifyQrRecord(qrInput.trim());
    if (!res) {
      setQrError(`No official KECT INDIA record found for "${qrInput.trim()}".`);
    } else {
      setQrResult(res);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#241208] via-[#33170b] to-[#241208] p-5 rounded-2xl border border-amber-900/40 text-amber-50 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-amber-300">
                Main-Admin Approved Leadership & Skill Trainees Directory
              </span>
              <h2 className="text-xl font-bold text-amber-100 tracking-wide mt-0.5">
                KECT INDIA Our Team Directory ({230 + approvedTeam.length} Approved Members)
              </h2>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-xs text-amber-300/80 bg-black/30 px-3 py-1.5 rounded-lg border border-amber-900/30">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Pending / Rejected Never Published Here</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-2 mt-5 bg-black/40 p-1.5 rounded-xl border border-amber-900/30">
          <button
            onClick={() => setActiveTab('approved_directory')}
            className={`min-h-[44px] py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'approved_directory' ? 'bg-amber-500 text-stone-950 shadow' : 'text-amber-200 hover:bg-white/5'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Geographical ({approvedTeam.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`min-h-[44px] py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'admin' ? 'bg-amber-500 text-stone-950 shadow' : 'text-amber-200 hover:bg-white/5'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Administration Wing (10)</span>
          </button>
          <button
            onClick={() => setActiveTab('state_chairmen')}
            className={`min-h-[44px] py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'state_chairmen' ? 'bg-amber-500 text-stone-950 shadow' : 'text-amber-200 hover:bg-white/5'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>State Chairmen (36)</span>
          </button>
          <button
            onClick={() => setActiveTab('national')}
            className={`min-h-[44px] py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'national' ? 'bg-amber-500 text-stone-950 shadow' : 'text-amber-200 hover:bg-white/5'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>20 Nat. Committees</span>
          </button>
          <button
            onClick={() => setActiveTab('hierarchy')}
            className={`min-h-[44px] py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'hierarchy' ? 'bg-amber-500 text-stone-950 shadow' : 'text-amber-200 hover:bg-white/5'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>5-Tier Hierarchy</span>
          </button>
          <button
            onClick={() => setActiveTab('verify_qr')}
            className={`min-h-[44px] py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'verify_qr' ? 'bg-amber-500 text-stone-950 shadow' : 'text-amber-200 hover:bg-white/5'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Verify ID / QR</span>
          </button>
        </div>
      </div>

      {/* TAB 0: GEOGRAPHICAL APPROVED DIRECTORY (Auto-Published after Main Admin Approval) */}
      {activeTab === 'approved_directory' && (
        <div className="space-y-4">
          <div className="bg-[#351e13] p-4 rounded-xl border border-amber-900/40 flex flex-col sm:flex-row gap-3 text-xs">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-amber-400" />
              <input
                type="text"
                placeholder="Search approved Committee Members & Skill Trainees by State, District, Mandal, Village, Name, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[40px] pl-9 pr-3 py-2 bg-black/50 border border-amber-900/50 rounded-lg text-amber-100"
              />
            </div>
            <select
              value={geoStateFilter}
              onChange={(e) => setGeoStateFilter(e.target.value)}
              className="sm:w-64 min-h-[40px] px-3 py-2 bg-black/50 border border-amber-900/50 rounded-lg text-amber-100"
            >
              <option value="all">All States & UTs ({approvedTeam.length})</option>
              {approvedStatesList.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {filteredApprovedDirectory.length === 0 ? (
            <div className="bg-[#331c12] p-8 rounded-2xl border border-amber-900/40 text-center space-y-2">
              <Users className="w-10 h-10 text-amber-400/70 mx-auto" />
              <h4 className="text-sm font-bold text-amber-100">
                Geographical Approved Directory Ready
              </h4>
              <p className="text-xs text-amber-300/75 max-w-xl mx-auto">
                Whenever Main Admin approves a Committee Registration (National, State, District, Mandal, Village) or a
                Skill Development application, the verified member is automatically placed under their exact State →
                District → Mandal → Village here. Pending or rejected applications never appear in Our Team.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredApprovedDirectory.map((m) => (
                <div
                  key={m.memberId}
                  className="bg-[#331c12] p-4 rounded-xl border border-amber-700/50 space-y-2.5 text-xs shadow"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={m.photoUrl}
                      alt={m.fullName}
                      className="w-14 h-16 object-cover rounded-lg border-2 border-amber-400 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="font-mono text-[10px] text-emerald-400 font-bold block">
                        {m.memberId} · APPROVED
                      </span>
                      <h4 className="font-bold text-sm text-amber-100 truncate">{m.fullName}</h4>
                      <p className="text-amber-300 font-semibold truncate">{m.designation}</p>
                      <p className="text-[11px] text-amber-200/80 truncate">{m.categoryOrSkill}</p>
                    </div>
                  </div>
                  <div className="bg-black/35 p-2.5 rounded-lg border border-amber-900/40 text-[11px] text-amber-200/90 space-y-0.5">
                    {m.codNumber && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-amber-300 font-bold truncate">COD: {m.codNumber}</span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            m.cardStatus === 'Revoked'
                              ? 'bg-red-900/60 text-red-200'
                              : m.cardStatus === 'Suspended'
                              ? 'bg-orange-900/60 text-orange-200'
                              : 'bg-emerald-900/60 text-emerald-200'
                          }`}
                        >
                          {m.cardStatus || 'Active'}
                        </span>
                      </div>
                    )}
                    <div>
                      <strong>Location:</strong> {m.village}, {m.mandal}, {m.district}, {m.state}
                    </div>
                    <div>
                      <strong>Approved:</strong> {m.approvedAt.slice(0, 10)} · <strong>Contact:</strong> {m.mobileMasked}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 1: ADMINISTRATION WING (10 SLOTS) + STATUTORY CENTRAL BOARD */}
      {activeTab === 'admin' && (
        <div className="space-y-6">
          <KectAdminWingDashboard
            mode="team_portal"
            onOpenStateChairmen={() => setActiveTab('state_chairmen')}
          />

          <div className="space-y-3 pt-2 border-t border-amber-900/40">
            <div className="text-xs font-mono text-amber-300 font-bold uppercase">
              Statutory Founding &amp; Trust Advisory Board
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {administrationTeam.map((member) => (
                <div
                  key={member.id}
                  onClick={() => setSelectedMember(member)}
                  className="bg-[#331c12] hover:bg-[#3d2217] transition-all rounded-xl p-4 border border-amber-900/40 hover:border-amber-500/50 shadow-sm cursor-pointer group"
                >
                  <div className="flex items-start space-x-4">
                    <div className="relative flex-shrink-0">
                      <img
                        src={member.photoUrl}
                        alt={member.name}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = '/assets/tiles/founder_kota_narasimha_murthy.jpg';
                        }}
                        className="w-16 h-20 sm:w-20 sm:h-24 object-cover rounded-lg border-2 border-amber-600/50 group-hover:border-amber-400 shadow-md"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-[10px] text-amber-400/80">
                        <span className="font-mono">{member.id}</span>
                        <span>{member.location}</span>
                      </div>
                      <h4 className="text-sm sm:text-base font-bold text-amber-100 mt-1 truncate">{member.name}</h4>
                      <p className="text-xs font-semibold text-amber-400 truncate">{member.designation}</p>
                      {member.id !== 'ADM-07' && member.id !== 'ADM-08' && member.bio && (
                        <p className="text-[11px] text-amber-200/70 mt-0.5 line-clamp-2">{member.bio}</p>
                      )}
                      {member.id !== 'ADM-06' && member.id !== 'ADM-07' && member.id !== 'ADM-08' && (
                        <div className="flex items-center space-x-3 mt-3 text-[11px] text-amber-300/80">
                          <span className="flex items-center space-x-1">
                            <Phone className="w-3 h-3 text-amber-400" />
                            <span>
                              {member.phone === APPROVED_PUBLIC_PHONE
                                ? APPROVED_PUBLIC_PHONE
                                : maskPhoneDisplay(member.phone)}
                            </span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Mail className="w-3 h-3 text-amber-400" />
                            <span className="truncate max-w-[140px]">
                              {member.email === APPROVED_PUBLIC_EMAIL_KECT
                                ? APPROVED_PUBLIC_EMAIL_KECT
                                : maskEmailDisplay(member.email)}
                            </span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 1B: ALL-INDIA STATE COMMITTEE CHAIRMEN (36 STATES & UTs) */}
      {activeTab === 'state_chairmen' && (
        <KectStateChairmenDashboard
          mode="public_portal"
          onOpenStateLayout={onOpenStateLayout}
        />
      )}

      {/* TAB 2: 20 NATIONAL COMMITTEES */}
      {activeTab === 'national' && (
        <div className="space-y-4">
          <div className="bg-[#351e13] p-4 rounded-xl border border-amber-900/40 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-amber-400" />
              <input
                type="text"
                placeholder="Search by name, role, committee or zone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-xs text-amber-100"
              />
            </div>
            <div className="relative sm:w-72">
              <Filter className="w-4 h-4 absolute left-3 top-3 text-amber-400" />
              <select
                value={selectedCommittee}
                onChange={(e) => setSelectedCommittee(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-xs text-amber-100"
              >
                <option value="all">All 20 National Committees (220 Positions)</option>
                {nationalCommittees.map((comm, idx) => (
                  <option key={comm} value={comm}>
                    {idx + 1}. {comm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredNational.map((member) => (
              <div
                key={member.id}
                onClick={() => setSelectedMember(member)}
                className="bg-[#331c12] hover:bg-[#3d2217] transition-all rounded-xl p-3.5 border border-amber-900/40 cursor-pointer"
              >
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-300 font-bold shrink-0 text-xs">
                    {member.name
                      .split(' ')
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-mono text-amber-400/80">{member.id}</span>
                      <span className="text-emerald-400">{member.status}</span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-amber-100 truncate">{member.name}</h4>
                    <p className="text-[11px] font-semibold text-amber-400 truncate">{member.designation}</p>
                    <p className="text-[10px] text-amber-300/70 truncate mt-0.5">{member.committee}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: HIERARCHY */}
      {activeTab === 'hierarchy' && (
        <div className="space-y-3">
          {[
            {
              tier: 'Level 1: National Committees (20 Specialized Councils)',
              scope: 'All India Secretariat · Visakhapatnam & New Delhi',
              desc: 'National Executive, Observative, Planning, Disciplinary, Self-Employment, Publicity, Education, Hospital, Law, Finance & Energy Councils.'
            },
            {
              tier: 'Level 2: State Committees (18 Categories · All 36 States & UTs)',
              scope: 'State Capital Headquarters',
              desc: 'State Committee coordinators, verification desks, and district training oversight.'
            },
            {
              tier: 'Level 3: District Committees (12 Specialized Divisions)',
              scope: 'District Collectorate Headquarters',
              desc: 'District level field scrutiny, hospital/education coordination, and skill workshop clusters.'
            },
            {
              tier: 'Level 4: Taluka / Block / Mandal Committees (9 Categories)',
              scope: 'Mandal & Block Hubs',
              desc: 'Local skill enrollment, welfare outreach, and village cluster monitoring.'
            },
            {
              tier: 'Level 5: Village Committees (12 Office Bearers + 6 Executive Members)',
              scope: 'Gram Panchayat & Rural Villages',
              desc: 'Dedicated village chairman, vice-chairman (hospital), secretary (mini departmental stores), joint secretary, treasurer, portfolio members, and 6 executive seats.'
            }
          ].map((layer, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-[#331c12] border border-amber-800/50 space-y-1.5 text-xs">
              <h4 className="font-bold text-sm text-amber-100">{layer.tier}</h4>
              <div className="text-amber-400 font-semibold">{layer.scope}</div>
              <p className="text-amber-200/80">{layer.desc}</p>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: PUBLIC QR / OFFICIAL ID & COD VERIFICATION */}
      {activeTab === 'verify_qr' && (
        <div className="bg-[#331c12] p-5 rounded-2xl border border-amber-700/50 space-y-4">
          <div>
            <h3 className="text-base font-bold text-amber-100">
              Online QR & Official COD Verification (Authorised Public Fields Only)
            </h3>
            <p className="text-xs text-amber-300/80 mt-0.5">
              Enter COD Number (KECT-COD-...), Card Number, or Application ID. Personal contacts & Aadhaar are never exposed publicly.
            </p>
          </div>
          <form onSubmit={handleVerifyQr} className="flex flex-col sm:flex-row gap-3 text-xs">
            <input
              type="text"
              placeholder="Enter COD Number (e.g. KECT-COD-2026-...), Application ID, or Card Number"
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              className="flex-1 min-h-[42px] px-3.5 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
            />
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl cursor-pointer"
            >
              Verify Authenticity
            </button>
          </form>
          {qrError && <p className="text-xs text-red-300">{qrError}</p>}
          {qrResult && (
            <div className="bg-black/40 p-4 rounded-xl border border-emerald-500/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-amber-400 block">COD Number</span>
                <strong className="font-mono text-amber-200">
                  {String(qrResult.codNumber || qrResult.cardNumber || '—')}
                </strong>
              </div>
              <div>
                <span className="text-amber-400 block">Card Type</span>
                <strong className="text-white">{String(qrResult.cardType || qrResult.category || '—')}</strong>
              </div>
              <div>
                <span className="text-amber-400 block">Candidate Name</span>
                <strong className="text-white">{String(qrResult.fullName || '—')}</strong>
              </div>
              <div>
                <span className="text-amber-400 block">Committee Level / Welfare Category</span>
                <span className="text-amber-100">{String(qrResult.committeeLevel || qrResult.category || '—')}</span>
              </div>
              <div>
                <span className="text-amber-400 block">Issuing Authority</span>
                <strong className="text-emerald-300">{String(qrResult.issuingAuthority || 'KECTINDIA')}</strong>
              </div>
              <div>
                <span className="text-amber-400 block">Trust Registration No.</span>
                <strong className="font-mono text-emerald-300">{String(qrResult.trustRegistrationNumber || '176/2008')}</strong>
              </div>
              <div>
                <span className="text-amber-400 block">Issue Date</span>
                <span className="text-amber-100">{String(qrResult.issueDate || '—')}</span>
              </div>
              <div>
                <span className="text-amber-400 block">Card Status</span>
                <strong
                  className={
                    qrResult.cardStatus === 'Revoked' || qrResult.cardStatus === 'Suspended'
                      ? 'text-red-300'
                      : qrResult.verified
                      ? 'text-emerald-400'
                      : 'text-amber-300'
                  }
                >
                  {String(qrResult.cardStatus || qrResult.status)}
                </strong>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Member Details Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#2b1810] border border-amber-600/40 rounded-2xl max-w-lg w-full p-6 text-amber-50 shadow-2xl relative">
            <button
              onClick={() => setSelectedMember(null)}
              className="absolute top-4 right-4 text-amber-400 hover:text-white p-1.5 rounded-lg bg-black/40 cursor-pointer"
            >
              ✕
            </button>
            <div className="flex items-start space-x-4">
              <img
                src={selectedMember.photoUrl}
                alt={selectedMember.name}
                className="w-20 h-24 object-cover rounded-xl border-2 border-amber-500 shrink-0"
              />
              <div className="min-w-0">
                <span className="text-[10px] font-mono text-amber-400">{selectedMember.id}</span>
                <h3 className="text-lg font-bold text-amber-100">{selectedMember.name}</h3>
                <p className="text-xs font-semibold text-amber-400">{selectedMember.designation}</p>
                <p className="text-xs text-amber-200/80 mt-1">{selectedMember.bio}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
