import React, { useId, useMemo } from 'react';
import { KectGeoLevel } from '../../types/kectTypes';

/**
 * Normalized simplified cartographic SVG boundary silhouettes (viewBox 0..100 x 0..100)
 * keyed cleanly by official 2-letter State/UT code so every State & UT displays a
 * distinct, recognizable geographical map outline.
 */
const INDIA_STATE_SILHOUETTES: Record<string, string> = {
  AP: 'M24,62 L36,48 L48,40 L64,28 L76,22 L80,28 L68,42 L58,56 L50,74 L42,88 L30,84 L24,72 Z',
  AR: 'M14,58 L28,42 L48,28 L72,22 L88,30 L82,52 L64,62 L44,58 L26,66 Z',
  AS: 'M14,48 L36,44 L58,36 L82,26 L88,36 L70,52 L48,58 L30,68 L18,62 Z',
  BR: 'M16,32 L44,28 L78,30 L86,52 L74,72 L42,74 L18,66 Z',
  CG: 'M42,16 L62,22 L70,40 L58,64 L44,86 L30,78 L32,54 L28,32 Z',
  GA: 'M34,20 L54,26 L62,54 L48,82 L32,68 L30,40 Z',
  GJ: 'M18,30 L48,24 L68,34 L62,56 L46,60 L38,82 L22,74 L14,54 L28,46 Z',
  HR: 'M40,16 L58,24 L64,52 L54,78 L34,74 L28,48 Z',
  HP: 'M26,28 L52,18 L74,28 L70,58 L54,78 L32,66 L22,46 Z',
  JH: 'M22,30 L56,24 L82,34 L76,66 L52,76 L26,68 L18,48 Z',
  KA: 'M36,16 L60,24 L68,46 L58,74 L42,88 L26,72 L24,42 Z',
  KL: 'M26,16 L46,24 L60,54 L66,86 L50,88 L36,62 L24,34 Z',
  MP: 'M16,42 L42,26 L68,28 L86,36 L78,62 L54,70 L24,66 L14,54 Z',
  MH: 'M18,34 L48,26 L82,30 L78,56 L58,72 L30,82 L20,58 Z',
  MN: 'M34,20 L66,22 L74,52 L60,82 L30,74 L26,44 Z',
  ML: 'M14,38 L46,32 L84,40 L82,64 L48,68 L16,58 Z',
  MZ: 'M38,16 L62,22 L68,58 L54,88 L36,78 L32,44 Z',
  NL: 'M32,26 L66,18 L78,42 L62,76 L32,74 L24,52 Z',
  OD: 'M22,32 L54,22 L82,34 L72,62 L46,82 L24,68 Z',
  PB: 'M34,20 L62,24 L74,52 L54,76 L26,66 L24,40 Z',
  RJ: 'M16,42 L42,18 L70,26 L84,46 L68,72 L46,84 L22,68 Z',
  SK: 'M36,18 L64,20 L70,56 L52,82 L32,64 L30,36 Z',
  TN: 'M42,18 L66,22 L72,48 L56,74 L40,88 L28,70 L32,42 Z',
  TS: 'M28,22 L60,20 L76,44 L64,74 L38,78 L22,52 Z',
  TR: 'M34,22 L62,26 L70,54 L52,84 L30,68 L28,42 Z',
  UP: 'M18,32 L46,24 L78,38 L86,58 L62,76 L34,70 L18,52 Z',
  UK: 'M24,30 L56,22 L80,36 L70,70 L42,76 L20,54 Z',
  WB: 'M44,14 L64,18 L58,42 L74,62 L62,86 L36,80 L38,52 L34,28 Z',
  AN: 'M44,12 L56,18 L52,42 L58,64 L48,88 L38,72 L44,44 Z',
  CH: 'M26,26 L72,22 L78,66 L42,80 L20,56 Z',
  DN: 'M22,32 L58,24 L76,52 L56,78 L24,64 Z',
  DL: 'M30,22 L68,26 L74,62 L48,80 L24,58 Z',
  JK: 'M18,36 L44,18 L74,26 L70,58 L48,78 L22,64 Z',
  LA: 'M16,28 L54,18 L86,32 L78,66 L44,76 L18,54 Z',
  LD: 'M32,20 L62,28 L68,62 L44,82 L26,56 Z',
  PY: 'M28,24 L68,28 L72,62 L44,80 L26,52 Z'
};

