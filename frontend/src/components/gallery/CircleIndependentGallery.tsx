import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Image as ImageIcon,
  Lock,
  MapPin,
  Maximize2,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
  Video,
  X
} from 'lucide-react';
import { apiUrl } from '../../utils/apiConfig';
import { tryReadJsonResponse } from '../../utils/safeJson';

export type CircleGalleryTab = 'photos' | 'videos' | 'documents';

export interface CircleGalleryItem {
  id: string;
  section: CircleGalleryTab;
  mediaKind: 'photo' | 'video' | 'document';
  circleId: string;
  circleName: string;
  title: string;
  category: string;
  description: string;
  location: string;
  displayDate: string;
  duration: string;
  mediaUrl: string;
  thumbnailUrl: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  approvalStatus: string;
  approvedAt: string;
}

interface CircleIndependentGalleryProps {
  circleId: string;
  circleName: string;
  lang?: 'en' | 'te';
  initialMediaTab?: CircleGalleryTab;
  onOpenAdmin?: () => void;
}

const FALLBACK_THUMB = '/assets/aistudio/kota_group-home_9da87e40.jpeg';
const PAGE_SIZE = 8;

function resolveVideoSource(rawUrl: string): {
  mode: 'embed' | 'native' | 'showcase';
  src: string;
} {
  const clean = String(rawUrl || '').trim();
  if (!clean) return { mode: 'showcase', src: '' };
  try {
    const parsed = new URL(clean, window.location.origin);
    const host = parsed.hostname.toLowerCase();
    if (host.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/embed/')) {
        parsed.searchParams.set('autoplay', '1');
        parsed.searchParams.set('rel', '0');
        return { mode: 'embed', src: parsed.toString() };
      }
      const v = parsed.searchParams.get('v');
      if (v) {
        return {
          mode: 'embed',
          src: `https://www.youtube.com/embed/${encodeURIComponent(v)}?autoplay=1&rel=0`
        };
      }
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      if (id) {
        return {
          mode: 'embed',
          src: `https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`
        };
      }
    }
    if (host.includes('player.vimeo.com')) {
      parsed.searchParams.set('autoplay', '1');
      return { mode: 'embed', src: parsed.toString() };
    }
  } catch {
    // Fallback to native player
  }
  return { mode: 'native', src: clean };
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return 'PDF Document';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB PDF`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB PDF`;
}

