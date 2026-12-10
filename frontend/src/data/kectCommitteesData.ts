export type KectCommitteeLevelId =
  | 'national'
  | 'state'
  | 'district'
  | 'mandal'
  | 'village';

export interface KectCommitteeOption {
  id: string;
  code: string;
  name: string;
  level: KectCommitteeLevelId;
  levelLabel: string;
  seatSlot?: number;
  maxExecutiveSeats?: number;
}

export interface KectCommitteeLevelConfig {
  id: KectCommitteeLevelId;
  order: number;
  label: string;
  dropdownTitle: string;
  cardHeaderTitle: string;
  cardAccentColor: string;
  requiredGeoFields: Array<'state' | 'district' | 'parliamentaryConstituency' | 'assemblyConstituency' | 'mandal' | 'village'>;
  options: KectCommitteeOption[];
}

const NATIONAL_NAMES = [
  'National Executive Council',
  'National Observative Committee',
  'National Planning and Documentation Committee',
  'National Disciplinary Committee',
  'National Self-Employment Generation Committee',
  'National Publicity Committee',
  'National Enquiry Committee',
  'National Service Program Committee',
  'National Education Committee',
  'National Property Development Committee',
  'National Hospital Management Committee',
  'National Law Committee',
  'National Finance Committee',
  'National Energy Committee',
  'National Environment Protection Committee',
  'National Agriculture Committee',
  'National Political Awareness Committee',
  'National Health and Medical Committee',
  'National Water Parevekshana Committee',
  'National Film & Cultural Development Committee'
];

const STATE_NAMES = [
  'State Committee',
  'State Property Development Committee',
  'State Education Committee',
  'State Agricultural Committee',
  'State Publicity Committee',
  'State Political Awareness Committee',
  'State Hospital Management Committee',
  'State Finance Committee',
  'State Energy Committee',
  'State Environment Protection Committee',
  'State Film & Cultural Development Committee',
  'State Enquiry Committee',
  'State Observative Committee',
  'State Planning and Documentation Committee',
  'State Disciplinary Committee',
  'State Water Parevekshana Committee',
  'State Service Program Committee',
  'State Law Committee'
];

const DISTRICT_NAMES = [
  'District Committee',
  'District Health and Medical Committee',
  'District Property Development Committee',
  'District Education Committee',
  'District Agricultural Committee',
  'District Publicity Committee',
  'District Political Awareness Committee',
  'District Hospital Management Committee',
  'District Energy Committee',
  'District Environment Protection Committee',
  'District Film & Cultural Development Committee',
  'District Law Committee'
];

const MANDAL_NAMES = [
  'Mandal / Taluka Committee',
  'Taluka / Mandal Education Committee',
  'Taluka / Mandal Agricultural Committee',
  'Taluka / Mandal Publicity Committee',
  'Taluka / Mandal Political Awareness Committee',
  'Taluka / Mandal Hospital Management Committee',
  'Taluka / Mandal Energy Committee',
  'Taluka / Mandal Environment Protection Committee',
  'Taluka / Mandal Film & Cultural Development Committee'
];

const VILLAGE_BASE_POSITIONS = [
  'Village Committee Chairman – All Projects',
  'Village Committee Vice-Chairman – Hospital',
  'Village Committee Secretary – Mini Departmental Stores',
  'Village Committee Joint Secretary – Housing',
  'Village Committee Treasurer – Education',
  'Village Committee Member – Property Development',
  'Village Committee Member – Agriculture',
  'Village Committee Member – Energy',
  'Village Committee Member – Environment',
  'Village Committee Member – Political Awareness',
  'Village Committee Member – Film & Cultural',
  'Village Committee Member – Publicity'
];

const VILLAGE_OPTIONS: KectCommitteeOption[] = [
  ...VILLAGE_BASE_POSITIONS.map((name, idx) => ({
    id: `village_${String(idx + 1).padStart(2, '0')}`,
    code: `VLG-${String(idx + 1).padStart(2, '0')}`,
    name,
    level: 'village' as const,
    levelLabel: 'Village Committee'
  })),
  ...[1, 2, 3, 4, 5, 6].map((slot) => ({
    id: `village_exec_${slot}`,
    code: `VLG-EXEC-0${slot}`,
    name: `Executive Member – Position ${slot} of 6`,
    level: 'village' as const,
    levelLabel: 'Village Committee',
    seatSlot: slot,
    maxExecutiveSeats: 6
  }))
];

