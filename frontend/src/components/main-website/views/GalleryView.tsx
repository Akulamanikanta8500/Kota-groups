import React, { useEffect, useMemo, useState } from 'react';
import { MainNavTab } from '../MainNavbar';
import { apiUrl } from '../../../utils/apiConfig';
import { tryReadJsonResponse } from '../../../utils/safeJson';
import { INITIAL_KECT_PHOTOS, INITIAL_KECT_VIDEOS } from '../../../data/kectInitialData';
import { CircleIndependentGallery } from '../../gallery/CircleIndependentGallery';
import {
  ArrowLeft,
  ArrowRight,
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
  Search,
  ShieldCheck,
  Video,
  X
} from 'lucide-react';

export type PublicGallerySectionKey =
  | 'kota_photos'
  | 'kota_videos'
  | 'kota_documents'
  | 'kect_photos'
  | 'kect_videos'
  | 'kect_documents'
  | 'business_circles';

interface GalleryViewProps {
  initialSubTab?: 'photos' | 'videos' | 'documents';
  initialSectionKey?: PublicGallerySectionKey;
  onSelectTab: (tab: MainNavTab) => void;
  onOpenAdmin: () => void;
}

interface GalleryDisplayItem {
  id: string;
  sectionKey: PublicGallerySectionKey;
  mediaKind: 'photo' | 'video' | 'document';
  title: string;
  category: string;
  circleId?: string;
  circleName?: string;
  mediaUrl: string;
  thumbnailUrl: string;
  location: string;
  date: string;
  duration: string;
  description: string;
  fileName: string;
  fileSizeBytes: number;
  approvalStatus: 'Approved';
  approvedAt: string;
  isLiveBackend?: boolean;
}

interface CircleDirectoryEntry {
  id: string;
  name: string;
  shortTag?: string;
  dbFile?: string;
  counts?: {
    photos: number;
    videos: number;
    documents: number;
    total: number;
  };
}

const FALLBACK_GALLERY_THUMB = '/assets/aistudio/kota_group-home_9da87e40.jpeg';
const PAGE_SIZE = 8;

const FALLBACK_CIRCLES: CircleDirectoryEntry[] = [
  { id: 'arian_trade_agency', name: 'ARIAN TRADE AGENCY' },
  { id: 'siona_pharmacy', name: 'SIONA PHARMACY' },
  { id: 'kota_technology', name: 'KOTA TECHNOLOGIES' },
  { id: 'kota_fashion_design', name: 'KOTA FASHION DESIGNING' },
  { id: 'kota_gems_and_jewellery', name: 'KOTA GEMS AND JEWELLERY' },
  { id: 'kota_leather_and_footwear', name: 'KOTA LEATHER AND FOOTWEAR' },
  { id: 'kota_food_court', name: 'KOTA FOOD COURT' },
  { id: 'kota_movie_creations', name: 'KOTA MOVIE CREATIONS' },
  { id: 'indians_power', name: 'INDIANS POWER' },
  { id: 'brick_industries', name: 'KOTA BRICK INDUSTRIES' },
  { id: 'kota_travel_agency', name: 'KOTA TRAVEL AGENCY' },
  { id: 'kota_courier_service', name: 'KOTA COURIER SERVICE' },
  { id: 'kota_manpower_and_security', name: 'KOTA MANPOWER AND SECURITY SERVICES' },
  { id: 'kota_construction_and_infra', name: 'KOTA CONSTRUCTION AND DEVELOPMENT INFRA' },
  { id: 'victoria_global_educational_society', name: 'VICTORIA GLOBAL EDUCATIONAL SOCIETY' },
  { id: 'kota_institute_of_health_and_medical_sciences', name: 'KOTA INSTITUTE OF HEALTH & MEDICAL RESEARCH' },
  { id: 'kota_manufacturing_units', name: 'KOTA MANUFACTURING UNITS' },
  { id: 'kota_import_export_company', name: 'KOTA IMPORT & EXPORT COMPANY' },
  { id: 'nava_nidhi_multipurpose_ltd', name: 'NAVA NIDHI MULTIPURPOSE LIMITED' }
];