export const CircleIndependentGallery: React.FC<CircleIndependentGalleryProps> = ({
  circleId,
  circleName,
  lang = 'en',
  initialMediaTab = 'photos',
  onOpenAdmin
}) => {
  const [mediaTab, setMediaTab] = useState<CircleGalleryTab>(initialMediaTab);
  const [photos, setPhotos] = useState<CircleGalleryItem[]>([]);
  const [videos, setVideos] = useState<CircleGalleryItem[]>([]);
  const [documents, setDocuments] = useState<CircleGalleryItem[]>([]);
  const [dbFileLabel, setDbFileLabel] = useState<string>(`circles/${circleId}.db`);
  const [resolvedName, setResolvedName] = useState<string>(circleName);
  const [loading, setLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const [lightboxPhoto, setLightboxPhoto] = useState<CircleGalleryItem | null>(null);
  const [activeVideoModal, setActiveVideoModal] = useState<CircleGalleryItem | null>(null);
  const [activePdfModal, setActivePdfModal] = useState<CircleGalleryItem | null>(null);

  const t = (te: string, en: string) => (lang === 'te' ? te : en);

  const loadCircleGallery = useCallback(async () => {
    if (!circleId) return;
    setLoading(true);
    try {
      const resp = await fetch(apiUrl(`/api/gallery/circles/${encodeURIComponent(circleId)}`));
      if (!resp.ok) return;
      const body = await tryReadJsonResponse<any>(resp);
      if (!body) return;
      if (body.circle?.name) setResolvedName(body.circle.name);
      if (body.circle?.dbFile) setDbFileLabel(body.circle.dbFile);
      setPhotos(Array.isArray(body.photos) ? body.photos : []);
      setVideos(Array.isArray(body.videos) ? body.videos : []);
      setDocuments(Array.isArray(body.documents) ? body.documents : []);
    } catch {
      // Keep clean current state
    } finally {
      setLoading(false);
    }
  }, [circleId]);

  useEffect(() => {
    setMediaTab(initialMediaTab);
    setActiveCategory('All');
    setSearchQuery('');
    setDateFilter('');
    setVisibleLimit(PAGE_SIZE);
    setResolvedName(circleName);
    setDbFileLabel(`circles/${circleId}.db`);
    void loadCircleGallery();
  }, [circleId, circleName, initialMediaTab, loadCircleGallery]);

  useEffect(() => {
    setActiveCategory('All');
    setVisibleLimit(PAGE_SIZE);
  }, [mediaTab]);

  const currentItems = useMemo(() => {
    if (mediaTab === 'videos') return videos;
    if (mediaTab === 'documents') return documents;
    return photos;
  }, [mediaTab, photos, videos, documents]);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const item of currentItems) {
      if (item.category) set.add(item.category);
    }
    return Array.from(set);
  }, [currentItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const d = dateFilter.trim().toLowerCase();
    return currentItems.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (d && !`${item.displayDate} ${item.approvedAt}`.toLowerCase().includes(d)) return false;
      if (q) {
        const hay = `${item.title} ${item.category} ${item.displayDate} ${item.location} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [currentItems, activeCategory, searchQuery, dateFilter]);

  const pagedItems = filteredItems.slice(0, visibleLimit);
  const hasMore = filteredItems.length > pagedItems.length;

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhoto(null);
      } else if (e.key === 'ArrowRight' && filteredItems.length > 1) {
        const idx = filteredItems.findIndex((p) => p.id === lightboxPhoto.id);
        setLightboxPhoto(filteredItems[(idx + 1) % filteredItems.length]);
      } else if (e.key === 'ArrowLeft' && filteredItems.length > 1) {
        const idx = filteredItems.findIndex((p) => p.id === lightboxPhoto.id);
        setLightboxPhoto(filteredItems[(idx - 1 + filteredItems.length) % filteredItems.length]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPhoto, filteredItems]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5 text-slate-900">
      {/* Circle Independent Header (Preserving Green & Gold Official Design) */}
      <div className="bg-linear-to-br from-[#022c22] via-[#064e3b] to-[#065f46] rounded-2xl border border-[#fbbf24]/40 p-5 sm:p-7 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#fbbf24]">
              <Building2 className="w-4 h-4 shrink-0" />
              <span>{t('స్వతంత్ర వ్యాపార సర్కిల్ గ్యాలరీ', 'Independent Business Circle Gallery')}</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-black tracking-tight text-white font-display">
              {resolvedName}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
              {t(
                'ఈ వ్యాపార సర్కిల్‌కు చెందిన ఫోటోలు, వీడియోలు మరియు పత్రాలు ప్రత్యేక డేటాబేస్‌లో సురక్షితంగా భద్రపరచబడ్డాయి.',
                'Dedicated Photos, Videos, and Official Documents stored exclusively for this Business Circle with Super Main Admin approval.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="px-3 py-1.5 rounded-lg bg-[#022c22] border border-[#fbbf24]/40 text-[#fbbf24] font-mono text-[11px] font-bold">
              {dbFileLabel}
            </span>
            <button
              type="button"
              onClick={() => void loadCircleGallery()}
              disabled={loading}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{t('రిఫ్రెష్', 'Refresh')}</span>
            </button>
          </div>
        </div>

        {/* 3 Media Category Tabs: Photos / Videos / Documents */}
        <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-emerald-700/60">
          {[
            { id: 'photos' as const, label: t('ఫోటోలు', 'Photos'), count: photos.length, Icon: ImageIcon },
            { id: 'videos' as const, label: t('వీడియోలు', 'Videos'), count: videos.length, Icon: Video },
            { id: 'documents' as const, label: t('పత్రాలు (PDF)', 'Documents'), count: documents.length, Icon: FileText }
          ].map(({ id, label, count, Icon }) => {
            const active = mediaTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setMediaTab(id)}
                className={`min-h-[46px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                  active
                    ? 'bg-[#fbbf24] text-[#022c22] shadow-md'
                    : 'bg-[#022c22]/70 text-emerald-100 hover:bg-[#022c22] border border-emerald-700/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
                <span
                  className={`font-mono text-[11px] px-1.5 py-0.5 rounded ${
                    active ? 'bg-[#022c22] text-[#fbbf24]' : 'bg-emerald-950 text-emerald-200'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Date / Category Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-emerald-200/80 p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <label className="md:col-span-6 relative block">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              placeholder={t(
                'శీర్షిక, వర్గం లేదా ప్రాంతం ద్వారా శోధించండి...',
                `Search ${resolvedName} ${mediaTab} by title, category, or location...`
              )}
              className="w-full min-h-[42px] pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:border-[#065f46]"
            />
          </label>
          <label className="md:col-span-4 relative block">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              placeholder={t('నెల / సంవత్సరం (ఉదా: 2026)', 'Filter by month/year (e.g. 2026)')}
              className="w-full min-h-[42px] pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:border-[#065f46]"
            />
          </label>
          <div className="md:col-span-2 flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#064e3b] font-semibold">
            <span>{t('మొత్తం', 'Showing')}</span>
            <span className="font-mono font-black">
              {pagedItems.length}/{filteredItems.length}
            </span>
          </div>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setVisibleLimit(PAGE_SIZE);
                }}
                className={`min-h-[34px] px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#064e3b] text-[#fbbf24] font-bold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Media Grid or Empty State */}
      {loading && currentItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-emerald-200 p-10 text-center text-xs text-slate-500">
          {t('గ్యాలరీ వివరాలు లోడ్ అవుతున్నాయి...', `Loading ${resolvedName} ${mediaTab}...`)}
        </div>
      ) : pagedItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-emerald-200 p-8 sm:p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-[#065f46] flex items-center justify-center mx-auto">
            {mediaTab === 'documents' ? (
              <FileText className="w-6 h-6" />
            ) : mediaTab === 'videos' ? (
              <Video className="w-6 h-6" />
            ) : (
              <ImageIcon className="w-6 h-6" />
            )}
          </div>
          <h3 className="text-base font-extrabold text-slate-900">
            {t(
              `ఆమోదించబడిన ${mediaTab} ఇంకా అప్‌లోడ్ చేయబడలేదు`,
              `No Approved ${mediaTab.charAt(0).toUpperCase() + mediaTab.slice(1)} Published Yet`
            )}
          </h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            {t(
              `${resolvedName} కోసం సూపర్ మెయిన్ అడ్మిన్ ఆమోదించిన పబ్లిక్ ${mediaTab} ఇక్కడ స్వతంత్రంగా కనిపిస్తాయి.`,
              `This Business Circle has its own isolated gallery database (${dbFileLabel}). Items approved and published for ${resolvedName} by the Super Main Admin will appear right here.`
            )}
          </p>
          {(searchQuery || dateFilter || activeCategory !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setDateFilter('');
                setActiveCategory('All');
              }}
              className="px-4 py-2 rounded-xl bg-[#064e3b] text-[#fbbf24] font-bold text-xs cursor-pointer"
            >
              {t('ఫిల్టర్లు క్లియర్ చేయండి', 'Reset Filters')}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div
            className={`grid gap-4 sm:gap-5 ${
              mediaTab === 'videos'
                ? 'grid-cols-1 md:grid-cols-2'
                : mediaTab === 'documents'
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {pagedItems.map((item) => {
              if (item.mediaKind === 'document') {
                const viewHref = apiUrl(
                  `/api/gallery/circles/${encodeURIComponent(circleId)}/documents/${encodeURIComponent(item.id)}/download?mode=view`
                );
                const downloadHref = apiUrl(
                  `/api/gallery/circles/${encodeURIComponent(circleId)}/documents/${encodeURIComponent(item.id)}/download`
                );
                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-[#065f46] flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approved</span>
                        </span>
                      </div>
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#b45309]">
                        {item.category}
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900 leading-snug">{item.title}</h3>
                      {item.description && (
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">{item.description}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 font-mono pt-1">
                        <span>{formatFileSize(item.fileSizeBytes)}</span>
                        {item.displayDate && <span>· {item.displayDate}</span>}
                        {item.location && <span className="font-sans">· {item.location}</span>}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setActivePdfModal(item)}
                        className="min-h-[40px] px-2 py-2 rounded-xl bg-[#022c22] hover:bg-[#064e3b] text-[#fbbf24] font-bold text-[11px] inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>
                      <a
                        href={viewHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[40px] px-2 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-[11px] inline-flex items-center justify-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open</span>
                      </a>
                      <a
                        href={downloadHref}
                        download={item.fileName || `${item.title}.pdf`}
                        className="min-h-[40px] px-2 py-2 rounded-xl bg-[#065f46] hover:bg-[#047857] text-white font-bold text-[11px] inline-flex items-center justify-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </a>
                    </div>
                  </article>
                );
              }

              if (item.mediaKind === 'video') {
                return (
                  <article
                    key={item.id}
                    onClick={() => setActiveVideoModal(item)}
                    className="bg-white rounded-2xl border border-emerald-200 overflow-hidden shadow-xs hover:shadow-lg transition-all cursor-pointer group"
                  >
                    <div className="w-full aspect-16/9 bg-slate-900 relative overflow-hidden">
                      <img
                        src={item.thumbnailUrl || FALLBACK_THUMB}
                        alt={item.title}
                        loading="lazy"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = FALLBACK_THUMB;
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                        <div className="w-13 h-13 rounded-full bg-[#fbbf24] text-[#022c22] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="w-6 h-6 fill-[#022c22] ml-0.5" />
                        </div>
                      </div>
                      {item.duration && (
                        <span className="absolute bottom-2.5 right-2.5 bg-black/80 text-white text-[10px] font-mono px-2 py-0.5 rounded">
                          {item.duration}
                        </span>
                      )}
                    </div>
                    <div className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold text-[#b45309] uppercase tracking-wider truncate">
                          {item.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold shrink-0">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Approved</span>
                        </span>
                      </div>
                      <h4 className="font-extrabold text-slate-900 text-sm group-hover:text-[#065f46] transition-colors">
                        {item.title}
                      </h4>
                      {item.description && (
                        <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>
                      )}
                      <div className="text-[11px] text-slate-500 font-mono pt-1">
                        {item.displayDate || '2026'} {item.location ? `· ${item.location}` : ''}
                      </div>
                    </div>
                  </article>
                );
              }

              return (
                <article
                  key={item.id}
                  onClick={() => setLightboxPhoto(item)}
                  className="bg-white rounded-2xl border border-emerald-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer group flex flex-col justify-between"
                >
                  <div className="w-full aspect-4/3 bg-slate-900 relative overflow-hidden">
                    <img
                      src={item.mediaUrl || FALLBACK_THUMB}
                      alt={item.title}
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_THUMB;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="p-2.5 rounded-full bg-white/95 text-slate-950">
                        <Maximize2 className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="font-bold uppercase tracking-wider text-[#b45309] truncate">
                        {item.category}
                      </span>
                      <span className="text-emerald-700 font-bold shrink-0">Approved</span>
                    </div>
                    <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm line-clamp-2 group-hover:text-[#065f46] transition-colors">
                      {item.title}
                    </h4>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 gap-2">
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-[#d97706] shrink-0" />
                        <span className="truncate">{item.location || 'India'}</span>
                      </span>
                      <span className="flex items-center gap-1 font-mono shrink-0">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{item.displayDate || '2026'}</span>
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-white hover:bg-emerald-50 border-2 border-[#064e3b] text-[#064e3b] font-black text-xs shadow-xs cursor-pointer"
              >
                {t(
                  `మరిన్ని చూడండి (${filteredItems.length - pagedItems.length})`,
                  `Load More (${filteredItems.length - pagedItems.length} remaining)`
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Circle Governance & RBAC Footer Strip */}
      <div className="bg-[#064e3b] border border-emerald-700 rounded-2xl p-4 sm:p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#fbbf24] shrink-0 mt-0.5" />
          <p className="text-[#ecfdf5] leading-relaxed">
            <strong>Isolated Circle Media Protection:</strong> Only Super Main Admin-approved public records for{' '}
            <span className="font-semibold text-[#fbbf24]">{resolvedName}</span> are shown here. Uploads, approvals, edits, and deletions are permitted exclusively for the Super Main Admin.
          </p>
        </div>
        {onOpenAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#022c22] hover:bg-emerald-950 text-[#fbbf24] border border-[#fbbf24]/50 font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Super Main Admin Control</span>
          </button>
        )}
      </div>

      {/* Lightbox Modal for Photo */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxPhoto(null)}
            className="absolute top-4 right-4 text-white hover:text-[#fbbf24] p-2 z-50 cursor-pointer"
          >
            <X className="w-7 h-7" />
          </button>
          {filteredItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const idx = filteredItems.findIndex((p) => p.id === lightboxPhoto.id);
                  setLightboxPhoto(filteredItems[(idx - 1 + filteredItems.length) % filteredItems.length]);
                }}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/10 hover:bg-[#fbbf24] text-white hover:text-slate-950 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const idx = filteredItems.findIndex((p) => p.id === lightboxPhoto.id);
                  setLightboxPhoto(filteredItems[(idx + 1) % filteredItems.length]);
                }}
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/10 hover:bg-[#fbbf24] text-white hover:text-slate-950 cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
          <div
            className="max-w-4xl max-h-[88vh] flex flex-col items-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxPhoto.mediaUrl || FALLBACK_THUMB}
              alt={lightboxPhoto.title}
              className="max-h-[70vh] w-auto max-w-full object-contain rounded-xl shadow-2xl border border-white/20"
            />
            <div className="text-center text-white space-y-1 max-w-xl px-4">
              <div className="text-xs text-[#fbbf24] font-bold uppercase tracking-wider">
                {resolvedName} · {lightboxPhoto.category} · {lightboxPhoto.displayDate || '2026'}
              </div>
              <h3 className="text-base font-bold">{lightboxPhoto.title}</h3>
              {lightboxPhoto.description && (
                <p className="text-xs text-slate-300 leading-relaxed">{lightboxPhoto.description}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Video Modal */}
      {activeVideoModal && (() => {
        const resolved = resolveVideoSource(activeVideoModal.mediaUrl);
        return (
          <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 rounded-2xl max-w-3xl w-full p-4 space-y-4 border border-slate-700 shadow-2xl">
              <div className="flex items-center justify-between text-white pb-2 border-b border-slate-800">
                <h3 className="font-bold text-sm truncate">{activeVideoModal.title}</h3>
                <button
                  type="button"
                  onClick={() => setActiveVideoModal(null)}
                  className="w-8 h-8 rounded-lg bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <div className="w-full aspect-16/9 bg-black rounded-xl overflow-hidden relative">
                {resolved.mode === 'embed' ? (
                  <iframe
                    src={resolved.src}
                    title={activeVideoModal.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : resolved.mode === 'native' ? (
                  <video
                    src={resolved.src}
                    poster={activeVideoModal.thumbnailUrl}
                    controls
                    playsInline
                    autoPlay
                    className="w-full h-full object-contain bg-black"
                  />
                ) : (
                  <div className="w-full h-full relative flex items-center justify-center">
                    <img
                      src={activeVideoModal.thumbnailUrl || FALLBACK_THUMB}
                      alt={activeVideoModal.title}
                      className="w-full h-full object-cover opacity-35"
                    />
                    <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center text-center p-6 space-y-2">
                      <ShieldCheck className="w-9 h-9 text-[#fbbf24]" />
                      <div className="text-xs font-black uppercase tracking-wider text-[#fbbf24]">
                        {resolvedName} · {activeVideoModal.category}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-200 max-w-md leading-relaxed">
                        {activeVideoModal.description}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              {activeVideoModal.description && (
                <p className="text-xs text-slate-300">{activeVideoModal.description}</p>
              )}
            </div>
          </div>
        );
      })()}

      {/* Embedded Circle PDF Viewer Modal */}
      {activePdfModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-2xl w-full max-w-4xl h-[86vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-4 py-3 bg-[#022c22] text-white flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold truncate">{activePdfModal.title}</h3>
                <p className="text-[11px] text-amber-200 truncate">
                  {resolvedName} · {activePdfModal.category} · {formatFileSize(activePdfModal.fileSizeBytes)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={apiUrl(
                    `/api/gallery/circles/${encodeURIComponent(circleId)}/documents/${encodeURIComponent(activePdfModal.id)}/download`
                  )}
                  download={activePdfModal.fileName || `${activePdfModal.title}.pdf`}
                  className="px-3 py-1.5 rounded-lg bg-[#fbbf24] text-[#022c22] font-bold text-xs inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActivePdfModal(null)}
                  className="w-8 h-8 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100">
              <iframe
                src={apiUrl(
                  `/api/gallery/circles/${encodeURIComponent(circleId)}/documents/${encodeURIComponent(activePdfModal.id)}/download?mode=view`
                )}
                title={activePdfModal.title}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
