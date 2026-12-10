import React, { useEffect, useMemo, useState } from 'react';
import {
  Image as ImageIcon,
  Video,
  FileText,
  Play,
  Maximize2,
  X,
  Plus,
  Trash2,
  Upload,
  Lock,
  ShieldCheck,
  Search,
  Calendar,
  CheckCircle2,
  Eye,
  ExternalLink,
  Download
} from 'lucide-react';
import { useKect } from './KectContext';
import { useApp } from '../../context/AppContext';
import { KectGalleryVideo } from '../../data/kectInitialData';
import { apiUrl } from '../../utils/apiConfig';
import { readJsonResponse, tryReadJsonResponse } from '../../utils/safeJson';
import { validateClientImageFile, formatGalleryUploadDate } from '../../utils/imageValidation';

const PAGE_SIZE = 6;
const FALLBACK_KECT_THUMB = '/assets/kect/kect-emblem.png';

interface PersistedKectMedia {
  id: string;
  sectionKey: 'kect_photos' | 'kect_videos' | 'kect_documents';
  title: string;
  category: string;
  location: string;
  displayDate: string;
  duration: string;
  description: string;
  mediaUrl: string;
  thumbnailUrl: string;
  fileName: string;
  fileSizeBytes: number;
  approvalStatus: string;
  createdAt?: string;
}

function resolveKectVideoSource(rawUrl: string): {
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
    // Fallback below
  }
  return { mode: 'native', src: clean };
}

function formatPdfSize(bytes: number): string {
  if (!bytes || bytes <= 0) return 'PDF Document';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB PDF`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB PDF`;
}