const STATIC_KOTA_PHOTOS: GalleryDisplayItem[] = [
  {
    id: 'static-kota-photo-1',
    sectionKey: 'kota_photos',
    mediaKind: 'photo',
    title: 'Victoria Global School - Rural Campus Foundation',
    category: 'Education',
    mediaUrl: '/assets/tiles/victoria_global_educational_society.jpg',
    thumbnailUrl: '/assets/tiles/victoria_global_educational_society.jpg',
    location: 'Chittoor District, AP',
    date: 'January 2026',
    duration: '',
    description:
      'Foundation ceremony for the Gram Panchayat English-medium school providing nursery to class 5 education.',
    fileName: '',
    fileSizeBytes: 0,
    approvalStatus: 'Approved',
    approvedAt: 'January 2026'
  },
  {
    id: 'static-kota-photo-2',
    sectionKey: 'kota_photos',
    mediaKind: 'photo',
    title: 'Siona Pharmacy Community Store Launch',
    category: 'Healthcare',
    mediaUrl: '/assets/tiles/siona_pharmacy.jpg',
    thumbnailUrl: '/assets/tiles/siona_pharmacy.jpg',
    location: 'Visakhapatnam, AP',
    date: 'December 2025',
    duration: '',
    description: 'Community pharmacy self-employment project showcase for qualified pharmacy graduates.',
    fileName: '',
    fileSizeBytes: 0,
    approvalStatus: 'Approved',
    approvedAt: 'December 2025'
  },
  {
    id: 'static-kota-photo-3',
    sectionKey: 'kota_photos',
    mediaKind: 'photo',
    title: 'Local Manufacturing Centre - Footwear & Goods',
    category: 'Manufacturing',
    mediaUrl: '/assets/aistudio/kota-5_79651f4c.jpeg',
    thumbnailUrl: '/assets/aistudio/kota-5_79651f4c.jpeg',
    location: 'Guntur District, AP',
    date: 'November 2025',
    duration: '',
    description:
      'Rural artisans operating sewing and molding equipment for leather shoes and utility goods production.',
    fileName: '',
    fileSizeBytes: 0,
    approvalStatus: 'Approved',
    approvedAt: 'November 2025'
  },
  {
    id: 'static-kota-photo-4',
    sectionKey: 'kota_photos',
    mediaKind: 'photo',
    title: 'Mini Departmental Store Retail Franchise',
    category: 'Livelihood',
    mediaUrl: '/assets/aistudio/arian__2__2c1c8765.jpeg',
    thumbnailUrl: '/assets/aistudio/arian__2__2c1c8765.jpeg',
    location: 'East Godavari District, AP',
    date: 'October 2025',
    duration: '',
    description:
      'Neighborhood consumer store opening providing doorstep essential commodities at fair prices.',
    fileName: '',
    fileSizeBytes: 0,
    approvalStatus: 'Approved',
    approvedAt: 'October 2025'
  },
  {
    id: 'static-kota-photo-5',
    sectionKey: 'kota_photos',
    mediaKind: 'photo',
    title: 'Kota Fashion Designing & Apparel Workshop',
    category: 'Manufacturing',
    mediaUrl: '/assets/aistudio/kota10_78e25dbd.jpeg',
    thumbnailUrl: '/assets/aistudio/kota10_78e25dbd.jpeg',
    location: 'Srikakulam District, AP',
    date: 'September 2025',
    duration: '',
    description:
      'Commercial apparel stitching, textile design, and industrial garment manufacturing unit operations.',
    fileName: '',
    fileSizeBytes: 0,
    approvalStatus: 'Approved',
    approvedAt: 'September 2025'
  },
  {
    id: 'static-kota-photo-6',
    sectionKey: 'kota_photos',
    mediaKind: 'photo',
    title: 'Senior Citizens Ashram & Care Centre',
    category: 'Welfare',
    mediaUrl: '/assets/aistudio/photo-4_b4656516.jpeg',
    thumbnailUrl: '/assets/aistudio/photo-4_b4656516.jpeg',
    location: 'Visakhapatnam Rural, AP',
    date: 'August 2025',
    duration: '',
    description: 'Peaceful residential home providing free nutritious meals and medical care to destitute senior citizens.',
    fileName: '',
    fileSizeBytes: 0,
    approvalStatus: 'Approved',
    approvedAt: 'August 2025'
  },
  {
    id: 'static-kota-photo-7',
    sectionKey: 'kota_photos',
    mediaKind: 'photo',
    title: 'Eco-Friendly Fly-Ash Brick Manufacturing Unit',
    category: 'Manufacturing',
    mediaUrl: '/assets/aistudio/brick-1__2__0d493900.jpeg',
    thumbnailUrl: '/assets/aistudio/brick-1__2__0d493900.jpeg',
    location: 'Krishna District, AP',
    date: 'July 2025',
    duration: '',
    description: 'Industrial manufacturing plant generating local employment and supplying construction materials.',
    fileName: '',
    fileSizeBytes: 0,
    approvalStatus: 'Approved',
    approvedAt: 'July 2025'
  },
  {
    id: 'static-kota-photo-8',
    sectionKey: 'kota_photos',
    mediaKind: 'photo',
    title: 'Kota Travels Fleet Coordination Hub',
    category: 'Livelihood',
    mediaUrl: '/assets/tiles/kota_travel_agency.jpg',
    thumbnailUrl: '/assets/tiles/kota_travel_agency.jpg',
    location: 'Vijayawada, AP',
    date: 'June 2025',
    duration: '',
    description: 'Fleet matching depot for passenger cars, tourist vans, and cargo transport vehicles.',
    fileName: '',
    fileSizeBytes: 0,
    approvalStatus: 'Approved',
    approvedAt: 'June 2025'
  }
];

