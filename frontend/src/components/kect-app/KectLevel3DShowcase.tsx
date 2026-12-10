import React, { useState } from 'react';
import {
  Map as MapIcon,
  Layers,
  MapPin,
  Trees,
  Sparkles
} from 'lucide-react';
import indiaStateMap3dImg from '../../assets/images/india_state_map_3d_1794767283896.jpg';
import districtMap3dImg from '../../assets/images/district_map_3d_1794767283697.jpg';
import mandalMap3dImg from '../../assets/images/mandal_map_3d_1794767283966.jpg';
import villageMap3dImg from '../../assets/images/village_map_3d_1794767284588.jpg';
import { KectGeoLevel } from '../../types/kectTypes';
import { KectUniqueGeoArtwork } from './KectUniqueGeoArtwork';

export interface GeoZonePalette {
  id: string;
  cardBg: string;
  border: string;
  accentBar: string;
  badgeBg: string;
  iconBox: string;
  titleText: string;
  buttonBg: string;
  dotColor: string;
}

export const GEO_ZONE_PALETTES: GeoZonePalette[] = [
  {
    id: 'amber',
    cardBg: 'bg-gradient-to-br from-[#2d1a0a] via-[#1f1208] to-[#170c05]',
    border: 'border-amber-500/45 hover:border-amber-300',
    accentBar: 'from-amber-400 via-yellow-400 to-orange-500',
    badgeBg: 'bg-amber-500/20 text-amber-200 border border-amber-400/40',
    iconBox: 'bg-amber-500/20 text-amber-300 border-amber-400/50',
    titleText: 'text-amber-100',
    buttonBg: 'bg-amber-500/20 text-amber-200 group-hover:bg-amber-400 group-hover:text-stone-950',
    dotColor: 'bg-amber-400'
  },
  {
    id: 'emerald',
    cardBg: 'bg-gradient-to-br from-[#0c261b] via-[#091c14] to-[#06140e]',
    border: 'border-emerald-500/45 hover:border-emerald-300',
    accentBar: 'from-emerald-400 via-green-400 to-teal-500',
    badgeBg: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40',
    iconBox: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50',
    titleText: 'text-emerald-100',
    buttonBg: 'bg-emerald-500/20 text-emerald-200 group-hover:bg-emerald-400 group-hover:text-stone-950',
    dotColor: 'bg-emerald-400'
  },
  {
    id: 'sky',
    cardBg: 'bg-gradient-to-br from-[#0d2236] via-[#091827] to-[#06101b]',
    border: 'border-sky-500/45 hover:border-sky-300',
    accentBar: 'from-sky-400 via-cyan-400 to-blue-500',
    badgeBg: 'bg-sky-500/20 text-sky-200 border border-sky-400/40',
    iconBox: 'bg-sky-500/20 text-sky-300 border-sky-400/50',
    titleText: 'text-sky-100',
    buttonBg: 'bg-sky-500/20 text-sky-200 group-hover:bg-sky-400 group-hover:text-stone-950',
    dotColor: 'bg-sky-400'
  },
  {
    id: 'rose',
    cardBg: 'bg-gradient-to-br from-[#2d111a] via-[#1f0c12] to-[#16070c]',
    border: 'border-rose-500/45 hover:border-rose-300',
    accentBar: 'from-rose-400 via-pink-400 to-red-500',
    badgeBg: 'bg-rose-500/20 text-rose-200 border border-rose-400/40',
    iconBox: 'bg-rose-500/20 text-rose-300 border-rose-400/50',
    titleText: 'text-rose-100',
    buttonBg: 'bg-rose-500/20 text-rose-200 group-hover:bg-rose-400 group-hover:text-stone-950',
    dotColor: 'bg-rose-400'
  },
  {
    id: 'violet',
    cardBg: 'bg-gradient-to-br from-[#211333] via-[#170d24] to-[#10081a]',
    border: 'border-violet-500/45 hover:border-violet-300',
    accentBar: 'from-violet-400 via-purple-400 to-indigo-500',
    badgeBg: 'bg-violet-500/20 text-violet-200 border border-violet-400/40',
    iconBox: 'bg-violet-500/20 text-violet-300 border-violet-400/50',
    titleText: 'text-violet-100',
    buttonBg: 'bg-violet-500/20 text-violet-200 group-hover:bg-violet-400 group-hover:text-stone-950',
    dotColor: 'bg-violet-400'
  },
  {
    id: 'teal',
    cardBg: 'bg-gradient-to-br from-[#0b2727] via-[#081c1c] to-[#051313]',
    border: 'border-teal-500/45 hover:border-teal-300',
    accentBar: 'from-teal-400 via-emerald-400 to-cyan-500',
    badgeBg: 'bg-teal-500/20 text-teal-200 border border-teal-400/40',
    iconBox: 'bg-teal-500/20 text-teal-300 border-teal-400/50',
    titleText: 'text-teal-100',
    buttonBg: 'bg-teal-500/20 text-teal-200 group-hover:bg-teal-400 group-hover:text-stone-950',
    dotColor: 'bg-teal-400'
  },
  {
    id: 'orange',
    cardBg: 'bg-gradient-to-br from-[#2f1709] via-[#211006] to-[#180b04]',
    border: 'border-orange-500/45 hover:border-orange-300',
    accentBar: 'from-orange-400 via-amber-400 to-red-500',
    badgeBg: 'bg-orange-500/20 text-orange-200 border border-orange-400/40',
    iconBox: 'bg-orange-500/20 text-orange-300 border-orange-400/50',
    titleText: 'text-orange-100',
    buttonBg: 'bg-orange-500/20 text-orange-200 group-hover:bg-orange-400 group-hover:text-stone-950',
    dotColor: 'bg-orange-400'
  },
  {
    id: 'indigo',
    cardBg: 'bg-gradient-to-br from-[#141a38] via-[#0d1227] to-[#080b1a]',
    border: 'border-indigo-500/45 hover:border-indigo-300',
    accentBar: 'from-indigo-400 via-blue-400 to-violet-500',
    badgeBg: 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/40',
    iconBox: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/50',
    titleText: 'text-indigo-100',
    buttonBg: 'bg-indigo-500/20 text-indigo-200 group-hover:bg-indigo-400 group-hover:text-stone-950',
    dotColor: 'bg-indigo-400'
  },
  {
    id: 'lime',
    cardBg: 'bg-gradient-to-br from-[#1a260b] via-[#121b08] to-[#0b1204]',
    border: 'border-lime-500/45 hover:border-lime-300',
    accentBar: 'from-lime-400 via-emerald-400 to-green-500',
    badgeBg: 'bg-lime-500/20 text-lime-200 border border-lime-400/40',
    iconBox: 'bg-lime-500/20 text-lime-300 border-lime-400/50',
    titleText: 'text-lime-100',
    buttonBg: 'bg-lime-500/20 text-lime-200 group-hover:bg-lime-400 group-hover:text-stone-950',
    dotColor: 'bg-lime-400'
  },
  {
    id: 'cyan',
    cardBg: 'bg-gradient-to-br from-[#09242e] via-[#061820] to-[#041016]',
    border: 'border-cyan-500/45 hover:border-cyan-300',
    accentBar: 'from-cyan-400 via-sky-400 to-teal-500',
    badgeBg: 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40',
    iconBox: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50',
    titleText: 'text-cyan-100',
    buttonBg: 'bg-cyan-500/20 text-cyan-200 group-hover:bg-cyan-400 group-hover:text-stone-950',
    dotColor: 'bg-cyan-400'
  },
  {
    id: 'fuchsia',
    cardBg: 'bg-gradient-to-br from-[#2b102d] via-[#1e0b20] to-[#140715]',
    border: 'border-fuchsia-500/45 hover:border-fuchsia-300',
    accentBar: 'from-fuchsia-400 via-pink-400 to-purple-500',
    badgeBg: 'bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/40',
    iconBox: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/50',
    titleText: 'text-fuchsia-100',
    buttonBg: 'bg-fuchsia-500/20 text-fuchsia-200 group-hover:bg-fuchsia-400 group-hover:text-stone-950',
    dotColor: 'bg-fuchsia-400'
  },
  {
    id: 'gold',
    cardBg: 'bg-gradient-to-br from-[#2c2109] via-[#1f1706] to-[#140f03]',
    border: 'border-yellow-500/45 hover:border-yellow-300',
    accentBar: 'from-yellow-300 via-amber-400 to-orange-400',
    badgeBg: 'bg-yellow-500/20 text-yellow-200 border border-yellow-400/40',
    iconBox: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/50',
    titleText: 'text-yellow-100',
    buttonBg: 'bg-yellow-500/20 text-yellow-200 group-hover:bg-yellow-400 group-hover:text-stone-950',
    dotColor: 'bg-yellow-300'
  }
];