const STATE_NAME_TO_CODE: Record<string, string> = {
  'andhra pradesh': 'AP',
  'arunachal pradesh': 'AR',
  assam: 'AS',
  bihar: 'BR',
  chhattisgarh: 'CG',
  goa: 'GA',
  gujarat: 'GJ',
  haryana: 'HR',
  'himachal pradesh': 'HP',
  jharkhand: 'JH',
  karnataka: 'KA',
  kerala: 'KL',
  'madhya pradesh': 'MP',
  maharashtra: 'MH',
  manipur: 'MN',
  meghalaya: 'ML',
  mizoram: 'MZ',
  nagaland: 'NL',
  odisha: 'OD',
  punjab: 'PB',
  rajasthan: 'RJ',
  sikkim: 'SK',
  'tamil nadu': 'TN',
  telangana: 'TS',
  tripura: 'TR',
  'uttar pradesh': 'UP',
  uttarakhand: 'UK',
  'west bengal': 'WB',
  'andaman and nicobar islands': 'AN',
  chandigarh: 'CH',
  'dadra and nagar haveli and daman and diu': 'DN',
  delhi: 'DL',
  'nct of delhi': 'DL',
  'jammu and kashmir': 'JK',
  ladakh: 'LA',
  lakshadweep: 'LD',
  puducherry: 'PY'
};

