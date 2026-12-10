import React, { useMemo, useState, useEffect } from 'react';
import {
  MapPin,
  Search,
  ChevronRight,
  ArrowLeft,
  ShieldCheck,
  Plus,
  Trash2,
  CheckCircle2,
  Building2,
  Users,
  Briefcase,
  HeartPulse,
  GraduationCap,
  Store,
  Factory,
  Droplets,
  FileBarChart2,
  AlertTriangle,
  Activity,
  Layers,
  Map as MapIcon,
  Home,
  Trees,
  Route,
  Sprout,
  Landmark,
  Compass,
  Navigation,
  ChevronDown,
  X,
  Check
} from 'lucide-react';
import { KECT_ALL_36_STATES_UT, KECT_TOTAL_PC_COUNT } from '../../data/kectStatesAndPcs';
import { INDIAN_STATES } from '../../data/indianStates';
import { KECT_COMMITTEE_LEVELS } from '../../data/kectCommitteesData';
import {
  KectVillageProject,
  KectVillageProjectCategory,
  KectVillageProjectStatus
} from '../../types/kectTypes';
import { useKect } from './KectContext';
import { KectGeoLevelLayout } from './KectGeoLevelLayout';
import { KectLevel3DShowcase, getZonePalette } from './KectLevel3DShowcase';
import { KectUniqueGeoArtwork } from './KectUniqueGeoArtwork';

type GeoViewStage =
  | 'states_list'
  | 'state_detail'
  | 'district_list'
  | 'district_detail'
  | 'mandal_list'
  | 'mandal_detail'
  | 'village_list'
  | 'village_detail';

interface ResolvedMandalNode {
  name: string;
  villages: string[];
  hasDbVillages: boolean;
}

interface ResolvedDistrictNode {
  name: string;
  pcs: Array<{ number: number; name: string; code: string }>;
  assemblies: string[];
  mandals: ResolvedMandalNode[];
}

interface ResolvedStateNode {
  code: string;
  name: string;
  type: 'State' | 'Union Territory';
  capital: string;
  totalPcs: number;
  districts: ResolvedDistrictNode[];
}

const VILLAGE_PROJECT_CATEGORIES: KectVillageProjectCategory[] = [
  'Mini Departmental Stores',
  'Skill Development Training Centres',
  'Manufacturing Units',
  'Schools',
  'Housing 🏡',
  'Ashramams',
  'Risky Homes',
  'Agricultural Projects',
  'Energy Systems',
  'Water Projects',
  'Medical Services',
  'Hospitals 🏥',
  'Village Development Report'
];

interface KectStatesDirectoryViewProps {
  resetTrigger?: number;
  initialStateName?: string;
  initialStateNonce?: number;
  onNavigateHome?: () => void;
}

function dedupePush(list: string[], value: string) {
  const clean = value.trim();
  if (!clean) return;
  if (!list.some((item) => item.toLowerCase() === clean.toLowerCase())) {
    list.push(clean);
  }
}

function stripDistrictSuffix(name: string): string {
  return name.replace(/\s+District$/i, '').trim().toLowerCase();
}

