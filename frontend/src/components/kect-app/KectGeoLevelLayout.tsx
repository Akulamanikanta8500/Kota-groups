import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Home,
  Briefcase,
  Users,
  Image as ImageIcon,
  Video,
  Camera,
  MapPin,
  Store,
  GraduationCap,
  Factory,
  BookOpen,
  Building2,
  AlertTriangle,
  Sprout,
  Zap,
  Droplets,
  Stethoscope,
  HeartPulse,
  Edit3,
  Check,
  X,
  Plus,
  Trash2,
  Upload,
  Lock,
  ExternalLink,
  Search,
  Phone,
  Mail,
  MessageSquare,
  Globe,
  FileCheck,
  Menu
} from 'lucide-react';
import {
  KectGeoLevel,
  KectGeoLayoutData,
  KectStandardProjectCategory,
  KectStatePcCustomRecord,
  KectApprovedTeamEntry,
  KectVillageProject,
  KectVillageProjectStatus
} from '../../types/kectTypes';
import { useKect } from './KectContext';
import { KectGeoContactChatPanel } from './KectGeoContactChatPanel';
import { KectRegistrationsView } from './KectRegistrationsView';
import { KectCommitteeReportingPanel } from './KectCommitteeReportingPanel';
import { KectUniqueGeoArtwork, KectChairmanPlaceholderSvg } from './KectUniqueGeoArtwork';

const KECT_OFFICIAL_LOGO = '/assets/aistudio/kect_logo_dcfa81a4.jpeg';