function fnv1aHash(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function createPrng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PaletteScheme {
  skyTop: string;
  skyBottom: string;
  gridColor: string;
  primaryFill: string;
  primaryStroke: string;
  extrudeColor: string;
  secondaryFill: string;
  accentGlow: string;
  badgeBg: string;
  badgeText: string;
}

const ARTWORK_PALETTES: PaletteScheme[] = [
  {
    skyTop: '#0B1D33',
    skyBottom: '#163554',
    gridColor: '#38BDF8',
    primaryFill: '#0EA5E9',
    primaryStroke: '#BAE6FD',
    extrudeColor: '#0369A1',
    secondaryFill: '#F59E0B',
    accentGlow: '#FBBF24',
    badgeBg: '#082F49',
    badgeText: '#E0F2FE'
  },
  {
    skyTop: '#162519',
    skyBottom: '#0E3826',
    gridColor: '#34D399',
    primaryFill: '#10B981',
    primaryStroke: '#A7F3D0',
    extrudeColor: '#047857',
    secondaryFill: '#FBBF24',
    accentGlow: '#6EE7B7',
    badgeBg: '#064E3B',
    badgeText: '#D1FAE5'
  },
  {
    skyTop: '#24140B',
    skyBottom: '#3D2212',
    gridColor: '#F59E0B',
    primaryFill: '#D97706',
    primaryStroke: '#FDE68A',
    extrudeColor: '#92400E',
    secondaryFill: '#38BDF8',
    accentGlow: '#FCD34D',
    badgeBg: '#451A03',
    badgeText: '#FEF3C7'
  },
  {
    skyTop: '#1D1536',
    skyBottom: '#2B1F4D',
    gridColor: '#A78BFA',
    primaryFill: '#8B5CF6',
    primaryStroke: '#DDD6FE',
    extrudeColor: '#5B21B6',
    secondaryFill: '#F472B6',
    accentGlow: '#FDE047',
    badgeBg: '#2E1065',
    badgeText: '#EDE9FE'
  },
  {
    skyTop: '#0C2528',
    skyBottom: '#123A40',
    gridColor: '#2DD4BF',
    primaryFill: '#14B8A6',
    primaryStroke: '#99F6E4',
    extrudeColor: '#0F766E',
    secondaryFill: '#FB923C',
    accentGlow: '#FDE047',
    badgeBg: '#134E4A',
    badgeText: '#CCFBF1'
  },
  {
    skyTop: '#2A121C',
    skyBottom: '#43182A',
    gridColor: '#FB7185',
    primaryFill: '#E11D48',
    primaryStroke: '#FECDD3',
    extrudeColor: '#9F1239',
    secondaryFill: '#FBBF24',
    accentGlow: '#FDA4AF',
    badgeBg: '#4C0519',
    badgeText: '#FFE4E6'
  }
];

interface KectUniqueGeoArtworkProps {
  level: KectGeoLevel;
  stateName: string;
  stateCode?: string;
  districtName?: string;
  mandalName?: string;
  villageName?: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

export const KectUniqueGeoArtwork: React.FC<KectUniqueGeoArtworkProps> = ({
  level,
  stateName,
  stateCode,
  districtName = '',
  mandalName = '',
  villageName = '',
  subtitle,
  compact = false,
  className = ''
}) => {
  const uid = useId().replace(/:/g, '');
  const seedKey = `${level}|${stateName.trim().toLowerCase()}|${districtName.trim().toLowerCase()}|${mandalName.trim().toLowerCase()}|${villageName.trim().toLowerCase()}`;

  const spec = useMemo(() => {
    const hash = fnv1aHash(seedKey);
    const rng = createPrng(hash);
    const palette = ARTWORK_PALETTES[hash % ARTWORK_PALETTES.length];
    const resolvedCode = (stateCode || STATE_NAME_TO_CODE[stateName.trim().toLowerCase()] || 'IN').toUpperCase();
    const statePath = INDIA_STATE_SILHOUETTES[resolvedCode] || INDIA_STATE_SILHOUETTES.AP;

    // Seeded regional nodes & terrain polygons unique per entity
    const nodes = Array.from({ length: level === 'village' ? 7 : 6 }).map((_, i) => ({
      x: 56 + rng() * 198,
      y: 36 + rng() * 96,
      r: 3.5 + rng() * 4,
      delayIdx: i
    }));

    // Seeded district/mandal/village extruded polygon shapes
    const polyPts: string[] = [];
    const cx = 155 + (rng() - 0.5) * 16;
    const cy = 84 + (rng() - 0.5) * 8;
    const sides = 7 + Math.floor(rng() * 3);
    for (let i = 0; i < sides; i += 1) {
      const ang = (i / sides) * Math.PI * 2 + rng() * 0.25;
      const rx = 52 + rng() * 28;
      const ry = 32 + rng() * 16;
      polyPts.push(`${(cx + Math.cos(ang) * rx).toFixed(1)},${(cy + Math.sin(ang) * ry).toFixed(1)}`);
    }

    const riverPath = `M 16,${(58 + rng() * 44).toFixed(1)} Q ${(95 + rng() * 45).toFixed(1)},${(25 + rng() * 80).toFixed(1)} 296,${(48 + rng() * 72).toFixed(1)}`;
    const roadPath = `M ${(42 + rng() * 36).toFixed(1)},152 Q ${(150 + (rng() - 0.5) * 40).toFixed(1)},${(68 + rng() * 30).toFixed(1)} ${(250 + rng() * 40).toFixed(1)},24`;
    const latDeg = (8 + (hash % 27) + rng() * 0.8).toFixed(2);
    const lonDeg = (68 + ((hash >>> 8) % 28) + rng() * 0.8).toFixed(2);

    // Seeded 3D buildings / landmarks for mandal & village
    const blocks = Array.from({ length: level === 'village' ? 6 : 5 }).map((_, i) => ({
      x: 52 + i * 38 + (rng() - 0.5) * 12,
      y: 66 + (rng() - 0.5) * 34,
      w: 16 + rng() * 10,
      h: 12 + rng() * 12,
      kind: i % 3
    }));

    const trees = Array.from({ length: 8 }).map(() => ({
      x: 34 + rng() * 246,
      y: 36 + rng() * 96,
      r: 3 + rng() * 3.5
    }));

    return {
      hash,
      palette,
      resolvedCode,
      statePath,
      nodes,
      polyStr: polyPts.join(' '),
      riverPath,
      roadPath,
      coords: `${latDeg}°N ${lonDeg}°E`,
      blocks,
      trees
    };
  }, [seedKey, stateCode, stateName, level]);

  const titleLabel =
    level === 'village'
      ? villageName || mandalName || stateName
      : level === 'mandal'
      ? mandalName || districtName || stateName
      : level === 'district'
      ? districtName || stateName
      : stateName;

  const badgeLabel =
    level === 'state'
      ? `STATE · ${spec.resolvedCode}`
      : level === 'district'
      ? `DISTRICT · ${stateName.slice(0, 14).toUpperCase()}`
      : level === 'mandal'
      ? `TALUKA / MANDAL · ${districtName.slice(0, 14).toUpperCase()}`
      : `VILLAGE · ${mandalName.slice(0, 14).toUpperCase()}`;

  const skyGradId = `sky-${uid}`;
  const polyGradId = `poly-${uid}`;
  const shadowId = `shd-${uid}`;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-white/15 bg-slate-950 select-none ${className}`}
    >
      <svg
        viewBox="0 0 320 160"
        className="w-full h-full block"
        role="img"
        aria-label={`Unique 3D administrative map design for ${titleLabel} (${level})`}
      >
        <defs>
          <linearGradient id={skyGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={spec.palette.skyTop} />
            <stop offset="100%" stopColor={spec.palette.skyBottom} />
          </linearGradient>
          <linearGradient id={polyGradId} x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor={spec.palette.primaryFill} stopOpacity="0.95" />
            <stop offset="100%" stopColor={spec.palette.extrudeColor} stopOpacity="0.95" />
          </linearGradient>
          <filter id={shadowId} x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#000000" floodOpacity="0.55" />
          </filter>
        </defs>

        {/* Sky & Isometric Perspective Floor */}
        <rect x="0" y="0" width="320" height="160" fill={`url(#${skyGradId})`} />

        {/* Subtle 3D Isometric Terrain Grid */}
        <g opacity="0.16" stroke={spec.palette.gridColor} strokeWidth="0.75">
          {[28, 52, 76, 100, 124, 148].map((y) => (
            <line key={`h-${y}`} x1="8" y1={y} x2="312" y2={y} />
          ))}
          {[32, 72, 112, 152, 192, 232, 272].map((x) => (
            <line key={`v-${x}`} x1={x} y1="16" x2={x - 18} y2="152" />
          ))}
        </g>

        {/* Natural River & Transit Corridor Unique to Seed */}
        <path d={spec.riverPath} fill="none" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" />
        <path d={spec.roadPath} fill="none" stroke={spec.palette.secondaryFill} strokeOpacity="0.45" strokeWidth="2" strokeDasharray="5 3" />

        {/* STATE LEVEL: Unique 3D Extruded State Silhouette */}
        {level === 'state' && (
          <g transform="translate(105, 16) scale(1.18)" filter={`url(#${shadowId})`}>
            {/* Extruded 3D Base Depth Layer */}
            <path d={spec.statePath} transform="translate(3.5, 5.5)" fill={spec.palette.extrudeColor} stroke="none" />
            {/* Elevated Top State Relief Surface */}
            <path
              d={spec.statePath}
              fill={`url(#${polyGradId})`}
              stroke={spec.palette.primaryStroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Inner Administrative Boundary Ring */}
            <path
              d={spec.statePath}
              transform="translate(8, 8) scale(0.84)"
              fill="none"
              stroke={spec.palette.accentGlow}
              strokeOpacity="0.5"
              strokeWidth="0.9"
              strokeDasharray="3 2"
            />
          </g>
        )}

        {/* DISTRICT LEVEL: Unique 3D Regional District Polygon + Nodal Anchors */}
        {level === 'district' && (
          <g filter={`url(#${shadowId})`}>
            <polygon points={spec.polyStr} transform="translate(4, 7)" fill={spec.palette.extrudeColor} />
            <polygon
              points={spec.polyStr}
              fill={`url(#${polyGradId})`}
              stroke={spec.palette.primaryStroke}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {spec.blocks.map((b, idx) => (
              <g key={`db-${idx}`} transform={`translate(${b.x}, ${b.y})`}>
                <rect x="0" y="3" width={b.w * 0.7} height={b.h * 0.55} rx="2" fill="#0F172A" fillOpacity="0.65" />
                <rect x="0" y="0" width={b.w * 0.7} height={b.h * 0.55} rx="2" fill={spec.palette.secondaryFill} stroke="#FFF" strokeWidth="0.7" />
              </g>
            ))}
          </g>
        )}

        {/* MANDAL LEVEL: Unique 3D Sub-District Hub & Civic Location Beacons */}
        {level === 'mandal' && (
          <g filter={`url(#${shadowId})`}>
            <polygon points={spec.polyStr} transform="translate(3, 6)" fill={spec.palette.extrudeColor} fillOpacity="0.75" />
            <polygon
              points={spec.polyStr}
              fill={`url(#${polyGradId})`}
              fillOpacity="0.88"
              stroke={spec.palette.primaryStroke}
              strokeWidth="1.5"
            />
            {spec.blocks.map((b, idx) => (
              <g key={`mb-${idx}`} transform={`translate(${b.x}, ${b.y})`}>
                <rect x="0" y="4" width={b.w} height={b.h} rx="2.5" fill={spec.palette.extrudeColor} />
                <rect x="0" y="0" width={b.w} height={b.h} rx="2.5" fill="#F8FAFC" fillOpacity="0.92" stroke={spec.palette.primaryStroke} strokeWidth="0.8" />
                <circle cx={b.w / 2} cy="-4" r="3.5" fill={spec.palette.secondaryFill} stroke="#111827" strokeWidth="0.8" />
              </g>
            ))}
          </g>
        )}

        {/* VILLAGE LEVEL: Unique 3D Village Greens, Community Blocks & Clean Water Hub */}
        {level === 'village' && (
          <g filter={`url(#${shadowId})`}>
            <polygon
              points={spec.polyStr}
              fill={`url(#${polyGradId})`}
              fillOpacity="0.78"
              stroke={spec.palette.primaryStroke}
              strokeWidth="1.4"
            />
            {spec.trees.map((t, idx) => (
              <circle
                key={`vt-${idx}`}
                cx={t.x}
                cy={t.y}
                r={t.r}
                fill="#10B981"
                fillOpacity="0.85"
                stroke="#A7F3D0"
                strokeWidth="0.7"
              />
            ))}
            {spec.blocks.map((b, idx) => (
              <g key={`vb-${idx}`} transform={`translate(${b.x}, ${b.y})`}>
                <rect x="0" y="3" width={b.w} height={b.h * 0.8} rx="2" fill="#78350F" />
                <polygon points={`-2,3 ${b.w / 2},-5 ${b.w + 2},3`} fill={spec.palette.secondaryFill} stroke="#FEF3C7" strokeWidth="0.7" />
              </g>
            ))}
          </g>
        )}

        {/* Geodesic Beacon Constellation */}
        {spec.nodes.map((n, idx) => (
          <g key={`nd-${idx}`}>
            <circle cx={n.x} cy={n.y} r={n.r + 2.2} fill={spec.palette.accentGlow} fillOpacity="0.22" />
            <circle cx={n.x} cy={n.y} r="2.5" fill={spec.palette.accentGlow} stroke="#0F172A" strokeWidth="0.8" />
          </g>
        ))}

        {/* Top Left Administrative Badge & Geo Coordinates */}
        <g transform="translate(10, 10)">
          <rect x="0" y="0" width={Math.min(200, badgeLabel.length * 6.4 + 14)} height="16" rx="4" fill={spec.palette.badgeBg} fillOpacity="0.92" stroke={spec.palette.gridColor} strokeOpacity="0.45" strokeWidth="0.8" />
          <text x="7" y="11" fill={spec.palette.badgeText} fontSize="7.5" fontWeight="800" fontFamily="monospace">
            {badgeLabel}
          </text>
        </g>

        <g transform="translate(232, 10)">
          <rect x="0" y="0" width="78" height="16" rx="4" fill="#020617" fillOpacity="0.75" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="0.7" />
          <text x="39" y="11" textAnchor="middle" fill="#CBD5E1" fontSize="6.8" fontFamily="monospace">
            {spec.coords}
          </text>
        </g>

        {/* Bottom Identity Plate with KECTINDIA Seal */}
        <rect x="0" y="122" width="320" height="38" fill="#020617" fillOpacity="0.82" />
        <line x1="0" y1="122" x2="320" y2="122" stroke={spec.palette.gridColor} strokeOpacity="0.4" strokeWidth="0.9" />
        <text x="12" y="139" fill="#FFFFFF" fontSize={compact ? '10.5' : '11.5'} fontWeight="900" fontFamily="sans-serif">
          {titleLabel.length > 30 ? `${titleLabel.slice(0, 29)}…` : titleLabel}
        </text>
        <text x="12" y="152" fill={spec.palette.badgeText} fillOpacity="0.85" fontSize="7.5" fontFamily="monospace">
          {subtitle || `KECT INDIA · UNIQUE ${level.toUpperCase()} IDENTITY (#${(spec.hash % 9999).toString().padStart(4, '0')})`}
        </text>
      </svg>
    </div>
  );
};

/**
 * Clean 3D sculptural bust placeholder for Committee Chairmen / Members
 * when no real photograph has been uploaded or approved yet.
 * Contains zero invented human likeness, name, or personal info.
 */
export const KectChairmanPlaceholderSvg: React.FC<{
  className?: string;
  label?: string;
}> = ({ className = 'w-full h-full', label = 'Photo Awaited' }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `cpbg-${uid}`;
  const figId = `cpfig-${uid}`;

  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label="Committee Portrait Placeholder"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={figId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FCD34D" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#D97706" stopOpacity="0.75" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="120" height="120" fill={`url(#${bgId})`} />
      <circle cx="60" cy="60" r="52" fill="none" stroke="#F59E0B" strokeOpacity="0.25" strokeWidth="1.5" />
      <circle cx="60" cy="44" r="18" fill={`url(#${figId})`} />
      <path d="M26,104 C26,78 42,68 60,68 C78,68 94,78 94,104 Z" fill={`url(#${figId})`} />
      <rect x="18" y="96" width="84" height="16" rx="4" fill="#020617" fillOpacity="0.78" />
      <text x="60" y="107" textAnchor="middle" fill="#FDE68A" fontSize="8" fontWeight="700" fontFamily="monospace">
        {label.toUpperCase()}
      </text>
    </svg>
  );
};