export function getZonePalette(index: number): GeoZonePalette {
  return GEO_ZONE_PALETTES[Math.abs(index) % GEO_ZONE_PALETTES.length];
}

interface LevelVisualConfig {
  imageSrc: string;
  imageAlt: string;
  designTag: string;
  accentGradient: string;
  frameBorder: string;
  Icon: React.FC<{ className?: string }>;
  motifs: string[];
}

const LEVEL_VISUALS: Record<KectGeoLevel, LevelVisualConfig> = {
  state: {
    imageSrc: indiaStateMap3dImg,
    imageAlt: '3D Isometric Relief Terrain Visual Design for KECT INDIA States and Union Territories',
    designTag: '3D INDIA STATE RELIEF DESIGN',
    accentGradient: 'from-amber-400 via-emerald-400 to-sky-400',
    frameBorder: 'border-amber-500/50',
    Icon: MapIcon,
    motifs: ['28 States + 8 Union Territories', '543 Parliamentary Constituencies', 'Color-Coded 3D State Matrix']
  },
  district: {
    imageSrc: districtMap3dImg,
    imageAlt: '3D Isometric Regional District Planning Model Design for KECT INDIA Districts',
    designTag: '3D DISTRICT CORRIDOR DESIGN',
    accentGradient: 'from-teal-400 via-amber-400 to-rose-400',
    frameBorder: 'border-teal-500/50',
    Icon: Layers,
    motifs: ['District Administrative Zones', 'Assembly & PC Alignment', 'Color-Coded District Grid']
  },
  mandal: {
    imageSrc: mandalMap3dImg,
    imageAlt: '3D Isometric Taluka, Block and Mandal Civic Hub Visual Design for KECT INDIA',
    designTag: '3D TALUKA / BLOCK / MANDAL DESIGN',
    accentGradient: 'from-sky-400 via-amber-400 to-violet-400',
    frameBorder: 'border-sky-500/50',
    Icon: MapPin,
    motifs: ['Location Beacon Markers', 'Sub-District Civic Centres', 'Mandal Development Corridors']
  },
  village: {
    imageSrc: villageMap3dImg,
    imageAlt: '3D Isometric Model Indian Village Community Visual Design with Roads and Greenery',
    designTag: '3D VILLAGE COMMUNITY DESIGN',
    accentGradient: 'from-emerald-400 via-lime-400 to-amber-400',
    frameBorder: 'border-emerald-500/50',
    Icon: Trees,
    motifs: ['Village Roads & Greenery', 'Water, School & Health Hubs', 'Community Self-Reliance']
  }
};