const STATIC_KOTA_VIDEOS: GalleryDisplayItem[] = [
  {
    id: 'static-kota-video-1',
    sectionKey: 'kota_videos',
    mediaKind: 'video',
    title: 'My Life Journey – Sri Kota Narasimha Murthy (Full Documentary)',
    duration: '18:45',
    thumbnailUrl: '/assets/tiles/founder_kota_narasimha_murthy.jpg',
    category: 'Documentary',
    date: '2026',
    mediaUrl: '',
    location: 'India',
    description:
      'The inspiring story of Chairman Sri Kota Narasimha Murthy and the establishment of Kota Group India commercial enterprises.',
    fileName: '',
    fileSizeBytes: 0,
    approvalStatus: 'Approved',
    approvedAt: '2026'
  },
  {
    id: 'static-kota-video-2',
    sectionKey: 'kota_videos',
    mediaKind: 'video',
    title: 'Victoria Global School - Gram Panchayat Rural Education Mission',
    duration: '12:20',
    thumbnailUrl: '/assets/tiles/victoria_global_educational_society.jpg',
    category: 'Education',
    date: '2026',
    mediaUrl: '',
    location: 'Andhra Pradesh',
    description:
      'How Kota Group is establishing English-medium schools from nursery to class 5 across rural India.',
    fileName: '',
    fileSizeBytes: 0,
    approvalStatus: 'Approved',
    approvedAt: '2026'
  },
  {
    id: 'static-kota-video-3',
    sectionKey: 'kota_videos',
    mediaKind: 'video',
    title: 'Siona Pharmacy - Self Employment for Pharmacists',
    duration: '09:15',
    thumbnailUrl: '/assets/tiles/siona_pharmacy.jpg',
    category: 'Healthcare',
    date: '2025',
    mediaUrl: '',
    location: 'India',
    description: 'Overview of the community medical store self-employment initiative for pharmacy graduates.',
    fileName: '',
    fileSizeBytes: 0,
    approvalStatus: 'Approved',
    approvedAt: '2025'
  },
  {
    id: 'static-kota-video-4',
    sectionKey: 'kota_videos',
    mediaKind: 'video',
    title: '10 Manufacturing Divisions & Self Employment Units',
    duration: '14:30',
    thumbnailUrl: '/assets/aistudio/kota-5_79651f4c.jpeg',
    category: 'Manufacturing',
    date: '2025',
    mediaUrl: '',
    location: 'India',
    description: 'Overview of decentralized production plants empowering local artisans and skilled youth.',
    fileName: '',
    fileSizeBytes: 0,
    approvalStatus: 'Approved',
    approvedAt: '2025'
  }
];

const STATIC_KECT_PHOTOS: GalleryDisplayItem[] = INITIAL_KECT_PHOTOS.map((p) => ({
  id: `static-kect-photo-${p.id}`,
  sectionKey: 'kect_photos',
  mediaKind: 'photo',
  title: p.title,
  category: p.category,
  mediaUrl: p.image,
  thumbnailUrl: p.image,
  location: p.location,
  date: p.date,
  duration: '',
  description: p.caption,
  fileName: '',
  fileSizeBytes: 0,
  approvalStatus: 'Approved',
  approvedAt: p.date
}));

const STATIC_KECT_VIDEOS: GalleryDisplayItem[] = INITIAL_KECT_VIDEOS.map((v) => ({
  id: `static-kect-video-${v.id}`,
  sectionKey: 'kect_videos',
  mediaKind: 'video',
  title: v.title,
  category: v.category,
  mediaUrl: v.videoUrl || '',
  thumbnailUrl: v.thumbnail,
  location: 'KECTINDIA Trust',
  date: v.date || '2026',
  duration: v.duration,
  description: v.description,
  fileName: '',
  fileSizeBytes: 0,
  approvalStatus: 'Approved',
  approvedAt: v.date || '2026'
}));