export const KectGalleryView: React.FC = () => {
  const { photos, videos, deleteGalleryPhoto, adminSession, isMainAdminVerified } =
    useKect();
  const { mainAdminServerToken } = useApp();
  const canManageGallery = Boolean(
    adminSession && adminSession.role === 'main_admin' && isMainAdminVerified
  );

  const [subTab, setSubTab] = useState<'photos' | 'videos' | 'documents'>('photos');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_SIZE);

  const [lightboxPhoto, setLightboxPhoto] = useState<{
    id: string;
    title: string;
    category: string;
    location: string;
    date: string;
    createdAt?: string;
    caption: string;
    image: string;
  } | null>(null);
  const [activeVideoModal, setActiveVideoModal] = useState<KectGalleryVideo | null>(null);
  const [activePdfModal, setActivePdfModal] = useState<PersistedKectMedia | null>(null);

  const [cloudKectPhotos, setCloudKectPhotos] = useState<PersistedKectMedia[]>([]);
  const [cloudKectVideos, setCloudKectVideos] = useState<PersistedKectMedia[]>([]);
  const [cloudKectDocuments, setCloudKectDocuments] = useState<PersistedKectMedia[]>([]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [photoSourceMode, setPhotoSourceMode] = useState<'file' | 'url'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedPhotoDataUrl, setSelectedPhotoDataUrl] = useState<string>('');
  const [confirmDeletePhotoId, setConfirmDeletePhotoId] = useState<string | null>(null);
  const [deletingPhotoId, setDeletingPhotoId] = useState<string | null>(null);
  const [cloudinaryStatus, setCloudinaryStatus] = useState<{
    cloudName: string;
    plan: string;
    readyForSignedUpload: boolean;
    missingEnvVars: string[];
    statusMessage: string;
  } | null>(null);

  const todayIsoDate = () => new Date().toISOString().slice(0, 10);
  const [newItem, setNewItem] = useState({
    title: '',
    category: 'Education',
    location: 'Visakhapatnam, AP',
    date: todayIsoDate(),
    duration: '',
    caption: '',
    mediaUrl: ''
  });

  const loadPersistedKectGallery = async () => {
    try {
      const resp = await fetch(apiUrl('/api/gallery/public'));
      if (!resp.ok) return;
      const body = await tryReadJsonResponse<any>(resp);
      const sec = body?.sections;
      if (sec) {
        if (Array.isArray(sec.kectPhotos)) setCloudKectPhotos(sec.kectPhotos);
        if (Array.isArray(sec.kectVideos)) setCloudKectVideos(sec.kectVideos);
        if (Array.isArray(sec.kectDocuments)) setCloudKectDocuments(sec.kectDocuments);
      }
    } catch {
      // Offline mode keeps local archive active
    }
  };

  useEffect(() => {
    void loadPersistedKectGallery();
  }, []);

  useEffect(() => {
    if (!canManageGallery || !showAddForm) return;
    const token = (mainAdminServerToken || adminSession?.token || '').trim();
    if (!token) return;
    let cancelled = false;
    fetch(apiUrl('/api/gallery/admin/cloudinary-status'), {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((r) => (r.ok ? tryReadJsonResponse<any>(r) : null))
      .then((data) => {
        if (!cancelled && data?.cloudName) {
          setCloudinaryStatus(data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [canManageGallery, showAddForm, mainAdminServerToken, adminSession?.token]);

  useEffect(() => {
    setActiveCategory('All');
    setVisibleLimit(PAGE_SIZE);
    setSelectedFile(null);
    setSelectedPhotoDataUrl('');
    setUploadError(null);
    setConfirmDeletePhotoId(null);
  }, [subTab]);

  useEffect(() => {
    if (!lightboxPhoto && !activeVideoModal && !activePdfModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhoto(null);
        setActiveVideoModal(null);
        setActivePdfModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPhoto, activeVideoModal, activePdfModal]);

  const combinedPhotos = useMemo(() => {
    const cloudMapped = cloudKectPhotos.map((p) => ({
      id: p.id,
      serverId: p.id,
      title: p.title,
      category: p.category || 'Education',
      location: p.location || 'India',
      date: p.displayDate || p.createdAt?.slice(0, 10) || '2026',
      createdAt: p.createdAt,
      caption: p.description || 'Official KECTINDIA verified photograph.',
      image: p.mediaUrl
    }));
    const localMapped = photos.map((p) => ({
      id: `local-${p.id}`,
      localId: p.id,
      title: p.title,
      category: p.category,
      location: p.location,
      date: p.date,
      createdAt: undefined,
      caption: p.caption,
      image: p.image
    }));
    return [...cloudMapped, ...localMapped];
  }, [cloudKectPhotos, photos]);

  const combinedVideos = useMemo(() => {
    const cloudMapped: Array<KectGalleryVideo & { serverId?: string }> = cloudKectVideos.map(
      (v, idx) => ({
        id: 10000 + idx,
        serverId: v.id,
        title: v.title,
        category: v.category || 'Documentary',
        duration: v.duration || 'Video',
        date: v.displayDate || '2026',
        thumbnail: v.thumbnailUrl || FALLBACK_KECT_THUMB,
        videoUrl: v.mediaUrl,
        description: v.description || ''
      })
    );
    return [...cloudMapped, ...videos];
  }, [cloudKectVideos, videos]);

  const categories = useMemo(() => {
    const base = new Set<string>([
      'All',
      'Education',
      'Healthcare',
      'Skills',
      'Welfare',
      'Livelihood',
      'Manufacturing',
      'Trust Charter & PDF'
    ]);
    if (subTab === 'photos') {
      combinedPhotos.forEach((p) => p.category && base.add(p.category));
    } else if (subTab === 'videos') {
      combinedVideos.forEach((v) => v.category && base.add(v.category));
    } else {
      cloudKectDocuments.forEach((d) => d.category && base.add(d.category));
    }
    return Array.from(base);
  }, [subTab, combinedPhotos, combinedVideos, cloudKectDocuments]);

  const filteredPhotos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const d = dateFilter.trim().toLowerCase();
    return combinedPhotos.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (d && !p.date.toLowerCase().includes(d)) return false;
      if (q) {
        const hay = `${p.title} ${p.category} ${p.date} ${p.location} ${p.caption}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [combinedPhotos, activeCategory, searchQuery, dateFilter]);

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const d = dateFilter.trim().toLowerCase();
    return combinedVideos.filter((v) => {
      if (activeCategory !== 'All' && v.category !== activeCategory) return false;
      if (d && !String(v.date || '').toLowerCase().includes(d)) return false;
      if (q) {
        const hay = `${v.title} ${v.category} ${v.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [combinedVideos, activeCategory, searchQuery, dateFilter]);

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const d = dateFilter.trim().toLowerCase();
    return cloudKectDocuments.filter((doc) => {
      if (activeCategory !== 'All' && doc.category !== activeCategory) return false;
      if (d && !String(doc.displayDate || '').toLowerCase().includes(d)) return false;
      if (q) {
        const hay = `${doc.title} ${doc.category} ${doc.location} ${doc.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cloudKectDocuments, activeCategory, searchQuery, dateFilter]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (subTab === 'photos') {
      const check = await validateClientImageFile(file);
      if (!check.ok) {
        setUploadError(check.error);
        setSelectedFile(null);
        setSelectedPhotoDataUrl('');
        e.target.value = '';
        return;
      }
      setUploadError(null);
      setSelectedFile(file);
      setPhotoSourceMode('file');
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (typeof ev.target?.result === 'string') {
          setSelectedPhotoDataUrl(ev.target.result);
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    if (file.size > 18 * 1024 * 1024) {
      setUploadError('Selected file exceeds 18 MB Cloudinary Free Plan upload limit.');
      setSelectedFile(null);
      e.target.value = '';
      return;
    }
    setUploadError(null);
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) {
        setNewItem((prev) => ({ ...prev, mediaUrl: ev.target!.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageGallery) {
      setUploadError('Unauthorized: Only verified Super Main Admin can add KECT Gallery items.');
      return;
    }

    const isPhotoTab = subTab === 'photos';
    if (!newItem.title.trim()) {
      setUploadError('Please provide a Title.');
      return;
    }

    if (isPhotoTab) {
      if (photoSourceMode === 'file') {
        if (!selectedFile || !selectedPhotoDataUrl) {
          setUploadError('Please choose a valid JPEG, PNG, or WEBP photograph to upload.');
          return;
        }
      } else {
        const cleanUrl = newItem.mediaUrl.trim();
        if (!cleanUrl || (!cleanUrl.startsWith('https://') && !cleanUrl.startsWith('/assets/'))) {
          setUploadError('Please provide a valid public HTTPS image URL.');
          return;
        }
        if (/\.svg(\?|#|$)/i.test(cleanUrl)) {
          setUploadError('SVG URLs are blocked for photo uploads. Use JPEG, PNG, or WEBP.');
          return;
        }
      }
    } else if (!newItem.mediaUrl.trim()) {
      setUploadError('Please provide a URL or uploaded file.');
      return;
    }

    setUploadError(null);
    setUploadSuccess(null);
    setUploadBusy(true);

    try {
      const serverToken = (mainAdminServerToken || adminSession?.token || '').trim();
      if (!serverToken) {
        throw new Error('Server-verified Super Main Admin session is required to persist KECTINDIA media.');
      }

      const targetSectionKey =
        subTab === 'videos'
          ? 'kect_videos'
          : subTab === 'documents'
          ? 'kect_documents'
          : 'kect_photos';

      const useFilePayload = isPhotoTab
        ? photoSourceMode === 'file'
        : newItem.mediaUrl.startsWith('data:');

      const resp = await fetch(apiUrl('/api/gallery/admin/items'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${serverToken}`
        },
        body: JSON.stringify({
          sectionKey: targetSectionKey,
          scope: 'kectindia',
          mediaKind: isPhotoTab ? 'photo' : subTab === 'videos' ? 'video' : 'document',
          title: newItem.title.trim(),
          category:
            newItem.category ||
            (subTab === 'documents'
              ? 'Trust Charter & PDF'
              : subTab === 'videos'
              ? 'Documentary'
              : 'Education'),
          location: newItem.location.trim() || 'India',
          displayDate: newItem.date.trim() || todayIsoDate(),
          duration: subTab === 'videos' ? newItem.duration.trim() : '',
          description: newItem.caption.trim() || 'Official KECTINDIA verified record.',
          fileDataUrl: useFilePayload
            ? isPhotoTab
              ? selectedPhotoDataUrl
              : newItem.mediaUrl.trim()
            : undefined,
          fileName: useFilePayload ? selectedFile?.name : undefined,
          mimeType: useFilePayload ? selectedFile?.type : undefined,
          mediaUrl: useFilePayload ? undefined : newItem.mediaUrl.trim(),
          approvalStatus: 'Approved',
          isPublished: true
        })
      });
      const body = await readJsonResponse(resp, 'Unable to save item to KECTINDIA database.');
      if (!resp.ok) {
        throw new Error(body.error || 'Unable to save item to KECTINDIA database.');
      }
      await loadPersistedKectGallery();

      setUploadSuccess(
        `Saved "${body.item?.title || newItem.title}" to KECTINDIA independent database (kect_india.db).`
      );
      setNewItem({
        title: '',
        category: subTab === 'documents' ? 'Trust Charter & PDF' : 'Education',
        location: 'Visakhapatnam, AP',
        date: todayIsoDate(),
        duration: '',
        caption: '',
        mediaUrl: ''
      });
      setSelectedFile(null);
      setSelectedPhotoDataUrl('');
      setShowAddForm(false);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to save KECT gallery item.');
    } finally {
      setUploadBusy(false);
    }
  };

  const handleDeletePhoto = async (item: { id: string; title: string; serverId?: string; localId?: number }) => {
    if (!canManageGallery) return;
    setUploadError(null);
    setUploadSuccess(null);

    if (item.serverId) {
      const serverToken = (mainAdminServerToken || adminSession?.token || '').trim();
      if (!serverToken) {
        setUploadError('Verified Super Main Admin session token is required to delete photos.');
        return;
      }
      setDeletingPhotoId(item.id);
      try {
        const resp = await fetch(
          apiUrl(`/api/gallery/admin/items/${encodeURIComponent(item.serverId)}`),
          {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${serverToken}` }
          }
        );
        const body = await readJsonResponse(resp, 'Failed to delete KECTINDIA photo.');
        if (!resp.ok) {
          throw new Error(body.error || 'Failed to delete KECTINDIA photo.');
        }
        setConfirmDeletePhotoId(null);
        setUploadSuccess(`Deleted "${item.title}" from KECTINDIA gallery.`);
        await loadPersistedKectGallery();
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Could not delete KECTINDIA photo.');
      } finally {
        setDeletingPhotoId(null);
      }
      return;
    }

    if (typeof item.localId === 'number') {
      deleteGalleryPhoto(item.localId);
      setConfirmDeletePhotoId(null);
    }
  };

  const handleDeleteServerItem = async (serverId?: string) => {
    if (!canManageGallery || !serverId) return;
    const serverToken = (mainAdminServerToken || adminSession?.token || '').trim();
    if (!serverToken) return;
    await fetch(apiUrl(`/api/gallery/admin/items/${encodeURIComponent(serverId)}`), {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${serverToken}` }
    });
    await loadPersistedKectGallery();
  };

  const pagedPhotos = filteredPhotos.slice(0, visibleLimit);
  const pagedVideos = filteredVideos.slice(0, visibleLimit);
  const pagedDocuments = filteredDocuments.slice(0, visibleLimit);

  return (
    <div className="space-y-5 pb-20 text-[#fdf6ec]">
      {/* Title */}
      <div className="text-center space-y-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-[#fde047] bg-[#3d2318] px-3 py-1 rounded-md border border-[#ca8a04]/40">
          KECTINDIA Isolated Visual &amp; Document Archives
        </span>
        <h1 className="text-xl sm:text-2xl font-black text-white font-display">
          KECTINDIA Photo, Video &amp; Documents Gallery
        </h1>
        <p className="text-xs text-amber-200/90 max-w-xl mx-auto">
          Approved Trust photographs, documentary coverage, and official KECTINDIA PDFs stored independently in Database 01 (kect_india.db).
        </p>
      </div>

      {/* Subtabs + Upload */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center justify-center gap-1.5 p-1 bg-[#361e14] rounded-xl border border-[#ca8a04]/30 w-full max-w-md">
          <button
            type="button"
            onClick={() => setSubTab('photos')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              subTab === 'photos'
                ? 'bg-[#fde047] text-[#2b1810] shadow-sm font-black'
                : 'text-amber-200 hover:text-white'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>PHOTOS ({combinedPhotos.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('videos')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              subTab === 'videos'
                ? 'bg-[#fde047] text-[#2b1810] shadow-sm font-black'
                : 'text-amber-200 hover:text-white'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>VIDEOS ({combinedVideos.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('documents')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              subTab === 'documents'
                ? 'bg-[#fde047] text-[#2b1810] shadow-sm font-black'
                : 'text-amber-200 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>DOCS ({cloudKectDocuments.length})</span>
          </button>
        </div>

        {canManageGallery && (
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-3.5 py-2 bg-[#fde047] hover:bg-amber-300 text-[#2b1810] font-black text-xs rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>
              {showAddForm
                ? 'Cancel Upload'
                : subTab === 'videos'
                ? 'Add KECT Video'
                : subTab === 'documents'
                ? 'Add KECT Document'
                : 'Add KECT Photo'}
            </span>
          </button>
        )}
      </div>

      {!canManageGallery && (
        <div className="bg-[#361e14]/90 border border-[#ca8a04]/40 rounded-xl px-4 py-2.5 text-[11px] text-amber-100 flex items-center justify-center gap-2 max-w-2xl mx-auto">
          <Lock className="w-3.5 h-3.5 text-[#fde047] shrink-0" />
          <span>View-Only Access: Only the Super Main Admin can upload, approve, edit, or delete KECTINDIA Gallery &amp; Documents content.</span>
        </div>
      )}

      {/* Search & Date Filter */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-3xl mx-auto">
        <label className="sm:col-span-2 relative block">
          <Search className="w-4 h-4 text-amber-300/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleLimit(PAGE_SIZE);
            }}
            placeholder={`Search KECT ${subTab} by title or category...`}
            className="w-full min-h-[40px] pl-9 pr-3 py-1.5 bg-[#361e14] border border-[#ca8a04]/40 rounded-xl text-xs text-amber-50 placeholder:text-amber-200/50"
          />
        </label>
        <label className="relative block">
          <Calendar className="w-4 h-4 text-amber-300/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setVisibleLimit(PAGE_SIZE);
            }}
            placeholder="Filter year / date"
            className="w-full min-h-[40px] pl-9 pr-3 py-1.5 bg-[#361e14] border border-[#ca8a04]/40 rounded-xl text-xs text-amber-50 placeholder:text-amber-200/50"
          />
        </label>
      </div>

      {/* Category Filter Chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar justify-start sm:justify-center">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setActiveCategory(cat);
              setVisibleLimit(PAGE_SIZE);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeCategory === cat
                ? 'bg-[#ca8a04] text-white shadow-xs'
                : 'bg-[#361e14] text-amber-200 hover:bg-[#4a2b1d]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {uploadSuccess && (
        <div className="bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 rounded-xl px-4 py-2.5 text-xs flex items-center justify-between gap-2 max-w-2xl mx-auto">
          <span>{uploadSuccess}</span>
          <button
            type="button"
            onClick={() => setUploadSuccess(null)}
            className="text-emerald-300 hover:text-white font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {uploadError && !showAddForm && (
        <div className="bg-red-950/70 border border-red-500/50 text-red-200 rounded-xl px-4 py-2.5 text-xs flex items-center justify-between gap-2 max-w-2xl mx-auto">
          <span>{uploadError}</span>
          <button
            type="button"
            onClick={() => setUploadError(null)}
            className="text-red-300 hover:text-white font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {canManageGallery && showAddForm && (
        <form onSubmit={handleSaveItem} className="bg-[#361e14] border border-[#ca8a04]/50 rounded-2xl p-4 sm:p-5 space-y-3 max-w-2xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-black text-[#fde047] uppercase tracking-wider">
              Upload {subTab === 'videos' ? 'Video' : subTab === 'documents' ? 'PDF Document' : 'Photograph'} to KECT Isolated Archive (kect_india.db)
            </h3>
            {cloudinaryStatus && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/40 border border-amber-700/50 text-amber-200">
                Cloudinary: {cloudinaryStatus.cloudName} ({cloudinaryStatus.plan})
              </span>
            )}
          </div>
          {uploadError && (
            <div className="text-xs text-red-300 bg-red-950/60 border border-red-500/40 px-3 py-2 rounded-lg">
              {uploadError}
            </div>
          )}
          {subTab === 'photos' && cloudinaryStatus && !cloudinaryStatus.readyForSignedUpload && photoSourceMode === 'file' && (
            <div className="text-[11px] text-amber-100 bg-amber-950/60 border border-amber-500/40 px-3 py-2 rounded-lg flex flex-wrap items-center justify-between gap-2">
              <span>
                Signed Cloudinary file uploads to <strong>{cloudinaryStatus.cloudName}</strong> await server environment keys ({cloudinaryStatus.missingEnvVars.join(' & ')}). You may also register a public HTTPS photo URL.
              </span>
              <button
                type="button"
                onClick={() => setPhotoSourceMode('url')}
                className="px-2.5 py-1 rounded bg-[#fde047] text-[#2b1810] font-black cursor-pointer shrink-0"
              >
                Use HTTPS URL
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-amber-200 font-bold mb-1">Title *</label>
              <input
                type="text"
                required
                value={newItem.title}
                onChange={(e) => setNewItem((prev) => ({ ...prev, title: e.target.value }))}
                placeholder={subTab === 'documents' ? 'e.g. KECT Annual Trust Report PDF' : 'Photo Title'}
                className="w-full px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
              />
            </div>
            <div>
              <label className="block text-amber-200 font-bold mb-1">Category</label>
              <select
                value={newItem.category}
                onChange={(e) => setNewItem((prev) => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
              >
                {categories
                  .filter((c) => c !== 'All')
                  .map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-amber-200 font-bold mb-1">
                {subTab === 'videos' ? 'Duration (Optional)' : 'Location'}
              </label>
              {subTab === 'videos' ? (
                <input
                  type="text"
                  value={newItem.duration}
                  onChange={(e) => setNewItem((prev) => ({ ...prev, duration: e.target.value }))}
                  placeholder="e.g. 05:20"
                  className="w-full px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                />
              ) : (
                <input
                  type="text"
                  value={newItem.location}
                  onChange={(e) => setNewItem((prev) => ({ ...prev, location: e.target.value }))}
                  className="w-full px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                />
              )}
            </div>
            <div>
              <label className="block text-amber-200 font-bold mb-1">
                {subTab === 'photos' ? 'Upload / Event Date *' : 'Date / Year'}
              </label>
              <input
                type={subTab === 'photos' ? 'date' : 'text'}
                value={newItem.date}
                onChange={(e) => setNewItem((prev) => ({ ...prev, date: e.target.value }))}
                className="w-full px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
              />
            </div>

            {subTab === 'photos' ? (
              <div className="sm:col-span-2 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-amber-200 font-bold">Photo Source (JPEG / PNG / WEBP · Max 18 MB) *</label>
                  <div className="inline-flex gap-1 bg-black/40 p-1 rounded-lg border border-amber-900/50">
                    <button
                      type="button"
                      onClick={() => setPhotoSourceMode('file')}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                        photoSourceMode === 'file' ? 'bg-[#fde047] text-[#2b1810]' : 'text-amber-200'
                      }`}
                    >
                      Upload Image File
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoSourceMode('url')}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                        photoSourceMode === 'url' ? 'bg-[#fde047] text-[#2b1810]' : 'text-amber-200'
                      }`}
                    >
                      HTTPS Photo URL
                    </button>
                  </div>
                </div>

                {photoSourceMode === 'file' ? (
                  <label className="min-h-[46px] px-3.5 py-2.5 bg-black/45 border-2 border-dashed border-amber-500/45 hover:border-[#fde047] text-amber-100 rounded-xl flex items-center justify-between gap-2 cursor-pointer">
                    <span className="truncate">
                      {selectedFile
                        ? `${selectedFile.name} (${Math.max(1, Math.round(selectedFile.size / 1024))} KB)`
                        : 'Select JPEG, PNG, or WEBP photograph from device...'}
                    </span>
                    <Upload className="w-4 h-4 text-[#fde047] shrink-0" />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                ) : (
                  <input
                    type="url"
                    value={newItem.mediaUrl}
                    onChange={(e) => setNewItem((prev) => ({ ...prev, mediaUrl: e.target.value }))}
                    placeholder="https://res.cloudinary.com/fk1xrlm7/image/upload/... or /assets/..."
                    className="w-full px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                  />
                )}

                {((photoSourceMode === 'file' && selectedPhotoDataUrl) ||
                  (photoSourceMode === 'url' &&
                    (newItem.mediaUrl.startsWith('https://') || newItem.mediaUrl.startsWith('/assets/')))) && (
                  <div className="p-2.5 bg-black/45 border border-amber-500/40 rounded-xl flex items-center gap-3">
                    <img
                      src={photoSourceMode === 'file' ? selectedPhotoDataUrl : newItem.mediaUrl}
                      alt="Upload Preview"
                      className="w-20 h-16 object-cover rounded-lg border border-amber-400/50 shrink-0 bg-slate-950"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_KECT_THUMB;
                      }}
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-[11px] font-bold text-[#fde047]">Live Photo Preview Ready</div>
                      <div className="text-[10px] text-amber-200/80 truncate">
                        {photoSourceMode === 'file'
                          ? `${selectedFile?.name} · ${selectedFile?.type || 'image'}`
                          : newItem.mediaUrl}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        setSelectedPhotoDataUrl('');
                        setNewItem((prev) => ({ ...prev, mediaUrl: '' }));
                      }}
                      className="px-2.5 py-1 rounded-lg bg-red-950/70 hover:bg-red-900 text-red-200 text-[10px] font-bold cursor-pointer shrink-0"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="sm:col-span-2">
                <label className="block text-amber-200 font-bold mb-1">
                  {subTab === 'videos'
                    ? 'Video HTTPS / YouTube URL or Choose Video File *'
                    : 'PDF HTTPS URL or Choose PDF File *'}
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newItem.mediaUrl}
                    onChange={(e) => setNewItem((prev) => ({ ...prev, mediaUrl: e.target.value }))}
                    placeholder="Paste HTTPS URL or upload file..."
                    className="flex-1 px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
                  />
                  <label className="px-3 py-2 bg-black/50 border border-amber-500/40 text-amber-200 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer hover:bg-white/5 shrink-0">
                    <Upload className="w-4 h-4 text-amber-400" />
                    <span>{selectedFile ? selectedFile.name.slice(0, 18) : 'Choose File'}</span>
                    <input
                      type="file"
                      accept={
                        subTab === 'videos'
                          ? 'video/mp4,video/webm,video/quicktime'
                          : 'application/pdf,.pdf'
                      }
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block text-amber-200 font-bold mb-1">Description / Caption</label>
              <input
                type="text"
                value={newItem.caption}
                onChange={(e) => setNewItem((prev) => ({ ...prev, caption: e.target.value }))}
                placeholder="Brief KECTINDIA description..."
                className="w-full px-3 py-2 bg-black/40 border border-amber-900/50 rounded-lg text-amber-100"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={uploadBusy}
            className="w-full py-2.5 bg-[#fde047] hover:bg-amber-300 text-[#2b1810] font-black text-xs rounded-xl cursor-pointer disabled:opacity-60"
          >
            {uploadBusy ? 'Uploading & Validating...' : 'Upload & Publish to KECTINDIA Database (kect_india.db)'}
          </button>
        </form>
      )}

      {/* PHOTOS GRID */}
      {subTab === 'photos' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pagedPhotos.map((photo) => {
              const formattedDate = formatGalleryUploadDate(photo.date || photo.createdAt?.slice(0, 10));
              const isConfirming = confirmDeletePhotoId === photo.id;
              return (
                <div
                  key={photo.id}
                  onClick={() => setLightboxPhoto(photo)}
                  className="bg-[#361e14] rounded-xl overflow-hidden border border-[#ca8a04]/40 shadow-sm hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="relative aspect-4/3 bg-slate-950 overflow-hidden">
                    <img
                      src={photo.image || FALLBACK_KECT_THUMB}
                      alt={photo.title}
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_KECT_THUMB;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="p-2 bg-[#fde047] text-[#2b1810] rounded-full shadow-lg">
                        <Maximize2 className="w-4 h-4" />
                      </div>
                    </div>
                    {canManageGallery && (
                      <div
                        className="absolute top-2 right-2 z-10 flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isConfirming ? (
                          <>
                            <button
                              type="button"
                              disabled={deletingPhotoId === photo.id}
                              onClick={() => void handleDeletePhoto(photo)}
                              className="px-2 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[10px] font-black cursor-pointer shadow"
                            >
                              {deletingPhotoId === photo.id ? '...' : 'Confirm Delete'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePhotoId(null)}
                              className="px-2 py-1 rounded-lg bg-black/80 text-amber-100 text-[10px] font-bold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePhotoId(photo.id)}
                            title="Delete Photo (Super Main Admin Only)"
                            className="p-1.5 rounded-lg bg-black/80 text-amber-200 hover:text-red-400 border border-amber-500/40 cursor-pointer shadow"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="p-3 space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-[#fde047] uppercase">{photo.category}</span>
                      <span className="inline-flex items-center gap-0.5 text-emerald-300 font-bold">
                        <CheckCircle2 className="w-3 h-3" /> Approved
                      </span>
                    </div>
                    <h4 className="font-extrabold text-xs text-white line-clamp-1 group-hover:text-[#fde047] transition-colors">
                      {photo.title}
                    </h4>
                    {photo.caption && (
                      <p className="text-[11px] text-amber-100/75 line-clamp-2 leading-snug">
                        {photo.caption}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-[10px] text-amber-200/75 font-mono pt-0.5">
                      <span className="font-sans truncate">{photo.location}</span>
                      <span>{formattedDate}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredPhotos.length > pagedPhotos.length && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                className="px-5 py-2 rounded-xl bg-[#361e14] border border-[#fde047]/60 text-[#fde047] font-bold text-xs cursor-pointer"
              >
                Load More Photos ({filteredPhotos.length - pagedPhotos.length} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {/* VIDEOS GRID */}
      {subTab === 'videos' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pagedVideos.map((vid) => (
              <div
                key={(vid as any).serverId || vid.id}
                onClick={() => setActiveVideoModal(vid)}
                className="bg-[#361e14] rounded-xl overflow-hidden border border-[#ca8a04]/40 shadow-sm hover:shadow-lg transition-all cursor-pointer group relative"
              >
                <div className="relative aspect-16/9 bg-slate-950 overflow-hidden">
                  <img
                    src={vid.thumbnail || FALLBACK_KECT_THUMB}
                    alt={vid.title}
                    loading="lazy"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FALLBACK_KECT_THUMB;
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-[#fde047] text-[#2b1810] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 fill-[#2b1810] ml-0.5" />
                    </div>
                  </div>
                  {canManageGallery && (vid as any).serverId && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDeleteServerItem((vid as any).serverId);
                      }}
                      title="Delete Video (Super Main Admin Only)"
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/75 text-amber-200 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-mono px-1.5 py-0.5 rounded">
                    {vid.duration}
                  </span>
                </div>
                <div className="p-3 space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-[#fde047] uppercase">{vid.category}</span>
                    <span className="inline-flex items-center gap-0.5 text-emerald-300 font-bold">
                      <CheckCircle2 className="w-3 h-3" /> Approved
                    </span>
                  </div>
                  <h4 className="font-extrabold text-xs text-white group-hover:text-[#fde047] line-clamp-1">
                    {vid.title}
                  </h4>
                  <p className="text-[11px] text-amber-100/75 line-clamp-2">{vid.description}</p>
                </div>
              </div>
            ))}
          </div>

          {filteredVideos.length > pagedVideos.length && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                className="px-5 py-2 rounded-xl bg-[#361e14] border border-[#fde047]/60 text-[#fde047] font-bold text-xs cursor-pointer"
              >
                Load More Videos ({filteredVideos.length - pagedVideos.length} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {/* KECTINDIA DOCUMENTS GRID */}
      {subTab === 'documents' && (
        <div className="space-y-4">
          {pagedDocuments.length === 0 ? (
            <div className="bg-[#361e14] border border-[#ca8a04]/40 rounded-2xl p-8 text-center space-y-2 max-w-xl mx-auto">
              <FileText className="w-9 h-9 text-[#fde047] mx-auto" />
              <h3 className="text-sm font-black text-white">No Approved KECTINDIA Public Documents Yet</h3>
              <p className="text-xs text-amber-100/80 leading-relaxed">
                Official Trust reports, welfare circulars, and public brochures approved for KECTINDIA by the Super Main Admin will appear here. Private documents remain strictly confidential.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {pagedDocuments.map((doc) => {
                const viewHref = apiUrl(`/api/gallery/documents/${encodeURIComponent(doc.id)}/download?mode=view`);
                const downloadHref = apiUrl(`/api/gallery/documents/${encodeURIComponent(doc.id)}/download`);
                return (
                  <article
                    key={doc.id}
                    className="bg-[#361e14] rounded-xl border border-[#ca8a04]/40 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-10 h-10 rounded-lg bg-[#2b1810] border border-[#ca8a04]/50 text-[#fde047] flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-300 font-bold">
                            <CheckCircle2 className="w-3 h-3" /> Approved
                          </span>
                          {canManageGallery && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteServerItem(doc.id)}
                              title="Delete Document (Super Main Admin Only)"
                              className="p-1 rounded bg-black/40 text-amber-200 hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="text-[10px] font-bold uppercase text-[#fde047]">{doc.category}</div>
                      <h4 className="font-extrabold text-xs text-white leading-snug">{doc.title}</h4>
                      {doc.description && (
                        <p className="text-[11px] text-amber-100/80 line-clamp-2">{doc.description}</p>
                      )}
                      <div className="text-[10px] font-mono text-amber-200/75">
                        {formatPdfSize(doc.fileSizeBytes)} {doc.displayDate ? `· ${doc.displayDate}` : ''}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[#ca8a04]/25">
                      <button
                        type="button"
                        onClick={() => setActivePdfModal(doc)}
                        className="min-h-[36px] px-2 py-1.5 rounded-lg bg-[#fde047] text-[#2b1810] font-black text-[11px] inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                      <a
                        href={viewHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[36px] px-2 py-1.5 rounded-lg bg-[#4a2b1d] text-amber-100 font-bold text-[11px] inline-flex items-center justify-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open</span>
                      </a>
                      <a
                        href={downloadHref}
                        download={doc.fileName || `${doc.title}.pdf`}
                        className="min-h-[36px] px-2 py-1.5 rounded-lg bg-[#065f46] text-white font-bold text-[11px] inline-flex items-center justify-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {filteredDocuments.length > pagedDocuments.length && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                className="px-5 py-2 rounded-xl bg-[#361e14] border border-[#fde047]/60 text-[#fde047] font-bold text-xs cursor-pointer"
              >
                Load More Documents ({filteredDocuments.length - pagedDocuments.length} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxPhoto(null)}
            className="absolute top-4 right-4 text-white hover:text-[#fde047] p-2 z-50 cursor-pointer"
          >
            <X className="w-7 h-7" />
          </button>
          <div
            className="max-w-3xl max-h-[85vh] flex flex-col items-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxPhoto.image || FALLBACK_KECT_THUMB}
              alt={lightboxPhoto.title}
              className="max-h-[65vh] w-auto max-w-full object-contain rounded-xl shadow-2xl border-2 border-[#ca8a04]"
            />
            <div className="text-center text-white space-y-1 max-w-md">
              <span className="text-xs text-[#fde047] font-bold uppercase">
                {lightboxPhoto.category} · {lightboxPhoto.location} ·{' '}
                {formatGalleryUploadDate(lightboxPhoto.date || lightboxPhoto.createdAt?.slice(0, 10))}
              </span>
              <h3 className="text-sm font-black">{lightboxPhoto.title}</h3>
              <p className="text-xs text-amber-100/80">{lightboxPhoto.caption}</p>
            </div>
          </div>
        </div>
      )}

      {/* Video Modal */}
      {activeVideoModal && (() => {
        const resolved = resolveKectVideoSource(activeVideoModal.videoUrl);
        return (
          <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-[#361e14] rounded-2xl max-w-2xl w-full p-4 space-y-3 border-2 border-[#fde047] shadow-2xl text-[#fdf6ec]">
              <div className="flex items-center justify-between pb-2 border-b border-[#ca8a04]/40">
                <h3 className="font-bold text-xs truncate">{activeVideoModal.title}</h3>
                <button
                  type="button"
                  onClick={() => setActiveVideoModal(null)}
                  className="w-7 h-7 rounded-lg bg-[#4a2b1d] text-amber-200 hover:text-white flex items-center justify-center font-bold text-xs cursor-pointer"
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
                    poster={activeVideoModal.thumbnail}
                    controls
                    playsInline
                    autoPlay
                    className="w-full h-full object-contain bg-black"
                  />
                ) : (
                  <div className="w-full h-full relative flex items-center justify-center">
                    <img
                      src={activeVideoModal.thumbnail}
                      alt={activeVideoModal.title}
                      className="w-full h-full object-cover opacity-35"
                    />
                    <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center text-center p-5 space-y-2">
                      <ShieldCheck className="w-8 h-8 text-[#fde047]" />
                      <div className="text-xs font-black text-[#fde047] uppercase tracking-wider">
                        Official KECT Documentary Showcase ({activeVideoModal.duration})
                      </div>
                      <p className="text-xs text-amber-100 max-w-md leading-relaxed">
                        {activeVideoModal.description}
                      </p>
                      <span className="text-[11px] text-amber-300/90">
                        Stream pending verified video release upload by Super Main Admin.
                      </span>
                    </div>
                  </div>
                )}
              </div>
              <p className="text-xs text-amber-100/80">{activeVideoModal.description}</p>
            </div>
          </div>
        );
      })()}

      {/* Embedded KECTINDIA PDF Modal */}
      {activePdfModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-2xl w-full max-w-4xl h-[86vh] flex flex-col overflow-hidden shadow-2xl border border-[#ca8a04]">
            <div className="px-4 py-3 bg-[#2b1810] text-white flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold truncate">{activePdfModal.title}</h3>
                <p className="text-[11px] text-[#fde047] truncate">
                  KECTINDIA · {activePdfModal.category} · {formatPdfSize(activePdfModal.fileSizeBytes)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={apiUrl(`/api/gallery/documents/${encodeURIComponent(activePdfModal.id)}/download`)}
                  download={activePdfModal.fileName || `${activePdfModal.title}.pdf`}
                  className="px-3 py-1.5 rounded-lg bg-[#fde047] text-[#2b1810] font-bold text-xs inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActivePdfModal(null)}
                  className="w-8 h-8 rounded-lg bg-[#4a2b1d] hover:bg-[#5c3624] text-white flex items-center justify-center cursor-pointer"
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