export const KECT_COMMITTEE_LEVELS: KectCommitteeLevelConfig[] = [
  {
    id: 'national',
    order: 1,
    label: 'National Committees',
    dropdownTitle: 'NATIONAL COMMITTEES',
    cardHeaderTitle: 'KECT INDIA – NATIONAL COMMITTEE IDENTITY CARD',
    cardAccentColor: '#f59e0b',
    requiredGeoFields: ['state', 'district'],
    options: NATIONAL_NAMES.map((name, idx) => ({
      id: `national_${String(idx + 1).padStart(2, '0')}`,
      code: `NAT-${String(idx + 1).padStart(2, '0')}`,
      name,
      level: 'national',
      levelLabel: 'National Committee'
    }))
  },
  {
    id: 'state',
    order: 2,
    label: 'State Committees',
    dropdownTitle: 'STATE COMMITTEES',
    cardHeaderTitle: 'KECT INDIA – STATE COMMITTEE IDENTITY CARD',
    cardAccentColor: '#eab308',
    requiredGeoFields: ['state', 'parliamentaryConstituency', 'district'],
    options: STATE_NAMES.map((name, idx) => ({
      id: `state_${String(idx + 1).padStart(2, '0')}`,
      code: `STT-${String(idx + 1).padStart(2, '0')}`,
      name,
      level: 'state',
      levelLabel: 'State Committee'
    }))
  },
  {
    id: 'district',
    order: 3,
    label: 'District Committees',
    dropdownTitle: 'DISTRICT COMMITTEES',
    cardHeaderTitle: 'KECT INDIA – DISTRICT COMMITTEE IDENTITY CARD',
    cardAccentColor: '#10b981',
    requiredGeoFields: ['state', 'district', 'parliamentaryConstituency', 'assemblyConstituency'],
    options: DISTRICT_NAMES.map((name, idx) => ({
      id: `district_${String(idx + 1).padStart(2, '0')}`,
      code: `DST-${String(idx + 1).padStart(2, '0')}`,
      name,
      level: 'district',
      levelLabel: 'District Committee'
    }))
  },
  {
    id: 'mandal',
    order: 4,
    label: 'Taluka / Block / Mandal Committees',
    dropdownTitle: 'TALUKA / BLOCK / MANDAL COMMITTEES',
    cardHeaderTitle: 'KECT INDIA – TALUKA / MANDAL COMMITTEE IDENTITY CARD',
    cardAccentColor: '#38bdf8',
    requiredGeoFields: ['state', 'district', 'parliamentaryConstituency', 'assemblyConstituency', 'mandal'],
    options: MANDAL_NAMES.map((name, idx) => ({
      id: `mandal_${String(idx + 1).padStart(2, '0')}`,
      code: `MND-${String(idx + 1).padStart(2, '0')}`,
      name,
      level: 'mandal',
      levelLabel: 'Taluka / Block / Mandal Committee'
    }))
  },
  {
    id: 'village',
    order: 5,
    label: 'Village Committees',
    dropdownTitle: 'VILLAGE COMMITTEES',
    cardHeaderTitle: 'KECT INDIA – VILLAGE COMMITTEE IDENTITY CARD',
    cardAccentColor: '#a855f7',
    requiredGeoFields: ['state', 'district', 'parliamentaryConstituency', 'assemblyConstituency', 'mandal', 'village'],
    options: VILLAGE_OPTIONS
  }
];

export const KECT_COMMITTEE_ROLES_BY_LEVEL: Record<KectCommitteeLevelId, string[]> = {
  national: [
    'National Chairman',
    'National Vice-Chairman',
    'National General Secretary',
    'National Joint Secretary',
    'National Treasurer',
    'National Coordinator',
    'National Executive Member'
  ],
  state: [
    'State Chairman',
    'State Vice-Chairman',
    'State General Secretary',
    'State Joint Secretary',
    'State Treasurer',
    'State Organizing Secretary',
    'State Executive Member'
  ],
  district: [
    'District Chairman / President',
    'District Vice-Chairman',
    'District General Secretary',
    'District Joint Secretary',
    'District Treasurer',
    'District Executive Member'
  ],
  mandal: [
    'Mandal / Taluka Chairman',
    'Mandal / Taluka Vice-Chairman',
    'Mandal / Taluka Secretary',
    'Mandal / Taluka Joint Secretary',
    'Mandal / Taluka Treasurer',
    'Mandal / Taluka Executive Member'
  ],
  village: [
    'Village Committee Office Bearer (As Selected)',
    'Village Executive Member'
  ]
};