export interface ShowcaseMetric {
  label: string;
  value: string | number;
  toneClass?: string;
}

interface KectLevel3DShowcaseProps {
  level: KectGeoLevel;
  title: string;
  subtitle: string;
  metrics: ShowcaseMetric[];
  actionSlot?: React.ReactNode;
  stateName?: string;
  stateCode?: string;
  districtName?: string;
  mandalName?: string;
  villageName?: string;
}

export const KectLevel3DShowcase: React.FC<KectLevel3DShowcaseProps> = ({
  level,
  title,
  subtitle,
  metrics,
  actionSlot,
  stateName,
  stateCode,
  districtName,
  mandalName,
  villageName
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const cfg = LEVEL_VISUALS[level];
  const LevelIcon = cfg.Icon;

  return (
    <div
      className={`rounded-2xl border ${cfg.frameBorder} bg-gradient-to-br from-[#1d0f08] via-[#2a150b] to-[#140a05] overflow-hidden shadow-xl`}
    >
      {/* Top 3D Accent Strip */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${cfg.accentGradient}`} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 sm:p-5 items-center">
        {/* Unique 3D Visual Model Artwork */}
        <div className="lg:col-span-5 relative group">
          <div className="relative rounded-2xl overflow-hidden border border-amber-400/40 bg-[#120804] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.85)] aspect-video">
            {stateName ? (
              <KectUniqueGeoArtwork
                level={level}
                stateName={stateName}
                stateCode={stateCode}
                districtName={districtName}
                mandalName={mandalName}
                villageName={villageName}
                className="w-full h-full border-0 rounded-none"
              />
            ) : !imgFailed ? (
              <img
                src={cfg.imageSrc}
                alt={cfg.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-[#2d1a0d] via-[#1a291b] to-[#12202b] text-amber-200">
                <LevelIcon className="w-10 h-10 text-amber-400 mb-2" />
                <span className="text-xs font-black tracking-wider uppercase text-center">
                  {cfg.designTag}
                </span>
              </div>
            )}

            {/* Subtle top-left corner design tag outside administrative grids */}
            <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-sm border border-amber-400/40 text-[10px] font-mono font-bold text-amber-200 flex items-center gap-1.5 pointer-events-none">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>{cfg.designTag}</span>
            </div>
          </div>
        </div>

        {/* Separate Functional Administrative Info & Metrics */}
        <div className="lg:col-span-7 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-amber-300">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/35 font-bold">
              <LevelIcon className="w-3.5 h-3.5 text-amber-300" />
              <span>KECT INDIA · {level.toUpperCase()} LEVEL</span>
            </span>
            {cfg.motifs.map((m) => (
              <span
                key={m}
                className="px-2 py-0.5 rounded-md bg-black/40 border border-amber-900/50 text-amber-200/85 text-[10px]"
              >
                {m}
              </span>
            ))}
          </div>

          <div className="space-y-1">
            <h3 className="text-lg sm:text-2xl font-black text-white leading-tight break-words">
              {title}
            </h3>
            <p className="text-xs sm:text-sm text-amber-200/85 leading-relaxed">
              {subtitle}
            </p>
          </div>

          {/* Tabular Metric Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="px-3 py-2 rounded-xl bg-black/45 border border-amber-900/50"
              >
                <div className="text-[10px] text-amber-300/80 truncate">{metric.label}</div>
                <div
                  className={`text-sm sm:text-base font-black font-mono tabular-nums ${
                    metric.toneClass || 'text-amber-100'
                  }`}
                >
                  {metric.value}
                </div>
              </div>
            ))}
          </div>

          {actionSlot && <div className="pt-1 flex flex-wrap items-center gap-2">{actionSlot}</div>}
        </div>
      </div>
    </div>
  );
};
