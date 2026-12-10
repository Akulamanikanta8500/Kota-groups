import React, { useMemo, useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { ApprovedNgo, ApprovedPartner, PartnerCategory } from '../../../types';
import { MainNavTab, TeamSubSection } from '../MainNavbar';
import { GeographicalDropdownBar } from '../../common/GeographicalDropdownBar';
import { OurTeamGeoExplorer } from '../../common/OurTeamGeoExplorer';
import { getTalukasForAssembly } from '../../../data/indianStates';
import {
  Building2,
  UserCheck,
  Search,
  MapPin,
  FileText,
  Plus,
  Edit3,
  ShieldCheck,
  Award,
  X,
  CheckCircle2,
  Upload,
  Lock,
  Layers
} from 'lucide-react';
import { LeadershipVoicePlayer } from '../../accessibility/LeadershipVoicePlayer';

interface OurTeamViewProps {
  subSection: TeamSubSection;
  onSelectTab: (tab: MainNavTab, options?: { teamSub?: TeamSubSection }) => void;
  onOpenAdmin: () => void;
}

const CIRCLE_LEVELS: {
  id: PartnerCategory;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'state',
    title: '1. State Level Partners',
    subtitle: 'Authorized State-level coordination circles across 28 States & 8 UTs'
  },
  {
    id: 'parliamentary',
    title: '2. Parliamentary Constituency Level Partners',
    subtitle: 'Lok Sabha Parliamentary Constituency execution & monitoring partners'
  },
  {
    id: 'assembly',
    title: '3. Assembly Constituency Level Partners',
    subtitle: 'Vidhan Sabha Assembly Constituency operational partners'
  },
  {
    id: 'taluka',
    title: '4. Taluka / Block / Mandal Level Partners',
    subtitle: 'Grassroots Taluka, Block & Mandal project implementation partners'
  }
];