const GALLERY_SECTION_TABS: Array<{
  key: PublicGallerySectionKey;
  label: string;
  shortLabel: string;
  icon: 'photo' | 'video' | 'doc' | 'circle';
}> = [
  { key: 'kota_photos', label: 'KOTA GROUP Photo Gallery', shortLabel: 'KOTA Photos', icon: 'photo' },
  { key: 'kota_videos', label: 'KOTA GROUP Video Gallery', shortLabel: 'KOTA Videos', icon: 'video' },
  { key: 'kota_documents', label: 'KOTA GROUP Documents Gallery', shortLabel: 'KOTA Docs', icon: 'doc' },
  { key: 'kect_photos', label: 'KECTINDIA Photo Gallery', shortLabel: 'KECT Photos', icon: 'photo' },
  { key: 'kect_videos', label: 'KECTINDIA Video Gallery', shortLabel: 'KECT Videos', icon: 'video' },
  { key: 'kect_documents', label: 'KECTINDIA Documents Gallery', shortLabel: 'KECT Docs', icon: 'doc' },
  { key: 'business_circles', label: 'Independent Business Circle Galleries', shortLabel: 'Business Circles', icon: 'circle' }
];

function resolveVideoModalSource(url: string): {
  mode: 'embed' | 'native' | 'showcase';
  src: string;
} {
  const clean = String(url || '').trim();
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
      const vidId = parsed.searchParams.get('v');
      if (vidId) {
        return {
          mode: 'embed',
          src: `https://www.youtube.com/embed/${encodeURIComponent(vidId)}?autoplay=1&rel=0`
        };
      }
    }
    if (host === 'youtu.be') {
      const vidId = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      if (vidId) {
        return {
          mode: 'embed',
          src: `https://www.youtube.com/embed/${encodeURIComponent(vidId)}?autoplay=1&rel=0`
        };
      }
    }
    if (host.includes('player.vimeo.com')) {
      parsed.searchParams.set('autoplay', '1');
      return { mode: 'embed', src: parsed.toString() };
    }
  } catch {
    // Fallback to native player below
  }
  return { mode: 'native', src: clean };
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return 'PDF Document';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB PDF`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB PDF`;
}

