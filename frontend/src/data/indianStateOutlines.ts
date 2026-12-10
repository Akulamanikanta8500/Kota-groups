export interface IndianStateOutlineSpec {
  code: string;
  name: string;
  region: 'North' | 'South' | 'East' | 'West' | 'Central' | 'North-East' | 'Islands';
  path: string;
  capitalPoint: [number, number];
}

export const INDIAN_STATE_OUTLINES: Record<string, IndianStateOutlineSpec> = {
  AN: {
    code: 'AN',
    name: 'Andaman and Nicobar Islands',
    region: 'Islands',
    path: 'M56,12 L64,18 L62,34 L57,48 L60,64 L54,74 L63,86 L66,104 L57,108 L52,92 L48,72 L52,50 L49,30 Z',
    capitalPoint: [58, 62]
  },
  AP: {
    code: 'AP',
    name: 'Andhra Pradesh',
    region: 'South',
    path: 'M18,74 L34,58 L58,52 L82,26 L98,18 L92,38 L74,56 L62,74 L64,96 L48,108 L30,96 Z',
    capitalPoint: [58, 60]
  },
  AR: {
    code: 'AR',
    name: 'Arunachal Pradesh',
    region: 'North-East',
    path: 'M12,68 L26,48 L48,30 L76,18 L104,24 L110,44 L92,62 L76,72 L68,54 L42,66 L22,78 Z',
    capitalPoint: [46, 54]
  },
  AS: {
    code: 'AS',
    name: 'Assam',
    region: 'North-East',
    path: 'M14,62 L38,52 L66,40 L94,24 L106,36 L92,56 L64,66 L48,88 L34,94 L32,74 L16,74 Z',
    capitalPoint: [36, 62]
  },
  BR: {
    code: 'BR',
    name: 'Bihar',
    region: 'East',
    path: 'M16,38 L44,28 L76,30 L104,34 L106,66 L94,86 L62,88 L28,84 L14,68 Z',
    capitalPoint: [56, 58]
  },
  CH: {
    code: 'CH',
    name: 'Chandigarh',
    region: 'North',
    path: 'M36,24 L76,18 L92,48 L82,88 L46,98 L24,68 Z',
    capitalPoint: [58, 56]
  },
  CG: {
    code: 'CG',
    name: 'Chhattisgarh',
    region: 'Central',
    path: 'M46,12 L78,18 L92,36 L82,58 L70,74 L58,104 L38,108 L30,86 L36,56 L28,36 Z',
    capitalPoint: [54, 56]
  },
  DN: {
    code: 'DN',
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    region: 'West',
    path: 'M24,38 L52,24 L82,36 L94,64 L74,94 L42,96 L20,72 Z',
    capitalPoint: [54, 58]
  },
  DL: {
    code: 'DL',
    name: 'Delhi',
    region: 'North',
    path: 'M42,16 L76,22 L92,52 L80,92 L46,102 L26,76 L28,40 Z',
    capitalPoint: [58, 56]
  },
  GA: {
    code: 'GA',
    name: 'Goa',
    region: 'West',
    path: 'M34,14 L64,20 L84,48 L78,86 L56,106 L34,92 L26,56 Z',
    capitalPoint: [44, 52]
  },
  GJ: {
    code: 'GJ',
    name: 'Gujarat',
    region: 'West',
    path: 'M16,42 L44,24 L82,20 L102,42 L98,74 L78,94 L66,76 L46,96 L18,82 L26,62 L12,56 Z',
    capitalPoint: [70, 50]
  },
  HR: {
    code: 'HR',
    name: 'Haryana',
    region: 'North',
    path: 'M38,14 L68,18 L86,44 L88,78 L66,104 L42,96 L24,68 L28,36 Z',
    capitalPoint: [62, 26]
  },
  HP: {
    code: 'HP',
    name: 'Himachal Pradesh',
    region: 'North',
    path: 'M24,32 L54,14 L84,22 L98,52 L88,88 L64,104 L36,88 L18,58 Z',
    capitalPoint: [52, 68]
  },
  JK: {
    code: 'JK',
    name: 'Jammu and Kashmir',
    region: 'North',
    path: 'M18,34 L48,16 L84,24 L98,56 L82,92 L50,104 L22,84 L14,56 Z',
    capitalPoint: [50, 52]
  },
  JH: {
    code: 'JH',
    name: 'Jharkhand',
    region: 'East',
    path: 'M20,38 L52,22 L88,24 L104,48 L94,84 L62,98 L30,90 L16,64 Z',
    capitalPoint: [58, 62]
  },
  KA: {
    code: 'KA',
    name: 'Karnataka',
    region: 'South',
    path: 'M36,14 L74,18 L92,42 L78,68 L84,92 L58,108 L34,94 L24,64 L26,34 Z',
    capitalPoint: [68, 80]
  },
  KL: {
    code: 'KL',
    name: 'Kerala',
    region: 'South',
    path: 'M28,14 L46,16 L58,38 L66,64 L78,90 L66,108 L52,96 L40,66 L26,38 Z',
    capitalPoint: [64, 94]
  },
  LA: {
    code: 'LA',
    name: 'Ladakh',
    region: 'North',
    path: 'M16,28 L50,12 L88,22 L106,52 L96,86 L62,100 L26,88 L14,54 Z',
    capitalPoint: [56, 56]
  },
  LD: {
    code: 'LD',
    name: 'Lakshadweep',
    region: 'Islands',
    path: 'M46,18 L62,24 L56,42 L68,58 L54,74 L60,94 L44,104 L38,84 L44,62 L36,42 Z',
    capitalPoint: [52, 58]
  },
  MP: {
    code: 'MP',
    name: 'Madhya Pradesh',
    region: 'Central',
    path: 'M14,62 L34,42 L52,18 L72,34 L98,38 L108,58 L88,84 L54,94 L20,86 Z',
    capitalPoint: [50, 62]
  },
  MH: {
    code: 'MH',
    name: 'Maharashtra',
    region: 'West',
    path: 'M18,46 L48,30 L84,24 L106,40 L94,68 L68,84 L40,104 L22,94 L16,68 Z',
    capitalPoint: [24, 68]
  },
  MN: {
    code: 'MN',
    name: 'Manipur',
    region: 'North-East',
    path: 'M36,16 L78,18 L92,46 L86,88 L56,104 L30,90 L26,50 Z',
    capitalPoint: [58, 54]
  },
  ML: {
    code: 'ML',
    name: 'Meghalaya',
    region: 'North-East',
    path: 'M14,48 L42,32 L80,34 L106,46 L102,74 L74,84 L38,82 L14,72 Z',
    capitalPoint: [60, 56]
  },
  MZ: {
    code: 'MZ',
    name: 'Mizoram',
    region: 'North-East',
    path: 'M40,12 L72,16 L84,48 L76,88 L60,108 L42,96 L34,54 Z',
    capitalPoint: [58, 40]
  },
  NL: {
    code: 'NL',
    name: 'Nagaland',
    region: 'North-East',
    path: 'M24,62 L44,36 L76,16 L96,26 L90,64 L66,94 L38,100 L22,84 Z',
    capitalPoint: [54, 68]
  },
  OD: {
    code: 'OD',
    name: 'Odisha',
    region: 'East',
    path: 'M22,52 L50,24 L88,20 L106,46 L90,74 L58,96 L32,102 L18,78 Z',
    capitalPoint: [82, 54]
  },
  PY: {
    code: 'PY',
    name: 'Puducherry',
    region: 'South',
    path: 'M36,18 L74,22 L90,54 L80,92 L48,102 L26,74 L28,42 Z',
    capitalPoint: [58, 56]
  },
  PB: {
    code: 'PB',
    name: 'Punjab',
    region: 'North',
    path: 'M42,14 L74,22 L94,54 L82,92 L50,102 L22,82 L26,44 Z',
    capitalPoint: [76, 62]
  },
  RJ: {
    code: 'RJ',
    name: 'Rajasthan',
    region: 'West',
    path: 'M16,52 L44,20 L78,18 L98,42 L94,76 L72,104 L42,96 L18,78 Z',
    capitalPoint: [66, 52]
  },
  SK: {
    code: 'SK',
    name: 'Sikkim',
    region: 'North-East',
    path: 'M34,14 L82,16 L90,52 L82,92 L42,104 L28,70 Z',
    capitalPoint: [60, 68]
  },
  TN: {
    code: 'TN',
    name: 'Tamil Nadu',
    region: 'South',
    path: 'M34,26 L68,14 L88,26 L78,60 L66,86 L46,108 L32,96 L34,64 Z',
    capitalPoint: [78, 28]
  },
  TS: {
    code: 'TS',
    name: 'Telangana',
    region: 'South',
    path: 'M28,28 L64,16 L94,34 L98,64 L74,94 L40,100 L22,74 Z',
    capitalPoint: [52, 62]
  },
  TR: {
    code: 'TR',
    name: 'Tripura',
    region: 'North-East',
    path: 'M32,18 L74,16 L90,46 L80,90 L50,106 L32,84 L26,48 Z',
    capitalPoint: [46, 50]
  },
  UP: {
    code: 'UP',
    name: 'Uttar Pradesh',
    region: 'North',
    path: 'M18,30 L48,18 L82,34 L106,52 L96,82 L64,96 L42,84 L18,70 Z',
    capitalPoint: [62, 58]
  },
  UK: {
    code: 'UK',
    name: 'Uttarakhand',
    region: 'North',
    path: 'M24,38 L52,16 L88,24 L102,56 L84,92 L50,98 L24,74 Z',
    capitalPoint: [46, 56]
  },
  WB: {
    code: 'WB',
    name: 'West Bengal',
    region: 'East',
    path: 'M46,14 L68,16 L72,40 L84,64 L82,96 L56,108 L40,86 L44,54 L32,34 Z',
    capitalPoint: [68, 78]
  }
};

export function getStateOutlineSpec(stateCode?: string, stateName?: string): IndianStateOutlineSpec {
  const codeKey = (stateCode || '').trim().toUpperCase();
  if (codeKey && INDIAN_STATE_OUTLINES[codeKey]) {
    return INDIAN_STATE_OUTLINES[codeKey];
  }
  const cleanName = (stateName || '').trim().toLowerCase();
  const byName = Object.values(INDIAN_STATE_OUTLINES).find(
    (s) => s.name.toLowerCase() === cleanName
  );
  return (
    byName || {
      code: codeKey || 'IN',
      name: stateName || 'India',
      region: 'Central',
      path: 'M28,22 L64,14 L92,36 L88,78 L58,104 L26,88 L18,50 Z',
      capitalPoint: [56, 56]
    }
  );
}