export const OurTeamView: React.FC<OurTeamViewProps> = ({
  subSection,
  onSelectTab,
  onOpenAdmin
}) => {
  const {
    approvedNgos,
    approvedPartners,
    publicTeamMembers,
    selectedGeography,
    isAdminLoggedIn,
    allStatesData,
    addApprovedNgoDirect,
    updateApprovedNgo,
    addApprovedPartnerDirect,
    updateApprovedPartner
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [circleFilter, setCircleFilter] = useState<'all' | PartnerCategory>('all');
  const [partnersDisplayMode, setPartnersDisplayMode] = useState<'all_circles' | 'circle_levels'>('all_circles');
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  // Admin NGO Add/Edit Modal state
  const [ngoModalOpen, setNgoModalOpen] = useState(false);
  const [editingNgo, setEditingNgo] = useState<ApprovedNgo | null>(null);
  const [ngoForm, setNgoForm] = useState({
    ngoName: '',
    registrationDetails: '',
    founderChairmanName: '',
    mobile: '',
    whatsapp: '',
    email: '',
    officeAddress: '',
    state: 'Andhra Pradesh',
    activities: '',
    logoUrl: './assets/aistudio/kg_log_5b02f426.jpeg',
    photoUrls: [] as string[]
  });
  const [ngoError, setNgoError] = useState<string | null>(null);

  // Admin Partner Add/Edit Modal state
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<ApprovedPartner | null>(null);
  const [partnerForm, setPartnerForm] = useState({
    fullName: '',
    designation: 'State Level Partner',
    category: 'state' as PartnerCategory,
    state: 'Andhra Pradesh',
    district: '',
    parliamentaryConstituency: '',
    assemblyConstituency: '',
    taluka: '',
    block: '',
    mandal: '',
    orgName: '',
    orgLogoUrl: '',
    qualification: '',
    experience: '',
    publicMessage: '',
    contactMobile: '',
    contactEmail: '',
    photoUrl: './assets/aistudio/kg_log_5b02f426.jpeg'
  });
  const [partnerError, setPartnerError] = useState<string | null>(null);

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });

  // Filtered NGOs
  const filteredNgos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return approvedNgos.filter((ngo) => {
      if (
        selectedGeography.state &&
        ngo.state.toLowerCase() !== selectedGeography.state.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return (
        ngo.ngoName.toLowerCase().includes(q) ||
        ngo.founderChairmanName.toLowerCase().includes(q) ||
        ngo.state.toLowerCase().includes(q) ||
        ngo.registrationDetails.toLowerCase().includes(q) ||
        ngo.ngoId.toLowerCase().includes(q)
      );
    });
  }, [approvedNgos, searchQuery, selectedGeography.state]);

  // Filtered Partners
  const filteredPartners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return approvedPartners.filter((p) => {
      if (circleFilter !== 'all' && p.category !== circleFilter) return false;
      if (
        selectedGeography.state &&
        p.state.toLowerCase() !== selectedGeography.state.toLowerCase()
      ) {
        return false;
      }
      if (
        selectedGeography.parliamentaryConstituency &&
        p.parliamentaryConstituency &&
        p.parliamentaryConstituency.toLowerCase() !==
          selectedGeography.parliamentaryConstituency.toLowerCase()
      ) {
        return false;
      }
      if (
        selectedGeography.assemblyConstituency &&
        p.assemblyConstituency &&
        p.assemblyConstituency.toLowerCase() !==
          selectedGeography.assemblyConstituency.toLowerCase()
      ) {
        return false;
      }
      if (
        selectedGeography.taluka &&
        p.taluka &&
        p.taluka.toLowerCase() !== selectedGeography.taluka.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.designation.toLowerCase().includes(q) ||
        p.partnerId.toLowerCase().includes(q) ||
        (p.circleId && p.circleId.toLowerCase().includes(q)) ||
        (p.orgName && p.orgName.toLowerCase().includes(q)) ||
        p.state.toLowerCase().includes(q) ||
        (p.parliamentaryConstituency && p.parliamentaryConstituency.toLowerCase().includes(q)) ||
        (p.assemblyConstituency && p.assemblyConstituency.toLowerCase().includes(q)) ||
        (p.taluka && p.taluka.toLowerCase().includes(q))
      );
    });
  }, [approvedPartners, searchQuery, circleFilter, selectedGeography]);

  const openAddNgoModal = () => {
    setEditingNgo(null);
    setNgoError(null);
    setNgoForm({
      ngoName: '',
      registrationDetails: '',
      founderChairmanName: '',
      mobile: '',
      whatsapp: '',
      email: '',
      officeAddress: '',
      state: selectedGeography.state || 'Andhra Pradesh',
      activities: '',
      logoUrl: './assets/aistudio/kg_log_5b02f426.jpeg',
      photoUrls: []
    });
    setNgoModalOpen(true);
  };

  const openEditNgoModal = (ngo: ApprovedNgo) => {
    setEditingNgo(ngo);
    setNgoError(null);
    setNgoForm({
      ngoName: ngo.ngoName,
      registrationDetails: ngo.registrationDetails,
      founderChairmanName: ngo.founderChairmanName,
      mobile: ngo.mobile,
      whatsapp: ngo.whatsapp,
      email: ngo.email,
      officeAddress: ngo.officeAddress,
      state: ngo.state,
      activities: ngo.activities,
      logoUrl: ngo.logoUrl,
      photoUrls: ngo.photoUrls || []
    });
    setNgoModalOpen(true);
  };

  const handleSaveNgo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ngoForm.ngoName.trim() || !ngoForm.founderChairmanName.trim() || !ngoForm.mobile.trim()) {
      setNgoError('NGO Name, Founder/Chairman Name, and Mobile Number are required.');
      return;
    }
    if (editingNgo) {
      updateApprovedNgo(editingNgo.id, ngoForm);
      setAdminNotice(`Updated NGO profile: ${ngoForm.ngoName}`);
    } else {
      const id = addApprovedNgoDirect(ngoForm);
      setAdminNotice(`Added approved NGO (${id}) to Our Team -> NGOs.`);
    }
    setNgoModalOpen(false);
    setTimeout(() => setAdminNotice(null), 4000);
  };

  const openAddPartnerModal = () => {
    setEditingPartner(null);
    setPartnerError(null);
    setPartnerForm({
      fullName: '',
      designation: 'State Level Partner',
      category: 'state',
      state: selectedGeography.state || 'Andhra Pradesh',
      district: '',
      parliamentaryConstituency: '',
      assemblyConstituency: '',
      taluka: '',
      block: '',
      mandal: '',
      orgName: '',
      orgLogoUrl: '',
      qualification: '',
      experience: '',
      publicMessage: '',
      contactMobile: '',
      contactEmail: '',
      photoUrl: './assets/aistudio/kg_log_5b02f426.jpeg'
    });
    setPartnerModalOpen(true);
  };

  const openEditPartnerModal = (p: ApprovedPartner) => {
    setEditingPartner(p);
    setPartnerError(null);
    setPartnerForm({
      fullName: p.fullName,
      designation: p.designation,
      category: p.category,
      state: p.state,
      district: p.district || '',
      parliamentaryConstituency: p.parliamentaryConstituency || '',
      assemblyConstituency: p.assemblyConstituency || '',
      taluka: p.taluka || '',
      block: p.block || '',
      mandal: p.mandal || '',
      orgName: p.orgName || '',
      orgLogoUrl: p.orgLogoUrl || '',
      qualification: p.qualification || '',
      experience: p.experience || '',
      publicMessage: p.publicMessage || '',
      contactMobile: p.contactMobile || '',
      contactEmail: p.contactEmail || '',
      photoUrl: p.photoUrl
    });
    setPartnerModalOpen(true);
  };

  const handleSavePartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerForm.fullName.trim() || !partnerForm.state.trim()) {
      setPartnerError('Partner Full Name and State are required.');
      return;
    }
    if (editingPartner) {
      updateApprovedPartner(editingPartner.id, {
        ...partnerForm,
        companyName: partnerForm.orgName || editingPartner.companyName
      });
      setAdminNotice(`Updated Partner profile: ${partnerForm.fullName}`);
    } else {
      const id = addApprovedPartnerDirect({
        ...partnerForm,
        companyId: 'kota_group_india',
        companyName: partnerForm.orgName || 'KOTA GROUP INDIA'
      });
      setAdminNotice(`Added approved Partner (${id}) to Our Team -> Partners.`);
    }
    setPartnerModalOpen(false);
    setTimeout(() => setAdminNotice(null), 4000);
  };

  // Cascading lists for Admin Partner modal
  const selectedStateObj = allStatesData.find((s) => s.name === partnerForm.state);
  const modalPCs = selectedStateObj?.parliamentaryConstituencies || [];
  const selectedPCObj = modalPCs.find((p) => p.name === partnerForm.parliamentaryConstituency);
  const modalACs = selectedPCObj?.assemblyConstituencies || [];
  const modalTalukas =
    partnerForm.state && partnerForm.parliamentaryConstituency && partnerForm.assemblyConstituency
      ? getTalukasForAssembly(
          partnerForm.state,
          partnerForm.parliamentaryConstituency,
          partnerForm.assemblyConstituency
        )
      : [];

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 pb-24 md:pb-12 space-y-8">
      {/* Page Header */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#064e3b] text-[#fbbf24] rounded-full text-xs font-bold border border-[#fbbf24]/50">
          <ShieldCheck className="w-4 h-4" />
          <span>Verified National Governance Directory</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-display">
          Our Team — Associated NGOs &amp; Circle Partners
        </h1>
        <p className="text-xs sm:text-sm text-[#a7f3d0] leading-relaxed">
          Only Main Admin–approved Associated NGOs and verified Geographical Partners appear in this official directory across India&apos;s 28 States &amp; 8 Union Territories.
        </p>
      </div>

      {/* Primary Section Switcher: 1. NGOs | 2. Partners */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onSelectTab('team', { teamSub: 'ngos' })}
          className={`min-h-[46px] px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 cursor-pointer border-2 ${
            subSection === 'ngos'
              ? 'bg-[#fbbf24] text-[#022c22] border-[#fde68a] shadow-lg'
              : 'bg-[#064e3b] text-[#ecfdf5] border-emerald-700 hover:border-[#fbbf24]/60'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>1. Associated NGOs ({approvedNgos.length})</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('team', { teamSub: 'partners' })}
          className={`min-h-[46px] px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 cursor-pointer border-2 ${
            subSection === 'partners'
              ? 'bg-[#fbbf24] text-[#022c22] border-[#fde68a] shadow-lg'
              : 'bg-[#064e3b] text-[#ecfdf5] border-emerald-700 hover:border-[#fbbf24]/60'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>2. Approved Team &amp; Partners ({publicTeamMembers.length})</span>
        </button>
      </div>

      {adminNotice && (
        <div className="max-w-3xl mx-auto p-3.5 rounded-xl bg-emerald-900 border border-[#fbbf24] text-[#ecfdf5] text-xs font-bold flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#fbbf24]" />
          <span>{adminNotice}</span>
        </div>
      )}

      {/* Search + Geography Filter Strip */}
      <div className="bg-[#064e3b] border border-[#fbbf24]/40 rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shadow-lg">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#fbbf24] absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              subSection === 'ngos'
                ? 'Search approved NGOs by name, registration, chairman, or state...'
                : 'Search approved partners by name, Circle ID, Partner ID, constituency, or mandal...'
            }
            className="w-full min-h-[44px] pl-10 pr-4 py-2 text-xs sm:text-sm bg-[#022c22] border border-emerald-700 text-white placeholder-emerald-300/60 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#fbbf24]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <GeographicalDropdownBar variant="compact" />

          {isAdminLoggedIn ? (
            <button
              type="button"
              onClick={subSection === 'ngos' ? openAddNgoModal : openAddPartnerModal}
              className="min-h-[42px] px-4 py-2 bg-[#fbbf24] hover:brightness-105 text-[#022c22] font-black text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow"
            >
              <Plus className="w-4 h-4" />
              <span>{subSection === 'ngos' ? 'Add Approved NGO' : 'Add Approved Partner'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="min-h-[42px] px-3.5 py-2 bg-[#022c22] hover:bg-emerald-950 text-[#fde68a] border border-[#fbbf24]/40 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[#fbbf24]" />
              <span>Admin Manage</span>
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          SECTION 1: APPROVED NGOs DIRECTORY
          ===================================================================== */}
      {subSection === 'ngos' && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-800 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#fbbf24]">
                Our Team · Section 1
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white font-display">
                Associated &amp; Approved NGOs
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('registrations')}
              className="self-start sm:self-auto px-4 py-2 bg-gradient-to-r from-[#fbbf24] to-[#d97706] text-[#022c22] font-black text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Apply as Associated NGO</span>
            </button>
          </div>

          {filteredNgos.length === 0 ? (
            <div className="bg-[#064e3b] border-2 border-dashed border-[#fbbf24]/50 rounded-2xl p-8 text-center space-y-4">
              <Building2 className="w-12 h-12 text-[#fbbf24] mx-auto opacity-85" />
              <div className="space-y-1 max-w-lg mx-auto">
                <h3 className="text-lg font-black text-white">
                  No Approved NGOs Listed Yet
                </h3>
                <p className="text-xs text-[#a7f3d0] leading-relaxed">
                  Only authentic NGOs approved by the Main Admin are displayed here. Organizations can submit their NGO registration form with certificates and logo; once Stage-1 approval is granted by Main Admin, the NGO profile appears here automatically.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectTab('registrations')}
                  className="px-5 py-2.5 bg-[#fbbf24] text-[#022c22] font-black text-xs rounded-xl cursor-pointer"
                >
                  Submit NGO Application
                </button>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="px-5 py-2.5 bg-[#022c22] text-[#fde68a] border border-[#fbbf24]/50 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Main Admin Controls
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredNgos.map((ngo) => (
                <div
                  key={ngo.id}
                  className="bg-[#064e3b] border border-[#fbbf24]/50 rounded-2xl p-5 shadow-xl space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start gap-4">
                      <div className="w-20 h-20 rounded-xl bg-[#022c22] border-2 border-[#fbbf24] overflow-hidden shrink-0 flex items-center justify-center p-1">
                        <img
                          src={ngo.logoUrl || './assets/aistudio/kg_log_5b02f426.jpeg'}
                          alt={`${ngo.ngoName} Logo`}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded bg-[#022c22] text-[#fbbf24] border border-[#fbbf24]/40">
                            {ngo.ngoId}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-600/50">
                            Verified &amp; Approved · {ngo.approvedDate}
                          </span>
                        </div>
                        <h3 className="text-base font-black text-white leading-snug">
                          {ngo.ngoName}
                        </h3>
                        <p className="text-xs text-[#fde68a] font-semibold">
                          Founder / Chairman: <strong className="text-white">{ngo.founderChairmanName}</strong>
                        </p>
                        <p className="text-[11px] text-[#a7f3d0]">{ngo.registrationDetails}</p>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#022c22]/80 border border-emerald-800 space-y-1.5 text-xs">
                      <p className="text-[#ecfdf5] leading-relaxed">
                        <strong className="text-[#fbbf24]">Activities:</strong> {ngo.activities}
                      </p>
                      <p className="text-[#a7f3d0] flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#fbbf24] shrink-0 mt-0.5" />
                        <span>
                          {ngo.officeAddress} ({ngo.state})
                        </span>
                      </p>
                    </div>

                    {ngo.photoUrls && ngo.photoUrls.length > 0 && (
                      <div className="grid grid-cols-3 gap-2">
                        {ngo.photoUrls.slice(0, 3).map((url, idx) => (
                          <div
                            key={idx}
                            className="h-20 rounded-lg overflow-hidden border border-emerald-700 bg-[#022c22]"
                          >
                            <img
                              src={url}
                              alt={`${ngo.ngoName} activity ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-emerald-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[11px] font-semibold text-[#a7f3d0] inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#fbbf24]" />
                      <span>Verified Official NGO Partner · Privacy Protected</span>
                    </span>
                    {isAdminLoggedIn && (
                      <button
                        type="button"
                        onClick={() => openEditNgoModal(ngo)}
                        className="px-3 py-1.5 rounded-lg bg-[#022c22] hover:bg-emerald-950 text-[#fbbf24] border border-[#fbbf24]/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          SECTION 2: APPROVED PARTNERS ORGANIZED BY GEOGRAPHICAL CIRCLE
          ===================================================================== */}
      {subSection === 'partners' && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-800 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#fbbf24]">
                Our Team · Section 2
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white font-display">
                Authorized Team &amp; Partners Across All Circles
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPartnersDisplayMode('all_circles')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5 ${
                  partnersDisplayMode === 'all_circles'
                    ? 'bg-[#fbbf24] text-[#022c22]'
                    : 'bg-[#064e3b] text-[#ecfdf5] border border-emerald-700 hover:border-[#fbbf24]/50'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>All Circles &amp; State/District/Taluka/Block/Mandal</span>
              </button>
              <button
                type="button"
                onClick={() => setPartnersDisplayMode('circle_levels')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  partnersDisplayMode === 'circle_levels'
                    ? 'bg-[#fbbf24] text-[#022c22]'
                    : 'bg-[#064e3b] text-[#ecfdf5] border border-emerald-700 hover:border-[#fbbf24]/50'
                }`}
              >
                Constituency Levels
              </button>
            </div>
          </div>

          {partnersDisplayMode === 'all_circles' ? (
            <OurTeamGeoExplorer
              members={publicTeamMembers}
              variant="dark"
              selectedGeography={selectedGeography}
              allowCircleFilter={true}
              showHeader={false}
              emptyActionLabel="Apply for Partner Registration"
              onEmptyAction={() => onSelectTab('registrations')}
            />
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All Levels' },
                    { id: 'state', label: 'State' },
                    { id: 'parliamentary', label: 'Parliamentary' },
                    { id: 'assembly', label: 'Assembly' },
                    { id: 'taluka', label: 'Taluka / Block / Mandal' }
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setCircleFilter(pill.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      circleFilter === pill.id
                        ? 'bg-[#fbbf24] text-[#022c22]'
                        : 'bg-[#064e3b] text-[#ecfdf5] border border-emerald-700 hover:border-[#fbbf24]/50'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              <div className="space-y-8">
                {CIRCLE_LEVELS.filter((lvl) => circleFilter === 'all' || circleFilter === lvl.id).map(
                  (level) => {
                    const members = filteredPartners.filter((p) => p.category === level.id);
                return (
                  <div
                    key={level.id}
                    className="bg-[#064e3b]/60 border border-[#fbbf24]/30 rounded-2xl p-4 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-800 pb-3">
                      <div>
                        <h3 className="text-base sm:text-lg font-black text-[#fbbf24] font-display">
                          {level.title}
                        </h3>
                        <p className="text-xs text-[#a7f3d0]">{level.subtitle}</p>
                      </div>
                      <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-[#022c22] border border-[#fbbf24]/40 text-xs font-bold text-[#fde68a]">
                        {members.length} Approved Partner{members.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    {members.length === 0 ? (
                      <div className="p-5 rounded-xl bg-[#022c22]/60 border border-dashed border-emerald-700 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                        <span className="text-[#a7f3d0]">
                          No approved partners match the current filter in {level.title}.
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectTab('registrations')}
                          className="px-4 py-2 rounded-lg bg-[#fbbf24] text-[#022c22] font-black cursor-pointer shrink-0"
                        >
                          Apply for {level.title.split('.')[1].trim()}
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {members.map((partner) => (
                          <div
                            key={partner.id}
                            className="bg-[#022c22] border border-[#fbbf24]/40 rounded-xl p-4 shadow-lg space-y-3 flex flex-col justify-between"
                          >
                            <div className="space-y-3">
                              <div className="flex items-start gap-3">
                                <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#064e3b] border-2 border-[#fbbf24] shrink-0">
                                  <img
                                    src={
                                      partner.photoUrl ||
                                      './assets/aistudio/kg_log_5b02f426.jpeg'
                                    }
                                    alt={partner.fullName}
                                    className="w-full h-full object-cover object-top"
                                  />
                                </div>
                                <div className="flex-1 min-w-0 space-y-1">
                                  <span className="inline-block text-[10px] font-mono font-black px-2 py-0.5 rounded bg-[#064e3b] text-[#fbbf24] border border-[#fbbf24]/40">
                                    {partner.partnerId}
                                  </span>
                                  <h4 className="text-sm font-black text-white leading-snug">
                                    {partner.fullName}
                                  </h4>
                                  <p className="text-[11px] font-bold text-[#fde68a]">
                                    {partner.designation}
                                  </p>
                                  {partner.orgName && (
                                    <p className="text-[11px] text-[#a7f3d0] truncate">
                                      {partner.orgName}
                                    </p>
                                  )}
                                </div>
                                {partner.orgLogoUrl && (
                                  <div className="w-10 h-10 rounded-lg bg-white p-0.5 border border-[#fbbf24]/50 shrink-0">
                                    <img
                                      src={partner.orgLogoUrl}
                                      alt="Org Logo"
                                      className="w-full h-full object-contain"
                                    />
                                  </div>
                                )}
                              </div>

                              <div className="p-2.5 rounded-lg bg-[#064e3b]/60 border border-emerald-800 space-y-1 text-[11px]">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-emerald-300">State:</span>
                                  <strong className="text-white">{partner.state}</strong>
                                </div>
                                {partner.district && (
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-emerald-300">District:</span>
                                    <strong className="text-white">{partner.district}</strong>
                                  </div>
                                )}
                                {partner.parliamentaryConstituency && (
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-emerald-300">Parliamentary:</span>
                                    <strong className="text-white">
                                      {partner.parliamentaryConstituency}
                                    </strong>
                                  </div>
                                )}
                                {partner.assemblyConstituency && (
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-emerald-300">Assembly:</span>
                                    <strong className="text-white">
                                      {partner.assemblyConstituency}
                                    </strong>
                                  </div>
                                )}
                                {partner.taluka && (
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-emerald-300">Taluka / Mandal:</span>
                                    <strong className="text-white">{partner.taluka}</strong>
                                  </div>
                                )}
                                {partner.block && (
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-emerald-300">Block:</span>
                                    <strong className="text-white">{partner.block}</strong>
                                  </div>
                                )}
                                {partner.mandal && partner.mandal !== partner.taluka && (
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-emerald-300">Mandal:</span>
                                    <strong className="text-white">{partner.mandal}</strong>
                                  </div>
                                )}
                                {partner.circleId && (
                                  <div className="pt-1 border-t border-emerald-800/80 font-mono text-[10px] text-[#fbbf24] break-all">
                                    Circle ID: {partner.circleId}
                                  </div>
                                )}
                              </div>

                              {(partner.publicMessage || partner.qualification || partner.experience) && (
                                <div className="text-[11px] text-[#a7f3d0] space-y-1">
                                  {partner.publicMessage && (
                                    <div className="space-y-2">
                                      <p className="text-[#ecfdf5] italic leading-relaxed">
                                        &ldquo;{partner.publicMessage}&rdquo;
                                      </p>
                                      <LeadershipVoicePlayer
                                        id={`partner-msg-${partner.id}`}
                                        speakerName={partner.fullName}
                                        speakerRole={partner.designation || 'Managing Partner'}
                                        roleTone="partner"
                                        variant="dark"
                                        messageText={partner.publicMessage}
                                      />
                                    </div>
                                  )}
                                  {partner.qualification && (
                                    <p>
                                      <Award className="w-3 h-3 inline mr-1 text-[#fbbf24]" />
                                      Qualification: {partner.qualification}
                                    </p>
                                  )}
                                  {partner.experience && (
                                    <p>Experience: {partner.experience}</p>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="pt-2 border-t border-emerald-900 flex items-center justify-between gap-2 text-[11px]">
                              <div className="flex items-center gap-1.5 text-emerald-300 font-semibold min-w-0">
                                <ShieldCheck className="w-3.5 h-3.5 text-[#fbbf24] shrink-0" />
                                <span className="truncate">Approved Partner</span>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[10px] text-emerald-300">
                                  {partner.approvedDate}
                                </span>
                                {isAdminLoggedIn && (
                                  <button
                                    type="button"
                                    onClick={() => openEditPartnerModal(partner)}
                                    className="px-2 py-1 rounded bg-[#064e3b] text-[#fbbf24] border border-[#fbbf24]/40 font-bold cursor-pointer"
                                  >
                                    Edit
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }
            )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          ADMIN MODAL: ADD / EDIT APPROVED NGO
          ===================================================================== */}
      {ngoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveNgo}
            className="w-full max-w-2xl bg-[#022c22] border-2 border-[#fbbf24] rounded-2xl p-6 text-white space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-emerald-800 pb-3">
              <h3 className="text-base font-black text-[#fbbf24]">
                {editingNgo ? `Edit Approved NGO (${editingNgo.ngoId})` : 'Add Approved NGO to Our Team'}
              </h3>
              <button
                type="button"
                onClick={() => setNgoModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#064e3b] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {ngoError && (
              <div className="p-3 rounded-xl bg-red-950 border border-red-500 text-xs font-bold text-red-200">
                {ngoError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">NGO Name *</label>
                <input
                  type="text"
                  required
                  value={ngoForm.ngoName}
                  onChange={(e) => setNgoForm({ ...ngoForm, ngoName: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Registration Details *</label>
                <input
                  type="text"
                  required
                  value={ngoForm.registrationDetails}
                  onChange={(e) => setNgoForm({ ...ngoForm, registrationDetails: e.target.value })}
                  placeholder="Trust / Society Reg. No."
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Founder / Chairman *</label>
                <input
                  type="text"
                  required
                  value={ngoForm.founderChairmanName}
                  onChange={(e) =>
                    setNgoForm({ ...ngoForm, founderChairmanName: e.target.value })
                  }
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">State / UT *</label>
                <select
                  value={ngoForm.state}
                  onChange={(e) => setNgoForm({ ...ngoForm, state: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                >
                  {allStatesData.map((s) => (
                    <option key={s.code} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Mobile *</label>
                <input
                  type="tel"
                  required
                  value={ngoForm.mobile}
                  onChange={(e) => setNgoForm({ ...ngoForm, mobile: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Email</label>
                <input
                  type="email"
                  value={ngoForm.email}
                  onChange={(e) => setNgoForm({ ...ngoForm, email: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
            </div>

            <div className="text-xs space-y-3">
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Office Address</label>
                <input
                  type="text"
                  value={ngoForm.officeAddress}
                  onChange={(e) => setNgoForm({ ...ngoForm, officeAddress: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Activities &amp; Welfare Programs</label>
                <textarea
                  rows={3}
                  value={ngoForm.activities}
                  onChange={(e) => setNgoForm({ ...ngoForm, activities: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Upload NGO Logo</label>
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#064e3b] border border-[#fbbf24]/50 cursor-pointer text-xs">
                  <Upload className="w-4 h-4 text-[#fbbf24]" />
                  <span>Select Logo File</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = await readFileAsDataUrl(file);
                        setNgoForm((prev) => ({ ...prev, logoUrl: url }));
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNgoModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#064e3b] text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#fbbf24] text-[#022c22] text-xs font-black cursor-pointer"
              >
                {editingNgo ? 'Save NGO Changes' : 'Publish NGO'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =====================================================================
          ADMIN MODAL: ADD / EDIT APPROVED PARTNER
          ===================================================================== */}
      {partnerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSavePartner}
            className="w-full max-w-2xl bg-[#022c22] border-2 border-[#fbbf24] rounded-2xl p-6 text-white space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-emerald-800 pb-3">
              <h3 className="text-base font-black text-[#fbbf24]">
                {editingPartner
                  ? `Edit Partner (${editingPartner.partnerId})`
                  : 'Add Approved Geographical Partner'}
              </h3>
              <button
                type="button"
                onClick={() => setPartnerModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#064e3b] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {partnerError && (
              <div className="p-3 rounded-xl bg-red-950 border border-red-500 text-xs font-bold text-red-200">
                {partnerError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={partnerForm.fullName}
                  onChange={(e) => setPartnerForm({ ...partnerForm, fullName: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Circle Level *</label>
                <select
                  value={partnerForm.category}
                  onChange={(e) => {
                    const cat = e.target.value as PartnerCategory;
                    const labelMap: Record<PartnerCategory, string> = {
                      state: 'State Partner',
                      parliamentary: 'Parliamentary Constituency Partner',
                      assembly: 'Assembly Constituency Partner',
                      taluka: 'Taluka / Block / Mandal Partner'
                    };
                    setPartnerForm({
                      ...partnerForm,
                      category: cat,
                      designation: labelMap[cat]
                    });
                  }}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                >
                  <option value="state">1. State Partner</option>
                  <option value="parliamentary">2. Parliamentary Constituency Partner</option>
                  <option value="assembly">3. Assembly Constituency Partner</option>
                  <option value="taluka">4. Taluka / Block / Mandal Partner</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">State / UT *</label>
                <select
                  value={partnerForm.state}
                  onChange={(e) =>
                    setPartnerForm({
                      ...partnerForm,
                      state: e.target.value,
                      parliamentaryConstituency: '',
                      assemblyConstituency: '',
                      taluka: ''
                    })
                  }
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                >
                  {allStatesData.map((s) => (
                    <option key={s.code} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {(partnerForm.category === 'parliamentary' ||
                partnerForm.category === 'assembly' ||
                partnerForm.category === 'taluka') && (
                <div>
                  <label className="block font-bold text-[#fde68a] mb-1">
                    Parliamentary Constituency
                  </label>
                  <select
                    value={partnerForm.parliamentaryConstituency}
                    onChange={(e) =>
                      setPartnerForm({
                        ...partnerForm,
                        parliamentaryConstituency: e.target.value,
                        assemblyConstituency: '',
                        taluka: ''
                      })
                    }
                    className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                  >
                    <option value="">-- Select Parliamentary --</option>
                    {modalPCs.map((pc) => (
                      <option key={pc.id || pc.name} value={pc.name}>
                        {pc.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {(partnerForm.category === 'assembly' || partnerForm.category === 'taluka') && (
                <div>
                  <label className="block font-bold text-[#fde68a] mb-1">
                    Assembly Constituency
                  </label>
                  <select
                    value={partnerForm.assemblyConstituency}
                    onChange={(e) =>
                      setPartnerForm({
                        ...partnerForm,
                        assemblyConstituency: e.target.value,
                        taluka: ''
                      })
                    }
                    className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                  >
                    <option value="">-- Select Assembly --</option>
                    {modalACs.map((ac) => (
                      <option key={ac} value={ac}>
                        {ac}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {partnerForm.category === 'taluka' && (
                <div>
                  <label className="block font-bold text-[#fde68a] mb-1">
                    Taluka / Block / Mandal
                  </label>
                  <select
                    value={partnerForm.taluka}
                    onChange={(e) => setPartnerForm({ ...partnerForm, taluka: e.target.value })}
                    className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                  >
                    <option value="">-- Select Taluka / Mandal --</option>
                    {modalTalukas.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-bold text-[#fde68a] mb-1">District</label>
                <input
                  type="text"
                  value={partnerForm.district}
                  onChange={(e) => setPartnerForm({ ...partnerForm, district: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Block (Optional)</label>
                <input
                  type="text"
                  value={partnerForm.block}
                  onChange={(e) => setPartnerForm({ ...partnerForm, block: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Mandal (Optional)</label>
                <input
                  type="text"
                  value={partnerForm.mandal}
                  onChange={(e) => setPartnerForm({ ...partnerForm, mandal: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Organization Name</label>
                <input
                  type="text"
                  value={partnerForm.orgName}
                  onChange={(e) => setPartnerForm({ ...partnerForm, orgName: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Mobile (Admin Only — Never Public)</label>
                <input
                  type="tel"
                  value={partnerForm.contactMobile}
                  onChange={(e) => setPartnerForm({ ...partnerForm, contactMobile: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Qualification</label>
                <input
                  type="text"
                  value={partnerForm.qualification}
                  onChange={(e) => setPartnerForm({ ...partnerForm, qualification: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#fde68a] mb-1">Experience</label>
                <input
                  type="text"
                  value={partnerForm.experience}
                  onChange={(e) => setPartnerForm({ ...partnerForm, experience: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-[#fde68a] mb-1">Public Message / Short Introduction (Optional)</label>
                <textarea
                  rows={2}
                  value={partnerForm.publicMessage}
                  onChange={(e) => setPartnerForm({ ...partnerForm, publicMessage: e.target.value })}
                  placeholder="Optional message or short introduction displayed on Our Team card..."
                  className="w-full p-2.5 rounded-lg bg-[#064e3b] border border-emerald-700 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPartnerModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#064e3b] text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#fbbf24] text-[#022c22] text-xs font-black cursor-pointer"
              >
                {editingPartner ? 'Save Partner Changes' : 'Publish Partner'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