const SEEDED_STATE_CHAIRMEN: Record<string, { chairmanName: string; photoUrl: string; roleTitle: string }> = {
  sikkim: {
    chairmanName: 'bhuttia',
    photoUrl: '/assets/aistudio/bhuttia_7c9b657b.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  'andhra pradesh': {
    chairmanName: 'S.MANI',
    photoUrl: '/assets/aistudio/ap_c630dc78.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  bihar: {
    chairmanName: 'Ravi Sanker',
    photoUrl: '/assets/aistudio/bh_5bdffdc4.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  chhattisgarh: {
    chairmanName: 'J. Mourya',
    photoUrl: '/assets/aistudio/cg_ab6ae236.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  delhi: {
    chairmanName: 'kumar',
    photoUrl: '/assets/aistudio/delhi_ae26dfa4.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  gujarat: {
    chairmanName: 'V.M.Halani',
    photoUrl: '/assets/aistudio/grt_e5ad8a4c.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  'jammu and kashmir': {
    chairmanName: 'Umar',
    photoUrl: '/assets/aistudio/j_k_86ff9e7c.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  jharkhand: {
    chairmanName: 'Pooja kumari',
    photoUrl: '/assets/aistudio/jk_29ef4116.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  'madhya pradesh': {
    chairmanName: 'Annie .V',
    photoUrl: '/assets/aistudio/mp_7f7dd4bc.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  maharashtra: {
    chairmanName: 'G.Robert',
    photoUrl: '/assets/aistudio/mh_1546d2b1.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  manipur: {
    chairmanName: 'Asha Devi',
    photoUrl: '/assets/aistudio/manipur_5af833df.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  meghalaya: {
    chairmanName: 'Bina Gogai',
    photoUrl: '/assets/aistudio/MGLY_7c888307.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  nagaland: {
    chairmanName: 'Yengar',
    photoUrl: '/assets/aistudio/nagaland_8ecfd5a2.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  punjab: {
    chairmanName: 'Praveen Khanna',
    photoUrl: '/assets/aistudio/pb_83cc3221.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  'tamil nadu': {
    chairmanName: 'Peter Dhas',
    photoUrl: '/assets/aistudio/tn_3a525c5b.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  telangana: {
    chairmanName: 'M.A. Rahuff',
    photoUrl: '/assets/aistudio/tg_e22fc837.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  tripura: {
    chairmanName: 'Kamal Kanth Banik',
    photoUrl: '/assets/aistudio/tp_74f43b5c.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  'west bengal': {
    chairmanName: 'Arun Sinha',
    photoUrl: '/assets/aistudio/wb_38bb63bb.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  uttarakhand: {
    chairmanName: 'pandit',
    photoUrl: '/assets/aistudio/uk_32e39efe.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  kerala: {
    chairmanName: 'P.K.Pauly',
    photoUrl: '/assets/aistudio/kerala_69e548c9.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  'dadra and nagar haveli and daman and diu': {
    chairmanName: 'nand kishor',
    photoUrl: '/assets/aistudio/dayu_f75e3d3a.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  rajasthan: {
    chairmanName: 'shyam lal',
    photoUrl: '/assets/aistudio/rajasthan_32277c52.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  'andaman and nicobar islands': {
    chairmanName: 'V. Kothia',
    photoUrl: '/assets/aistudio/andaman_b4111764.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  puducherry: {
    chairmanName: 'S.Saker',
    photoUrl: '/assets/aistudio/punducherry_17b82c99.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  'arunachal pradesh': {
    chairmanName: 'Jayadev',
    photoUrl: '/assets/aistudio/arunachal_4ffe0197.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  ladakh: {
    chairmanName: 'munthaz',
    photoUrl: '/assets/aistudio/ludakh_6be6d819.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  lakshadweep: {
    chairmanName: 'nabeesa',
    photoUrl: '/assets/aistudio/laksdwep_cde2a070.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  goa: {
    chairmanName: 'Ajay',
    photoUrl: '/assets/aistudio/goa_cdac4b8e.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  },
  mizoram: {
    chairmanName: 'Nisha sharma',
    photoUrl: '/assets/aistudio/mizo_2e025c1b.jpeg',
    roleTitle: 'STATE COMMITTEE CHAIRMAN'
  }
};

export const KECT_STANDARD_PROJECT_CATEGORIES: Array<{
  category: KectStandardProjectCategory;
  shortLabel: string;
  description: string;
  legacyMatches: string[];
  icon: React.FC<{ className?: string }>;
}> = [
  {
    category: 'Mini Departmental Stores',
    shortLabel: 'Mini Departmental Stores',
    description: 'Community-run fair-price daily essentials and cooperative rural distribution stores.',
    legacyMatches: ['mini departmental store', 'mini departmental stores'],
    icon: Store
  },
  {
    category: 'Skill Development Training Centres',
    shortLabel: 'Skill Development Training Centres',
    description: 'Vocational, artisan, technical and cottage-industry employment training centres.',
    legacyMatches: ['skill development centre', 'skill development training centres', 'skill development'],
    icon: GraduationCap
  },
  {
    category: 'Manufacturing Units',
    shortLabel: 'Manufacturing Units',
    description: 'Local micro-manufacturing, cottage production workshops and self-reliance units.',
    legacyMatches: ['manufacturing centre', 'manufacturing units', 'manufacturing'],
    icon: Factory
  },
  {
    category: 'Schools',
    shortLabel: 'English Medium Schools',
    description: 'Trust-supported primary, secondary, English-medium and remedial school campuses.',
    legacyMatches: ['village school', 'schools', 'school', 'english medium schools'],
    icon: BookOpen
  },
  {
    category: 'Housing 🏡',
    shortLabel: 'Housing 🏡',
    description: 'Affordable shelter support, rural housing repairs and dignity-home initiatives.',
    legacyMatches: ['housing', 'housing 🏡', 'rural housing', 'shelter homes'],
    icon: Home
  },
  {
    category: 'Ashramams',
    shortLabel: 'Ashrams',
    description: 'Residential care homes for elders, destitute citizens and community refuge centres.',
    legacyMatches: ['ashramams', 'ashramam', 'ashrams', 'old age home'],
    icon: Building2
  },
  {
    category: 'Risky Homes',
    shortLabel: 'Risky & Shelter Homes',
    description: 'Emergency structural rehabilitation for unsafe, disaster-prone and vulnerable dwellings.',
    legacyMatches: ['risky homes', 'risky home'],
    icon: AlertTriangle
  },
  {
    category: 'Agricultural Projects',
    shortLabel: 'Agricultural Projects',
    description: 'Farmer empowerment, natural farming, seed banks and agri-allied livelihood programs.',
    legacyMatches: ['agricultural projects', 'agriculture', 'agricultural'],
    icon: Sprout
  },
  {
    category: 'Energy Systems',
    shortLabel: 'Energy Systems',
    description: 'Solar micro-grids, clean rural lighting and renewable energy installations.',
    legacyMatches: ['energy systems', 'solar', 'energy'],
    icon: Zap
  },
  {
    category: 'Water Projects',
    shortLabel: 'Water Plants & Projects',
    description: 'Safe drinking water purification plants, borewell recharge and conservation works.',
    legacyMatches: ['water projects', 'drinking water', 'water', 'water plants'],
    icon: Droplets
  },
  {
    category: 'Medical Services',
    shortLabel: 'Medical Services',
    description: 'Mobile health camps, diagnostic outreach, blood donation drives and patient aid.',
    legacyMatches: ['medical services', 'blood donation', 'welfare activity', 'medical'],
    icon: Stethoscope
  },
  {
    category: 'Hospitals 🏥',
    shortLabel: '4-Bedded Hospitals 🏥',
    description: 'Charitable clinics, primary healthcare units and multi-specialty hospital tie-ups.',
    legacyMatches: ['hospital', 'hospitals', 'hospitals 🏥', '4-beaded hospitals'],
    icon: HeartPulse
  }
];

function matchesProjectCategory(rawCategory: string | undefined, target: KectStandardProjectCategory): boolean {
  const norm = (rawCategory || '').trim().toLowerCase();
  if (!norm) return false;
  if (norm === target.toLowerCase()) return true;
  const spec = KECT_STANDARD_PROJECT_CATEGORIES.find((c) => c.category === target);
  if (!spec) return false;
  return spec.legacyMatches.includes(norm);
}

function defaultRoleTitleForLevel(level: KectGeoLevel): string {
  switch (level) {
    case 'state':
      return 'STATE COMMITTEE CHAIRMAN';
    case 'district':
      return 'DISTRICT COMMITTEE CHAIRMAN';
    case 'mandal':
      return 'TALUKA / BLOCK / MANDAL CHAIRMAN';
    case 'village':
      return 'VILLAGE COMMITTEE CHAIRMAN';
  }
}

interface LevelWebsiteTheme {
  shellBg: string;
  headerBg: string;
  navBg: string;
  navHex: string;
  navActiveBg: string;
  navHoverBg: string;
  accentHex: string;
  badgeClass: string;
  projectCardBg: string;
  projectIconWell: string;
  footerBg: string;
  dropdownPanelClass: string;
}

const LEVEL_WEBSITE_THEMES: Record<KectGeoLevel, LevelWebsiteTheme> = {
  // Template 1: Clean White + Deep Marine Navy (#1F4E6D) + Ice-Blue Project Cards (#EFF6FC)
  state: {
    shellBg: 'bg-white text-slate-900 border-slate-200',
    headerBg: 'bg-white',
    navBg: 'bg-[#1F4E6D]',
    navHex: '#1F4E6D',
    navActiveBg: 'bg-amber-400 text-slate-950 shadow-sm',
    navHoverBg: 'text-white hover:bg-white/15',
    accentHex: '#1F4E6D',
    badgeClass: 'bg-sky-100 text-[#1F4E6D] border-sky-200',
    projectCardBg: 'bg-[#EFF6FC] hover:bg-[#E1EFFB] border-[#CFE3F6]',
    projectIconWell: 'bg-white text-[#1F4E6D] border-sky-200 shadow-sm',
    footerBg: 'bg-[#1B3D56] text-slate-100',
    dropdownPanelClass: 'bg-[#18405A] text-white border-[#356C91]'
  },
  // Template 2: White/Warm Cream + Deep Petrol-Teal (#114C5A) + Soft Apricot-Peach Cards (#FDF0E4)
  district: {
    shellBg: 'bg-[#FFFDF9] text-slate-900 border-amber-200/80',
    headerBg: 'bg-white',
    navBg: 'bg-[#114C5A]',
    navHex: '#114C5A',
    navActiveBg: 'bg-[#E59838] text-slate-950 shadow-sm',
    navHoverBg: 'text-white hover:bg-white/15',
    accentHex: '#114C5A',
    badgeClass: 'bg-teal-50 text-[#114C5A] border-teal-200',
    projectCardBg: 'bg-[#FDF0E4] hover:bg-[#FCE3CE] border-[#F4D3B6]',
    projectIconWell: 'bg-white text-[#114C5A] border-amber-200 shadow-sm',
    footerBg: 'bg-[#0F424E] text-teal-50',
    dropdownPanelClass: 'bg-[#0E3F4B] text-white border-[#276D7E]'
  },
  // Template 3: Logo White + Navy (#1B3E5A) & Burnt-Orange (#D97828) + Dramatic Hero + Cream Cards (#F6ECD9)
  mandal: {
    shellBg: 'bg-white text-slate-900 border-amber-300/70',
    headerBg: 'bg-white',
    navBg: 'bg-[#1B3E5A]',
    navHex: '#1B3E5A',
    navActiveBg: 'bg-[#D97828] text-white shadow-sm',
    navHoverBg: 'text-slate-100 hover:bg-[#D97828]/80',
    accentHex: '#D97828',
    badgeClass: 'bg-orange-50 text-[#B45309] border-orange-200',
    projectCardBg: 'bg-[#F6ECD9] hover:bg-[#EFE0C2] border-[#E4CFA8]',
    projectIconWell: 'bg-white text-[#1B3E5A] border-amber-300 shadow-sm',
    footerBg: 'bg-[#1A3B56] text-slate-100',
    dropdownPanelClass: 'bg-white text-slate-900 border-slate-200'
  },
  // Template 4: Logo White + Charcoal Slate (#233340) & Saffron Orange (#D97A2B) + Ivory Hero (#F5EFE4) + Cream Cards (#FBF2E1)
  village: {
    shellBg: 'bg-white text-slate-900 border-stone-200',
    headerBg: 'bg-white',
    navBg: 'bg-[#233340]',
    navHex: '#233340',
    navActiveBg: 'bg-[#D97A2B] text-white shadow-sm',
    navHoverBg: 'text-slate-100 hover:bg-[#D97A2B]/80',
    accentHex: '#D97A2B',
    badgeClass: 'bg-amber-50 text-[#9A3412] border-amber-200',
    projectCardBg: 'bg-[#FBF2E1] hover:bg-[#F5E7CA] border-[#E8D5B3]',
    projectIconWell: 'bg-[#233340] text-amber-300 border-slate-700 shadow-sm',
    footerBg: 'bg-[#213344] text-slate-100',
    dropdownPanelClass: 'bg-white text-slate-900 border-slate-200'
  }
};

type LevelMenuSection =
  | 'home'
  | 'projects'
  | 'team'
  | 'gallery_photos'
  | 'gallery_videos'
  | 'registrations'
  | 'reporting'
  | 'live_camera'
  | 'contact'
  | 'chat_network';

export interface GeoChildNavItem {
  name: string;
  subtitle?: string;
}

interface KectGeoLevelLayoutProps {
  level: KectGeoLevel;
  stateName: string;
  stateCode?: string;
  stateType?: 'State' | 'Union Territory';
  stateCapital?: string;
  totalPcs?: number;
  districtName?: string;
  districtPcs?: Array<{ number: number; name: string; code: string }>;
  districtAssemblies?: string[];
  mandalName?: string;
  villageName?: string;
  childItems?: GeoChildNavItem[];
  childDropdownLabel?: string;
  childUnitType?: 'district' | 'mandal' | 'village';
  backLabel: string;
  onBack: () => void;
  onNavigateIndiaHome?: () => void;
  onSelectChild?: (childName: string) => void;
  onBrowseAllChildren?: () => void;
  scopedTeamMembers: KectApprovedTeamEntry[];
  scopedProjects: KectVillageProject[];
  scopedPcRecords?: KectStatePcCustomRecord[];
  scopedApplicationsCount?: number;
  onDeletePcRecord?: (id: string) => Promise<void> | void;
  extraVillageGovernance?: React.ReactNode;
}

export const KectGeoLevelLayout: React.FC<KectGeoLevelLayoutProps> = ({
  level,
  stateName,
  stateCode,
  stateType,
  stateCapital,
  totalPcs,
  districtName = '',
  districtPcs = [],
  districtAssemblies = [],
  mandalName = '',
  villageName = '',
  childItems = [],
  childDropdownLabel = '',
  childUnitType,
  backLabel,
  onBack,
  onNavigateIndiaHome,
  onSelectChild,
  onBrowseAllChildren,
  scopedTeamMembers,
  scopedProjects,
  scopedPcRecords = [],
  scopedApplicationsCount = 0,
  onDeletePcRecord,
  extraVillageGovernance
}) => {
  const {
    adminSession,
    isMainAdminVerified,
    fetchGeoLayoutData,
    saveGeoChairman,
    saveGeoCommitteeMember,
    deleteGeoCommitteeMember,
    saveGeoMediaItem,
    deleteGeoMediaItem,
    saveGeoLiveCamera,
    registerGeoUnit,
    saveGeoProject,
    updateVillageProjectStatus,
    deleteGeoProject,
    fetchGeoHierarchy,
    stateChairmenPublic
  } = useKect();

  const isMainAdmin = Boolean(adminSession && adminSession.role === 'main_admin' && isMainAdminVerified);
  const canManageMedia = isMainAdmin;
  const theme = LEVEL_WEBSITE_THEMES[level];

  const [activeSection, setActiveSection] = useState<LevelMenuSection>('home');
  const [selectedProjectCat, setSelectedProjectCat] = useState<KectStandardProjectCategory | null>(null);
  const [openDropdown, setOpenDropdown] = useState<'gallery' | 'child' | 'projects' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [childFilter, setChildFilter] = useState('');
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  // Server-loaded layout state
  const [layoutData, setLayoutData] = useState<KectGeoLayoutData | null>(null);
  const [loadingLayout, setLoadingLayout] = useState(false);
  const [layoutFeedback, setLayoutFeedback] = useState<string | null>(null);
  const [layoutError, setLayoutError] = useState<string | null>(null);

  // Chairman inline edit (Main Admin only — supports both Name & Official Photo)
  const [editingChairman, setEditingChairman] = useState(false);
  const [chairmanInput, setChairmanInput] = useState('XXXXX');
  const [chairmanPhotoInput, setChairmanPhotoInput] = useState('');
  const [savingChairman, setSavingChairman] = useState(false);

  // Project add/edit form inside selected Project Detail Page (Main Admin only)
  const [showAddProjForm, setShowAddProjForm] = useState(false);
  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projBeneficiaries, setProjBeneficiaries] = useState('');
  const [projNotes, setProjNotes] = useState('');
  const [projBusy, setProjBusy] = useState(false);

  // Add Project Photo / Video form (Main Admin only)
  const [showAddProjMedia, setShowAddProjMedia] = useState(false);
  const [mediaTypeInput, setMediaTypeInput] = useState<'photo' | 'video'>('photo');
  const [mediaTitleInput, setMediaTitleInput] = useState('');
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [mediaCaptionInput, setMediaCaptionInput] = useState('');
  const [mediaPublicInput] = useState(true);
  const [mediaBusy, setMediaBusy] = useState(false);

  // Add Committee Member form (Main Admin only)
  const [showAddMemberForm, setShowAddMemberForm] = useState(false);
  const [memberNameInput, setMemberNameInput] = useState('');
  const [memberDesigInput, setMemberDesigInput] = useState('');
  const [memberRankInput, setMemberRankInput] = useState('1');
  const [memberPhotoInput, setMemberPhotoInput] = useState('');
  const [memberBusy, setMemberBusy] = useState(false);

  // Office Live Camera admin config form (Main Admin only)
  const [camTitle, setCamTitle] = useState('');
  const [camUrl, setCamUrl] = useState('');
  const [camAuthorized, setCamAuthorized] = useState(false);
  const [camPublic, setCamPublic] = useState(false);
  const [camNote, setCamNote] = useState('');
  const [camBusy, setCamBusy] = useState(false);

  // Add Child Unit form (Main Admin only — never invents data automatically)
  const [showAddChildUnit, setShowAddChildUnit] = useState(false);
  const [newChildUnitName, setNewChildUnitName] = useState('');
  const [newChildUnitBusy, setNewChildUnitBusy] = useState(false);

  const locationTitle =
    level === 'state'
      ? stateName
      : level === 'district'
      ? `${districtName} District, ${stateName}`
      : level === 'mandal'
      ? `${mandalName} (${districtName}, ${stateName})`
      : `${villageName} Village (${mandalName}, ${districtName}, ${stateName})`;

  const unitHeading =
    level === 'state'
      ? `${stateName} State`
      : level === 'district'
      ? `${districtName} District · district layout`
      : level === 'mandal'
      ? `${mandalName} Taluka / Block / Mandal`
      : `${villageName} Village Committee`;

  const locationKey = `${level}|${stateName}|${districtName}|${mandalName}|${villageName}`;
  const prevLocationKeyRef = useRef<string>('');
  const layoutFetchSeqRef = useRef<number>(0);

  const loadLayoutData = async () => {
    const seq = ++layoutFetchSeqRef.current;
    setLoadingLayout(true);
    setLayoutError(null);
    try {
      const data = await fetchGeoLayoutData({
        level,
        state: stateName,
        district: districtName,
        mandal: mandalName,
        village: villageName
      });
      if (seq !== layoutFetchSeqRef.current) return;
      setLayoutData(data);
      const rawCh = data.chairman?.chairmanName?.trim() || '';
      setChairmanInput(!rawCh || rawCh.toLowerCase() === 'xxxxx' ? 'XXXXX' : rawCh);
      setChairmanPhotoInput(data.chairman?.photoUrl || '');

      const primaryCam = data.liveCameras?.[0];
      if (primaryCam) {
        setCamTitle(primaryCam.title || `${locationTitle} Office Live Camera`);
        setCamUrl(primaryCam.streamUrl || '');
        setCamAuthorized(primaryCam.isAuthorized);
        setCamPublic(primaryCam.isPublic);
        setCamNote(primaryCam.statusNote || '');
      } else {
        setCamTitle(`${villageName || mandalName || districtName || stateName} Office Live Camera`);
        setCamUrl('');
        setCamAuthorized(false);
        setCamPublic(false);
        setCamNote('');
      }
    } catch (err) {
      if (seq !== layoutFetchSeqRef.current) return;
      setLayoutError(err instanceof Error ? err.message : 'Unable to load geographical layout data.');
    } finally {
      if (seq === layoutFetchSeqRef.current) {
        setLoadingLayout(false);
      }
    }
  };

  useEffect(() => {
    const locationChanged = prevLocationKeyRef.current !== locationKey;
    prevLocationKeyRef.current = locationKey;
    if (locationChanged) {
      setActiveSection('home');
      setSelectedProjectCat(null);
      setOpenDropdown(null);
      setMobileMenuOpen(false);
      setEditingChairman(false);
      setShowAddProjForm(false);
      setShowAddProjMedia(false);
      setShowAddMemberForm(false);
      setLayoutFeedback(null);
      setLayoutData(null);
    }
    void loadLayoutData();
    return () => {
      layoutFetchSeqRef.current += 1;
    };
  }, [locationKey, isMainAdmin]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const filteredChildren = useMemo(() => {
    const q = childFilter.trim().toLowerCase();
    const sorted = [...childItems].sort((a, b) => a.name.localeCompare(b.name));
    if (!q) return sorted;
    return sorted.filter((c) => c.name.toLowerCase().includes(q));
  }, [childItems, childFilter]);

  const stateLookupKey = stateName.trim().toLowerCase();
  const publicStateChairmanFallback = useMemo(() => {
    if (level !== 'state') return null;
    if (stateChairmenPublic.length > 0) {
      const fromContext = stateChairmenPublic.find(
        (c) => c.isAppointed && c.state.trim().toLowerCase() === stateLookupKey
      );
      return fromContext
        ? {
            chairmanName: fromContext.chairmanName,
            photoUrl: fromContext.photoUrl || '',
            roleTitle: fromContext.designation || 'STATE COMMITTEE CHAIRMAN'
          }
        : null;
    }
    return SEEDED_STATE_CHAIRMEN[stateLookupKey] || null;
  }, [level, stateChairmenPublic, stateLookupKey]);

  const useStateFallback =
    level === 'state' &&
    Boolean(publicStateChairmanFallback) &&
    (!layoutData || Boolean(layoutError));

  const rawChairmanName = useStateFallback
    ? publicStateChairmanFallback?.chairmanName?.trim() || ''
    : layoutData?.chairman?.chairmanName?.trim() || '';
  const chairmanDisplayName =
    !rawChairmanName || rawChairmanName.toLowerCase() === 'xxxxx' ? 'XXXXX' : rawChairmanName;
  const chairmanRoleTitle = useStateFallback
    ? publicStateChairmanFallback?.roleTitle || defaultRoleTitleForLevel(level)
    : layoutData?.chairman?.roleTitle || defaultRoleTitleForLevel(level);
  const chairmanPortraitSrc = useStateFallback
    ? publicStateChairmanFallback?.photoUrl?.trim() || ''
    : layoutData?.chairman?.photoUrl?.trim() || '';
  const committeeMembers = layoutData?.committeeMembers || [];
  const allMediaItems = layoutData?.mediaItems || [];
  const photoItems = useMemo(() => allMediaItems.filter((m) => m.mediaType === 'photo'), [allMediaItems]);
  const videoItems = useMemo(() => allMediaItems.filter((m) => m.mediaType === 'video'), [allMediaItems]);

  const visiblePublicCameras = useMemo(
    () =>
      (layoutData?.liveCameras || []).filter(
        (c) => c.isAuthorized && c.isPublic && Boolean(c.streamUrl && c.streamUrl.trim())
      ),
    [layoutData]
  );

  const selectedCategoryMeta = useMemo(
    () =>
      selectedProjectCat
        ? KECT_STANDARD_PROJECT_CATEGORIES.find((c) => c.category === selectedProjectCat) || null
        : null,
    [selectedProjectCat]
  );

  const selectedCategoryProjects = useMemo(() => {
    if (!selectedProjectCat) return [];
    return scopedProjects.filter((p) => matchesProjectCategory(p.category, selectedProjectCat));
  }, [scopedProjects, selectedProjectCat]);

  const selectedCategoryPhotos = useMemo(() => {
    if (!selectedProjectCat) return [];
    return photoItems.filter((m) => matchesProjectCategory(m.projectCategory, selectedProjectCat));
  }, [photoItems, selectedProjectCat]);

  const selectedCategoryVideos = useMemo(() => {
    if (!selectedProjectCat) return [];
    return videoItems.filter((m) => matchesProjectCategory(m.projectCategory, selectedProjectCat));
  }, [videoItems, selectedProjectCat]);

  // Handlers
  const handleSaveChairman = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMainAdmin || !chairmanInput.trim()) return;
    setSavingChairman(true);
    setLayoutError(null);
    try {
      const prevPhoto = layoutData?.chairman?.photoUrl || '';
      const nextPhotoVal = chairmanPhotoInput.trim();
      const computedAction: 'keep' | 'replace' | 'remove' = !nextPhotoVal
        ? prevPhoto
          ? 'remove'
          : 'keep'
        : nextPhotoVal !== prevPhoto
        ? 'replace'
        : 'keep';

      const updated = await saveGeoChairman({
        level,
        state: stateName,
        district: districtName,
        mandal: mandalName,
        village: villageName,
        chairmanName: chairmanInput.trim(),
        photoUrl: computedAction === 'replace' ? nextPhotoVal : undefined,
        photoAction: computedAction
      });
      setLayoutData((prev) => (prev ? { ...prev, chairman: updated } : prev));
      setEditingChairman(false);
      setLayoutFeedback(`Updated Chairman profile to "${updated.chairmanName}".`);
    } catch (err) {
      setLayoutError(err instanceof Error ? err.message : 'Unable to save Chairman profile.');
    } finally {
      setSavingChairman(false);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMainAdmin || !selectedProjectCat || !projTitle.trim()) return;
    setProjBusy(true);
    setLayoutError(null);
    try {
      const pc = districtPcs[0]?.name || districtName || stateName;
      const saved = await saveGeoProject({
        state: stateName,
        district: districtName,
        parliamentaryConstituency: pc,
        assemblyConstituency: districtAssemblies[0] || '',
        mandal: mandalName,
        village: villageName,
        category: selectedProjectCat,
        title: projTitle.trim(),
        description: projDesc.trim(),
        beneficiariesCount: projBeneficiaries ? Number(projBeneficiaries) : 0,
        budgetOrNotes: projNotes.trim(),
        status: 'Approved'
      });
      setProjTitle('');
      setProjDesc('');
      setProjBeneficiaries('');
      setProjNotes('');
      setShowAddProjForm(false);
      setLayoutFeedback(`Project "${saved.title}" added under ${selectedProjectCat}.`);
    } catch (err) {
      setLayoutError(err instanceof Error ? err.message : 'Unable to save project record.');
    } finally {
      setProjBusy(false);
    }
  };

  const handleUpdateProjStatus = async (proj: KectVillageProject, status: KectVillageProjectStatus) => {
    if (!isMainAdmin) return;
    try {
      await updateVillageProjectStatus(proj.id, { status });
      setLayoutFeedback(`Updated "${proj.title}" status to ${status}.`);
    } catch (err) {
      setLayoutError(err instanceof Error ? err.message : 'Unable to update project status.');
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!isMainAdmin) return;
    try {
      await deleteGeoProject(id);
      setLayoutFeedback(`Removed project record ${id}.`);
    } catch (err) {
      setLayoutError(err instanceof Error ? err.message : 'Unable to delete project.');
    }
  };

  const handleSaveMedia = async (e: React.FormEvent, forcedType?: 'photo' | 'video', forcedCategory?: string) => {
    e.preventDefault();
    if (!canManageMedia || !mediaTitleInput.trim() || !mediaUrlInput.trim()) return;
    setMediaBusy(true);
    setLayoutError(null);
    try {
      const item = await saveGeoMediaItem({
        level,
        state: stateName,
        district: districtName,
        mandal: mandalName,
        village: villageName,
        projectCategory: forcedCategory !== undefined ? forcedCategory : selectedProjectCat || '',
        mediaType: forcedType || mediaTypeInput,
        title: mediaTitleInput.trim(),
        mediaUrl: mediaUrlInput.trim(),
        caption: mediaCaptionInput.trim(),
        isPublic: mediaPublicInput
      });
      setLayoutData((prev) => (prev ? { ...prev, mediaItems: [item, ...prev.mediaItems] } : prev));
      setMediaTitleInput('');
      setMediaUrlInput('');
      setMediaCaptionInput('');
      setShowAddProjMedia(false);
      setLayoutFeedback(`Saved ${item.mediaType} "${item.title}" to ${locationTitle}.`);
    } catch (err) {
      setLayoutError(err instanceof Error ? err.message : 'Failed to upload media item.');
    } finally {
      setMediaBusy(false);
    }
  };

  const handleDeleteMedia = async (id: string) => {
    if (!isMainAdmin) return;
    try {
      await deleteGeoMediaItem(id);
      setLayoutData((prev) =>
        prev ? { ...prev, mediaItems: prev.mediaItems.filter((m) => m.id !== id) } : prev
      );
      setLayoutFeedback('Removed media item from archive.');
    } catch (err) {
      setLayoutError(err instanceof Error ? err.message : 'Failed to delete media item.');
    }
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMainAdmin || !memberNameInput.trim() || !memberDesigInput.trim()) return;
    setMemberBusy(true);
    setLayoutError(null);
    try {
      const saved = await saveGeoCommitteeMember({
        level,
        state: stateName,
        district: districtName,
        mandal: mandalName,
        village: villageName,
        fullName: memberNameInput.trim(),
        designation: memberDesigInput.trim(),
        hierarchyRank: Number(memberRankInput || 10),
        photoUrl: memberPhotoInput.trim(),
        isApproved: true
      });
      setLayoutData((prev) =>
        prev
          ? {
              ...prev,
              committeeMembers: [...prev.committeeMembers, saved].sort(
                (a, b) => a.hierarchyRank - b.hierarchyRank
              )
            }
          : prev
      );
      setMemberNameInput('');
      setMemberDesigInput('');
      setMemberRankInput('1');
      setMemberPhotoInput('');
      setShowAddMemberForm(false);
      setLayoutFeedback(`Added committee member "${saved.fullName}" (${saved.designation}).`);
    } catch (err) {
      setLayoutError(err instanceof Error ? err.message : 'Failed to add committee member.');
    } finally {
      setMemberBusy(false);
    }
  };

  const handleRemoveMember = async (id: string) => {
    if (!isMainAdmin) return;
    try {
      await deleteGeoCommitteeMember(id);
      setLayoutData((prev) =>
        prev
          ? { ...prev, committeeMembers: prev.committeeMembers.filter((m) => m.id !== id) }
          : prev
      );
      setLayoutFeedback('Removed committee member.');
    } catch (err) {
      setLayoutError(err instanceof Error ? err.message : 'Failed to remove member.');
    }
  };

  const handleSaveCamera = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMainAdmin) return;
    setCamBusy(true);
    setLayoutError(null);
    try {
      const saved = await saveGeoLiveCamera({
        level,
        state: stateName,
        district: districtName,
        mandal: mandalName,
        village: villageName,
        title: camTitle.trim() || `${locationTitle} Office Live Camera`,
        streamUrl: camUrl.trim(),
        isAuthorized: camAuthorized,
        isPublic: camPublic,
        statusNote: camNote.trim()
      });
      setLayoutData((prev) => (prev ? { ...prev, liveCameras: [saved] } : prev));
      setLayoutFeedback('Office Live Camera configuration saved.');
    } catch (err) {
      setLayoutError(err instanceof Error ? err.message : 'Failed to save camera settings.');
    } finally {
      setCamBusy(false);
    }
  };

  const handleRegisterChildUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMainAdmin || !childUnitType || !newChildUnitName.trim()) return;
    setNewChildUnitBusy(true);
    setLayoutError(null);
    try {
      await registerGeoUnit({
        level: childUnitType,
        state: stateName,
        district: childUnitType === 'district' ? newChildUnitName.trim() : districtName,
        mandal:
          childUnitType === 'mandal'
            ? newChildUnitName.trim()
            : childUnitType === 'village'
            ? mandalName
            : '',
        village: childUnitType === 'village' ? newChildUnitName.trim() : ''
      });
      await fetchGeoHierarchy();
      const added = newChildUnitName.trim();
      setNewChildUnitName('');
      setShowAddChildUnit(false);
      setLayoutFeedback(`Registered "${added}" under ${locationTitle}.`);
    } catch (err) {
      setLayoutError(err instanceof Error ? err.message : 'Failed to register unit.');
    } finally {
      setNewChildUnitBusy(false);
    }
  };

  const openSection = (sec: LevelMenuSection) => {
    setActiveSection(sec);
    setSelectedProjectCat(null);
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  };

  const projectStatusBadge = (status: KectVillageProjectStatus) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Ongoing':
        return 'bg-sky-100 text-sky-800 border-sky-300';
      case 'Approved':
        return 'bg-teal-100 text-teal-800 border-teal-300';
      default:
        return 'bg-amber-100 text-amber-800 border-amber-300';
    }
  };

  const renderFileUploadControl = (label: string, onLoaded: (dataUrl: string) => void) => (
    <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer text-xs font-semibold">
      <Upload className="w-3.5 h-3.5 text-slate-600" />
      <span>{label}</span>
      <input
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = (ev) => {
            if (ev.target?.result) onLoaded(ev.target.result as string);
          };
          reader.readAsDataURL(f);
        }}
      />
    </label>
  );

  const renderMediaVideoPlayer = (url: string, title: string) => {
    const lower = url.toLowerCase();
    if (lower.startsWith('data:video/') || /\.(mp4|webm|ogg)(\?|$)/i.test(lower)) {
      return (
        <video controls className="w-full max-h-56 rounded-lg bg-black border border-slate-300">
          <source src={url} />
        </video>
      );
    }
    return (
      <div className="p-3 bg-slate-100 rounded-lg border border-slate-300 flex items-center justify-between gap-2 text-slate-800">
        <span className="truncate font-semibold">{title}</span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-2.5 py-1 rounded text-white font-bold text-[10px] flex items-center gap-1 shrink-0"
          style={{ backgroundColor: theme.accentHex }}
        >
          <span>Open Video</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    );
  };

  // Inline Chairman Editor (Name + Official Photo URL/Upload — Main Admin Only)
  const renderChairmanEditForm = () =>
    editingChairman && isMainAdmin ? (
      <form
        onSubmit={handleSaveChairman}
        className="mt-2 p-3 bg-white text-slate-900 rounded-xl border border-amber-400 shadow-lg space-y-2 text-xs text-left"
      >
        <div className="font-black text-slate-900 text-[11px] uppercase">
          Edit {level.toUpperCase()} Chairman Profile (Main Admin)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            required
            value={chairmanInput}
            onChange={(e) => setChairmanInput(e.target.value)}
            placeholder="Chairman Name (default XXXXX)"
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-bold"
          />
          <input
            type="text"
            value={chairmanPhotoInput}
            onChange={(e) => setChairmanPhotoInput(e.target.value)}
            placeholder="Official Portrait URL (optional)"
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {renderFileUploadControl('Upload Official Portrait', (url) => setChairmanPhotoInput(url))}
          <button
            type="submit"
            disabled={savingChairman}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{savingChairman ? 'Saving...' : 'Save Profile'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingChairman(false);
              setChairmanInput(chairmanDisplayName);
              setChairmanPhotoInput(layoutData?.chairman?.photoUrl || '');
            }}
            className="px-2.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    ) : null;

  // =========================================================================
  // NAVIGATION MENU BAR (Matches all 4 Template Headers + Multi-Col Dropdown)
  // =========================================================================
  const renderLevelWebsiteNavbar = () => {
    const isGalleryActive = activeSection === 'gallery_photos' || activeSection === 'gallery_videos';

    return (
      <div
        ref={menuContainerRef}
        className={`${theme.navBg} text-white px-3 sm:px-5 py-2 relative z-30 shadow`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Desktop / Tablet Primary Website Menu */}
          <div className="hidden md:flex flex-wrap items-center gap-1">
            {/* Home */}
            <button
              type="button"
              onClick={() => openSection('home')}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                activeSection === 'home' && !selectedProjectCat
                  ? theme.navActiveBg
                  : theme.navHoverBg
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>{level === 'mandal' || level === 'village' ? 'HOME' : 'Home'}</span>
            </button>

            {/* Projects */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (level === 'mandal' || level === 'village') {
                    setOpenDropdown((c) => (c === 'projects' ? null : 'projects'));
                  } else {
                    openSection('projects');
                  }
                }}
                className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  activeSection === 'projects' || Boolean(selectedProjectCat)
                    ? theme.navActiveBg
                    : theme.navHoverBg
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>{level === 'mandal' || level === 'village' ? 'PROJECTS' : 'Projects'}</span>
                {(level === 'mandal' || level === 'village') && <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {openDropdown === 'projects' && (
                <div
                  className={`absolute left-0 mt-2 w-72 rounded-xl shadow-2xl border p-2 z-50 space-y-1 text-xs ${theme.dropdownPanelClass}`}
                >
                  <button
                    type="button"
                    onClick={() => openSection('projects')}
                    className="w-full px-3 py-2 rounded-lg font-black text-left bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer flex items-center justify-between"
                  >
                    <span>All 12 Welfare &amp; Development Projects</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <div className="max-h-64 overflow-y-auto space-y-0.5 pt-1">
                    {KECT_STANDARD_PROJECT_CATEGORIES.map((cat) => (
                      <button
                        key={cat.category}
                        type="button"
                        onClick={() => {
                          setOpenDropdown(null);
                          setActiveSection('projects');
                          setSelectedProjectCat(cat.category);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg hover:bg-amber-500/20 text-left font-semibold cursor-pointer flex items-center justify-between gap-2"
                      >
                        <span className="truncate">{cat.shortLabel}</span>
                        <ChevronRight className="w-3 h-3 opacity-60 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Our Team */}
            <button
              type="button"
              onClick={() => openSection('team')}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                activeSection === 'team' ? theme.navActiveBg : theme.navHoverBg
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{level === 'mandal' || level === 'village' ? 'OUR TEAM' : 'Our Team'}</span>
            </button>

            {/* Gallery Dropdown (Photos / Videos) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown((cur) => (cur === 'gallery' ? null : 'gallery'))}
                className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  isGalleryActive ? theme.navActiveBg : theme.navHoverBg
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>
                  {level === 'state' || level === 'district' ? 'Gallery' : 'GALLERY'}
                </span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {openDropdown === 'gallery' && (
                <div
                  className={`absolute left-0 mt-2 w-48 rounded-xl shadow-2xl border p-1.5 z-50 space-y-1 text-xs ${theme.dropdownPanelClass}`}
                >
                  <button
                    type="button"
                    onClick={() => openSection('gallery_photos')}
                    className="w-full px-3 py-2 rounded-lg hover:bg-amber-500 hover:text-slate-950 font-bold flex items-center justify-between cursor-pointer text-left"
                  >
                    <span>Photos</span>
                    <span className="font-mono text-[10px] opacity-80 tabular-nums">{photoItems.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openSection('gallery_videos')}
                    className="w-full px-3 py-2 rounded-lg hover:bg-amber-500 hover:text-slate-950 font-bold flex items-center justify-between cursor-pointer text-left"
                  >
                    <span>Videos</span>
                    <span className="font-mono text-[10px] opacity-80 tabular-nums">{videoItems.length}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Child Multi-Column Mega-Dropdown (District ▼ / Taluka/Block/Mandal ▼ / Village ▼) */}
            {childDropdownLabel && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenDropdown((cur) => (cur === 'child' ? null : 'child'))}
                  className="min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer bg-white/15 hover:bg-white/25 text-amber-200 border border-white/20"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {childDropdownLabel} (<span className="tabular-nums">{childItems.length}</span>)
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-amber-300" />
                </button>

                {openDropdown === 'child' && (
                  <div
                    className={`absolute left-0 mt-2 w-[90vw] max-w-xl rounded-xl shadow-2xl border p-3.5 z-50 space-y-2.5 text-xs ${theme.dropdownPanelClass}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-current/15">
                      <span className="font-black text-sm">
                        {childDropdownLabel} in{' '}
                        {level === 'state' ? stateName : level === 'district' ? districtName : mandalName}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {onBrowseAllChildren && (
                          <button
                            type="button"
                            onClick={() => {
                              setOpenDropdown(null);
                              onBrowseAllChildren();
                            }}
                            className="text-[10px] px-2.5 py-1 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-black cursor-pointer"
                          >
                            Open Full Directory
                          </button>
                        )}
                        {isMainAdmin && childUnitType && (
                          <button
                            type="button"
                            onClick={() => {
                              setOpenDropdown(null);
                              setShowAddChildUnit(true);
                            }}
                            className="text-[10px] px-2 py-1 rounded bg-emerald-500 text-white font-bold cursor-pointer"
                          >
                            + Add {childDropdownLabel}
                          </button>
                        )}
                      </div>
                    </div>

                    {childItems.length > 6 && (
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 opacity-60" />
                        <input
                          type="text"
                          placeholder={`Filter ${childDropdownLabel}...`}
                          value={childFilter}
                          onChange={(e) => setChildFilter(e.target.value)}
                          className="w-full pl-8 pr-2.5 py-1.5 bg-black/20 border border-current/20 rounded-lg text-xs"
                        />
                      </div>
                    )}

                    {filteredChildren.length === 0 ? (
                      <div className="p-3 rounded-lg bg-black/15 text-xs space-y-1">
                        <p>
                          No verified {childDropdownLabel} database entries recorded under{' '}
                          <strong>
                            {level === 'state' ? stateName : level === 'district' ? districtName : mandalName}
                          </strong>{' '}
                          yet.
                        </p>
                      </div>
                    ) : (
                      <div className="max-h-72 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5 pr-1">
                        {filteredChildren.map((item) => (
                          <button
                            key={item.name}
                            type="button"
                            onClick={() => {
                              setOpenDropdown(null);
                              onSelectChild?.(item.name);
                            }}
                            className="px-2.5 py-2 rounded-lg bg-black/15 hover:bg-amber-400 hover:text-slate-950 flex items-center justify-between gap-1.5 text-left transition-colors cursor-pointer group"
                          >
                            <div className="min-w-0">
                              <div className="font-bold truncate">{item.name}</div>
                              {item.subtitle && (
                                <div className="text-[10px] opacity-75 group-hover:text-slate-900 truncate">
                                  {item.subtitle}
                                </div>
                              )}
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Registrations */}
            <button
              type="button"
              onClick={() => openSection('registrations')}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                activeSection === 'registrations' ? theme.navActiveBg : theme.navHoverBg
              }`}
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>{level === 'mandal' || level === 'village' ? 'REGISTRATIONS' : 'Registrations'}</span>
            </button>

            {/* Live Camera */}
            <button
              type="button"
              onClick={() => openSection('live_camera')}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                activeSection === 'live_camera' ? theme.navActiveBg : theme.navHoverBg
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{level === 'mandal' || level === 'village' ? 'LIVE CAMERA' : 'Live Camera'}</span>
            </button>

            {/* Contact */}
            <button
              type="button"
              onClick={() => openSection('contact')}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                activeSection === 'contact' ? theme.navActiveBg : theme.navHoverBg
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{level === 'mandal' || level === 'village' ? 'CONTACT' : 'Contact'}</span>
            </button>

            {/* Chat Network */}
            <button
              type="button"
              onClick={() => openSection('chat_network')}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                activeSection === 'chat_network' ? theme.navActiveBg : theme.navHoverBg
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{level === 'mandal' || level === 'village' ? 'CHAT NETWORK' : 'Chat Network'}</span>
            </button>

            {/* Official Committee Reporting */}
            <button
              type="button"
              onClick={() => openSection('reporting')}
              className={`min-h-[40px] px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                activeSection === 'reporting' ? theme.navActiveBg : theme.navHoverBg
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{level === 'mandal' || level === 'village' ? 'REPORTS' : 'Committee Reports'}</span>
            </button>
          </div>

          {/* Mobile App Navigation Bar (<= 768px) */}
          <div className="flex md:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="min-h-[44px] px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Menu className="w-4 h-4" />
              <span>Menu</span>
            </button>
            <button
              type="button"
              onClick={() => openSection('home')}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                activeSection === 'home' ? theme.navActiveBg : 'bg-white/10 text-white'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => openSection('projects')}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                activeSection === 'projects' ? theme.navActiveBg : 'bg-white/10 text-white'
              }`}
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => openSection('registrations')}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                activeSection === 'registrations' ? theme.navActiveBg : 'bg-white/10 text-white'
              }`}
            >
              Register
            </button>
          </div>

          {/* Right Utility Buttons: Main Website Home & Parent Back */}
          <div className="flex items-center gap-1.5 ml-auto">
            {onNavigateIndiaHome && (
              <button
                type="button"
                onClick={onNavigateIndiaHome}
                className="min-h-[40px] px-2.5 py-1.5 rounded-md bg-black/30 hover:bg-black/50 text-white text-[11px] font-bold flex items-center gap-1 border border-white/20 cursor-pointer whitespace-nowrap shrink-0"
                title="Return to India All-States Directory"
              >
                <Globe className="w-3 h-3 text-amber-300" />
                <span>India</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBack}
              className="min-h-[40px] px-2.5 py-1.5 rounded-md bg-white text-slate-900 hover:bg-amber-100 text-[11px] font-black flex items-center gap-1 shadow cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="max-w-[140px] truncate">{backLabel}</span>
            </button>
          </div>
        </div>

        {/* Mobile Full App Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-2.5 pt-2.5 border-t border-white/15 grid grid-cols-2 gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => openSection('team')}
              className="min-h-[44px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-left font-bold flex items-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4 text-amber-300" />
              <span>Our Team</span>
            </button>
            <button
              type="button"
              onClick={() => openSection('gallery_photos')}
              className="min-h-[44px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-left font-bold flex items-center gap-2 cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-amber-300" />
              <span>Photos ({photoItems.length})</span>
            </button>
            <button
              type="button"
              onClick={() => openSection('gallery_videos')}
              className="min-h-[44px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-left font-bold flex items-center gap-2 cursor-pointer"
            >
              <Video className="w-4 h-4 text-amber-300" />
              <span>Videos ({videoItems.length})</span>
            </button>
            <button
              type="button"
              onClick={() => openSection('live_camera')}
              className="min-h-[44px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-left font-bold flex items-center gap-2 cursor-pointer"
            >
              <Camera className="w-4 h-4 text-amber-300" />
              <span>Live Camera</span>
            </button>
            <button
              type="button"
              onClick={() => openSection('contact')}
              className="min-h-[44px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-left font-bold flex items-center gap-2 cursor-pointer"
            >
              <Phone className="w-4 h-4 text-amber-300" />
              <span>Contact</span>
            </button>
            <button
              type="button"
              onClick={() => openSection('chat_network')}
              className="min-h-[44px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-left font-bold flex items-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-amber-300" />
              <span>Chat Network</span>
            </button>
            <button
              type="button"
              onClick={() => openSection('reporting')}
              className="min-h-[44px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-left font-bold flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-amber-300" />
              <span>Committee Reports</span>
            </button>
            {childDropdownLabel && onBrowseAllChildren && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onBrowseAllChildren();
                }}
                className="col-span-2 min-h-[44px] px-3 py-2 rounded-lg bg-amber-400 text-slate-950 font-black flex items-center justify-between cursor-pointer"
              >
                <span>
                  Open {childDropdownLabel} Directory ({childItems.length})
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  // =========================================================================
  // LEVEL 1 & 2 HEADER: STATE / DISTRICT TEMPLATE (Matches IMG 0000 & 0001)
  // =========================================================================
  const renderStateDistrictWebsiteHeader = () => (
    <div className={`${theme.headerBg} px-4 sm:px-7 py-5 border-b border-slate-200`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        {/* Top-Left Brand + Level Identity */}
        <div className="flex items-start gap-3.5 min-w-0">
          <img
            src={KECT_OFFICIAL_LOGO}
            alt="Kota Education and Charitable Trust Official Logo"
            referrerPolicy="no-referrer"
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-amber-500 object-cover bg-white shadow shrink-0"
          />
          <div className="space-y-1 min-w-0">
            <h3 className="text-lg sm:text-2xl font-black tracking-tight text-slate-950 uppercase leading-tight">
              KOTA EDUCATION AND CHARITABLE TRUST
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base sm:text-xl font-bold text-slate-700">{unitHeading}</span>
              <span className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full border font-bold ${theme.badgeClass}`}>
                {level === 'state'
                  ? `${stateCode || 'IN'} · ${stateType || 'State'} · Capital: ${stateCapital || stateName}`
                  : `${stateName} · ${districtPcs.map((p) => p.name).join(', ') || 'District Unit'}`}
              </span>
            </div>
            {level === 'district' && districtAssemblies.length > 0 && (
              <p className="text-xs text-slate-500">
                Assembly Segments: {districtAssemblies.slice(0, 6).join(', ')}
              </p>
            )}
          </div>
        </div>

        {/* Top-Right Angled Navy/Teal 3D Chairman Portrait Card */}
        <div className="shrink-0">
          <div
            className="relative rounded-2xl p-3 sm:px-5 sm:py-3.5 text-white shadow-xl border-t-4 border-amber-400 flex items-center gap-4 min-w-[270px]"
            style={{ backgroundColor: theme.navHex }}
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 border-amber-300 shadow-lg bg-slate-900 shrink-0">
              {chairmanPortraitSrc ? (
                <img
                  src={chairmanPortraitSrc}
                  alt={chairmanRoleTitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <KectChairmanPlaceholderSvg label="XXXXX" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center gap-2">
                <div data-no-translate="true" className="text-lg sm:text-xl font-black text-white tracking-wide truncate">
                  {chairmanDisplayName}
                </div>
                {isMainAdmin && (
                  <button
                    type="button"
                    onClick={() => setEditingChairman((v) => !v)}
                    className="p-1 rounded bg-amber-400/20 hover:bg-amber-400 text-amber-300 hover:text-slate-950 transition-colors cursor-pointer"
                    title="Edit Chairman Name & Portrait"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="text-xs font-bold text-amber-300">Chairman</div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-200/90">
                {chairmanRoleTitle}
              </div>
            </div>
          </div>
          {renderChairmanEditForm()}
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // LEVEL 3 HEADER & HERO: TALUKA / BLOCK / MANDAL (Matches IMG 0002)
  // =========================================================================
  const renderMandalWebsiteHeaderAndHero = () => (
    <>
      <div className="bg-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <img
            src={KECT_OFFICIAL_LOGO}
            alt="KECT Official Logo"
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-full border-2 border-amber-500 object-cover bg-white shadow-sm shrink-0"
          />
          <div>
            <div className="text-xs font-black tracking-widest text-[#1B3E5A] uppercase">KECT INDIA</div>
            <div className="text-sm sm:text-base font-black text-slate-900 leading-tight">
              Kota Education and Charitable Trust
            </div>
            <div className="text-[11px] font-semibold text-amber-700">
              {mandalName} Taluka / Block / Mandal · {districtName}, {stateName}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-lg bg-[#F6ECD9] border border-[#E4CFA8] font-bold text-slate-800">
            Villages: <span className="font-mono">{childItems.length}</span>
          </span>
          <span className="px-3 py-1 rounded-lg bg-sky-50 border border-sky-200 font-bold text-[#1B3E5A]">
            Team: <span className="font-mono">{scopedTeamMembers.length + committeeMembers.length}</span>
          </span>
          <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-bold text-emerald-800">
            Projects: <span className="font-mono">{scopedProjects.length}</span>
          </span>
        </div>
      </div>

      {renderLevelWebsiteNavbar()}

      {/* Hero Banner with Dramatic Backdrop + Centered 3D Chairman Card */}
      {activeSection === 'home' && !selectedProjectCat && (
        <div className="relative bg-gradient-to-r from-[#23150e] via-[#342116] to-[#1a344c] text-white overflow-hidden border-b border-amber-500/40">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-7 sm:py-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-3">
              <span className="inline-block text-[11px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#D97828] text-white font-bold">
                {mandalName} Mandal · {districtName} District
              </span>
              <h2 className="text-2xl sm:text-3xl font-black leading-tight text-amber-50">
                Empowering Communities through Education, Skill Development &amp; Rural Support
              </h2>
              <p className="text-xs sm:text-sm text-amber-100/85">
                Serving villages across <strong>{mandalName}</strong> ({districtName}, {stateName}) with grassroots welfare centres, schools, clean water &amp; self-reliance programs.
              </p>
              <div className="pt-1 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openSection('registrations')}
                  className="min-h-[40px] px-4 py-2 rounded-md bg-[#D97828] hover:bg-[#c3671d] text-white font-black text-xs uppercase tracking-wide cursor-pointer shadow"
                >
                  Apply / Register
                </button>
                <button
                  type="button"
                  onClick={() => openSection('projects')}
                  className="min-h-[40px] px-4 py-2 rounded-md bg-white/15 hover:bg-white/25 text-white font-bold text-xs cursor-pointer border border-white/25"
                >
                  Explore Projects
                </button>
              </div>
            </div>

            {/* Center 3D Framed Chairman Portrait Card */}
            <div className="lg:col-span-3 flex flex-col items-center">
              <div className="bg-gradient-to-b from-[#3d2514] to-[#1f1209] p-3 rounded-2xl border-2 border-amber-400 shadow-2xl text-center space-y-2 w-full max-w-[220px]">
                <div className="w-28 h-28 mx-auto rounded-xl overflow-hidden border-2 border-amber-300 shadow-lg bg-black">
                  {chairmanPortraitSrc ? (
                    <img
                      src={chairmanPortraitSrc}
                      alt={chairmanRoleTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <KectChairmanPlaceholderSvg label="XXXXX" />
                  )}
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1.5">
                    <span data-no-translate="true" className="text-lg font-black text-white tracking-wider">{chairmanDisplayName}</span>
                    {isMainAdmin && (
                      <button
                        type="button"
                        onClick={() => setEditingChairman((v) => !v)}
                        className="p-1 rounded bg-amber-400/20 hover:bg-amber-400 text-amber-300 hover:text-slate-950 cursor-pointer"
                        title="Edit Chairman"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <div className="text-xs font-bold text-amber-300">Chairman</div>
                  <div className="text-[10px] font-mono text-amber-100/80 uppercase">
                    Mandal Committee
                  </div>
                </div>
              </div>
              {renderChairmanEditForm()}
            </div>

            {/* Right Unique 3D Mandal Geo Artwork */}
            <div className="lg:col-span-4">
              <div className="rounded-xl overflow-hidden border-2 border-amber-400/60 shadow-2xl aspect-video bg-slate-950">
                <KectUniqueGeoArtwork
                  level="mandal"
                  stateName={stateName}
                  stateCode={stateCode}
                  districtName={districtName}
                  mandalName={mandalName}
                  subtitle={`${mandalName} · ${districtName}, ${stateName}`}
                  className="w-full h-full"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );

  // =========================================================================
  // LEVEL 4 HEADER & HERO: VILLAGE WEBSITE LAYOUT (Matches IMG 0003)
  // =========================================================================
  const renderVillageWebsiteHeaderAndHero = () => (
    <>
      <div className="bg-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200">
        <div className="flex items-center gap-3">
          <img
            src={KECT_OFFICIAL_LOGO}
            alt="KECT Official Logo"
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-full border-2 border-amber-500 object-cover bg-white shadow-sm shrink-0"
          />
          <div>
            <div className="text-xs font-black tracking-widest text-[#233340] uppercase">KECT INDIA</div>
            <div className="text-sm sm:text-base font-black text-slate-900 leading-tight">
              Kota Education and Charitable Trust
            </div>
            <div className="text-[11px] font-semibold text-amber-800">
              {villageName} Village · {mandalName} · {districtName}, {stateName}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-lg bg-[#FBF2E1] border border-[#E8D5B3] font-bold text-slate-800">
            Team: <span className="font-mono">{scopedTeamMembers.length + committeeMembers.length}</span>
          </span>
          <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-bold text-emerald-800">
            Projects: <span className="font-mono">{scopedProjects.length}</span>
          </span>
          <span className="px-3 py-1 rounded-lg bg-sky-50 border border-sky-200 font-bold text-sky-900">
            Registrations: <span className="font-mono">{isMainAdmin ? scopedApplicationsCount : scopedTeamMembers.length}</span>
          </span>
        </div>
      </div>

      {renderLevelWebsiteNavbar()}

      {/* Warm Ivory Hero Section with Circular 3D Chairman Portrait + Official Community Scene */}
      {activeSection === 'home' && !selectedProjectCat && (
        <div className="relative bg-[#F5EFE4] text-[#1E293B] border-b border-[#E5D7BC]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-7 sm:py-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-semibold text-[#9A3412] tracking-wide">
                Village Website · {villageName} ({mandalName}, {districtName})
              </div>
              <h2 className="text-2xl sm:text-3xl font-black leading-tight text-slate-900">
                Empowering {villageName} through Education, Skill Development &amp; Rural Support
              </h2>
              <p className="text-xs sm:text-sm text-slate-700">
                Dedicated Village Committee portal for residents of <strong>{villageName}</strong> ({mandalName}, {districtName}, {stateName}) connected to the central KECT INDIA mission.
              </p>
              <div className="pt-1 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openSection('registrations')}
                  className="min-h-[40px] px-4 py-2 rounded-md bg-[#D97A2B] hover:bg-[#c3671d] text-white font-black text-xs uppercase tracking-wide cursor-pointer shadow"
                >
                  Village Registration
                </button>
                <button
                  type="button"
                  onClick={() => openSection('contact')}
                  className="min-h-[40px] px-4 py-2 rounded-md bg-[#233340] hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
                >
                  Contact Office
                </button>
              </div>
            </div>

            {/* Center 3D Circular Chairman Portrait matching Template 4 */}
            <div className="lg:col-span-3 flex flex-col items-center text-center">
              <div className="bg-white/90 backdrop-blur-sm px-5 py-4 rounded-2xl border-2 border-[#D97A2B]/60 shadow-xl space-y-2 w-full max-w-[230px]">
                <div className="w-28 h-28 mx-auto rounded-full overflow-hidden border-4 border-[#D97A2B] shadow-lg bg-slate-900">
                  {chairmanPortraitSrc ? (
                    <img
                      src={chairmanPortraitSrc}
                      alt={chairmanRoleTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <KectChairmanPlaceholderSvg label="XXXXX" />
                  )}
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1.5">
                    <h3 data-no-translate="true" className="text-xl font-black text-slate-900 tracking-wider">
                      {chairmanDisplayName}
                    </h3>
                    {isMainAdmin && (
                      <button
                        type="button"
                        onClick={() => setEditingChairman((v) => !v)}
                        className="p-1 rounded bg-amber-100 hover:bg-amber-300 text-amber-900 cursor-pointer"
                        title="Edit Village Chairman"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <div className="text-xs font-bold text-[#B45309]">Chairman</div>
                  <div className="text-[11px] font-black uppercase tracking-wide text-[#233340]">
                    Village Committee
                  </div>
                </div>
              </div>
              {renderChairmanEditForm()}
            </div>

            {/* Right Unique 3D Village Map Visual */}
            <div className="lg:col-span-4">
              <div className="rounded-xl overflow-hidden border-2 border-[#D97A2B]/50 shadow-xl aspect-video bg-slate-950">
                <KectUniqueGeoArtwork
                  level="village"
                  stateName={stateName}
                  stateCode={stateCode}
                  districtName={districtName}
                  mandalName={mandalName}
                  villageName={villageName}
                  subtitle={`${villageName} · ${mandalName}, ${districtName}`}
                  className="w-full h-full"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );

  // =========================================================================
  // PROJECT DETAIL PAGE (Real Records, Photos, Videos & Main Admin Controls)
  // =========================================================================
  const renderProjectDetailPage = () => {
    if (!selectedCategoryMeta) return null;
    const Icon = selectedCategoryMeta.icon;

    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5 text-xs shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${theme.projectIconWell}`}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-slate-500 uppercase font-bold">
                PROJECT DETAIL PAGE · {locationTitle}
              </span>
              <h4 className="text-lg sm:text-xl font-black text-slate-900">
                {selectedCategoryMeta.category}
              </h4>
              <p className="text-[11px] text-slate-600">{selectedCategoryMeta.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isMainAdmin && (
              <button
                type="button"
                onClick={() => setShowAddProjForm((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Record</span>
              </button>
            )}
            {canManageMedia && (
              <button
                type="button"
                onClick={() => setShowAddProjMedia((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Add Photo / Video</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSelectedProjectCat(null);
                setShowAddProjForm(false);
                setShowAddProjMedia(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-bold flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Projects</span>
            </button>
          </div>
        </div>

        {isMainAdmin && showAddProjForm && (
          <form onSubmit={handleSaveProject} className="bg-slate-50 p-4 rounded-xl border border-slate-300 space-y-2.5">
            <div className="font-bold text-slate-900">
              Add {selectedCategoryMeta.category} Record — {locationTitle}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                required
                placeholder="Project / Unit Title *"
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                className="sm:col-span-2 px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
              />
              <input
                type="number"
                min={0}
                placeholder="Beneficiaries Count"
                value={projBeneficiaries}
                onChange={(e) => setProjBeneficiaries(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Project Scope, Address & Implementation Details"
              value={projDesc}
              onChange={(e) => setProjDesc(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                placeholder="Notes / Coordinator Reference"
                value={projNotes}
                onChange={(e) => setProjNotes(e.target.value)}
                className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
              />
              <button
                type="submit"
                disabled={projBusy}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer"
              >
                {projBusy ? 'Saving...' : 'Save Project Record'}
              </button>
            </div>
          </form>
        )}

        {canManageMedia && showAddProjMedia && (
          <form
            onSubmit={(e) => handleSaveMedia(e, undefined, selectedCategoryMeta.category)}
            className="bg-slate-50 p-4 rounded-xl border border-slate-300 space-y-2.5"
          >
            <div className="font-bold text-slate-900">
              Upload Photo / Video for {selectedCategoryMeta.category} — {locationTitle}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={mediaTypeInput}
                onChange={(e) => setMediaTypeInput(e.target.value as 'photo' | 'video')}
                className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
              >
                <option value="photo">Photo 📸</option>
                <option value="video">Video 🎥</option>
              </select>
              <input
                type="text"
                required
                placeholder="Media Title *"
                value={mediaTitleInput}
                onChange={(e) => setMediaTitleInput(e.target.value)}
                className="sm:col-span-2 px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                required
                placeholder="Image/Video URL or Upload *"
                value={mediaUrlInput}
                onChange={(e) => setMediaUrlInput(e.target.value)}
                className="sm:col-span-2 px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
              />
              {renderFileUploadControl('Upload File', (url) => setMediaUrlInput(url))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                placeholder="Caption / Activity Note"
                value={mediaCaptionInput}
                onChange={(e) => setMediaCaptionInput(e.target.value)}
                className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
              />
              <button
                type="submit"
                disabled={mediaBusy}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer"
              >
                {mediaBusy ? 'Uploading...' : 'Publish Media'}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          <h5 className="font-bold text-slate-900 text-sm">
            Registered {selectedCategoryMeta.category} Records ({selectedCategoryProjects.length})
          </h5>
          {selectedCategoryProjects.length === 0 ? (
            <div className="p-5 text-center bg-slate-50 rounded-xl border border-slate-200 text-slate-500">
              No {selectedCategoryMeta.category} project records logged in KECTINDIA database for {locationTitle} yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {selectedCategoryProjects.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-slate-900 text-sm">{p.title}</div>
                    <span className={`text-[10px] px-2 py-0.5 rounded border font-bold shrink-0 ${projectStatusBadge(p.status)}`}>
                      {p.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Location: {[p.village, p.mandal, p.district, p.state].filter(Boolean).join(', ')}
                    {p.beneficiariesCount ? ` · Beneficiaries: ${p.beneficiariesCount}` : ''}
                  </div>
                  {p.description && <p className="text-slate-700">{p.description}</p>}
                  {isMainAdmin && (
                    <div className="pt-1.5 flex flex-wrap items-center gap-1.5">
                      {(['Approved', 'Ongoing', 'Completed'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={p.status === st}
                          onClick={() => handleUpdateProjStatus(p, st)}
                          className="px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white text-[10px] font-bold cursor-pointer"
                        >
                          {st}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(p.id)}
                        className="ml-auto p-1 rounded bg-red-100 hover:bg-red-200 text-red-700 cursor-pointer"
                        title="Delete Project Record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
            <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-slate-600" />
              <span>Project Photos 📸 ({selectedCategoryPhotos.length})</span>
            </h5>
            {selectedCategoryPhotos.length === 0 ? (
              <p className="text-slate-500">No project photos uploaded yet.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {selectedCategoryPhotos.map((ph) => (
                  <div key={ph.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <img
                      src={ph.mediaUrl}
                      alt={ph.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-28 object-cover"
                    />
                    <div className="p-2 flex items-start justify-between gap-1">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{ph.title}</div>
                        {ph.caption && <div className="text-[10px] text-slate-500 truncate">{ph.caption}</div>}
                      </div>
                      {isMainAdmin && (
                        <button
                          type="button"
                          onClick={() => handleDeleteMedia(ph.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
            <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
              <Video className="w-4 h-4 text-slate-600" />
              <span>Project Videos 🎥 ({selectedCategoryVideos.length})</span>
            </h5>
            {selectedCategoryVideos.length === 0 ? (
              <p className="text-slate-500">No project videos uploaded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {selectedCategoryVideos.map((vid) => (
                  <div key={vid.id} className="bg-white rounded-xl border border-slate-200 p-2.5 space-y-2">
                    {renderMediaVideoPlayer(vid.mediaUrl, vid.title)}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900">{vid.title}</div>
                        {vid.caption && <div className="text-[10px] text-slate-500">{vid.caption}</div>}
                      </div>
                      {isMainAdmin && (
                        <button
                          type="button"
                          onClick={() => handleDeleteMedia(vid.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // =========================================================================
  // 12 PROJECTS ICON GRID (Matches Template 1 Ice-Blue, 2 Peach, 3 & 4 Cream)
  // =========================================================================
  const renderProjectCardsGrid = () => (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-bold">
            OUR PROJECTS · WELFARE &amp; DEVELOPMENT INITIATIVES
          </span>
          <h4 className="text-base sm:text-xl font-black text-slate-900">
            KECTINDIA Projects in {locationTitle}
          </h4>
        </div>
        <span className={`text-xs font-mono px-3 py-1 rounded-full border font-bold ${theme.badgeClass}`}>
          Total Records: {scopedProjects.length}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
        {KECT_STANDARD_PROJECT_CATEGORIES.map((item, idx) => {
          const Icon = item.icon;
          const count = scopedProjects.filter((p) =>
            matchesProjectCategory(p.category, item.category)
          ).length;

          return (
            <button
              key={item.category}
              type="button"
              onClick={() => {
                setActiveSection('projects');
                setSelectedProjectCat(item.category);
              }}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 group shadow-sm hover:-translate-y-0.5 ${theme.projectCardBg}`}
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <div
                  className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${theme.projectIconWell}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                    count > 0
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-white/80 text-slate-600 border border-slate-200'
                  }`}
                >
                  #{idx + 1} · {count} {count === 1 ? 'Rec' : 'Recs'}
                </span>
              </div>

              <div className="space-y-1">
                <h5 className="font-black text-sm text-slate-900 leading-snug">
                  {item.shortLabel}
                </h5>
                <p className="text-[11px] text-slate-600 line-clamp-2">{item.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  // =========================================================================
  // CHILD SUB-UNITS NAVIGATION SECTION INSIDE WEBSITE HOME
  // =========================================================================
  const renderChildUnitsDirectoryInHome = () => {
    if (!childDropdownLabel || !onSelectChild) return null;

    return (
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-200 pb-3">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-500">
              ADMINISTRATIVE SUB-UNITS UNDER {locationTitle.toUpperCase()}
            </span>
            <h4 className="text-base sm:text-lg font-black text-slate-900">
              {childDropdownLabel} Navigation ({childItems.length})
            </h4>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onBrowseAllChildren && childItems.length > 0 && (
              <button
                type="button"
                onClick={onBrowseAllChildren}
                className="px-3.5 py-2 rounded-lg text-white font-bold flex items-center gap-1 cursor-pointer shadow-sm"
                style={{ backgroundColor: theme.accentHex }}
              >
                <span>Open Full {childDropdownLabel} Grid</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
            {isMainAdmin && childUnitType && (
              <button
                type="button"
                onClick={() => setShowAddChildUnit((v) => !v)}
                className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add {childDropdownLabel}</span>
              </button>
            )}
          </div>
        </div>

        {childItems.length === 0 ? (
          <div className="p-5 bg-white rounded-xl border border-slate-200 text-center text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700">
              No verified {childDropdownLabel} records found in KECTINDIA database under{' '}
              <strong>{locationTitle}</strong> yet.
            </p>
            <p className="text-[11px]">
              Main Admin can register genuine {childDropdownLabel} entries using &ldquo;Add {childDropdownLabel}&rdquo; above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {childItems.slice(0, 18).map((item, idx) => (
              <button
                key={item.name}
                type="button"
                onClick={() => onSelectChild(item.name)}
                className="p-3 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 hover:border-slate-400 text-left flex items-center justify-between gap-2 transition-all cursor-pointer group shadow-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-7 h-7 rounded-lg text-white font-mono font-bold text-[11px] flex items-center justify-center shrink-0"
                    style={{ backgroundColor: theme.navHex }}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate group-hover:underline">
                      {item.name}
                    </div>
                    {item.subtitle && (
                      <div className="text-[10px] text-slate-500 truncate">{item.subtitle}</div>
                    )}
                  </div>
                </div>
                <span
                  className="text-[10px] font-bold px-2 py-1 rounded text-white shrink-0"
                  style={{ backgroundColor: theme.accentHex }}
                >
                  Open →
                </span>
              </button>
            ))}
          </div>
        )}

        {childItems.length > 18 && onBrowseAllChildren && (
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={onBrowseAllChildren}
              className="text-xs font-bold underline text-slate-700 hover:text-slate-950 cursor-pointer"
            >
              View all {childItems.length} {childDropdownLabel} records →
            </button>
          </div>
        )}
      </div>
    );
  };

  // =========================================================================
  // MAIN RENDER SHELL (Website Shell Transforming by Administrative Level)
  // =========================================================================
  return (
    <div className={`rounded-2xl border overflow-hidden shadow-2xl ${theme.shellBg}`}>
      {/* 1. LEVEL-SPECIFIC WEBSITE HEADER + NAVBAR */}
      {level === 'state' || level === 'district' ? (
        <>
          {renderStateDistrictWebsiteHeader()}
          {renderLevelWebsiteNavbar()}
        </>
      ) : level === 'mandal' ? (
        renderMandalWebsiteHeaderAndHero()
      ) : (
        renderVillageWebsiteHeaderAndHero()
      )}

      {/* Main Admin Inline Add Child Unit Form (Triggered from Navbar or Child Grid) */}
      {isMainAdmin && showAddChildUnit && childUnitType && (
        <div className="px-4 sm:px-6 pt-4">
          <form
            onSubmit={handleRegisterChildUnit}
            className="bg-amber-50 p-4 rounded-xl border border-amber-300 flex flex-wrap items-center gap-2 text-xs text-slate-900"
          >
            <span className="font-bold">
              Add Verified {childDropdownLabel} inside {locationTitle}:
            </span>
            <input
              type="text"
              required
              placeholder={`Enter ${childDropdownLabel} Name *`}
              value={newChildUnitName}
              onChange={(e) => setNewChildUnitName(e.target.value)}
              className="flex-1 min-w-[200px] px-3 py-1.5 bg-white border border-amber-300 rounded-lg text-slate-900"
            />
            <button
              type="submit"
              disabled={newChildUnitBusy}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-lg cursor-pointer"
            >
              {newChildUnitBusy ? 'Saving...' : 'Save to DB'}
            </button>
            <button
              type="button"
              onClick={() => setShowAddChildUnit(false)}
              className="px-2.5 py-1.5 bg-slate-200 text-slate-800 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* Website Content Body */}
      <div className="p-4 sm:p-6 space-y-6">
        {/* Feedback & Errors */}
        {layoutFeedback && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs px-4 py-2.5 rounded-xl flex items-center justify-between gap-2">
            <span>{layoutFeedback}</span>
            <button type="button" onClick={() => setLayoutFeedback(null)} className="font-bold cursor-pointer">
              ✕
            </button>
          </div>
        )}
        {layoutError && (
          <div className="bg-red-50 border border-red-300 text-red-800 text-xs px-4 py-2.5 rounded-xl flex items-center justify-between gap-2">
            <span>{layoutError}</span>
            <button type="button" onClick={() => setLayoutError(null)} className="font-bold cursor-pointer">
              ✕
            </button>
          </div>
        )}
        {loadingLayout && (
          <div className="text-xs text-slate-500 font-medium">
            Synchronizing {locationTitle} SQLite database records...
          </div>
        )}

        {/* HOME VIEW */}
        {activeSection === 'home' && !selectedProjectCat && (
          <div className="space-y-6">
            {/* Dedicated State / District Civic Identity Banner (Complements Templates 1 & 2) */}
            {(level === 'state' || level === 'district') && (
              <div
                className="rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
                style={{ backgroundColor: level === 'state' ? '#F3F8FC' : '#FDF6EE' }}
              >
                <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-600">
                      {level === 'state'
                        ? `Official State Portal · ${stateName} (${stateCode || 'IN'}) · Capital: ${stateCapital || stateName}`
                        : `Official District Portal · ${districtName} District, ${stateName}`}
                    </div>
                    <h4 className="text-xl sm:text-2xl font-black text-slate-950 leading-tight max-w-2xl">
                      {level === 'state'
                        ? `${stateName} State Committee — Community Development & Welfare Operations`
                        : `${districtName} District Committee — Taluka, Mandal & Rural Outreach`}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 max-w-2xl">
                      Access {level === 'state' ? `${districtsInStateCountLabel(childItems.length)}` : `${childItems.length} Talukas / Mandals`}, committee leadership, approved welfare projects, galleries, live camera feeds, registrations, and communication channels for {locationTitle}.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-slate-200/80 text-xs">
                    <div>
                      <div className="text-slate-500">{childDropdownLabel || 'Units'}</div>
                      <div className="text-base font-black text-slate-900 tabular-nums">{childItems.length}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Committee &amp; Team</div>
                      <div className="text-base font-black text-slate-900 tabular-nums">
                        {committeeMembers.length + scopedTeamMembers.length}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Active Projects</div>
                      <div className="text-base font-black text-slate-900 tabular-nums">{scopedProjects.length}</div>
                    </div>
                    <div className="ml-auto flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openSection('registrations')}
                        className="min-h-[40px] px-4 py-2 rounded-lg text-white font-bold text-xs cursor-pointer shadow-xs"
                        style={{ backgroundColor: theme.navHex }}
                      >
                        Registrations Portal
                      </button>
                      <button
                        type="button"
                        onClick={() => openSection('chat_network')}
                        className="min-h-[40px] px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-900 font-bold text-xs cursor-pointer"
                      >
                        Chat Network
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 min-h-[180px] bg-slate-950">
                  <KectUniqueGeoArtwork
                    level={level}
                    stateName={stateName}
                    stateCode={stateCode}
                    districtName={districtName}
                    subtitle={
                      level === 'state'
                        ? `${stateName} (${stateCode || 'IN'}) · State Map`
                        : `${districtName} District · ${stateName}`
                    }
                    className="w-full h-full min-h-[180px]"
                  />
                </div>
              </div>
            )}

            {/* Projects & Activities Grid */}
            {renderProjectCardsGrid()}

            {/* Executive Committee Members Preview on Home */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">
                    Leadership &amp; Verified Office Bearers
                  </div>
                  <h4 className="text-base sm:text-lg font-black text-slate-900">
                    {level.toUpperCase()} Committee Members ({committeeMembers.length + scopedTeamMembers.length})
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => openSection('team')}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-lg text-white font-bold text-xs cursor-pointer"
                  style={{ backgroundColor: theme.accentHex }}
                >
                  View Full Our Team →
                </button>
              </div>

              {committeeMembers.length === 0 && scopedTeamMembers.length === 0 ? (
                <p className="text-slate-500 py-2">
                  No verified committee members recorded yet for {locationTitle}. Main Admin can assign designated committee members in Our Team, or members can apply via Registrations.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {committeeMembers.slice(0, 4).map((cm) => (
                    <div key={cm.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3">
                      <div className="w-11 h-11 rounded-lg overflow-hidden border border-amber-400 shrink-0 bg-slate-900">
                        {cm.photoUrl ? (
                          <img
                            src={cm.photoUrl}
                            alt={cm.fullName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <KectChairmanPlaceholderSvg label="Member" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{cm.fullName}</div>
                        <div className="text-[11px] text-slate-600 truncate">{cm.designation}</div>
                      </div>
                    </div>
                  ))}
                  {scopedTeamMembers.slice(0, Math.max(0, 4 - committeeMembers.length)).map((tm) => (
                    <div key={tm.memberId} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3">
                      <div className="w-11 h-11 rounded-lg overflow-hidden border border-amber-400 shrink-0 bg-slate-900">
                        {tm.photoUrl ? (
                          <img
                            src={tm.photoUrl}
                            alt={tm.fullName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <KectChairmanPlaceholderSvg label="Member" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{tm.fullName}</div>
                        <div className="text-[11px] text-slate-600 truncate">{tm.designation}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Child Sub-Units Navigation Section (Districts / Mandals / Villages) */}
            {renderChildUnitsDirectoryInHome()}

            {/* Approved Coordination Activities */}
            {scopedPcRecords.length > 0 && (
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2.5 text-xs">
                <h5 className="font-black text-slate-900 text-sm">
                  Approved Coordination Activities (<span className="tabular-nums">{scopedPcRecords.length}</span>)
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {scopedPcRecords.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-3 bg-white rounded-xl border border-slate-200 flex items-start justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{rec.title}</div>
                        <div className="text-[11px] text-slate-600">
                          Coordinator: {rec.coordinatorName}
                          {isMainAdmin && rec.coordinatorPhone ? ` · ${rec.coordinatorPhone}` : ''}
                        </div>
                        {rec.notes && <div className="text-[10px] text-slate-500 mt-0.5">{rec.notes}</div>}
                      </div>
                      {isMainAdmin && onDeletePcRecord && (
                        <button
                          type="button"
                          onClick={() => onDeletePcRecord(rec.id)}
                          className="p-1 bg-red-100 text-red-700 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Preserved Village Governance & 18 Sub-Committees inside Village Layout */}
            {level === 'village' && extraVillageGovernance && (
              <div className="bg-[#2b1810] p-4 sm:p-5 rounded-2xl border border-amber-600/40 text-amber-50">
                {extraVillageGovernance}
              </div>
            )}
          </div>
        )}

        {/* PROJECTS VIEW & DETAIL PAGE */}
        {activeSection === 'projects' && !selectedProjectCat && renderProjectCardsGrid()}
        {selectedProjectCat && renderProjectDetailPage()}

        {/* OUR TEAM & COMMITTEE HIERARCHY VIEW */}
        {activeSection === 'team' && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h4 className="text-lg font-black text-slate-900">
                  Our Team &amp; Committee Hierarchy — {locationTitle}
                </h4>
                <p className="text-slate-600">
                  Approved KECTINDIA Committee Members &amp; Office Bearers scoped strictly to {locationTitle}.
                </p>
              </div>
              {isMainAdmin && (
                <button
                  type="button"
                  onClick={() => setShowAddMemberForm((v) => !v)}
                  className="px-3.5 py-2 rounded-lg text-white font-black flex items-center gap-1.5 cursor-pointer self-start shadow"
                  style={{ backgroundColor: theme.accentHex }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Committee Member</span>
                </button>
              )}
            </div>

            {isMainAdmin && showAddMemberForm && (
              <form
                onSubmit={handleSaveMember}
                className="bg-slate-50 p-4 rounded-xl border border-slate-300 space-y-2.5"
              >
                <div className="font-bold text-slate-900">
                  Add Approved Committee Member under {locationTitle}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Member Full Name *"
                    value={memberNameInput}
                    onChange={(e) => setMemberNameInput(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Designation / Wing *"
                    value={memberDesigInput}
                    onChange={(e) => setMemberDesigInput(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Hierarchy Rank (1 = Top)"
                    value={memberRankInput}
                    onChange={(e) => setMemberRankInput(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Photo URL or Upload Photo"
                    value={memberPhotoInput}
                    onChange={(e) => setMemberPhotoInput(e.target.value)}
                    className="sm:col-span-2 px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                  {renderFileUploadControl('Upload Photo', (url) => setMemberPhotoInput(url))}
                </div>
                <button
                  type="submit"
                  disabled={memberBusy}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer"
                >
                  {memberBusy ? 'Saving...' : 'Save Approved Member'}
                </button>
              </form>
            )}

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-amber-500 bg-slate-900 shrink-0">
                {chairmanPortraitSrc ? (
                  <img
                    src={chairmanPortraitSrc}
                    alt={chairmanRoleTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <KectChairmanPlaceholderSvg label="XXXXX" />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-amber-700 font-bold">
                  {chairmanRoleTitle}
                </div>
                <div data-no-translate="true" className="text-base font-black text-slate-900 truncate">{chairmanDisplayName}</div>
                <div className="text-[11px] text-slate-600">
                  {chairmanDisplayName === 'XXXXX'
                    ? 'Awaiting official Main Admin appointment & approval'
                    : [
                        layoutData?.chairman?.memberId ? `ID: ${layoutData.chairman.memberId}` : '',
                        layoutData?.chairman?.appointmentDate
                          ? `Appointed: ${layoutData.chairman.appointmentDate}`
                          : ''
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Approved & Active Committee Chairman'}
                </div>
              </div>
            </div>

            {committeeMembers.length > 0 && (
              <div className="space-y-2">
                <h5 className="font-bold text-slate-800">
                  Designated Committee Office Bearers ({committeeMembers.length})
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {committeeMembers.map((cm) => (
                    <div
                      key={cm.id}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3"
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-amber-400 shrink-0 bg-slate-900">
                        {cm.photoUrl ? (
                          <img
                            src={cm.photoUrl}
                            alt={cm.fullName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <KectChairmanPlaceholderSvg label="Member" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-mono text-amber-700 font-bold">
                          Rank #{cm.hierarchyRank}
                        </span>
                        <div className="font-bold text-slate-900 truncate">{cm.fullName}</div>
                        <div className="text-[11px] text-slate-600 truncate">{cm.designation}</div>
                      </div>
                      {isMainAdmin && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(cm.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h5 className="font-bold text-slate-800">
                Verified KECTINDIA Database Team Members ({scopedTeamMembers.length})
              </h5>
              {scopedTeamMembers.length === 0 && committeeMembers.length === 0 ? (
                <div className="p-6 text-center bg-slate-50 rounded-xl border border-slate-200 text-slate-500">
                  No approved committee members registered in {locationTitle} yet.
                </div>
              ) : scopedTeamMembers.length === 0 ? null : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {scopedTeamMembers.map((m) => (
                    <div
                      key={m.memberId}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3"
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-amber-400 shrink-0 bg-slate-900">
                        {m.photoUrl ? (
                          <img
                            src={m.photoUrl}
                            alt={m.fullName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <KectChairmanPlaceholderSvg label="Member" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-slate-900 truncate">{m.fullName}</div>
                        <div className="text-[11px] text-slate-700 truncate">{m.designation}</div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {[m.village, m.mandal, m.district].filter(Boolean).join(', ')}
                        </div>
                        <div className="text-[10px] font-mono text-emerald-700 font-bold">
                          {m.codNumber || m.memberId}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* GALLERY: PHOTOS 📸 OR VIDEOS 🎥 */}
        {(activeSection === 'gallery_photos' || activeSection === 'gallery_videos') && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSection('gallery_photos')}
                  className={`px-3.5 py-1.5 rounded-lg font-bold cursor-pointer ${
                    activeSection === 'gallery_photos'
                      ? 'text-white shadow'
                      : 'bg-slate-100 text-slate-700 border border-slate-300'
                  }`}
                  style={activeSection === 'gallery_photos' ? { backgroundColor: theme.navHex } : undefined}
                >
                  Photos 📸 ({photoItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('gallery_videos')}
                  className={`px-3.5 py-1.5 rounded-lg font-bold cursor-pointer ${
                    activeSection === 'gallery_videos'
                      ? 'text-white shadow'
                      : 'bg-slate-100 text-slate-700 border border-slate-300'
                  }`}
                  style={activeSection === 'gallery_videos' ? { backgroundColor: theme.navHex } : undefined}
                >
                  Videos 🎥 ({videoItems.length})
                </button>
              </div>
            </div>

            {canManageMedia && (
              <form
                onSubmit={(e) =>
                  handleSaveMedia(e, activeSection === 'gallery_photos' ? 'photo' : 'video', '')
                }
                className="bg-slate-50 p-4 rounded-xl border border-slate-300 space-y-2.5"
              >
                <div className="font-bold text-slate-900">
                  Upload {activeSection === 'gallery_photos' ? 'Photo 📸' : 'Video 🎥'} to {locationTitle} Gallery
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Title *"
                    value={mediaTitleInput}
                    onChange={(e) => setMediaTitleInput(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                  <input
                    type="text"
                    required
                    placeholder={activeSection === 'gallery_photos' ? 'Photo URL or Upload *' : 'Video URL or Upload *'}
                    value={mediaUrlInput}
                    onChange={(e) => setMediaUrlInput(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                  {renderFileUploadControl('Upload File', (url) => setMediaUrlInput(url))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    type="text"
                    placeholder="Description / Event Caption"
                    value={mediaCaptionInput}
                    onChange={(e) => setMediaCaptionInput(e.target.value)}
                    className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                  <button
                    type="submit"
                    disabled={mediaBusy}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer"
                  >
                    {mediaBusy ? 'Saving...' : 'Publish to Gallery'}
                  </button>
                </div>
              </form>
            )}

            {activeSection === 'gallery_photos' ? (
              photoItems.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200 text-slate-500">
                  No Photos uploaded yet for {locationTitle}.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {photoItems.map((ph) => (
                    <div key={ph.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                      <img
                        src={ph.mediaUrl}
                        alt={ph.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-44 object-cover"
                      />
                      <div className="p-3 flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-900">{ph.title}</div>
                          {ph.projectCategory && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 inline-block mt-0.5">
                              {ph.projectCategory}
                            </span>
                          )}
                          {ph.caption && <p className="text-[11px] text-slate-600 mt-1">{ph.caption}</p>}
                        </div>
                        {isMainAdmin && (
                          <button
                            type="button"
                            onClick={() => handleDeleteMedia(ph.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : videoItems.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200 text-slate-500">
                No Videos uploaded yet for {locationTitle}.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {videoItems.map((vid) => (
                  <div key={vid.id} className="bg-white p-3 rounded-xl border border-slate-200 space-y-2 shadow-xs">
                    {renderMediaVideoPlayer(vid.mediaUrl, vid.title)}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900">{vid.title}</div>
                        {vid.caption && <p className="text-[11px] text-slate-600">{vid.caption}</p>}
                      </div>
                      {isMainAdmin && (
                        <button
                          type="button"
                          onClick={() => handleDeleteMedia(vid.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* OFFICE LIVE CAMERA 📹 */}
        {activeSection === 'live_camera' && (
          <div className="space-y-4 text-xs">
            <div className="border-b border-slate-200 pb-3">
              <h4 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Camera className="w-5 h-5" style={{ color: theme.accentHex }} />
                <span>
                  {level === 'village' ? 'Village Live Camera' : 'Office Live Camera'} — {locationTitle}
                </span>
              </h4>
              <p className="text-slate-600">
                Stream displays strictly when authorized by Main Admin and marked Public.
              </p>
            </div>

            {visiblePublicCameras.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-200 flex items-center justify-center mx-auto text-slate-600">
                  <Lock className="w-6 h-6" />
                </div>
                <h5 className="text-base font-black text-slate-800">Camera Unavailable</h5>
                <p className="text-slate-600 max-w-md mx-auto">
                  No public authorized live office camera stream is active for {locationTitle}.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {visiblePublicCameras.map((cam) => (
                  <div key={cam.id} className="bg-slate-50 p-4 rounded-2xl border border-emerald-300 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-sm text-emerald-900">{cam.title}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold">
                        AUTHORIZED STREAM
                      </span>
                    </div>
                    {cam.streamUrl && renderMediaVideoPlayer(cam.streamUrl, cam.title)}
                    {cam.statusNote && <p className="text-slate-600">{cam.statusNote}</p>}
                  </div>
                ))}
              </div>
            )}

            {isMainAdmin && (
              <form
                onSubmit={handleSaveCamera}
                className="bg-slate-50 p-4 rounded-xl border border-slate-300 space-y-3"
              >
                <div className="font-black text-slate-900">
                  Main Admin Office Live Camera Configuration ({locationTitle})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="Camera Feed Title"
                    value={camTitle}
                    onChange={(e) => setCamTitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                  <input
                    type="text"
                    placeholder="Authorized Stream URL (MP4 / Stream Endpoint)"
                    value={camUrl}
                    onChange={(e) => setCamUrl(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Camera Status Note / Office Hours"
                  value={camNote}
                  onChange={(e) => setCamNote(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-4 text-slate-800">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={camAuthorized}
                        onChange={(e) => setCamAuthorized(e.target.checked)}
                      />
                      <span>Authorized by Main Admin</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={camPublic}
                        onChange={(e) => setCamPublic(e.target.checked)}
                      />
                      <span>Visible to Public Visitors</span>
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={camBusy}
                    className="px-4 py-2 text-white font-black rounded-lg cursor-pointer shadow"
                    style={{ backgroundColor: theme.accentHex }}
                  >
                    {camBusy ? 'Saving...' : 'Save Camera Settings'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* REGISTRATIONS VIEW (Pre-scoped to State / District / Mandal / Village) */}
        {activeSection === 'registrations' && (
          <div className="space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="text-slate-500 font-semibold">Scoped Application &amp; Card Portal</div>
                <h4 className="text-base sm:text-lg font-black text-slate-900">
                  Registrations — {locationTitle}
                </h4>
                <p className="text-slate-600">
                  Submit Skill Development, Welfare Card, or {level.toUpperCase()} Committee applications pre-linked to {locationTitle}. ID Cards are issued strictly after Main Admin verification.
                </p>
              </div>
              <div className="flex items-center gap-4 text-right">
                <div>
                  <div className="text-[10px] text-slate-500">Approved Team Members</div>
                  <div className="text-base font-black text-slate-900 tabular-nums">
                    {scopedTeamMembers.length}
                  </div>
                </div>
                {isMainAdmin && (
                  <div>
                    <div className="text-[10px] text-slate-500">Total Filed Applications</div>
                    <div className="text-base font-black text-emerald-700 tabular-nums">
                      {scopedApplicationsCount}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-[#2b1810] p-3 sm:p-5 rounded-2xl border border-amber-900/50 text-amber-50">
              <KectRegistrationsView
                initialScope={{
                  state: stateName,
                  district: districtName || undefined,
                  mandal: mandalName || undefined,
                  village: villageName || undefined,
                  committeeLevel:
                    level === 'state'
                      ? 'state'
                      : level === 'district'
                      ? 'district'
                      : level === 'mandal'
                      ? 'mandal'
                      : 'village',
                  locationLabel: locationTitle
                }}
              />
            </div>
          </div>
        )}

        {/* CONTACT VIEW */}
        {activeSection === 'contact' && (
          <KectGeoContactChatPanel
            locationTitle={locationTitle}
            levelLabel={`${level.toUpperCase()} COMMITTEE`}
            accentHex={theme.accentHex}
            initialSubMode="contact"
          />
        )}

        {/* CHAT NETWORK VIEW */}
        {activeSection === 'chat_network' && (
          <KectGeoContactChatPanel
            locationTitle={locationTitle}
            levelLabel={`${level.toUpperCase()} COMMITTEE`}
            accentHex={theme.accentHex}
            initialSubMode="member_chat"
          />
        )}

        {/* OFFICIAL COMMITTEE REPORTING (5-LEVEL 1-PAGE WORK/ACCOUNT/RESOLUTION) */}
        {activeSection === 'reporting' && (
          <KectCommitteeReportingPanel
            defaultLevel={level}
            defaultState={stateName}
            defaultDistrict={districtName}
            defaultMandal={mandalName}
            defaultVillage={villageName}
            locationTitle={locationTitle}
          />
        )}
      </div>

      {/* ===================================================================== */}
      {/* DEDICATED WEBSITE-STYLE FOOTER FOR EVERY ADMINISTRATIVE LEVEL         */}
      {/* ===================================================================== */}
      <footer className={`${theme.footerBg} px-5 sm:px-7 py-5 text-xs border-t border-white/15`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={KECT_OFFICIAL_LOGO}
              alt="KECT Footer Logo"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full border border-amber-400 bg-white object-cover shrink-0"
            />
            <div>
              <div className="font-black text-sm text-white">
                Kota Education and Charitable Trust — {locationTitle}
              </div>
              <div className="text-[11px] opacity-80">
                Reg. No: 176/2008 (Indian Trusts Act, 1882) · All Rights Reserved © 2008–2026
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-amber-300" />
              <span>+91 8247214979</span>
            </span>
            <span className="flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-amber-300" />
              <span>kotaeducation@gmail.com</span>
            </span>
            <button
              type="button"
              onClick={() => openSection('registrations')}
              className="px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 font-bold cursor-pointer whitespace-nowrap"
            >
              Registrations
            </button>
            <button
              type="button"
              onClick={() => openSection('contact')}
              className="px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 font-bold cursor-pointer whitespace-nowrap"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => openSection('chat_network')}
              className="px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 font-bold cursor-pointer whitespace-nowrap"
            >
              Chat Network
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

function districtsInStateCountLabel(count: number): string {
  return count === 1 ? '1 District' : `${count} Districts`;
}