function mapApiGalleryItem(raw: any): GalleryDisplayItem {
  return {
    id: String(raw.id),
    sectionKey: (raw.sectionKey || 'kota_photos') as PublicGallerySectionKey,
    mediaKind: (raw.mediaKind || 'photo') as 'photo' | 'video' | 'document',
    title: String(raw.title || ''),
    category: String(raw.category || 'General'),
    circleId: raw.circleId ? String(raw.circleId) : '',
    circleName: raw.circleName ? String(raw.circleName) : '',
    mediaUrl: String(raw.mediaUrl || ''),
    thumbnailUrl: String(raw.thumbnailUrl || (raw.mediaKind === 'photo' ? raw.mediaUrl : FALLBACK_GALLERY_THUMB)),
    location: String(raw.location || 'India'),
    date: String(raw.displayDate || ''),
    duration: String(raw.duration || (raw.mediaKind === 'video' ? 'Video' : '')),
    description: String(raw.description || ''),
    fileName: String(raw.fileName || `${raw.title || 'document'}.pdf`),
    fileSizeBytes: Number(raw.fileSizeBytes || 0),
    approvalStatus: 'Approved',
    approvedAt: String(raw.approvedAt || raw.displayDate || raw.createdAt || ''),
    isLiveBackend: true
  };
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  initialSubTab = 'photos',
  initialSectionKey,
  onOpenAdmin
}) => {
  const defaultSectionKey: PublicGallerySectionKey =
    initialSectionKey ||
    (initialSubTab === 'videos'
      ? 'kota_videos'
      : initialSubTab === 'documents'
      ? 'kota_documents'
      : 'kota_photos');

  const [activeSection, setActiveSection] = useState<PublicGallerySectionKey>(defaultSectionKey);
  const [selectedCircle, setSelectedCircle] = useState<CircleDirectoryEntry | null>(null);
  const [circleSearch, setCircleSearch] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_SIZE);

  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryDisplayItem | null>(null);
  const [activeVideoModal, setActiveVideoModal] = useState<GalleryDisplayItem | null>(null);
  const [activePdfModal, setActivePdfModal] = useState<GalleryDisplayItem | null>(null);

  const [liveSections, setLiveSections] = useState<{
    kotaPhotos: GalleryDisplayItem[];
    kotaVideos: GalleryDisplayItem[];
    kotaDocuments: GalleryDisplayItem[];
    kectPhotos: GalleryDisplayItem[];
    kectVideos: GalleryDisplayItem[];
    kectDocuments: GalleryDisplayItem[];
    businessCircles: GalleryDisplayItem[];
  }>({
    kotaPhotos: [],
    kotaVideos: [],
    kotaDocuments: [],
    kectPhotos: [],
    kectVideos: [],
    kectDocuments: [],
    businessCircles: []
  });
  const [circlesDirectory, setCirclesDirectory] = useState<CircleDirectoryEntry[]>(FALLBACK_CIRCLES);
  const [loadingPublic, setLoadingPublic] = useState(false);

  useEffect(() => {
    setActiveSection(
      initialSectionKey ||
        (initialSubTab === 'videos'
          ? 'kota_videos'
          : initialSubTab === 'documents'
          ? 'kota_documents'
          : 'kota_photos')
    );
  }, [initialSubTab, initialSectionKey]);

  useEffect(() => {
    setActiveCategory('All');
    setVisibleLimit(PAGE_SIZE);
    if (activeSection !== 'business_circles') {
      setSelectedCircle(null);
    }
  }, [activeSection]);

  useEffect(() => {
    let cancelled = false;
    const fetchPublicGallery = async () => {
      setLoadingPublic(true);
      try {
        const [pubResp, circlesResp] = await Promise.all([
          fetch(apiUrl('/api/gallery/public')),
          fetch(apiUrl('/api/gallery/circles'))
        ]);

        if (pubResp.ok && !cancelled) {
          const body = await tryReadJsonResponse<any>(pubResp);
          if (body && !cancelled) {
            const sec = body.sections || {};
            setLiveSections({
              kotaPhotos: Array.isArray(sec.kotaPhotos)
                ? sec.kotaPhotos.map(mapApiGalleryItem)
                : Array.isArray(body.photos)
                ? body.photos.map(mapApiGalleryItem)
                : [],
              kotaVideos: Array.isArray(sec.kotaVideos)
                ? sec.kotaVideos.map(mapApiGalleryItem)
                : Array.isArray(body.videos)
                ? body.videos.map(mapApiGalleryItem)
                : [],
              kotaDocuments: Array.isArray(sec.kotaDocuments)
                ? sec.kotaDocuments.map(mapApiGalleryItem)
                : Array.isArray(body.documents)
                ? body.documents.map(mapApiGalleryItem)
                : [],
              kectPhotos: Array.isArray(sec.kectPhotos) ? sec.kectPhotos.map(mapApiGalleryItem) : [],
              kectVideos: Array.isArray(sec.kectVideos) ? sec.kectVideos.map(mapApiGalleryItem) : [],
              kectDocuments: Array.isArray(sec.kectDocuments) ? sec.kectDocuments.map(mapApiGalleryItem) : [],
              businessCircles: Array.isArray(sec.businessCircles)
                ? sec.businessCircles.map(mapApiGalleryItem)
                : []
            });
          }
        }

        if (circlesResp.ok && !cancelled) {
          const circlesBody = await tryReadJsonResponse<any>(circlesResp);
          if (Array.isArray(circlesBody?.circles) && circlesBody.circles.length > 0) {
            setCirclesDirectory(circlesBody.circles);
          }
        }
      } catch {
        // Offline fallback keeps local curated sets active cleanly
      } finally {
        if (!cancelled) setLoadingPublic(false);
      }
    };
    void fetchPublicGallery();
    return () => {
      cancelled = true;
    };
  }, []);

  const sectionCollections = useMemo(
    () => ({
      kota_photos: [...liveSections.kotaPhotos, ...STATIC_KOTA_PHOTOS],
      kota_videos: [...liveSections.kotaVideos, ...STATIC_KOTA_VIDEOS],
      kota_documents: liveSections.kotaDocuments,
      kect_photos: [...liveSections.kectPhotos, ...STATIC_KECT_PHOTOS],
      kect_videos: [...liveSections.kectVideos, ...STATIC_KECT_VIDEOS],
      kect_documents: liveSections.kectDocuments,
      business_circles: liveSections.businessCircles
    }),
    [liveSections]
  );

  const currentItems = sectionCollections[activeSection] || [];

  const availableCategories = useMemo(() => {
    const cats = new Set<string>(['All']);
    for (const item of currentItems) {
      if (item.category) cats.add(item.category);
    }
    return Array.from(cats);
  }, [currentItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const d = dateFilter.trim().toLowerCase();
    return currentItems.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (d && !`${item.date} ${item.approvedAt}`.toLowerCase().includes(d)) return false;
      if (q) {
        const hay = `${item.title} ${item.category} ${item.date} ${item.location} ${item.circleName || ''} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [currentItems, activeCategory, dateFilter, searchQuery]);

  const filteredCirclesDirectory = useMemo(() => {
    const q = circleSearch.trim().toLowerCase();
    if (!q) return circlesDirectory;
    return circlesDirectory.filter(
      (c) => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)
    );
  }, [circlesDirectory, circleSearch]);

  const pagedItems = filteredItems.slice(0, visibleLimit);
  const hasMore = filteredItems.length > pagedItems.length;

  const photoSiblings = useMemo(
    () => filteredItems.filter((item) => item.mediaKind === 'photo'),
    [filteredItems]
  );

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhoto(null);
      } else if (e.key === 'ArrowRight' && photoSiblings.length > 1) {
        const idx = photoSiblings.findIndex((p) => p.id === lightboxPhoto.id);
        setLightboxPhoto(photoSiblings[(idx + 1) % photoSiblings.length]);
      } else if (e.key === 'ArrowLeft' && photoSiblings.length > 1) {
        const idx = photoSiblings.findIndex((p) => p.id === lightboxPhoto.id);
        setLightboxPhoto(photoSiblings[(idx - 1 + photoSiblings.length) % photoSiblings.length]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPhoto, photoSiblings]);

  const handleNextPhoto = () => {
    if (!lightboxPhoto || !photoSiblings.length) return;
    const idx = photoSiblings.findIndex((p) => p.id === lightboxPhoto.id);
    setLightboxPhoto(photoSiblings[(idx + 1) % photoSiblings.length]);
  };

  const handlePrevPhoto = () => {
    if (!lightboxPhoto || !photoSiblings.length) return;
    const idx = photoSiblings.findIndex((p) => p.id === lightboxPhoto.id);
    setLightboxPhoto(photoSiblings[(idx - 1 + photoSiblings.length) % photoSiblings.length]);
  };

  const activeSectionMeta = GALLERY_SECTION_TABS.find((t) => t.key === activeSection);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 text-slate-900">
      {/* Header (Preserving Green & Gold Styling) */}
      <div className="bg-linear-to-br from-[#022c22] via-[#064e3b] to-[#065f46] rounded-3xl border border-[#fbbf24]/40 p-6 sm:p-8 shadow-md text-center space-y-3 max-w-4xl mx-auto text-white">
        <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#fbbf24]">
          <ImageIcon className="w-4 h-4 text-[#fbbf24]" />
          <span>Public Visual Archives &amp; Statutory Brochures</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-display">
          {activeSectionMeta?.label || 'KOTA GROUP INDIA Gallery & Documents'}
        </h1>
        <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed max-w-2xl mx-auto">
          Independently stored media across KOTA GROUP INDIA, KECTINDIA Trust, and all {circlesDirectory.length} Business Circles. Every Business Circle maintains its own Photos, Videos, and Documents gallery.
        </p>
      </div>

      {/* 7 Gallery Sections Switcher */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {GALLERY_SECTION_TABS.map((sec) => {
          const count =
            sec.key === 'business_circles'
              ? circlesDirectory.length
              : sectionCollections[sec.key]?.length || 0;
          const isActive = activeSection === sec.key;
          return (
            <button
              key={sec.key}
              type="button"
              onClick={() => {
                setActiveSection(sec.key);
                if (sec.key !== 'business_circles') setSelectedCircle(null);
              }}
              className={`min-h-[50px] px-2.5 py-2 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer text-center ${
                isActive
                  ? 'bg-[#064e3b] text-[#fbbf24] shadow-md border-2 border-[#fbbf24]'
                  : 'bg-white text-slate-800 hover:bg-emerald-50 border border-slate-200'
              }`}
            >
              <span className="flex items-center gap-1.5 leading-tight">
                {sec.icon === 'photo' && <ImageIcon className="w-3.5 h-3.5 shrink-0" />}
                {sec.icon === 'video' && <Video className="w-3.5 h-3.5 shrink-0" />}
                {sec.icon === 'doc' && <FileText className="w-3.5 h-3.5 shrink-0" />}
                {sec.icon === 'circle' && <Building2 className="w-3.5 h-3.5 shrink-0" />}
                <span>{sec.shortLabel}</span>
              </span>
              <span className={`text-[10px] font-mono ${isActive ? 'text-amber-200' : 'text-slate-500'}`}>
                {sec.key === 'business_circles' ? `${count} circles` : `${count} items`}
              </span>
            </button>
          );
        })}
      </div>

      {/* BUSINESS CIRCLES INDEPENDENT GALLERIES EXPLORER */}
      {activeSection === 'business_circles' ? (
        selectedCircle ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSelectedCircle(null)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#022c22] hover:bg-[#064e3b] text-[#fbbf24] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>All {circlesDirectory.length} Business Circles</span>
              </button>
              <span className="text-xs text-slate-500 font-mono">
                Independent Circle Gallery · {selectedCircle.dbFile || `circles/${selectedCircle.id}.db`}
              </span>
            </div>

            <CircleIndependentGallery
              circleId={selectedCircle.id}
              circleName={selectedCircle.name}
              onOpenAdmin={onOpenAdmin}
            />
          </div>
        ) : (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-emerald-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Select Any Business Circle ({circlesDirectory.length} Independent Galleries)
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Each Business Circle stores its own Photos, Videos, and Documents independently in its dedicated circle database.
                </p>
              </div>
              <label className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={circleSearch}
                  onChange={(e) => setCircleSearch(e.target.value)}
                  placeholder="Find Business Circle..."
                  className="w-full min-h-[40px] pl-9 pr-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCirclesDirectory.map((circle, idx) => {
                const counts = circle.counts || { photos: 0, videos: 0, documents: 0, total: 0 };
                return (
                  <button
                    key={circle.id}
                    type="button"
                    onClick={() => setSelectedCircle(circle)}
                    className="text-left bg-white hover:bg-emerald-50/50 rounded-2xl border border-emerald-200 hover:border-[#065f46] p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4 group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#065f46]">
                          CIRCLE #{String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500 truncate">
                          {circle.dbFile || `circles/${circle.id}.db`}
                        </span>
                      </div>
                      <h3 className="text-sm font-black text-slate-900 group-hover:text-[#064e3b] leading-snug">
                        {circle.name}
                      </h3>
                    </div>

                    <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
                        <div className="rounded-lg bg-slate-50 border border-slate-200 py-1.5 px-2">
                          <div className="font-mono font-black text-slate-900">{counts.photos}</div>
                          <div className="text-slate-500 text-[10px]">Photos</div>
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 py-1.5 px-2">
                          <div className="font-mono font-black text-slate-900">{counts.videos}</div>
                          <div className="text-slate-500 text-[10px]">Videos</div>
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 py-1.5 px-2">
                          <div className="font-mono font-black text-slate-900">{counts.documents}</div>
                          <div className="text-slate-500 text-[10px]">Docs</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs font-bold text-[#064e3b] pt-1 border-t border-slate-100">
                        <span>Open Circle Gallery</span>
                        <ArrowRight className="w-4 h-4 text-[#b45309] group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )
      ) : (
        <>
          {/* Search & Filter Toolbar (Title, Category, Date) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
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
                  placeholder="Search by title, category, or location..."
                  className="w-full min-h-[42px] pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:border-[#065f46]"
                />
              </label>

              <label className="md:col-span-3 relative block">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={dateFilter}
                  onChange={(e) => {
                    setDateFilter(e.target.value);
                    setVisibleLimit(PAGE_SIZE);
                  }}
                  placeholder="Filter by month/year (e.g. 2026)"
                  className="w-full min-h-[42px] pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:border-[#065f46]"
                />
              </label>

              <div className="md:col-span-3 flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#064e3b] font-semibold">
                <span>Showing</span>
                <span className="font-mono font-black">
                  {pagedItems.length} / {filteredItems.length}
                </span>
              </div>
            </div>

            {/* Category Filters */}
            {availableCategories.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat);
                      setVisibleLimit(PAGE_SIZE);
                    }}
                    className={`min-h-[34px] px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      activeCategory === cat
                        ? 'bg-[#fbbf24] text-[#022c22] font-black shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Results Area */}
          {loadingPublic && currentItems.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              Loading approved public media...
            </div>
          ) : pagedItems.length === 0 ? (
            <div className="bg-white rounded-2xl border border-emerald-200 p-8 text-center max-w-2xl mx-auto space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
                {activeSection === 'kota_documents' || activeSection === 'kect_documents' ? (
                  <FileText className="w-6 h-6" />
                ) : (
                  <ImageIcon className="w-6 h-6" />
                )}
              </div>
              <h3 className="text-base font-extrabold text-slate-900">No Matching Approved Items</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {activeSection === 'kota_documents' || activeSection === 'kect_documents'
                  ? 'No public approved PDF documents match your filter yet. Once approved and published by the Super Main Admin, documents will appear here.'
                  : 'No items match the current search or category filters. Clear filters to view all published items in this section.'}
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
                  Reset Gallery Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div
                className={`grid gap-5 ${
                  activeSection === 'kota_videos' || activeSection === 'kect_videos'
                    ? 'grid-cols-1 md:grid-cols-2'
                    : activeSection === 'kota_documents' || activeSection === 'kect_documents'
                    ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                }`}
              >
                {pagedItems.map((item) => {
                  if (item.mediaKind === 'document') {
                    const viewHref = apiUrl(`/api/gallery/documents/${encodeURIComponent(item.id)}/download?mode=view`);
                    const downloadHref = apiUrl(`/api/gallery/documents/${encodeURIComponent(item.id)}/download`);
                    return (
                      <article
                        key={item.id}
                        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2.5">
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
                            {item.sectionKey === 'kect_documents' ? 'KECTINDIA · ' : 'KOTA GROUP · '}
                            {item.category}
                          </div>
                          <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                            {item.title}
                          </h3>
                          {item.description && (
                            <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                              {item.description}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 font-mono pt-1">
                            <span>{formatFileSize(item.fileSizeBytes)}</span>
                            {item.date && <span>· {item.date}</span>}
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
                        className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all cursor-pointer group"
                      >
                        <div className="w-full aspect-16/9 bg-slate-900 relative overflow-hidden">
                          <img
                            src={item.thumbnailUrl || FALLBACK_GALLERY_THUMB}
                            alt={item.title}
                            loading="lazy"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = FALLBACK_GALLERY_THUMB;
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
                          <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>
                          <div className="text-[11px] text-slate-500 font-mono pt-1">
                            {item.date || '2026'} {item.location ? `· ${item.location}` : ''}
                          </div>
                        </div>
                      </article>
                    );
                  }

                  return (
                    <article
                      key={item.id}
                      onClick={() => setLightboxPhoto(item)}
                      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer group flex flex-col justify-between"
                    >
                      <div className="w-full aspect-4/3 bg-slate-900 relative overflow-hidden">
                        <img
                          src={item.mediaUrl || FALLBACK_GALLERY_THUMB}
                          alt={item.title}
                          loading="lazy"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = FALLBACK_GALLERY_THUMB;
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
                        {item.description && (
                          <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 gap-2">
                          <span className="flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-[#d97706] shrink-0" />
                            <span className="truncate">{item.location || 'India'}</span>
                          </span>
                          <span className="flex items-center gap-1 font-mono shrink-0" title="Uploaded / Display Date">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <span>{item.date || item.approvedAt?.slice(0, 10) || '2026'}</span>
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
                    className="min-h-[44px] px-6 py-2.5 rounded-xl bg-white hover:bg-slate-50 border-2 border-[#064e3b] text-[#064e3b] font-black text-xs shadow-xs cursor-pointer"
                  >
                    Load More ({filteredItems.length - pagedItems.length} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Read-Only Public Notice + Super Main Admin Access */}
      <div className="bg-[#064e3b] border border-emerald-700 rounded-2xl p-4 sm:p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#fbbf24] shrink-0 mt-0.5" />
          <p className="text-[#ecfdf5] leading-relaxed">
            <strong>Strict Governance &amp; Privacy:</strong> Public galleries display only Super Main Admin-approved public records. Every Business Circle maintains its own independent database and gallery categories. Private documents remain strictly confidential.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAdmin}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-[#022c22] hover:bg-emerald-950 text-[#fbbf24] border border-[#fbbf24]/50 font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center"
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Super Main Admin Control</span>
        </button>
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

          {photoSiblings.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevPhoto();
                }}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/10 hover:bg-[#fbbf24] text-white hover:text-slate-950 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextPhoto();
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
              src={lightboxPhoto.mediaUrl || FALLBACK_GALLERY_THUMB}
              alt={lightboxPhoto.title}
              className="max-h-[70vh] w-auto max-w-full object-contain rounded-xl shadow-2xl border border-white/20"
            />
            <div className="text-center text-white space-y-1 max-w-xl px-4">
              <div className="text-xs text-[#fbbf24] font-bold uppercase tracking-wider">
                {lightboxPhoto.category} · {lightboxPhoto.location} ·{' '}
                {lightboxPhoto.date || lightboxPhoto.approvedAt?.slice(0, 10) || '2026'}
              </div>
              <h3 className="text-base font-bold">{lightboxPhoto.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{lightboxPhoto.description}</p>
            </div>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideoModal && (() => {
        const resolved = resolveVideoModalSource(activeVideoModal.mediaUrl);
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
                      src={activeVideoModal.thumbnailUrl || FALLBACK_GALLERY_THUMB}
                      alt={activeVideoModal.title}
                      className="w-full h-full object-cover opacity-35"
                    />
                    <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center text-center p-6 space-y-2">
                      <ShieldCheck className="w-9 h-9 text-[#fbbf24]" />
                      <div className="text-xs font-black uppercase tracking-wider text-[#fbbf24]">
                        Documentary Showcase · {activeVideoModal.category} ({activeVideoModal.duration})
                      </div>
                      <p className="text-xs sm:text-sm text-slate-200 max-w-md leading-relaxed">
                        {activeVideoModal.description}
                      </p>
                      <span className="text-[11px] text-amber-200/90">
                        Stream pending verified video release upload by Super Main Admin.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <p className="text-xs text-slate-300">{activeVideoModal.description}</p>
            </div>
          </div>
        );
      })()}

      {/* Embedded Public PDF Document Viewer Modal */}
      {activePdfModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-2xl w-full max-w-4xl h-[86vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-4 py-3 bg-[#022c22] text-white flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold truncate">{activePdfModal.title}</h3>
                <p className="text-[11px] text-amber-200 truncate">
                  {activePdfModal.category} · {formatFileSize(activePdfModal.fileSizeBytes)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={apiUrl(`/api/gallery/documents/${encodeURIComponent(activePdfModal.id)}/download`)}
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
                src={apiUrl(`/api/gallery/documents/${encodeURIComponent(activePdfModal.id)}/download?mode=view`)}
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