export const KectStatesDirectoryView: React.FC<KectStatesDirectoryViewProps> = ({
  resetTrigger = 0,
  initialStateName = '',
  initialStateNonce = 0,
  onNavigateHome
}) => {
  const {
    adminSession,
    isMainAdminVerified,
    approvedTeam,
    unifiedApplications,
    statePcRecords,
    dbGeoHierarchy,
    villageProjects,
    geoDiscrepancies,
    deleteStatePcRecord,
    saveVillageProject,
    updateVillageProjectStatus,
    registerGeoUnit,
    runGeoAudit,
    fetchGeoHierarchy,
    stateChairmenPublic,
    fetchStateChairmenPublic
  } = useKect();

  const isMainAdmin = Boolean(
    adminSession && adminSession.role === 'main_admin' && isMainAdminVerified
  );

  const [geoStage, setGeoStage] = useState<GeoViewStage>('states_list');
  const [selectedStateName, setSelectedStateName] = useState<string>('');
  const [selectedDistrictName, setSelectedDistrictName] = useState<string>('');
  const [selectedMandalName, setSelectedMandalName] = useState<string>('');
  const [selectedVillageName, setSelectedVillageName] = useState<string>('');
  const [villageDashboardSection, setVillageDashboardSection] = useState<string>('all');

  const [stateSearch, setStateSearch] = useState<string>('');
  const [stateDropdownOpen, setStateDropdownOpen] = useState<boolean>(false);
  const [stateTypeFilter, setStateTypeFilter] = useState<'all' | 'State' | 'Union Territory'>('all');
  const [stateHighlightIdx, setStateHighlightIdx] = useState<number>(0);
  const [detailSwitcherQuery, setDetailSwitcherQuery] = useState<string>('');
  const [detailSwitcherOpen, setDetailSwitcherOpen] = useState<boolean>(false);
  const [detailSwitcherHighlightIdx, setDetailSwitcherHighlightIdx] = useState<number>(0);
  const stateSearchBoxRef = React.useRef<HTMLDivElement | null>(null);
  const stateSearchInputRef = React.useRef<HTMLInputElement | null>(null);
  const detailSwitcherBoxRef = React.useRef<HTMLDivElement | null>(null);
  const detailSwitcherInputRef = React.useRef<HTMLInputElement | null>(null);
  const [districtSearch, setDistrictSearch] = useState<string>('');
  const [mandalSearch, setMandalSearch] = useState<string>('');
  const [villageSearch, setVillageSearch] = useState<string>('');

  // Main Admin Add Village form inside village_list (only when needed)
  const [newVillageName, setNewVillageName] = useState('');
  const [newVillageBusy, setNewVillageBusy] = useState(false);

  // Village Project Creation Form (Main Admin only)
  const [showVillageProjForm, setShowVillageProjForm] = useState(false);
  const [vpCategory, setVpCategory] = useState<KectVillageProjectCategory>('Mini Departmental Stores');
  const [vpTitle, setVpTitle] = useState('');
  const [vpDescription, setVpDescription] = useState('');
  const [vpBeneficiaries, setVpBeneficiaries] = useState('');
  const [vpNotes, setVpNotes] = useState('');
  const [vpFeedback, setVpFeedback] = useState<string | null>(null);
  const [vpBusy, setVpBusy] = useState(false);

  useEffect(() => {
    const handleOutsidePointer = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (stateSearchBoxRef.current && !stateSearchBoxRef.current.contains(target)) {
        setStateDropdownOpen(false);
      }
      if (detailSwitcherBoxRef.current && !detailSwitcherBoxRef.current.contains(target)) {
        setDetailSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsidePointer);
    document.addEventListener('touchstart', handleOutsidePointer, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleOutsidePointer);
      document.removeEventListener('touchstart', handleOutsidePointer);
    };
  }, []);

  const fetchGeoHierarchyRef = React.useRef(fetchGeoHierarchy);
  fetchGeoHierarchyRef.current = fetchGeoHierarchy;
  const fetchStateChairmenPublicRef = React.useRef(fetchStateChairmenPublic);
  fetchStateChairmenPublicRef.current = fetchStateChairmenPublic;
  const handledResetTriggerRef = React.useRef<number>(0);
  const handledInitialNonceRef = React.useRef<number>(0);

  useEffect(() => {
    fetchStateChairmenPublicRef.current().catch(() => {});
  }, []);

  const stateChairmanLookup = useMemo(() => {
    const map = new Map<string, (typeof stateChairmenPublic)[number]>();
    stateChairmenPublic.forEach((sc) => map.set(sc.state.toLowerCase(), sc));
    return map;
  }, [stateChairmenPublic]);

  // Whenever user clicks STATE in the KECTINDIA menu bar, open State-wise layouts directly
  useEffect(() => {
    if (resetTrigger > 0 && resetTrigger !== handledResetTriggerRef.current) {
      handledResetTriggerRef.current = resetTrigger;
      setGeoStage('states_list');
      setSelectedStateName('');
      setSelectedDistrictName('');
      setSelectedMandalName('');
      setSelectedVillageName('');
      setStateSearch('');
      setStateTypeFilter('all');
      setStateDropdownOpen(false);
      setDetailSwitcherQuery('');
      setDetailSwitcherOpen(false);
      setDistrictSearch('');
      setMandalSearch('');
      setVillageSearch('');
      fetchGeoHierarchyRef.current();
      fetchStateChairmenPublicRef.current().catch(() => {});
    }
  }, [resetTrigger]);

  // Direct jump to a specific State Website Layout when navigated from State Chairmen or Chairman Portal
  useEffect(() => {
    if (initialStateName && initialStateNonce > 0 && initialStateNonce !== handledInitialNonceRef.current) {
      handledInitialNonceRef.current = initialStateNonce;
      setSelectedStateName(initialStateName);
      setSelectedDistrictName('');
      setSelectedMandalName('');
      setSelectedVillageName('');
      setGeoStage('state_detail');
      fetchGeoHierarchyRef.current();
      fetchStateChairmenPublicRef.current().catch(() => {});
    }
  }, [initialStateName, initialStateNonce]);

  const districtCommitteeOptions = useMemo(
    () => KECT_COMMITTEE_LEVELS.find((l) => l.id === 'district')?.options || [],
    []
  );
  const mandalCommitteeOptions = useMemo(
    () => KECT_COMMITTEE_LEVELS.find((l) => l.id === 'mandal')?.options || [],
    []
  );
  const villageCommitteeOptions = useMemo(
    () => KECT_COMMITTEE_LEVELS.find((l) => l.id === 'village')?.options || [],
    []
  );

  // Build deduplicated State -> District -> Mandal -> Village hierarchy merging live DB + reference dataset
  const resolvedStates: ResolvedStateNode[] = useMemo(() => {
    type TempMandal = { name: string; villages: string[]; hasDbVillages: boolean };
    type TempDistrict = {
      name: string;
      pcs: Array<{ number: number; name: string; code: string }>;
      assemblies: string[];
      mandals: Map<string, TempMandal>;
    };
    type TempState = {
      code: string;
      name: string;
      type: 'State' | 'Union Territory';
      capital: string;
      totalPcs: number;
      districts: Map<string, TempDistrict>;
    };

    const stateMap = new Map<string, TempState>();

    const ensureState = (
      name: string,
      meta?: { code: string; type: 'State' | 'Union Territory'; capital: string; totalPcs: number }
    ): TempState => {
      const key = name.trim().toLowerCase();
      let st = stateMap.get(key);
      if (!st) {
        st = {
          code: meta?.code || name.slice(0, 2).toUpperCase(),
          name: name.trim(),
          type: meta?.type || 'State',
          capital: meta?.capital || name.trim(),
          totalPcs: meta?.totalPcs || 0,
          districts: new Map()
        };
        stateMap.set(key, st);
      }
      return st;
    };

    const ensureDistrict = (st: TempState, districtName: string): TempDistrict => {
      const clean = districtName.trim();
      const normalized = stripDistrictSuffix(clean);
      const existing = Array.from(st.districts.values()).find(
        (d) => stripDistrictSuffix(d.name) === normalized
      );
      if (existing) {
        // Prefer clean name without " District" suffix if real dataset provides it
        if (!/district$/i.test(clean) && /district$/i.test(existing.name)) {
          existing.name = clean;
        }
        return existing;
      }
      const key = clean.toLowerCase();
      const dist: TempDistrict = {
        name: clean,
        pcs: [],
        assemblies: [],
        mandals: new Map()
      };
      st.districts.set(key, dist);
      return dist;
    };

    const ensureMandal = (dist: TempDistrict, mandalName: string): TempMandal => {
      const key = mandalName.trim().toLowerCase();
      let m = dist.mandals.get(key);
      if (!m) {
        m = {
          name: mandalName.trim(),
          villages: [],
          hasDbVillages: false
        };
        dist.mandals.set(key, m);
      }
      return m;
    };

    // 1. Seed official Indian States/UTs, PCs, Districts, AssemblyMappings & Mandals
    for (const refState of KECT_ALL_36_STATES_UT) {
      const st = ensureState(refState.name, {
        code: refState.code,
        type: refState.type,
        capital: refState.capital,
        totalPcs: refState.totalPcs
      });
      const richState = INDIAN_STATES.find(
        (s) => s.code === refState.code || s.name.toLowerCase() === refState.name.toLowerCase()
      );

      // Seed real INDIAN_STATES districts & mandals first so authentic district names win over fallbacks
      if (richState) {
        for (let rIdx = 0; rIdx < richState.parliamentaryConstituencies.length; rIdx++) {
          const rpc = richState.parliamentaryConstituencies[rIdx];
          const mapped = rpc.assemblyMapping ? Object.values(rpc.assemblyMapping).flat() : [];
          const rpcNum = Number((rpc.id || '').split('-')[1]) || rIdx + 1;
          for (const distName of rpc.districts || []) {
            const dist = ensureDistrict(st, distName);
            if (!dist.pcs.some((p) => p.number === rpcNum && p.name === rpc.name)) {
              dist.pcs.push({ number: rpcNum, name: rpc.name, code: rpc.id || `${refState.code}-${rpcNum}` });
            }
            for (const ac of rpc.assemblyConstituencies || []) {
              dedupePush(dist.assemblies, ac);
            }
            for (const mName of [...(rpc.talukas || []), ...mapped]) {
              if (mName && mName.trim()) {
                ensureMandal(dist, mName);
              }
            }
          }
        }
      }

      for (const pc of refState.parliamentaryConstituencies) {
        const richPc = richState?.parliamentaryConstituencies.find(
          (rpc) =>
            rpc.name.toLowerCase() === pc.name.toLowerCase() ||
            rpc.districts.some((d) => pc.districts.includes(d))
        );
        const mappedMandals = richPc?.assemblyMapping
          ? Object.values(richPc.assemblyMapping).flat()
          : [];

        for (const distName of pc.districts) {
          const dist = ensureDistrict(st, distName);
          if (!dist.pcs.some((p) => p.number === pc.number)) {
            dist.pcs.push({ number: pc.number, name: pc.name, code: pc.code });
          }
          for (const ac of pc.assemblyConstituencies) {
            dedupePush(dist.assemblies, ac);
          }
          for (const mName of [...pc.talukas, ...mappedMandals]) {
            if (mName && mName.trim()) {
              ensureMandal(dist, mName);
            }
          }
        }
      }
    }

    // 2. Overlay real KECTINDIA database hierarchy (always preserved & preferred)
    for (const dbSt of dbGeoHierarchy) {
      if (!dbSt.name) continue;
      const st = ensureState(dbSt.name);
      for (const dbDist of dbSt.districts || []) {
        if (!dbDist.name) continue;
        const dist = ensureDistrict(st, dbDist.name);
        for (const dbM of dbDist.mandals || []) {
          if (!dbM.name) continue;
          const m = ensureMandal(dist, dbM.name);
          for (const v of dbM.villages || []) {
            if (v && v.trim()) {
              dedupePush(m.villages, v);
              m.hasDbVillages = true;
            }
          }
        }
      }
    }

    // Also ensure any approved team member / public village project / state record in memory is reflected without duplicates
    const mergeLiveRow = (s?: string, d?: string, m?: string, v?: string) => {
      if (!s || !s.trim()) return;
      const st = ensureState(s);
      if (!d || !d.trim()) return;
      const dist = ensureDistrict(st, d);
      if (!m || !m.trim()) return;
      const mandal = ensureMandal(dist, m);
      if (v && v.trim()) {
        dedupePush(mandal.villages, v);
        mandal.hasDbVillages = true;
      }
    };

    for (const tm of approvedTeam) {
      mergeLiveRow(tm.state, tm.district, tm.mandal, tm.village);
    }
    for (const vp of villageProjects) {
      if (isMainAdmin || vp.status === 'Approved' || vp.status === 'Ongoing' || vp.status === 'Completed') {
        mergeLiveRow(vp.state, vp.district, vp.mandal, vp.village);
      }
    }
    for (const sr of statePcRecords) {
      if (isMainAdmin || sr.status === 'Approved') {
        mergeLiveRow(sr.stateName, sr.districtName, sr.mandalName, sr.villageName);
      }
    }

    // 3. Finalize villages per Mandal: use ONLY genuine KECTINDIA DB villages (no synthetic placeholder villages)
    return Array.from(stateMap.values())
      .map((st) => ({
        code: st.code,
        name: st.name,
        type: st.type,
        capital: st.capital,
        totalPcs: st.totalPcs,
        districts: Array.from(st.districts.values())
          .map((dist) => ({
            name: dist.name,
            pcs: dist.pcs,
            assemblies: dist.assemblies,
            mandals: Array.from(dist.mandals.values())
              .map((m) => ({
                name: m.name,
                hasDbVillages: m.hasDbVillages,
                villages: [...m.villages].sort((a, b) => a.localeCompare(b))
              }))
              .sort((a, b) => a.name.localeCompare(b.name))
          }))
          .sort((a, b) => a.name.localeCompare(b.name))
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [dbGeoHierarchy, approvedTeam, villageProjects, statePcRecords, isMainAdmin]);

  const currentState = useMemo(
    () =>
      resolvedStates.find(
        (s) => s.name.toLowerCase() === selectedStateName.toLowerCase()
      ) || resolvedStates[0],
    [resolvedStates, selectedStateName]
  );

  const districtsInState = useMemo(
    () => currentState?.districts || [],
    [currentState]
  );

  const activeDistrictMeta = useMemo(
    () =>
      districtsInState.find(
        (d) => d.name.toLowerCase() === selectedDistrictName.toLowerCase()
      ) || districtsInState[0],
    [districtsInState, selectedDistrictName]
  );

  const mandalsInActiveDistrict = useMemo(
    () => activeDistrictMeta?.mandals || [],
    [activeDistrictMeta]
  );

  const activeMandalMeta = useMemo(
    () =>
      mandalsInActiveDistrict.find(
        (m) => m.name.toLowerCase() === selectedMandalName.toLowerCase()
      ) || mandalsInActiveDistrict[0],
    [mandalsInActiveDistrict, selectedMandalName]
  );

  const villagesInActiveMandal = useMemo(
    () => activeMandalMeta?.villages || [],
    [activeMandalMeta]
  );

  const activeVillageName = useMemo(
    () =>
      villagesInActiveMandal.find(
        (v) => v.toLowerCase() === selectedVillageName.toLowerCase()
      ) ||
      selectedVillageName ||
      villagesInActiveMandal[0] ||
      '',
    [villagesInActiveMandal, selectedVillageName]
  );

  // Filtered Lists for List Stages
  const filteredStates = useMemo(() => {
    const q = stateSearch.trim().toLowerCase();
    if (!q) return resolvedStates;
    return resolvedStates.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.capital.toLowerCase().includes(q) ||
        s.districts.some(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            d.mandals.some(
              (m) =>
                m.name.toLowerCase().includes(q) ||
                m.villages.some((v) => v.toLowerCase().includes(q))
            )
        )
    );
  }, [resolvedStates, stateSearch]);

  const stateTypeCounts = useMemo(() => {
    const states = resolvedStates.filter((s) => s.type === 'State').length;
    const uts = resolvedStates.filter((s) => s.type === 'Union Territory').length;
    return { total: resolvedStates.length, states, uts };
  }, [resolvedStates]);

  const filterStatesForDropdown = (
    queryText: string,
    typeFilter: 'all' | 'State' | 'Union Territory'
  ) => {
    const base =
      typeFilter === 'all'
        ? resolvedStates
        : resolvedStates.filter((s) => s.type === typeFilter);
    const q = queryText.trim().toLowerCase();
    if (!q) return base;
    const directMatches = base.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.capital.toLowerCase().includes(q)
    );
    return directMatches.sort((a, b) => {
      const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return a.name.localeCompare(b.name);
    });
  };

  const dropdownStates = useMemo(
    () => filterStatesForDropdown(stateSearch, stateTypeFilter),
    [resolvedStates, stateSearch, stateTypeFilter]
  );

  const detailSwitcherStates = useMemo(
    () => filterStatesForDropdown(detailSwitcherQuery, stateTypeFilter),
    [resolvedStates, detailSwitcherQuery, stateTypeFilter]
  );

  const filteredDistrictsInState = useMemo(() => {
    const q = districtSearch.trim().toLowerCase();
    if (!q) return districtsInState;
    return districtsInState.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.mandals.some(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.villages.some((v) => v.toLowerCase().includes(q))
        )
    );
  }, [districtsInState, districtSearch]);

  const filteredMandalsInDistrict = useMemo(() => {
    const q = mandalSearch.trim().toLowerCase();
    if (!q) return mandalsInActiveDistrict;
    return mandalsInActiveDistrict.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.villages.some((v) => v.toLowerCase().includes(q))
    );
  }, [mandalsInActiveDistrict, mandalSearch]);

  const filteredVillagesInMandal = useMemo(() => {
    const q = villageSearch.trim().toLowerCase();
    if (!q) return villagesInActiveMandal;
    return villagesInActiveMandal.filter((v) => v.toLowerCase().includes(q));
  }, [villagesInActiveMandal, villageSearch]);

  // Scoped Live DB Queries (Strictly matched by parent chain!)
  const stateTeamMembers = useMemo(
    () =>
      approvedTeam.filter(
        (m) => m.state.toLowerCase() === (currentState?.name || '').toLowerCase()
      ),
    [approvedTeam, currentState?.name]
  );

  const districtTeamMembers = useMemo(
    () =>
      stateTeamMembers.filter(
        (m) => m.district.toLowerCase() === (activeDistrictMeta?.name || '').toLowerCase()
      ),
    [stateTeamMembers, activeDistrictMeta?.name]
  );

  const mandalTeamMembers = useMemo(
    () =>
      districtTeamMembers.filter(
        (m) => m.mandal.toLowerCase() === (activeMandalMeta?.name || '').toLowerCase()
      ),
    [districtTeamMembers, activeMandalMeta?.name]
  );

  const villageTeamMembers = useMemo(
    () =>
      mandalTeamMembers.filter(
        (m) => m.village.toLowerCase() === activeVillageName.toLowerCase()
      ),
    [mandalTeamMembers, activeVillageName]
  );

  const stateVillageProjects = useMemo(
    () =>
      villageProjects.filter(
        (p) => p.state.toLowerCase() === (currentState?.name || '').toLowerCase()
      ),
    [villageProjects, currentState?.name]
  );

  const districtVillageProjects = useMemo(
    () =>
      stateVillageProjects.filter(
        (p) => p.district.toLowerCase() === (activeDistrictMeta?.name || '').toLowerCase()
      ),
    [stateVillageProjects, activeDistrictMeta?.name]
  );

  const mandalVillageProjects = useMemo(
    () =>
      districtVillageProjects.filter(
        (p) => p.mandal.toLowerCase() === (activeMandalMeta?.name || '').toLowerCase()
      ),
    [districtVillageProjects, activeMandalMeta?.name]
  );

  const currentVillageProjects = useMemo(
    () =>
      mandalVillageProjects.filter(
        (p) => p.village.toLowerCase() === activeVillageName.toLowerCase()
      ),
    [mandalVillageProjects, activeVillageName]
  );

  // Main-Admin-Only Applications Scope
  const districtApplications = useMemo(
    () =>
      isMainAdmin
        ? unifiedApplications.filter(
            (a) =>
              a.state.toLowerCase() === (currentState?.name || '').toLowerCase() &&
              a.district.toLowerCase() === (activeDistrictMeta?.name || '').toLowerCase()
          )
        : [],
    [isMainAdmin, unifiedApplications, currentState?.name, activeDistrictMeta?.name]
  );

  const mandalApplications = useMemo(
    () =>
      districtApplications.filter(
        (a) => a.mandal.toLowerCase() === (activeMandalMeta?.name || '').toLowerCase()
      ),
    [districtApplications, activeMandalMeta?.name]
  );

  const villageApplications = useMemo(
    () =>
      mandalApplications.filter(
        (a) => a.village.toLowerCase() === activeVillageName.toLowerCase()
      ),
    [mandalApplications, activeVillageName]
  );

  const stateMatchingPcRecords = useMemo(() => {
    return statePcRecords.filter(
      (r) =>
        r.stateName.toLowerCase() === (currentState?.name || '').toLowerCase() &&
        (isMainAdmin || r.status === 'Approved')
    );
  }, [statePcRecords, currentState?.name, isMainAdmin]);

  const districtMatchingPcRecords = useMemo(() => {
    return stateMatchingPcRecords.filter(
      (r) =>
        !r.districtName ||
        r.districtName.toLowerCase() === (activeDistrictMeta?.name || '').toLowerCase()
    );
  }, [stateMatchingPcRecords, activeDistrictMeta?.name]);

  // Selection Handlers (Direct 4-Level Flow: India States -> District -> Mandal -> Village -> Village Admin)
  const openStateDistrictLayout = (stateName: string) => {
    setSelectedStateName(stateName);
    setSelectedDistrictName('');
    setSelectedMandalName('');
    setSelectedVillageName('');
    setDistrictSearch('');
    setMandalSearch('');
    setVillageSearch('');
    setGeoStage('district_list');
  };

  const openStateDetail = (stateName: string) => {
    setSelectedStateName(stateName);
    setSelectedDistrictName('');
    setSelectedMandalName('');
    setSelectedVillageName('');
    setStateDropdownOpen(false);
    setDetailSwitcherOpen(false);
    setDetailSwitcherQuery('');
    setDistrictSearch('');
    setMandalSearch('');
    setVillageSearch('');
    setGeoStage('state_detail');
  };

  const clearStateSelection = (options?: { reopenDropdown?: boolean }) => {
    setSelectedStateName('');
    setSelectedDistrictName('');
    setSelectedMandalName('');
    setSelectedVillageName('');
    setStateSearch('');
    setStateTypeFilter('all');
    setStateHighlightIdx(0);
    setDetailSwitcherQuery('');
    setDetailSwitcherOpen(false);
    setDistrictSearch('');
    setMandalSearch('');
    setVillageSearch('');
    setGeoStage('states_list');
    if (options?.reopenDropdown) {
      setStateDropdownOpen(true);
      setTimeout(() => {
        stateSearchInputRef.current?.focus();
      }, 0);
    } else {
      setStateDropdownOpen(false);
    }
  };

  const openDistrictList = () => {
    setDistrictSearch('');
    setGeoStage('district_list');
  };

  const openDistrictMandalLayout = (districtName: string) => {
    setSelectedDistrictName(districtName);
    setSelectedMandalName('');
    setSelectedVillageName('');
    setMandalSearch('');
    setVillageSearch('');
    setGeoStage('mandal_list');
  };

  const openDistrictDetail = (districtName: string) => {
    setSelectedDistrictName(districtName);
    setSelectedMandalName('');
    setSelectedVillageName('');
    setMandalSearch('');
    setVillageSearch('');
    setGeoStage('district_detail');
  };

  const openMandalList = () => {
    setMandalSearch('');
    setGeoStage('mandal_list');
  };

  const openMandalVillageLayout = (mandalName: string) => {
    setSelectedMandalName(mandalName);
    setSelectedVillageName('');
    setVillageSearch('');
    setGeoStage('village_list');
  };

  const openMandalDetail = (mandalName: string) => {
    setSelectedMandalName(mandalName);
    setSelectedVillageName('');
    setVillageSearch('');
    setGeoStage('mandal_detail');
  };

  const openVillageList = () => {
    setVillageSearch('');
    setGeoStage('village_list');
  };

  const openVillageDetail = (villageName: string) => {
    setSelectedVillageName(villageName);
    setVillageDashboardSection('all');
    setGeoStage('village_detail');
  };

  const handleBackStep = () => {
    switch (geoStage) {
      case 'village_detail':
        setGeoStage('mandal_detail');
        break;
      case 'village_list':
        setGeoStage('mandal_detail');
        break;
      case 'mandal_detail':
        setGeoStage('district_detail');
        break;
      case 'mandal_list':
        setGeoStage('district_detail');
        break;
      case 'district_detail':
        setGeoStage('state_detail');
        break;
      case 'district_list':
        setGeoStage(currentState ? 'state_detail' : 'states_list');
        break;
      case 'state_detail':
        setGeoStage('states_list');
        break;
      default:
        setGeoStage('states_list');
    }
  };

  const backButtonLabel = () => {
    switch (geoStage) {
      case 'state_detail':
        return 'Back to India States Map';
      case 'district_list':
        return `Back to ${currentState?.name || 'State'} Layout`;
      case 'district_detail':
        return `Back to ${currentState?.name || 'State'} Layout`;
      case 'mandal_list':
        return `Back to ${activeDistrictMeta?.name || 'District'} Layout`;
      case 'mandal_detail':
        return `Back to ${activeDistrictMeta?.name || 'District'} Layout`;
      case 'village_list':
        return `Back to ${activeMandalMeta?.name || 'Mandal'} Layout`;
      case 'village_detail':
        return `Back to ${activeMandalMeta?.name || 'Mandal'} Layout`;
      default:
        return '';
    }
  };

  // Main Admin action to register a genuine Village unit in SQLite
  const handleRegisterVillageUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMainAdmin || !currentState || !activeDistrictMeta || !activeMandalMeta || !newVillageName.trim()) return;
    setNewVillageBusy(true);
    try {
      await registerGeoUnit({
        level: 'village',
        state: currentState.name,
        district: activeDistrictMeta.name,
        mandal: activeMandalMeta.name,
        village: newVillageName.trim()
      });
      setNewVillageName('');
    } finally {
      setNewVillageBusy(false);
    }
  };

  const handleCreateVillageProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMainAdmin || !currentState || !activeDistrictMeta || !activeMandalMeta) return;
    setVpFeedback(null);
    if (!vpTitle.trim()) {
      setVpFeedback('Project Title is required.');
      return;
    }
    setVpBusy(true);
    try {
      const pc = activeDistrictMeta.pcs[0]?.name || activeDistrictMeta.name;
      const saved = await saveVillageProject({
        state: currentState.name,
        district: activeDistrictMeta.name,
        parliamentaryConstituency: pc,
        assemblyConstituency: activeDistrictMeta.assemblies[0] || '',
        mandal: activeMandalMeta.name,
        village: activeVillageName,
        category: vpCategory,
        title: vpTitle.trim(),
        description: vpDescription.trim(),
        beneficiariesCount: vpBeneficiaries ? Number(vpBeneficiaries) : 0,
        budgetOrNotes: vpNotes.trim()
      });
      setVpTitle('');
      setVpDescription('');
      setVpBeneficiaries('');
      setVpNotes('');
      setShowVillageProjForm(false);
      await fetchGeoHierarchy();
      setVpFeedback(`Project ${saved.id} ("${saved.title}") saved under ${activeVillageName}.`);
    } catch (err) {
      setVpFeedback(err instanceof Error ? err.message : 'Failed to save village project.');
    } finally {
      setVpBusy(false);
    }
  };

  const handleUpdateProjectStatus = async (
    proj: KectVillageProject,
    status: KectVillageProjectStatus
  ) => {
    if (!isMainAdmin) return;
    try {
      await updateVillageProjectStatus(proj.id, { status });
      setVpFeedback(`Updated "${proj.title}" status to ${status}.`);
    } catch (err) {
      setVpFeedback(err instanceof Error ? err.message : 'Unable to update project status.');
    }
  };

  const projectStatusBadge = (status: KectVillageProjectStatus) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Ongoing':
        return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
      case 'Approved':
        return 'bg-teal-500/20 text-teal-300 border-teal-500/40';
      case 'Pending Approval':
        return 'bg-amber-500/20 text-amber-200 border-amber-500/40';
      default:
        return 'bg-stone-500/20 text-stone-200 border-stone-500/40';
    }
  };

  const projectsByCategory = (cat: KectVillageProjectCategory) =>
    currentVillageProjects.filter((p) => p.category === cat);

  const showStateLevelInTrail = geoStage !== 'states_list' && Boolean(currentState);
  const showDistrictLevelInTrail =
    ['district_detail', 'mandal_list', 'mandal_detail', 'village_list', 'village_detail'].includes(
      geoStage
    ) && Boolean(activeDistrictMeta);
  const showMandalLevelInTrail =
    ['mandal_detail', 'village_list', 'village_detail'].includes(geoStage) &&
    Boolean(activeMandalMeta);
  const showVillageLevelInTrail = geoStage === 'village_detail' && Boolean(activeVillageName);

  const totalMandalsInSelectedState = useMemo(
    () => districtsInState.reduce((acc, d) => acc + d.mandals.length, 0),
    [districtsInState]
  );

  const totalVillagesInSelectedDistrict = useMemo(
    () => mandalsInActiveDistrict.reduce((acc, m) => acc + m.villages.length, 0),
    [mandalsInActiveDistrict]
  );

  const stateZoneIcons = [Landmark, Compass, MapIcon, Navigation, Building2, Layers];
  const mandalZoneIcons = [MapPin, Building2, Compass, Layers, Navigation, Briefcase];
  const villageZoneIcons = [Trees, Route, Sprout, Home, Droplets, HeartPulse];

  const isStandaloneWebsiteStage = ['state_detail', 'district_detail', 'mandal_detail', 'village_detail'].includes(
    geoStage
  );

  return (
    <div className="space-y-4 pb-12">
      {/* Header & Interactive Hierarchy Switcher */}
      {isStandaloneWebsiteStage ? (
        <div className="bg-[#1c0d07]/95 px-3.5 py-2.5 rounded-xl border border-amber-900/50 text-amber-100 shadow flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {onNavigateHome && (
              <>
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="font-bold px-2.5 py-1 rounded-lg text-amber-300 hover:bg-white/10 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>KECT INDIA Main Website</span>
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
              </>
            )}

            <button
              type="button"
              onClick={() => setGeoStage('states_list')}
              className="font-bold px-2.5 py-1 rounded-lg text-amber-200 hover:bg-white/10 cursor-pointer whitespace-nowrap"
            >
              India States
            </button>

            {showStateLevelInTrail && currentState && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
                <button
                  type="button"
                  onClick={() => openStateDetail(currentState.name)}
                  className={`font-bold px-2.5 py-1 rounded-lg cursor-pointer whitespace-nowrap ${
                    geoStage === 'state_detail'
                      ? 'bg-amber-500 text-stone-950'
                      : 'text-amber-100 hover:bg-white/10'
                  }`}
                >
                  {currentState.name}
                </button>
              </>
            )}

            {showDistrictLevelInTrail && activeDistrictMeta && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
                <button
                  type="button"
                  onClick={() => openDistrictDetail(activeDistrictMeta.name)}
                  className={`font-bold px-2.5 py-1 rounded-lg cursor-pointer whitespace-nowrap ${
                    geoStage === 'district_detail'
                      ? 'bg-amber-500 text-stone-950'
                      : 'text-amber-100 hover:bg-white/10'
                  }`}
                >
                  {activeDistrictMeta.name} District
                </button>
              </>
            )}

            {showMandalLevelInTrail && activeMandalMeta && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
                <button
                  type="button"
                  onClick={() => openMandalDetail(activeMandalMeta.name)}
                  className={`font-bold px-2.5 py-1 rounded-lg cursor-pointer whitespace-nowrap ${
                    geoStage === 'mandal_detail'
                      ? 'bg-amber-500 text-stone-950'
                      : 'text-amber-100 hover:bg-white/10'
                  }`}
                >
                  {activeMandalMeta.name}
                </button>
              </>
            )}

            {showVillageLevelInTrail && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
                <span className="font-bold px-2.5 py-1 rounded-lg bg-amber-500 text-stone-950 whitespace-nowrap">
                  {activeVillageName} Village
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:ml-auto">
            {geoStage === 'state_detail' && currentState && (
              <>
                <div ref={detailSwitcherBoxRef} className="relative flex-1 sm:flex-none sm:w-64 text-xs z-40">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-amber-400 pointer-events-none" />
                  <input
                    ref={detailSwitcherInputRef}
                    type="text"
                    role="combobox"
                    aria-expanded={detailSwitcherOpen}
                    aria-label="Search and select Indian State or Union Territory"
                    placeholder={`State: ${currentState.name} (Switch...)`}
                    value={detailSwitcherQuery}
                    onFocus={() => {
                      setDetailSwitcherOpen(true);
                      setDetailSwitcherHighlightIdx(0);
                    }}
                    onClick={() => {
                      setDetailSwitcherOpen(true);
                      setDetailSwitcherHighlightIdx(0);
                    }}
                    onChange={(e) => {
                      setDetailSwitcherQuery(e.target.value);
                      setDetailSwitcherOpen(true);
                      setDetailSwitcherHighlightIdx(0);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setDetailSwitcherOpen(false);
                        return;
                      }
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setDetailSwitcherOpen(true);
                        setDetailSwitcherHighlightIdx((i) =>
                          detailSwitcherStates.length ? Math.min(i + 1, detailSwitcherStates.length - 1) : 0
                        );
                        return;
                      }
                      if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setDetailSwitcherHighlightIdx((i) => Math.max(0, i - 1));
                        return;
                      }
                      if (e.key === 'Enter' && detailSwitcherStates.length > 0) {
                        e.preventDefault();
                        const chosen =
                          detailSwitcherStates[detailSwitcherHighlightIdx] || detailSwitcherStates[0];
                        if (chosen) {
                          openStateDetail(chosen.name);
                        }
                      }
                    }}
                    className="w-full min-h-[36px] pl-8 pr-12 py-1.5 bg-black/55 border border-amber-500/45 focus:border-amber-400 focus:outline-none rounded-lg text-amber-100 placeholder-amber-300/75 text-xs"
                  />
                  <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                    {detailSwitcherQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setDetailSwitcherQuery('');
                          setDetailSwitcherOpen(true);
                          detailSwitcherInputRef.current?.focus();
                        }}
                        aria-label="Clear search query"
                        className="p-1 rounded text-amber-300 hover:text-white hover:bg-white/10 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDetailSwitcherOpen((v) => !v)}
                      aria-label="Toggle States and Union Territories dropdown"
                      className="p-1 rounded text-amber-300 hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          detailSwitcherOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {detailSwitcherOpen && (
                    <div className="absolute left-0 right-0 sm:left-auto sm:right-0 sm:w-80 mt-1.5 bg-[#1c0d07] border border-amber-500/70 rounded-xl shadow-2xl overflow-hidden z-50">
                      <div className="px-3 py-2 bg-[#2b160c] border-b border-amber-900/60 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-amber-200">
                            {stateTypeCounts.states} States · {stateTypeCounts.uts} UTs ({stateTypeCounts.total})
                          </span>
                          <button
                            type="button"
                            onClick={() => clearStateSelection({ reopenDropdown: true })}
                            className="text-amber-300 hover:text-white underline font-bold cursor-pointer"
                          >
                            Clear selection
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-1 text-[10px] font-bold">
                          {(
                            [
                              { id: 'all', label: `All (${stateTypeCounts.total})` },
                              { id: 'State', label: `States (${stateTypeCounts.states})` },
                              { id: 'Union Territory', label: `UTs (${stateTypeCounts.uts})` }
                            ] as const
                          ).map((tab) => (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => {
                                setStateTypeFilter(tab.id);
                                setDetailSwitcherHighlightIdx(0);
                              }}
                              className={`min-h-[28px] px-1.5 py-1 rounded-md cursor-pointer transition-colors ${
                                stateTypeFilter === tab.id
                                  ? 'bg-amber-500 text-stone-950 font-black'
                                  : 'bg-black/40 text-amber-200 hover:bg-white/10'
                              }`}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="max-h-[52vh] sm:max-h-72 overflow-y-auto overscroll-contain divide-y divide-amber-900/30">
                        {detailSwitcherStates.length === 0 ? (
                          <div className="p-4 text-center text-amber-300/80 space-y-2">
                            <p>No State or Union Territory matches &ldquo;{detailSwitcherQuery}&rdquo;.</p>
                            <button
                              type="button"
                              onClick={() => {
                                setDetailSwitcherQuery('');
                                setStateTypeFilter('all');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-amber-500 text-stone-950 font-bold cursor-pointer"
                            >
                              Show all 36 States &amp; UTs
                            </button>
                          </div>
                        ) : (
                          detailSwitcherStates.map((st, idx) => {
                            const isSelected =
                              currentState.name.toLowerCase() === st.name.toLowerCase();
                            const isHighlighted = idx === detailSwitcherHighlightIdx;
                            return (
                              <button
                                key={st.name}
                                type="button"
                                onClick={() => openStateDetail(st.name)}
                                className={`w-full min-h-[44px] px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-amber-500/25 text-amber-100'
                                    : isHighlighted
                                    ? 'bg-white/10 text-white'
                                    : 'hover:bg-white/10 text-amber-100'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="px-1.5 py-0.5 rounded bg-black/50 border border-amber-700/50 font-mono text-[10px] font-bold text-amber-300 shrink-0">
                                    {st.code}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="font-bold text-xs truncate">{st.name}</div>
                                    <div className="text-[10px] text-amber-300/75 truncate">
                                      {st.capital} · {st.districts.length} Districts · {st.totalPcs} PCs
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span
                                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                                      st.type === 'Union Territory'
                                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                    }`}
                                  >
                                    {st.type === 'Union Territory' ? 'UT' : 'STATE'}
                                  </span>
                                  {isSelected && <Check className="w-3.5 h-3.5 text-amber-300" />}
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => clearStateSelection({ reopenDropdown: false })}
                  className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-black/50 hover:bg-red-950/70 border border-amber-500/40 text-amber-200 hover:text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  title="Clear selected state and choose another"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear Selection</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleBackStep}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{backButtonLabel()}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-[#241208] via-[#33170b] to-[#241208] p-4 sm:p-5 rounded-2xl border border-amber-900/50 text-amber-50 shadow-md space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-amber-300">
                  KECT INDIA Geographical Network · {resolvedStates.length} States & UTs · {KECT_TOTAL_PC_COUNT} PCs
                </span>
                <h2 className="text-base sm:text-xl font-black text-amber-100 mt-0.5">
                  State → District → Taluka / Block / Mandal → Village Websites
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              {onNavigateHome && (
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-black/50 hover:bg-black/75 border border-amber-500/50 text-amber-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Home className="w-3.5 h-3.5 text-amber-300" />
                  <span>Main Website</span>
                </button>
              )}
              {geoStage !== 'states_list' && (
                <button
                  type="button"
                  onClick={handleBackStep}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{backButtonLabel()}</span>
                </button>
              )}
            </div>
          </div>

          {/* Interactive Hierarchy Breadcrumb */}
          <div className="bg-black/40 px-3.5 py-2.5 rounded-xl border border-amber-900/40 flex flex-wrap items-center gap-1.5 text-xs text-amber-200">
            <button
              type="button"
              onClick={() => setGeoStage('states_list')}
              className={`font-bold px-2.5 py-1 rounded-lg cursor-pointer ${
                geoStage === 'states_list'
                  ? 'bg-amber-500 text-stone-950'
                  : 'text-amber-300 hover:bg-white/5'
              }`}
            >
              India · All States ({resolvedStates.length})
            </button>

            {showStateLevelInTrail && currentState && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
                <button
                  type="button"
                  onClick={() => openStateDetail(currentState.name)}
                  className={`font-bold px-2.5 py-1 rounded-lg cursor-pointer ${
                    geoStage === 'district_list'
                      ? 'bg-amber-500 text-stone-950'
                      : 'text-amber-100 hover:bg-white/5'
                  }`}
                >
                  {currentState.name} (District Map)
                </button>
              </>
            )}

            {showDistrictLevelInTrail && activeDistrictMeta && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
                <button
                  type="button"
                  onClick={() => openDistrictDetail(activeDistrictMeta.name)}
                  className={`font-bold px-2.5 py-1 rounded-lg cursor-pointer ${
                    geoStage === 'mandal_list'
                      ? 'bg-amber-500 text-stone-950'
                      : 'text-amber-100 hover:bg-white/5'
                  }`}
                >
                  {activeDistrictMeta.name} District (Mandal Map)
                </button>
              </>
            )}

            {showMandalLevelInTrail && activeMandalMeta && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
                <button
                  type="button"
                  onClick={() => openMandalDetail(activeMandalMeta.name)}
                  className={`font-bold px-2.5 py-1 rounded-lg cursor-pointer ${
                    geoStage === 'village_list'
                      ? 'bg-amber-500 text-stone-950'
                      : 'text-amber-100 hover:bg-white/5'
                  }`}
                >
                  {activeMandalMeta.name} (Villages)
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Main-Admin-Only Geographical Discrepancy Audit Banner */}
      {isMainAdmin && geoDiscrepancies.length > 0 && (
        <div className="bg-orange-950/60 border border-orange-500/50 p-4 rounded-2xl text-xs text-orange-100 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold flex items-center gap-1.5 text-orange-300">
              <AlertTriangle className="w-4 h-4" />
              <span>{geoDiscrepancies.length} Geographical Hierarchy Discrepancy Flag(s) in Database Records</span>
            </span>
            <button
              type="button"
              onClick={() => runGeoAudit().catch(() => {})}
              className="px-2.5 py-1 bg-orange-600/40 hover:bg-orange-600/60 rounded-lg font-semibold cursor-pointer"
            >
              Re-Audit
            </button>
          </div>
          <div className="max-h-24 overflow-y-auto space-y-1 text-[11px] text-orange-200/90">
            {geoDiscrepancies.slice(0, 6).map((d, i) => (
              <div key={`${d.recordId}-${i}`}>
                • [{d.sourceTable}] <strong>{d.recordId}</strong>: {d.issue} ({d.state} / {d.district || '—'} /{' '}
                {d.mandal || '—'} / {d.village || '—'})
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* LEVEL 1: STATE LAYOUT – INDIA (ALL 36 STATES & UNION TERRITORIES)     */}
      {/* ===================================================================== */}
      {geoStage === 'states_list' && (
        <div className="space-y-5">
          <KectLevel3DShowcase
            level="state"
            stateName="India (36 States & UTs)"
            stateCode="IN"
            title="STATE LAYOUT – INDIA (28 States & 8 Union Territories)"
            subtitle="Interactive multi-colored 3D civic directory covering every Indian State and Union Territory. Every state features its own unique 3D map artwork. Select any State or UT below to open its dedicated District Layout."
            metrics={[
              { label: 'States & UTs', value: resolvedStates.length, toneClass: 'text-amber-300' },
              { label: 'Parliamentary PCs', value: KECT_TOTAL_PC_COUNT, toneClass: 'text-emerald-300' },
              { label: 'Approved Team', value: approvedTeam.length, toneClass: 'text-sky-300' },
              { label: 'Projects in DB', value: villageProjects.length, toneClass: 'text-amber-200' }
            ]}
          />

          <div className="bg-[#351e13] p-4 sm:p-5 rounded-2xl border border-amber-600/40 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/40 pb-3">
              <div>
                <span className="text-xs font-mono text-amber-300">
                  LEVEL 1 · SELECTABLE COLOR-CODED STATES &amp; UNION TERRITORIES
                </span>
                <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                  All Indian States &amp; Union Territories ({filteredStates.length})
                </h3>
              </div>
              <div ref={stateSearchBoxRef} className="relative w-full sm:w-96 text-xs z-30">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-amber-400 pointer-events-none" />
                <input
                  ref={stateSearchInputRef}
                  type="text"
                  role="combobox"
                  aria-expanded={stateDropdownOpen}
                  aria-haspopup="listbox"
                  aria-label="Search and select Indian State or Union Territory"
                  placeholder="Search or select State / Union Territory (28 States & 8 UTs)..."
                  value={stateSearch}
                  onFocus={() => {
                    setStateDropdownOpen(true);
                    setStateHighlightIdx(0);
                  }}
                  onClick={() => {
                    setStateDropdownOpen(true);
                    setStateHighlightIdx(0);
                  }}
                  onChange={(e) => {
                    setStateSearch(e.target.value);
                    setStateDropdownOpen(true);
                    setStateHighlightIdx(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setStateDropdownOpen(false);
                      return;
                    }
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setStateDropdownOpen(true);
                      setStateHighlightIdx((i) =>
                        dropdownStates.length ? Math.min(i + 1, dropdownStates.length - 1) : 0
                      );
                      return;
                    }
                    if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setStateHighlightIdx((i) => Math.max(0, i - 1));
                      return;
                    }
                    if (e.key === 'Enter' && dropdownStates.length > 0) {
                      e.preventDefault();
                      const chosen = dropdownStates[stateHighlightIdx] || dropdownStates[0];
                      if (chosen) {
                        openStateDetail(chosen.name);
                      }
                    }
                  }}
                  className="w-full min-h-[44px] pl-9 pr-16 py-2 bg-black/50 border border-amber-900/60 focus:border-amber-400 focus:outline-none rounded-xl text-amber-100 placeholder-amber-400/50 text-xs sm:text-sm"
                />

                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  {(stateSearch.trim().length > 0 || Boolean(selectedStateName)) && (
                    <button
                      type="button"
                      onClick={() => clearStateSelection({ reopenDropdown: true })}
                      aria-label="Clear state selection"
                      title="Clear selection"
                      className="p-1.5 rounded-lg text-amber-300 hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setStateDropdownOpen((v) => !v);
                      if (!stateDropdownOpen) {
                        stateSearchInputRef.current?.focus();
                      }
                    }}
                    aria-label="Toggle State dropdown menu"
                    title="Show all 28 States & 8 Union Territories"
                    className="p-1.5 rounded-lg text-amber-300 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        stateDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                {stateDropdownOpen && (
                  <div
                    role="listbox"
                    aria-label="Indian States and Union Territories"
                    className="absolute left-0 right-0 mt-1.5 bg-[#1c0d07] border border-amber-500/70 rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="px-3 py-2.5 bg-[#2b160c] border-b border-amber-900/60 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold text-amber-200">
                          {stateTypeCounts.states} States · {stateTypeCounts.uts} Union Territories ({stateTypeCounts.total})
                        </span>
                        {(stateSearch.trim().length > 0 || Boolean(selectedStateName) || stateTypeFilter !== 'all') && (
                          <button
                            type="button"
                            onClick={() => clearStateSelection({ reopenDropdown: true })}
                            className="text-amber-300 hover:text-white underline font-bold cursor-pointer"
                          >
                            Clear selection
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                        {(
                          [
                            { id: 'all', label: `All (${stateTypeCounts.total})` },
                            { id: 'State', label: `States (${stateTypeCounts.states})` },
                            { id: 'Union Territory', label: `UTs (${stateTypeCounts.uts})` }
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              setStateTypeFilter(tab.id);
                              setStateHighlightIdx(0);
                            }}
                            className={`min-h-[32px] px-2 py-1 rounded-lg cursor-pointer transition-colors ${
                              stateTypeFilter === tab.id
                                ? 'bg-amber-500 text-stone-950 font-black'
                                : 'bg-black/45 text-amber-200 hover:bg-white/10'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="max-h-[55vh] sm:max-h-80 overflow-y-auto overscroll-contain divide-y divide-amber-900/30">
                      {dropdownStates.length === 0 ? (
                        <div className="p-4 text-center text-amber-300/80 space-y-2">
                          <p>No State or Union Territory matches &ldquo;{stateSearch}&rdquo;.</p>
                          <button
                            type="button"
                            onClick={() => clearStateSelection({ reopenDropdown: true })}
                            className="px-3 py-1.5 rounded-lg bg-amber-500 text-stone-950 font-bold cursor-pointer"
                          >
                            Clear selection &amp; show all 36
                          </button>
                        </div>
                      ) : (
                        dropdownStates.map((st, idx) => {
                          const isSelected =
                            Boolean(selectedStateName) &&
                            selectedStateName.toLowerCase() === st.name.toLowerCase();
                          const isHighlighted = idx === stateHighlightIdx;
                          return (
                            <button
                              key={st.name}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => openStateDetail(st.name)}
                              className={`w-full min-h-[44px] px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-amber-500/25 text-amber-100'
                                  : isHighlighted
                                  ? 'bg-white/10 text-white'
                                  : 'hover:bg-white/10 text-amber-100'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="px-1.5 py-0.5 rounded bg-black/50 border border-amber-700/50 font-mono text-[10px] font-bold text-amber-300 shrink-0">
                                  {st.code}
                                </span>
                                <div className="min-w-0">
                                  <div className="font-bold text-xs sm:text-sm truncate">
                                    {st.name}
                                  </div>
                                  <div className="text-[10px] text-amber-300/75 truncate">
                                    Capital: {st.capital} · {st.districts.length} Districts · {st.totalPcs} PCs
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                                    st.type === 'Union Territory'
                                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  }`}
                                >
                                  {st.type === 'Union Territory' ? 'UT' : 'STATE'}
                                </span>
                                {isSelected ? (
                                  <Check className="w-3.5 h-3.5 text-amber-300" />
                                ) : (
                                  <ChevronRight className="w-3.5 h-3.5 text-amber-400/70" />
                                )}
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredStates.map((st, idx) => {
                const palette = getZonePalette(idx);
                const StateIcon = stateZoneIcons[idx % stateZoneIcons.length];
                const teamCount = approvedTeam.filter(
                  (m) => m.state.toLowerCase() === st.name.toLowerCase()
                ).length;
                const projCount = villageProjects.filter(
                  (p) => p.state.toLowerCase() === st.name.toLowerCase()
                ).length;
                const chairmanInfo = stateChairmanLookup.get(st.name.toLowerCase());

                return (
                  <div
                    key={st.name}
                    className={`rounded-2xl border ${palette.border} ${palette.cardBg} overflow-hidden shadow-lg hover:-translate-y-0.5 transition-all flex flex-col`}
                  >
                    <div className={`h-1.5 w-full bg-gradient-to-r ${palette.accentBar}`} />
                    <button
                      type="button"
                      onClick={() => openStateDetail(st.name)}
                      className="p-4 text-left cursor-pointer space-y-2.5 flex-1 group"
                    >
                      <KectUniqueGeoArtwork
                        level="state"
                        stateName={st.name}
                        stateCode={st.code}
                        compact
                        subtitle={`Capital: ${st.capital} · ${st.districts.length} Districts`}
                        className="aspect-[2/1] w-full rounded-xl overflow-hidden border border-white/15"
                      />

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${palette.iconBox}`}
                          >
                            <StateIcon className="w-4 h-4" />
                          </div>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold truncate ${palette.badgeBg}`}>
                            #{idx + 1} · {st.code} · {st.type === 'Union Territory' ? 'UT' : 'STATE'}
                          </span>
                        </div>
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg transition-colors shrink-0 ${palette.buttonBg}`}>
                          State Layout →
                        </span>
                      </div>

                      <h4 className={`text-base font-black ${palette.titleText}`}>{st.name}</h4>

                      <div className="text-[11px] text-amber-100/80">
                        Capital: <strong>{st.capital}</strong> · Districts:{' '}
                        <strong className="font-mono tabular-nums">{st.districts.length}</strong> · PCs:{' '}
                        <strong className="font-mono tabular-nums">{st.totalPcs}</strong>
                      </div>

                      <div className="text-[11px] text-amber-200/90 truncate">
                        Chairman:{' '}
                        <strong
                          data-no-translate="true"
                          className={chairmanInfo?.isAppointed ? 'text-emerald-300' : 'text-amber-300'}
                        >
                          {chairmanInfo?.isAppointed ? chairmanInfo.chairmanName : 'XXXXX'}
                        </strong>
                      </div>

                      <div className="flex flex-wrap gap-2 text-[10px]">
                        <span className="px-2 py-0.5 rounded bg-black/45 text-emerald-300 border border-emerald-500/30 font-mono">
                          Team: {teamCount}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-black/45 text-sky-300 border border-sky-500/30 font-mono">
                          Projects: {projCount}
                        </span>
                      </div>
                    </button>

                    <div className="px-4 py-2 bg-black/35 border-t border-white/10 flex items-center justify-between text-[11px]">
                      <button
                        type="button"
                        onClick={() => openStateDetail(st.name)}
                        className="text-amber-200/85 hover:text-amber-200 font-semibold underline cursor-pointer"
                      >
                        Open State Website
                      </button>
                      <button
                        type="button"
                        onClick={() => openStateDistrictLayout(st.name)}
                        className="text-amber-300 hover:text-white font-bold cursor-pointer"
                      >
                        Districts Directory →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STATE COMMITTEE WEBSITE LAYOUT (Template 1 - Marine Navy)             */}
      {/* ===================================================================== */}
      {geoStage === 'state_detail' && currentState && (
        <KectGeoLevelLayout
          level="state"
          stateName={currentState.name}
          stateCode={currentState.code}
          stateType={currentState.type}
          stateCapital={currentState.capital}
          totalPcs={currentState.totalPcs}
          childDropdownLabel="District"
          childUnitType="district"
          childItems={districtsInState.map((d) => ({
            name: d.name,
            subtitle: `${d.mandals.length} Talukas / Mandals`
          }))}
          backLabel="All States & UTs"
          onBack={() => setGeoStage('states_list')}
          onNavigateIndiaHome={() => setGeoStage('states_list')}
          onSelectChild={openDistrictDetail}
          onBrowseAllChildren={openDistrictList}
          scopedTeamMembers={stateTeamMembers}
          scopedProjects={stateVillageProjects}
          scopedPcRecords={stateMatchingPcRecords}
          onDeletePcRecord={deleteStatePcRecord}
        />
      )}

      {/* ===================================================================== */}
      {/* LEVEL 2: DISTRICT LAYOUT FOR SELECTED STATE                           */}
      {/* ===================================================================== */}
      {geoStage === 'district_list' && currentState && (
        <div className="space-y-5">
          <KectLevel3DShowcase
            level="district"
            stateName={currentState.name}
            stateCode={currentState.code}
            title={`${currentState.name} — DISTRICT LAYOUT`}
            subtitle={`Color-coded 3D District visual zones for ${currentState.name}. Every District renders its own unique geographical artwork. Select any District below to open its Taluka / Block / Mandal Layout.`}
            metrics={[
              { label: 'Districts', value: districtsInState.length, toneClass: 'text-amber-300' },
              { label: 'Talukas / Mandals', value: totalMandalsInSelectedState, toneClass: 'text-emerald-300' },
              { label: 'Parliamentary PCs', value: currentState.totalPcs, toneClass: 'text-sky-300' },
              { label: 'State Projects', value: stateVillageProjects.length, toneClass: 'text-amber-200' }
            ]}
            actionSlot={
              <button
                type="button"
                onClick={() => openStateDetail(currentState.name)}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Landmark className="w-3.5 h-3.5" />
                <span>Open {currentState.name} State Chairman & 12 Projects</span>
              </button>
            }
          />

          <div className="bg-[#331c12] p-4 sm:p-5 rounded-2xl border border-amber-600/50 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/40 pb-3">
              <div>
                <span className="text-xs font-mono text-amber-300">
                  LEVEL 2 · INTERACTIVE DISTRICT MAP SECTIONS IN {currentState.name.toUpperCase()}
                </span>
                <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                  All Districts in {currentState.name} ({filteredDistrictsInState.length})
                </h3>
              </div>
              <div className="relative sm:w-72 text-xs">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-amber-400" />
                <input
                  type="text"
                  placeholder={`Filter districts in ${currentState.name}...`}
                  value={districtSearch}
                  onChange={(e) => setDistrictSearch(e.target.value)}
                  className="w-full min-h-[38px] pl-9 pr-3 py-1.5 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredDistrictsInState.map((dist, idx) => {
                const palette = getZonePalette(idx + 2);
                const memberCount = approvedTeam.filter(
                  (m) =>
                    m.state.toLowerCase() === currentState.name.toLowerCase() &&
                    m.district.toLowerCase() === dist.name.toLowerCase()
                ).length;
                const projCount = villageProjects.filter(
                  (p) =>
                    p.state.toLowerCase() === currentState.name.toLowerCase() &&
                    p.district.toLowerCase() === dist.name.toLowerCase()
                ).length;

                return (
                  <div
                    key={dist.name}
                    className={`rounded-2xl border ${palette.border} ${palette.cardBg} overflow-hidden shadow-lg hover:-translate-y-0.5 transition-all flex flex-col`}
                  >
                    <div className={`h-1.5 w-full bg-gradient-to-r ${palette.accentBar}`} />
                    <button
                      type="button"
                      onClick={() => openDistrictDetail(dist.name)}
                      className="p-4 text-left cursor-pointer space-y-2.5 flex-1 group"
                    >
                      <KectUniqueGeoArtwork
                        level="district"
                        stateName={currentState.name}
                        stateCode={currentState.code}
                        districtName={dist.name}
                        compact
                        subtitle={`${dist.mandals.length} Mandals · ${currentState.name}`}
                        className="aspect-[2/1] w-full rounded-xl overflow-hidden border border-white/15"
                      />

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${palette.iconBox}`}
                          >
                            <Layers className="w-4 h-4" />
                          </div>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${palette.badgeBg}`}>
                            ZONE #{idx + 1}
                          </span>
                        </div>
                        <span className={`text-[10px] px-2.5 py-1 rounded-lg font-bold transition-colors shrink-0 ${palette.buttonBg}`}>
                          District Layout →
                        </span>
                      </div>

                      <h4 className={`font-black text-base truncate ${palette.titleText}`}>
                        {dist.name} District
                      </h4>

                      <div className="text-[11px] text-amber-100/80">
                        Talukas / Mandals: <strong className="font-mono">{dist.mandals.length}</strong> · PCs:{' '}
                        <strong>{dist.pcs.map((p) => p.name).join(', ') || 'General'}</strong>
                      </div>

                      <div className="flex flex-wrap gap-2 text-[10px]">
                        <span className="px-2 py-0.5 rounded bg-black/45 text-emerald-300 border border-emerald-500/30 font-mono">
                          Team: {memberCount}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-black/45 text-sky-300 border border-sky-500/30 font-mono">
                          Projects: {projCount}
                        </span>
                      </div>
                    </button>

                    <div className="px-4 py-2 bg-black/35 border-t border-white/10 flex items-center justify-between text-[11px]">
                      <button
                        type="button"
                        onClick={() => openDistrictDetail(dist.name)}
                        className="text-amber-200/85 hover:text-amber-200 font-semibold underline cursor-pointer"
                      >
                        District Website
                      </button>
                      <button
                        type="button"
                        onClick={() => openDistrictMandalLayout(dist.name)}
                        className="text-amber-300 hover:text-white font-bold cursor-pointer"
                      >
                        Mandals Directory →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* DISTRICT COMMITTEE WEBSITE LAYOUT (Template 2 - Petrol Teal)          */}
      {/* ===================================================================== */}
      {geoStage === 'district_detail' && currentState && activeDistrictMeta && (
        <KectGeoLevelLayout
          level="district"
          stateName={currentState.name}
          stateCode={currentState.code}
          districtName={activeDistrictMeta.name}
          districtPcs={activeDistrictMeta.pcs}
          districtAssemblies={activeDistrictMeta.assemblies}
          childDropdownLabel="Taluka / Block / Mandal"
          childUnitType="mandal"
          childItems={mandalsInActiveDistrict.map((m) => ({
            name: m.name,
            subtitle: `${m.villages.length} Recorded Villages`
          }))}
          backLabel={`Back to ${currentState.name}`}
          onBack={() => setGeoStage('state_detail')}
          onNavigateIndiaHome={() => setGeoStage('states_list')}
          onSelectChild={openMandalDetail}
          onBrowseAllChildren={openMandalList}
          scopedTeamMembers={districtTeamMembers}
          scopedProjects={districtVillageProjects}
          scopedPcRecords={districtMatchingPcRecords}
          scopedApplicationsCount={districtApplications.length}
          onDeletePcRecord={deleteStatePcRecord}
        />
      )}

      {/* ===================================================================== */}
      {/* LEVEL 3: TALUKA / BLOCK / MANDAL LAYOUT FOR SELECTED DISTRICT         */}
      {/* ===================================================================== */}
      {geoStage === 'mandal_list' && currentState && activeDistrictMeta && (
        <div className="space-y-5">
          <KectLevel3DShowcase
            level="mandal"
            stateName={currentState.name}
            stateCode={currentState.code}
            districtName={activeDistrictMeta.name}
            title={`${activeDistrictMeta.name} District — TALUKA / BLOCK / MANDAL LAYOUT`}
            subtitle={`Interactive 3D sub-district civic blocks with unique visual designs and location beacons in ${activeDistrictMeta.name} (${currentState.name}). Select any Taluka, Block, or Mandal to open its Village Layout.`}
            metrics={[
              { label: 'Mandals / Blocks', value: mandalsInActiveDistrict.length, toneClass: 'text-amber-300' },
              { label: 'DB Villages', value: totalVillagesInSelectedDistrict, toneClass: 'text-emerald-300' },
              { label: 'Approved Team', value: districtTeamMembers.length, toneClass: 'text-sky-300' },
              { label: 'District Projects', value: districtVillageProjects.length, toneClass: 'text-amber-200' }
            ]}
            actionSlot={
              <button
                type="button"
                onClick={() => openDistrictDetail(activeDistrictMeta.name)}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Open {activeDistrictMeta.name} District Chairman & Projects</span>
              </button>
            }
          />

          <div className="bg-[#331c12] p-4 sm:p-5 rounded-2xl border border-amber-600/50 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/40 pb-3">
              <div>
                <span className="text-xs font-mono text-amber-300">
                  LEVEL 3 · TALUKAS / BLOCKS / MANDALS IN {activeDistrictMeta.name.toUpperCase()}
                </span>
                <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                  All Talukas / Blocks / Mandals ({filteredMandalsInDistrict.length})
                </h3>
              </div>
              <div className="relative sm:w-72 text-xs">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-amber-400" />
                <input
                  type="text"
                  placeholder={`Filter mandals in ${activeDistrictMeta.name}...`}
                  value={mandalSearch}
                  onChange={(e) => setMandalSearch(e.target.value)}
                  className="w-full min-h-[38px] pl-9 pr-3 py-1.5 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
              {filteredMandalsInDistrict.map((m, idx) => {
                const palette = getZonePalette(idx + 4);
                const MandalIcon = mandalZoneIcons[idx % mandalZoneIcons.length];
                const mMembers = districtTeamMembers.filter(
                  (tm) => tm.mandal.toLowerCase() === m.name.toLowerCase()
                ).length;
                const mProjs = districtVillageProjects.filter(
                  (p) => p.mandal.toLowerCase() === m.name.toLowerCase()
                ).length;

                return (
                  <div
                    key={m.name}
                    className={`rounded-2xl border ${palette.border} ${palette.cardBg} overflow-hidden shadow-lg hover:-translate-y-0.5 transition-all flex flex-col`}
                  >
                    <div className={`h-1.5 w-full bg-gradient-to-r ${palette.accentBar}`} />
                    <button
                      type="button"
                      onClick={() => openMandalDetail(m.name)}
                      className="p-4 text-left cursor-pointer space-y-2.5 flex-1 group"
                    >
                      <KectUniqueGeoArtwork
                        level="mandal"
                        stateName={currentState.name}
                        stateCode={currentState.code}
                        districtName={activeDistrictMeta.name}
                        mandalName={m.name}
                        compact
                        subtitle={`${activeDistrictMeta.name} · ${m.villages.length} Villages`}
                        className="aspect-[2/1] w-full rounded-xl overflow-hidden border border-white/15"
                      />

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className={`relative w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${palette.iconBox}`}
                          >
                            <MandalIcon className="w-4 h-4" />
                            <span
                              className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ${palette.dotColor} ring-2 ring-black`}
                            />
                          </div>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${palette.badgeBg}`}>
                            BLOCK #{idx + 1}
                          </span>
                        </div>
                        <span className={`text-[10px] px-2.5 py-1 rounded-lg font-bold transition-colors shrink-0 ${palette.buttonBg}`}>
                          Mandal Layout →
                        </span>
                      </div>

                      <h4 className={`font-black text-base truncate ${palette.titleText}`}>{m.name}</h4>

                      <div className="text-[11px] text-amber-100/80">
                        DB Villages: <strong className="font-mono">{m.villages.length}</strong> · Approved Team:{' '}
                        <strong className="font-mono">{mMembers}</strong> · Projects:{' '}
                        <strong className="font-mono">{mProjs}</strong>
                      </div>
                    </button>

                    <div className="px-4 py-2 bg-black/35 border-t border-white/10 flex items-center justify-between text-[11px]">
                      <button
                        type="button"
                        onClick={() => openMandalDetail(m.name)}
                        className="text-amber-200/85 hover:text-amber-200 font-semibold underline cursor-pointer"
                      >
                        Mandal Website
                      </button>
                      <button
                        type="button"
                        onClick={() => openMandalVillageLayout(m.name)}
                        className="text-amber-300 hover:text-white font-bold cursor-pointer"
                      >
                        Villages Directory →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TALUKA / MANDAL COMMITTEE WEBSITE LAYOUT (Template 3 - Civic Hero)    */}
      {/* ===================================================================== */}
      {geoStage === 'mandal_detail' && currentState && activeDistrictMeta && activeMandalMeta && (
        <KectGeoLevelLayout
          level="mandal"
          stateName={currentState.name}
          stateCode={currentState.code}
          districtName={activeDistrictMeta.name}
          mandalName={activeMandalMeta.name}
          childDropdownLabel="Village"
          childUnitType="village"
          childItems={villagesInActiveMandal.map((v) => ({
            name: v,
            subtitle: `${activeMandalMeta.name} · Verified DB Unit`
          }))}
          backLabel={`Back to ${activeDistrictMeta.name} District`}
          onBack={() => setGeoStage('district_detail')}
          onNavigateIndiaHome={() => setGeoStage('states_list')}
          onSelectChild={openVillageDetail}
          onBrowseAllChildren={openVillageList}
          scopedTeamMembers={mandalTeamMembers}
          scopedProjects={mandalVillageProjects}
          scopedApplicationsCount={mandalApplications.length}
        />
      )}

      {/* ===================================================================== */}
      {/* LEVEL 4: VILLAGE LAYOUT STRICTLY FOR SELECTED TALUKA / BLOCK / MANDAL */}
      {/* ===================================================================== */}
      {geoStage === 'village_list' && currentState && activeDistrictMeta && activeMandalMeta && (
        <div className="space-y-5">
          <KectLevel3DShowcase
            level="village"
            stateName={currentState.name}
            stateCode={currentState.code}
            districtName={activeDistrictMeta.name}
            mandalName={activeMandalMeta.name}
            title={`${activeMandalMeta.name} — VILLAGE DEVELOPMENT LAYOUT`}
            subtitle={`Unique 3D Village Community Showcase featuring rural roads, greenery, clean water & cooperative hubs in ${activeMandalMeta.name} (${activeDistrictMeta.name}, ${currentState.name}). Select a village below to open its Village Website Layout.`}
            metrics={[
              { label: 'Verified Villages', value: villagesInActiveMandal.length, toneClass: 'text-emerald-300' },
              { label: 'Mandal Members', value: mandalTeamMembers.length, toneClass: 'text-amber-300' },
              { label: 'Mandal Projects', value: mandalVillageProjects.length, toneClass: 'text-sky-300' },
              { label: 'District', value: activeDistrictMeta.name, toneClass: 'text-amber-100' }
            ]}
            actionSlot={
              <button
                type="button"
                onClick={() => openMandalDetail(activeMandalMeta.name)}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Open {activeMandalMeta.name} Mandal Chairman & Projects</span>
              </button>
            }
          />

          <div className="bg-[#331c12] p-4 sm:p-5 rounded-2xl border border-emerald-600/50 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-900/40 pb-3">
              <div>
                <span className="text-xs font-mono text-emerald-300">
                  LEVEL 4 · VERIFIED VILLAGES UNDER {activeMandalMeta.name.toUpperCase()} ({activeDistrictMeta.name}, {currentState.name})
                </span>
                <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                  Villages in {activeMandalMeta.name} ({filteredVillagesInMandal.length})
                </h3>
              </div>
              <div className="relative sm:w-72 text-xs">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-amber-400" />
                <input
                  type="text"
                  placeholder={`Filter villages in ${activeMandalMeta.name}...`}
                  value={villageSearch}
                  onChange={(e) => setVillageSearch(e.target.value)}
                  className="w-full min-h-[38px] pl-9 pr-3 py-1.5 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
                />
              </div>
            </div>

            {isMainAdmin && (
              <form
                onSubmit={handleRegisterVillageUnit}
                className="bg-black/35 p-3 rounded-xl border border-amber-600/40 flex flex-wrap items-center gap-2 text-xs"
              >
                <span className="font-bold text-amber-200">
                  Register Verified Village under {activeMandalMeta.name}:
                </span>
                <input
                  type="text"
                  required
                  placeholder="Enter Genuine Village / Gram Panchayat Name"
                  value={newVillageName}
                  onChange={(e) => setNewVillageName(e.target.value)}
                  className="flex-1 min-w-[200px] px-3 py-1.5 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                />
                <button
                  type="submit"
                  disabled={newVillageBusy}
                  className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-lg cursor-pointer"
                >
                  {newVillageBusy ? 'Adding...' : 'Add Village'}
                </button>
              </form>
            )}

            {filteredVillagesInMandal.length === 0 ? (
              <div className="p-6 text-center bg-black/35 rounded-xl border border-amber-900/40 text-xs text-amber-300/80 space-y-2">
                <Trees className="w-8 h-8 text-emerald-400 mx-auto" />
                <p>
                  No verified villages have been registered in the KECTINDIA database under{' '}
                  <strong>{activeMandalMeta.name}</strong> ({activeDistrictMeta.name}, {currentState.name}) yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                {filteredVillagesInMandal.map((v, idx) => {
                  const palette = getZonePalette(idx + 1);
                  const VillageIcon = villageZoneIcons[idx % villageZoneIcons.length];
                  const vMembers = mandalTeamMembers.filter(
                    (m) => m.village.toLowerCase() === v.toLowerCase()
                  ).length;
                  const vProjs = mandalVillageProjects.filter(
                    (p) => p.village.toLowerCase() === v.toLowerCase()
                  ).length;

                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => openVillageDetail(v)}
                      className={`rounded-2xl border ${palette.border} ${palette.cardBg} overflow-hidden shadow-lg hover:-translate-y-0.5 text-left transition-all cursor-pointer group flex flex-col`}
                    >
                      <div className={`h-1.5 w-full bg-gradient-to-r ${palette.accentBar}`} />
                      <div className="p-4 space-y-2.5 flex-1">
                        <KectUniqueGeoArtwork
                          level="village"
                          stateName={currentState.name}
                          stateCode={currentState.code}
                          districtName={activeDistrictMeta.name}
                          mandalName={activeMandalMeta.name}
                          villageName={v}
                          compact
                          subtitle={`${activeMandalMeta.name} · Village #${idx + 1}`}
                          className="aspect-[2/1] w-full rounded-xl overflow-hidden border border-white/15"
                        />

                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${palette.iconBox}`}
                            >
                              <VillageIcon className="w-4 h-4" />
                            </div>
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${palette.badgeBg}`}>
                              VILLAGE #{idx + 1}
                            </span>
                          </div>
                          <span className={`text-[10px] px-2.5 py-1 rounded-lg font-bold transition-colors shrink-0 ${palette.buttonBg}`}>
                            Open Website →
                          </span>
                        </div>

                        <h4 className={`font-black text-base truncate ${palette.titleText}`}>{v}</h4>

                        <div className="text-[11px] text-amber-100/80 flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1">
                            <Trees className="w-3 h-3 text-emerald-400" />
                            {activeMandalMeta.name}
                          </span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Route className="w-3 h-3 text-amber-300" />
                            {activeDistrictMeta.name}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2 text-[10px]">
                          <span className="px-2 py-0.5 rounded bg-black/45 text-emerald-300 border border-emerald-500/30 font-mono">
                            Members: {vMembers}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-black/45 text-sky-300 border border-sky-500/30 font-mono">
                            Projects: {vProjs}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STEP 8: SELECTED VILLAGE LAYOUT (KECTGeoLevelLayout + Governance)      */}
      {/* ===================================================================== */}
      {geoStage === 'village_detail' &&
        currentState &&
        activeDistrictMeta &&
        activeMandalMeta &&
        activeVillageName && (
          <KectGeoLevelLayout
            level="village"
            stateName={currentState.name}
            stateCode={currentState.code}
            districtName={activeDistrictMeta.name}
            mandalName={activeMandalMeta.name}
            villageName={activeVillageName}
            backLabel={`Back to ${activeMandalMeta.name}`}
            onBack={() => setGeoStage('mandal_detail')}
            onNavigateIndiaHome={() => setGeoStage('states_list')}
            scopedTeamMembers={villageTeamMembers}
            scopedProjects={currentVillageProjects}
            scopedApplicationsCount={villageApplications.length}
            extraVillageGovernance={
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-black text-amber-200">
                    Village Governance & 18 Sub-Committee Portfolios ({activeVillageName})
                  </h4>
                  {isMainAdmin && (
                    <button
                      type="button"
                      onClick={() => setShowVillageProjForm(!showVillageProjForm)}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Quick Village Project Form</span>
                    </button>
                  )}
                </div>

                {vpFeedback && (
                  <div className="bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs px-4 py-2.5 rounded-xl">
                    {vpFeedback}
                  </div>
                )}

                {showVillageProjForm && isMainAdmin && (
                  <form
                    onSubmit={handleCreateVillageProject}
                    className="bg-[#241208] p-4 rounded-xl border border-amber-500/60 space-y-3 text-xs"
                  >
                    <div className="font-black text-amber-200">
                      Register Village Project under {activeVillageName}, {activeMandalMeta.name}, {activeDistrictMeta.name}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <select
                        value={vpCategory}
                        onChange={(e) => setVpCategory(e.target.value as KectVillageProjectCategory)}
                        className="px-3 py-2 bg-black/50 border border-amber-800/60 rounded-lg text-amber-100 font-semibold"
                      >
                        {VILLAGE_PROJECT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        required
                        placeholder="Project Title *"
                        value={vpTitle}
                        onChange={(e) => setVpTitle(e.target.value)}
                        className="sm:col-span-2 px-3 py-2 bg-black/50 border border-amber-800/60 rounded-lg text-amber-100"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        placeholder="Project Scope / Description"
                        value={vpDescription}
                        onChange={(e) => setVpDescription(e.target.value)}
                        className="sm:col-span-2 px-3 py-2 bg-black/50 border border-amber-800/60 rounded-lg text-amber-100"
                      />
                      <input
                        type="number"
                        min={0}
                        placeholder="Target Beneficiaries"
                        value={vpBeneficiaries}
                        onChange={(e) => setVpBeneficiaries(e.target.value)}
                        className="px-3 py-2 bg-black/50 border border-amber-800/60 rounded-lg text-amber-100"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        placeholder="Implementation Notes / Site Address"
                        value={vpNotes}
                        onChange={(e) => setVpNotes(e.target.value)}
                        className="flex-1 px-3 py-2 bg-black/50 border border-amber-800/60 rounded-lg text-amber-100"
                      />
                      <button
                        type="submit"
                        disabled={vpBusy}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer shrink-0"
                      >
                        {vpBusy ? 'Saving...' : 'Save Village Project'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {[
                    { id: 'all', label: 'All Village Modules' },
                    { id: 'governance', label: 'Sub-Committees, Members & Registrations' },
                    { id: 'status_reports', label: 'Ongoing/Completed & Reports' }
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setVillageDashboardSection(s.id)}
                      className={`px-3 py-1.5 rounded-lg border font-bold cursor-pointer ${
                        villageDashboardSection === s.id
                          ? 'bg-amber-500 text-stone-950 border-amber-400'
                          : 'bg-black/40 text-amber-200 border-amber-900/50 hover:bg-white/5'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>



            {/* MODULES 1-4: VILLAGE COMMITTEE, SUB-COMMITTEES, MEMBERS, REGISTRATIONS */}
            {(villageDashboardSection === 'all' || villageDashboardSection === 'governance') && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                <div className="bg-black/35 p-4 rounded-xl border border-amber-900/40 space-y-2.5">
                  <h4 className="font-black text-amber-200 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-amber-400" />
                    <span>1 & 2. Village Committee & 18 Sub-Committee Portfolios ({activeVillageName})</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-60 overflow-y-auto">
                    {villageCommitteeOptions.map((opt) => {
                      const holder = villageTeamMembers.find(
                        (m) =>
                          m.designation.toLowerCase().includes(opt.name.toLowerCase()) ||
                          m.categoryOrSkill.toLowerCase().includes(opt.name.toLowerCase())
                      );
                      return (
                        <div
                          key={opt.id}
                          className="p-2 bg-[#241208] rounded-lg border border-amber-900/40"
                        >
                          <div className="font-semibold text-amber-100 truncate">{opt.name}</div>
                          <div className="text-[10px] text-emerald-300 mt-0.5">
                            {holder ? `Assigned: ${holder.fullName}` : `${opt.code} · Open Portfolio`}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="bg-black/35 p-4 rounded-xl border border-amber-900/40 space-y-2">
                    <h4 className="font-black text-amber-200">
                      3. Approved Village Committee Members ({villageTeamMembers.length})
                    </h4>
                    {villageTeamMembers.length === 0 ? (
                      <p className="text-amber-300/70">
                        No approved members assigned to {activeVillageName} ({activeMandalMeta.name}, {activeDistrictMeta.name}) yet.
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-36 overflow-y-auto">
                        {villageTeamMembers.map((m) => (
                          <div
                            key={m.memberId}
                            className="p-2 bg-[#241208] rounded-lg border border-amber-800/40 flex items-center gap-2.5"
                          >
                            <img
                              src={m.photoUrl}
                              alt={m.fullName}
                              className="w-9 h-9 rounded-lg object-cover border border-amber-400"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="font-bold text-amber-100 truncate">{m.fullName}</div>
                              <div className="text-[10px] text-amber-300 truncate">{m.designation}</div>
                            </div>
                            <span className="font-mono text-[10px] text-emerald-300">
                              {m.codNumber || m.memberId}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-black/35 p-4 rounded-xl border border-amber-900/40 space-y-2">
                    <h4 className="font-black text-amber-200">
                      4. Village Registrations ({isMainAdmin ? villageApplications.length : villageTeamMembers.length})
                    </h4>
                    {!isMainAdmin ? (
                      <p className="text-amber-300/70">
                        Public view displays verified approved members ({villageTeamMembers.length}) for {activeVillageName}.
                      </p>
                    ) : villageApplications.length === 0 ? (
                      <p className="text-amber-300/70">
                        No registrations filed under {activeVillageName} yet.
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-36 overflow-y-auto">
                        {villageApplications.map((a) => (
                          <div
                            key={a.applicationId}
                            className="p-2 bg-[#241208] rounded-lg border border-amber-800/40 flex items-center justify-between gap-2"
                          >
                            <div className="truncate">
                              <span className="font-mono text-amber-300 font-bold">
                                {a.applicationId}
                              </span>{' '}
                              · {a.fullName}
                            </div>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 font-bold shrink-0">
                              {a.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* MODULES 5-11: CATEGORY-SPECIFIC VILLAGE PROJECT BOARDS */}
            {(villageDashboardSection === 'all' ||
              villageDashboardSection === 'stores_skills' ||
              villageDashboardSection === 'education_health') && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {[
                  { num: 5, cat: 'Mini Departmental Stores' as const, icon: Store, group: 'stores_skills' },
                  { num: 6, cat: 'Skill Development Centre' as const, icon: Briefcase, group: 'stores_skills' },
                  { num: 7, cat: 'Manufacturing Centre' as const, icon: Factory, group: 'stores_skills' },
                  { num: 8, cat: 'Village School' as const, icon: GraduationCap, group: 'education_health' },
                  { num: 9, cat: 'Hospital' as const, icon: HeartPulse, group: 'education_health' },
                  { num: 10, cat: 'Blood Donation' as const, icon: Droplets, group: 'education_health' },
                  { num: 11, cat: 'Welfare Activity' as const, icon: CheckCircle2, group: 'education_health' }
                ]
                  .filter(
                    (block) =>
                      villageDashboardSection === 'all' || villageDashboardSection === block.group
                  )
                  .map((block) => {
                    const items = projectsByCategory(block.cat);
                    const Icon = block.icon;
                    return (
                      <div
                        key={block.num}
                        className="bg-black/35 p-4 rounded-xl border border-amber-900/40 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2 border-b border-amber-900/30 pb-2">
                          <h5 className="font-bold text-amber-100 flex items-center gap-1.5">
                            <Icon className="w-4 h-4 text-amber-400 shrink-0" />
                            <span>
                              {block.num}. {block.cat} Projects
                            </span>
                          </h5>
                          <span className="font-mono text-[10px] text-amber-300 font-bold">
                            {items.length}
                          </span>
                        </div>
                        {items.length === 0 ? (
                          <p className="text-[11px] text-amber-300/70">
                            No {block.cat} projects registered in {activeVillageName} yet.
                          </p>
                        ) : (
                          <div className="space-y-2 max-h-44 overflow-y-auto">
                            {items.map((p) => (
                              <div
                                key={p.id}
                                className="p-2.5 bg-[#241208] rounded-lg border border-amber-800/40 space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-amber-100 truncate">
                                    {p.title}
                                  </span>
                                  <span
                                    className={`text-[10px] px-1.5 py-0.5 rounded border font-bold shrink-0 ${projectStatusBadge(
                                      p.status
                                    )}`}
                                  >
                                    {p.status}
                                  </span>
                                </div>
                                {p.description && (
                                  <p className="text-[11px] text-amber-200/80">{p.description}</p>
                                )}
                                {isMainAdmin && p.status !== 'Completed' && (
                                  <div className="flex flex-wrap gap-1 pt-1">
                                    {p.status !== 'Ongoing' && (
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateProjectStatus(p, 'Ongoing')}
                                        className="px-2 py-0.5 bg-sky-700 hover:bg-sky-600 text-white rounded text-[10px] font-bold cursor-pointer"
                                      >
                                        Mark Ongoing
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateProjectStatus(p, 'Completed')}
                                      className="px-2 py-0.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded text-[10px] font-bold cursor-pointer"
                                    >
                                      Mark Completed
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}

            {/* MODULES 12 & 13: ONGOING/COMPLETED PROJECTS & VILLAGE DEVELOPMENT REPORTS */}
            {(villageDashboardSection === 'all' || villageDashboardSection === 'status_reports') && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                <div className="bg-black/35 p-4 rounded-xl border border-amber-900/40 space-y-2.5">
                  <h4 className="font-black text-amber-200 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-amber-400" />
                    <span>12. Ongoing and Completed Projects ({activeVillageName})</span>
                  </h4>
                  {(() => {
                    const activeOrDone = currentVillageProjects.filter(
                      (p) => p.status === 'Ongoing' || p.status === 'Completed'
                    );
                    if (activeOrDone.length === 0) {
                      return (
                        <p className="text-amber-300/75">
                          No Ongoing or Completed projects recorded in {activeVillageName} ({activeMandalMeta.name}, {activeDistrictMeta.name}) yet.
                        </p>
                      );
                    }
                    return (
                      <div className="space-y-2 max-h-52 overflow-y-auto">
                        {activeOrDone.map((p) => (
                          <div
                            key={p.id}
                            className="p-2.5 bg-[#241208] rounded-lg border border-amber-800/40 flex items-center justify-between gap-2"
                          >
                            <div>
                              <div className="font-bold text-amber-100">{p.title}</div>
                              <div className="text-[10px] text-amber-300/80">
                                {p.category} · Beneficiaries: {p.beneficiariesCount || 0}
                              </div>
                            </div>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded border font-bold ${projectStatusBadge(
                                p.status
                              )}`}
                            >
                              {p.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                <div className="bg-black/35 p-4 rounded-xl border border-amber-900/40 space-y-2.5">
                  <h4 className="font-black text-amber-200 flex items-center gap-1.5">
                    <FileBarChart2 className="w-4 h-4 text-amber-400" />
                    <span>13. Village Development Reports ({activeVillageName})</span>
                  </h4>
                  {(() => {
                    const reports = projectsByCategory('Village Development Report');
                    return (
                      <div className="space-y-2">
                        <div className="grid grid-cols-3 gap-2 text-center bg-[#241208] p-2.5 rounded-lg border border-amber-900/40">
                          <div>
                            <div className="text-[10px] text-amber-300/70">Total Village Projects</div>
                            <div className="font-black text-amber-100">
                              {currentVillageProjects.length}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-amber-300/70">Ongoing</div>
                            <div className="font-black text-sky-300">
                              {currentVillageProjects.filter((p) => p.status === 'Ongoing').length}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-amber-300/70">Completed</div>
                            <div className="font-black text-emerald-300">
                              {currentVillageProjects.filter((p) => p.status === 'Completed').length}
                            </div>
                          </div>
                        </div>
                        {reports.length === 0 ? (
                          <p className="text-amber-300/75">
                            No Village Development Reports filed for {activeVillageName} yet.
                          </p>
                        ) : (
                          reports.map((rep) => (
                            <div
                              key={rep.id}
                              className="p-2.5 bg-[#241208] rounded-lg border border-amber-800/40"
                            >
                              <div className="font-bold text-amber-100">{rep.title}</div>
                              <div className="text-[11px] text-amber-200/80">{rep.description}</div>
                              <div className="text-[10px] text-amber-400/80 mt-0.5">
                                By {rep.leadMemberName} · {rep.createdAt.slice(0, 10)}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}
              </div>
            }
          />
        )}

      {/* Privacy & Official Data Source Footer (shown during India / Directory browse stages) */}
      {!isStandaloneWebsiteStage && (
        <div className="bg-[#241208]/70 px-4 py-2.5 rounded-xl border border-amber-900/30 flex items-center justify-between text-[11px] text-amber-300/80">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Connected to KECTINDIA SQLite Geographical Registry (Real DB hierarchy prioritized)</span>
          </span>
          <span className="font-mono text-amber-400/70 hidden sm:inline">
            State → District → Taluka/Block/Mandal → Village
          </span>
        </div>
      )}
    </div>
  );
};
