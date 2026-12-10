import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  ClipboardList,
  Database,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  FolderPlus,
  Image as ImageIcon,
  Landmark,
  Layers,
  Lock,
  Play,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  Video,
  X,
  XCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiUrl } from '../../utils/apiConfig';
import { readJsonResponse, tryReadJsonResponse } from '../../utils/safeJson';
import { validateClientImageFile } from '../../utils/imageValidation';

interface AdminGalleryManagerProps {
  onFlash?: (msg: string) => void;
  overrideToken?: string | null;
  overrideRole?: string | null;
  overrideDisplayName?: string | null;
}

type GallerySection = 'photos' | 'videos' | 'documents';
type GallerySectionKey =
  | 'kota_photos'
  | 'kota_videos'
  | 'kota_documents'
  | 'kect_photos'
  | 'kect_videos'
  | 'kect_documents'
  | 'business_circles';
type GalleryApprovalStatus = 'Approved' | 'Pending Review' | 'Rejected';
type GalleryVisibility = 'public' | 'private';

type TargetSelection =
  | { kind: 'all' }
  | { kind: 'kota_group' }
  | { kind: 'kectindia' }
  | { kind: 'circle'; circleId: string };

interface CircleInventoryItem {
  id: string;
  name: string;
  shortTag?: string;
  isCore?: boolean;
  dbFile?: string;
  createdBy?: string;
  createdAt?: string;
  counts?: {
    photos: number;
    videos: number;
    documents: number;
    pendingReview: number;
    rejected: number;
    privateItems: number;
    total: number;
  };
}

interface CloudinaryStatus {
  cloudName: string;
  plan: string;
  uploadFolder: string;
  hasApiKey: boolean;
  hasApiSecret: boolean;
  readyForSignedUpload: boolean;
  missingEnvVars: string[];
  statusMessage: string;
}

interface AdminGalleryItem {
  id: string;
  section: GallerySection;
  sectionKey: GallerySectionKey;
  scope: 'kota_group' | 'kectindia' | 'business_circle';
  circleId: string;
  circleName: string;
  mediaKind: 'photo' | 'video' | 'document';
  title: string;
  category: string;
  description: string;
  location: string;
  displayDate: string;
  duration: string;
  storageProvider: 'cloudinary' | 'external_url';
  cloudinaryEnv: string;
  cloudinaryPublicId: string | null;
  cloudinaryResourceType: string | null;
  mediaUrl: string;
  thumbnailUrl: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  isPublished: boolean;
  approvalStatus: GalleryApprovalStatus;
  rejectionReason: string;
  reviewedBy: string;
  reviewedAt: string;
  visibility: GalleryVisibility;
  databaseOrigin: string;
  sortOrder: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface GalleryAuditEntry {
  id: string;
  item_id: string;
  scope: string;
  section_key: string;
  circle_id?: string;
  actor_name: string;
  actor_role: string;
  action: string;
  outcome: string;
  details: string;
  created_at: string;
}

const SECTION_DEFINITIONS: Array<{
  key: GallerySectionKey;
  label: string;
  shortLabel: string;
  dbLabel: string;
  defaultMediaKind: 'photo' | 'video' | 'document';
}> = [
  { key: 'kota_photos', label: 'KOTA GROUP Photo Gallery', shortLabel: 'KOTA Photos', dbLabel: 'kota_group_india.db', defaultMediaKind: 'photo' },
  { key: 'kota_videos', label: 'KOTA GROUP Video Gallery', shortLabel: 'KOTA Videos', dbLabel: 'kota_group_india.db', defaultMediaKind: 'video' },
  { key: 'kota_documents', label: 'KOTA GROUP Documents Gallery', shortLabel: 'KOTA Docs', dbLabel: 'kota_group_india.db', defaultMediaKind: 'document' },
  { key: 'kect_photos', label: 'KECTINDIA Photo Gallery', shortLabel: 'KECT Photos', dbLabel: 'kect_india.db', defaultMediaKind: 'photo' },
  { key: 'kect_videos', label: 'KECTINDIA Video Gallery', shortLabel: 'KECT Videos', dbLabel: 'kect_india.db', defaultMediaKind: 'video' },
  { key: 'kect_documents', label: 'KECTINDIA Documents Gallery', shortLabel: 'KECT Docs', dbLabel: 'kect_india.db', defaultMediaKind: 'document' },
  { key: 'business_circles', label: 'Business Circles Gallery', shortLabel: 'Business Circles', dbLabel: 'circles/<circleId>.db', defaultMediaKind: 'photo' }
];

const FALLBACK_CIRCLE_OPTIONS: CircleInventoryItem[] = [
  { id: 'arian_trade_agency', name: 'ARIAN TRADE AGENCY', shortTag: 'Arian Trade', dbFile: 'circles/arian_trade_agency.db', isCore: true },
  { id: 'siona_pharmacy', name: 'SIONA PHARMACY', shortTag: 'Siona Pharmacy', dbFile: 'circles/siona_pharmacy.db', isCore: true },
  { id: 'kota_technology', name: 'KOTA TECHNOLOGIES', shortTag: 'Kota Tech', dbFile: 'circles/kota_technology.db', isCore: true },
  { id: 'kota_fashion_design', name: 'KOTA FASHION DESIGNING', shortTag: 'Kota Fashion', dbFile: 'circles/kota_fashion_design.db', isCore: true },
  { id: 'kota_gems_and_jewellery', name: 'KOTA GEMS AND JEWELLERY', shortTag: 'Kota Gems', dbFile: 'circles/kota_gems_and_jewellery.db', isCore: true },
  { id: 'kota_leather_and_footwear', name: 'KOTA LEATHER AND FOOTWEAR', shortTag: 'Kota Leather', dbFile: 'circles/kota_leather_and_footwear.db', isCore: true },
  { id: 'kota_food_court', name: 'KOTA FOOD COURT', shortTag: 'Kota Food', dbFile: 'circles/kota_food_court.db', isCore: true },
  { id: 'kota_movie_creations', name: 'KOTA MOVIE CREATIONS', shortTag: 'Kota Movies', dbFile: 'circles/kota_movie_creations.db', isCore: true },
  { id: 'indians_power', name: 'INDIANS POWER', shortTag: 'Indians Power', dbFile: 'circles/indians_power.db', isCore: true },
  { id: 'brick_industries', name: 'KOTA BRICK INDUSTRIES', shortTag: 'Brick Industries', dbFile: 'circles/brick_industries.db', isCore: true },
  { id: 'kota_travel_agency', name: 'KOTA TRAVEL AGENCY', shortTag: 'Kota Travels', dbFile: 'circles/kota_travel_agency.db', isCore: true },
  { id: 'kota_courier_service', name: 'KOTA COURIER SERVICE', shortTag: 'Kota Courier', dbFile: 'circles/kota_courier_service.db', isCore: true },
  { id: 'kota_manpower_and_security', name: 'KOTA MANPOWER AND SECURITY SERVICES', shortTag: 'Kota Manpower', dbFile: 'circles/kota_manpower_and_security.db', isCore: true },
  { id: 'kota_construction_and_infra', name: 'KOTA CONSTRUCTION AND DEVELOPMENT INFRA', shortTag: 'Kota Infra', dbFile: 'circles/kota_construction_and_infra.db', isCore: true },
  { id: 'victoria_global_educational_society', name: 'VICTORIA GLOBAL EDUCATIONAL SOCIETY', shortTag: 'Victoria Global', dbFile: 'circles/victoria_global_educational_society.db', isCore: true },
  { id: 'kota_institute_of_health_and_medical_sciences', name: 'KOTA INSTITUTE OF HEALTH & MEDICAL RESEARCH', shortTag: 'Kota Medical', dbFile: 'circles/kota_institute_of_health_and_medical_sciences.db', isCore: true },
  { id: 'kota_manufacturing_units', name: 'KOTA MANUFACTURING UNITS', shortTag: 'Kota Mfg', dbFile: 'circles/kota_manufacturing_units.db', isCore: true },
  { id: 'kota_import_export_company', name: 'KOTA IMPORT & EXPORT COMPANY', shortTag: 'Kota Import & Export', dbFile: 'circles/kota_import_export_company.db', isCore: true },
  { id: 'nava_nidhi_multipurpose_ltd', name: 'NAVA NIDHI MULTIPURPOSE LIMITED', shortTag: 'Nava Nidhi', dbFile: 'circles/nava_nidhi_multipurpose_ltd.db', isCore: true }
];

const ADMIN_PAGE_SIZE = 10;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return 'External URL';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function resolveAdminVideoSource(rawUrl: string): { mode: 'embed' | 'native' | 'empty'; src: string } {
  const clean = String(rawUrl || '').trim();
  if (!clean) return { mode: 'empty', src: '' };
  try {
    const parsed = new URL(clean, window.location.origin);
    const host = parsed.hostname.toLowerCase();
    if (host.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/embed/')) {
        return { mode: 'embed', src: parsed.toString() };
      }
      const v = parsed.searchParams.get('v');
      if (v) {
        return { mode: 'embed', src: `https://www.youtube.com/embed/${encodeURIComponent(v)}?rel=0` };
      }
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      if (id) {
        return { mode: 'embed', src: `https://www.youtube.com/embed/${encodeURIComponent(id)}?rel=0` };
      }
    }
    if (host.includes('player.vimeo.com')) {
      return { mode: 'embed', src: parsed.toString() };
    }
  } catch {
    // Fallback to native player
  }
  return { mode: 'native', src: clean };
}

export const AdminGalleryManager: React.FC<AdminGalleryManagerProps> = ({
  onFlash,
  overrideToken,
  overrideRole,
  overrideDisplayName
}) => {
  const {
    mainAdminServerToken,
    mainAdminServerName,
    adminServerRole,
    setMainAdminServerSession
  } = useApp();

  const effectiveToken = overrideToken !== undefined ? overrideToken : mainAdminServerToken;
  const effectiveRole = overrideRole !== undefined ? overrideRole : adminServerRole;
  const effectiveDisplayName =
    overrideDisplayName !== undefined ? overrideDisplayName : mainAdminServerName;

  // Central Dashboard & Filter state
  const [cloudinaryStatus, setCloudinaryStatus] = useState<CloudinaryStatus | null>(null);
  const [circleInventory, setCircleInventory] = useState<CircleInventoryItem[]>(FALLBACK_CIRCLE_OPTIONS);
  const [circleDirectorySearch, setCircleDirectorySearch] = useState('');
  const [activeTarget, setActiveTarget] = useState<TargetSelection>({ kind: 'all' });

  const [items, setItems] = useState<AdminGalleryItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<GalleryAuditEntry[]>([]);
  const [showAuditLog, setShowAuditLog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [canManageFromServer, setCanManageFromServer] = useState<boolean>(true);
  const [sectionFilter, setSectionFilter] = useState<'all' | GallerySectionKey>('all');
  const [mediaFilter, setMediaFilter] = useState<'all' | GallerySection>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | GalleryApprovalStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [infoBanner, setInfoBanner] = useState<string | null>(null);

  // Register New Future Business Circle state (Super Main Admin ONLY)
  const [showNewCirclePanel, setShowNewCirclePanel] = useState(false);
  const [newFutureCircleName, setNewFutureCircleName] = useState('');
  const [newFutureCircleId, setNewFutureCircleId] = useState('');
  const [newFutureShortTag, setNewFutureShortTag] = useState('');
  const [creatingCircle, setCreatingCircle] = useState(false);

  // Upload / Add Form state (KOTA GROUP, KECTINDIA, and ALL 19+ Business Circles)
  const [newSectionKey, setNewSectionKey] = useState<GallerySectionKey>('kota_photos');
  const [newCircleMediaKind, setNewCircleMediaKind] = useState<'photo' | 'video' | 'document'>('photo');
  const [newCircleId, setNewCircleId] = useState<string>('siona_pharmacy');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Community Program');
  const [newLocation, setNewLocation] = useState('India');
  const [newDisplayDate, setNewDisplayDate] = useState(
    new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })
  );
  const [newDuration, setNewDuration] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [uploadSource, setUploadSource] = useState<'file' | 'url'>('file');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newThumbUrl, setNewThumbUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedPhotoPreviewUrl, setSelectedPhotoPreviewUrl] = useState<string>('');
  const [newVisibility, setNewVisibility] = useState<GalleryVisibility>('public');
  const [newApprovalStatus, setNewApprovalStatus] = useState<GalleryApprovalStatus>('Approved');
  const [submitting, setSubmitting] = useState(false);

  // Edit / Reject / Private PDF Preview modal states
  const [editingItem, setEditingItem] = useState<AdminGalleryItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editMediaUrl, setEditMediaUrl] = useState('');
  const [editThumbUrl, setEditThumbUrl] = useState('');
  const [editVisibility, setEditVisibility] = useState<GalleryVisibility>('public');
  const [editPublished, setEditPublished] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [rejectTarget, setRejectTarget] = useState<AdminGalleryItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [decisionBusyId, setDecisionBusyId] = useState<string | null>(null);

  const [previewDocTitle, setPreviewDocTitle] = useState<string | null>(null);
  const [previewDocBlobUrl, setPreviewDocBlobUrl] = useState<string | null>(null);
  const [previewMediaItem, setPreviewMediaItem] = useState<AdminGalleryItem | null>(null);

  const isAuthenticated = Boolean(effectiveToken);
  const isViewOnlyAdmin =
    isAuthenticated &&
    ((Boolean(effectiveRole) && effectiveRole !== 'main_admin') || !canManageFromServer);
  const isSuperMainAdmin = isAuthenticated && !isViewOnlyAdmin;

  const effectiveMediaKind: 'photo' | 'video' | 'document' =
    newSectionKey === 'business_circles'
      ? newCircleMediaKind
      : SECTION_DEFINITIONS.find((s) => s.key === newSectionKey)?.defaultMediaKind || 'photo';

  useEffect(() => {
    if (!selectedFile || effectiveMediaKind !== 'photo') {
      setSelectedPhotoPreviewUrl('');
      return;
    }
    const objUrl = URL.createObjectURL(selectedFile);
    setSelectedPhotoPreviewUrl(objUrl);
    return () => {
      URL.revokeObjectURL(objUrl);
    };
  }, [selectedFile, effectiveMediaKind]);

  const loadDashboardData = useCallback(async () => {
    if (!effectiveToken) return;
    setLoading(true);
    setErrorBanner(null);
    try {
      const params = new URLSearchParams();
      if (activeTarget.kind === 'kota_group') {
        params.set('scope', 'kota_group');
      } else if (activeTarget.kind === 'kectindia') {
        params.set('scope', 'kectindia');
      } else if (activeTarget.kind === 'circle') {
        params.set('scope', 'business_circle');
        params.set('circleId', activeTarget.circleId);
      }

      if (sectionFilter !== 'all') params.set('sectionKey', sectionFilter);
      if (mediaFilter !== 'all') params.set('section', mediaFilter);
      if (statusFilter !== 'all') params.set('approvalStatus', statusFilter);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());

      const auditParams = new URLSearchParams();
      if (activeTarget.kind === 'kota_group') auditParams.set('scope', 'kota_group');
      else if (activeTarget.kind === 'kectindia') auditParams.set('scope', 'kectindia');
      else if (activeTarget.kind === 'circle') {
        auditParams.set('scope', 'business_circle');
        auditParams.set('circleId', activeTarget.circleId);
      }

      const [itemsResp, circlesResp, auditResp] = await Promise.all([
        fetch(apiUrl(`/api/gallery/admin/items?${params.toString()}`), {
          headers: { Authorization: `Bearer ${effectiveToken}` }
        }),
        fetch(apiUrl('/api/gallery/admin/circles'), {
          headers: { Authorization: `Bearer ${effectiveToken}` }
        }),
        fetch(apiUrl(`/api/gallery/admin/audit-logs?${auditParams.toString()}`), {
          headers: { Authorization: `Bearer ${effectiveToken}` }
        })
      ]);

      const body = await readJsonResponse(itemsResp, 'Failed to load gallery records.');
      if (itemsResp.status === 401) {
        if (overrideToken === undefined) {
          setMainAdminServerSession(null);
        }
        throw new Error(body.error || 'Admin session expired. Please sign in again.');
      }
      if (!itemsResp.ok) {
        throw new Error(body.error || 'Failed to load gallery records.');
      }

      setCanManageFromServer(Boolean(body.canManage));
      const cStatus = body.cloudinaryStatus || null;
      setCloudinaryStatus(cStatus);
      if (cStatus && !cStatus.readyForSignedUpload && !selectedFile) {
        setUploadSource('url');
      }
      setItems(Array.isArray(body.items) ? body.items : []);
      setCurrentPage(1);

      if (circlesResp.ok) {
        const cBody = await tryReadJsonResponse<{ circles?: CircleInventoryItem[] }>(circlesResp);
        if (Array.isArray(cBody?.circles) && cBody.circles.length > 0) {
          setCircleInventory(cBody.circles);
        }
      } else if (Array.isArray(body.businessCircleOptions) && body.businessCircleOptions.length > 0) {
        setCircleInventory(body.businessCircleOptions);
      }

      if (auditResp.ok) {
        const auditBody = await tryReadJsonResponse<{ logs?: GalleryAuditEntry[] }>(auditResp);
        if (Array.isArray(auditBody?.logs)) {
          setAuditLogs(auditBody.logs);
        }
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to fetch gallery items.');
    } finally {
      setLoading(false);
    }
  }, [
    effectiveToken,
    overrideToken,
    activeTarget,
    sectionFilter,
    mediaFilter,
    statusFilter,
    searchQuery,
    setMainAdminServerSession
  ]);

  useEffect(() => {
    if (isAuthenticated) {
      void loadDashboardData();
    }
  }, [isAuthenticated, loadDashboardData]);

  useEffect(() => {
    return () => {
      if (previewDocBlobUrl) URL.revokeObjectURL(previewDocBlobUrl);
    };
  }, [previewDocBlobUrl]);

  useEffect(() => {
    if (!previewMediaItem && !previewDocBlobUrl && !editingItem && !rejectTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewMediaItem(null);
        if (previewDocBlobUrl) {
          URL.revokeObjectURL(previewDocBlobUrl);
          setPreviewDocBlobUrl(null);
          setPreviewDocTitle(null);
        }
        setEditingItem(null);
        setRejectTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewMediaItem, previewDocBlobUrl, editingItem, rejectTarget]);

  const handleSelectTarget = (target: TargetSelection) => {
    setActiveTarget(target);
    setSectionFilter('all');
    setMediaFilter('all');
    setCurrentPage(1);

    if (target.kind === 'circle') {
      setNewSectionKey('business_circles');
      setNewCircleId(target.circleId);
      setNewCategory('Circle Showcase');
    } else if (target.kind === 'kectindia') {
      if (!newSectionKey.startsWith('kect_')) {
        setNewSectionKey('kect_photos');
        setNewCategory('Education');
      }
    } else if (target.kind === 'kota_group') {
      if (!newSectionKey.startsWith('kota_')) {
        setNewSectionKey('kota_photos');
        setNewCategory('Community Program');
      }
    }
  };

  const handleRegisterFutureCircle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveToken || !isSuperMainAdmin) return;
    setErrorBanner(null);
    setInfoBanner(null);
    setCreatingCircle(true);
    try {
      const resp = await fetch(apiUrl('/api/gallery/admin/circles'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${effectiveToken}`
        },
        body: JSON.stringify({
          circleName: newFutureCircleName.trim(),
          circleId: newFutureCircleId.trim() || undefined,
          shortTag: newFutureShortTag.trim() || undefined
        })
      });
      const body = await readJsonResponse(resp, 'Could not provision Business Circle gallery.');
      if (!resp.ok) {
        throw new Error(body.error || 'Could not provision Business Circle gallery.');
      }

      const createdCircle: CircleInventoryItem | undefined = body.circle;
      const msg = `${body.created ? 'Provisioned independent gallery' : 'Updated circle gallery'} for "${createdCircle?.name || newFutureCircleName}" (${createdCircle?.dbFile || 'circles/*.db'}).`;
      setInfoBanner(msg);
      onFlash?.(msg);
      setNewFutureCircleName('');
      setNewFutureCircleId('');
      setNewFutureShortTag('');
      setShowNewCirclePanel(false);
      if (createdCircle?.id) {
        handleSelectTarget({ kind: 'circle', circleId: createdCircle.id });
      }
      await loadDashboardData();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not provision Business Circle gallery.');
    } finally {
      setCreatingCircle(false);
    }
  };

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveToken || !isSuperMainAdmin) return;
    setErrorBanner(null);
    setInfoBanner(null);
    setSubmitting(true);
    try {
      let fileDataUrl = '';
      let fileName = '';
      let mimeType = '';
      if (uploadSource === 'file') {
        if (!selectedFile) {
          throw new Error('Please choose a file to upload.');
        }
        if (selectedFile.size > 18 * 1024 * 1024) {
          throw new Error('Selected file exceeds 18 MB limit.');
        }
        fileDataUrl = await readFileAsDataUrl(selectedFile);
        fileName = selectedFile.name;
        mimeType = selectedFile.type;
      } else if (!newMediaUrl.trim()) {
        throw new Error('Please provide a valid public HTTPS media or brochure URL.');
      }

      const circleMatch = circleInventory.find((c) => c.id === newCircleId);
      const resp = await fetch(apiUrl('/api/gallery/admin/items'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${effectiveToken}`
        },
        body: JSON.stringify({
          sectionKey: newSectionKey,
          mediaKind: effectiveMediaKind,
          circleId: newSectionKey === 'business_circles' ? newCircleId : undefined,
          circleName: newSectionKey === 'business_circles' ? circleMatch?.name : undefined,
          title: newTitle.trim(),
          category:
            newCategory.trim() ||
            (effectiveMediaKind === 'document' ? 'Brochure & PDF' : 'General'),
          location: newLocation.trim(),
          displayDate: newDisplayDate.trim(),
          duration: newDuration.trim(),
          description: newDescription.trim(),
          fileDataUrl: uploadSource === 'file' ? fileDataUrl : undefined,
          fileName: uploadSource === 'file' ? fileName : undefined,
          mimeType: uploadSource === 'file' ? mimeType : undefined,
          mediaUrl: uploadSource === 'url' ? newMediaUrl.trim() : undefined,
          thumbnailUrl: newThumbUrl.trim() || undefined,
          visibility: newVisibility,
          approvalStatus: newApprovalStatus,
          isPublished: newApprovalStatus === 'Approved'
        })
      });
      const body = await readJsonResponse(resp, 'Could not save gallery item.');
      if (!resp.ok) {
        throw new Error(body.error || 'Could not save gallery item.');
      }

      const msg = `Saved "${body.item?.title || newTitle}" to ${
        body.item?.circleName || newSectionKey
      } (${body.item?.databaseOrigin || 'DB'}, status: ${body.item?.approvalStatus}).`;
      setInfoBanner(msg);
      onFlash?.(msg);
      setNewTitle('');
      setNewDescription('');
      setNewDuration('');
      setNewMediaUrl('');
      setNewThumbUrl('');
      setSelectedFile(null);
      await loadDashboardData();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (item: AdminGalleryItem) => {
    setEditingItem(item);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditLocation(item.location);
    setEditDate(item.displayDate);
    setEditDuration(item.duration);
    setEditDescription(item.description);
    setEditMediaUrl(item.mediaUrl);
    setEditThumbUrl(item.thumbnailUrl);
    setEditVisibility(item.visibility);
    setEditPublished(item.isPublished);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !effectiveToken || !isSuperMainAdmin) return;
    setSavingEdit(true);
    setErrorBanner(null);
    setInfoBanner(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/gallery/admin/items/${encodeURIComponent(editingItem.id)}`),
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${effectiveToken}`
          },
          body: JSON.stringify({
            title: editTitle.trim(),
            category: editCategory.trim(),
            location: editLocation.trim(),
            displayDate: editDate.trim(),
            duration: editDuration.trim(),
            description: editDescription.trim(),
            mediaUrl: editMediaUrl.trim(),
            thumbnailUrl: editThumbUrl.trim(),
            visibility: editVisibility,
            isPublished: editPublished
          })
        }
      );
      const body = await readJsonResponse(resp, 'Failed to update gallery item.');
      if (!resp.ok) {
        throw new Error(body.error || 'Failed to update gallery item.');
      }
      const msg = `Updated "${body.item?.title || editTitle}".`;
      setInfoBanner(msg);
      onFlash?.(msg);
      setEditingItem(null);
      await loadDashboardData();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDecision = async (
    item: AdminGalleryItem,
    decision: GalleryApprovalStatus,
    reason?: string
  ) => {
    if (!effectiveToken || !isSuperMainAdmin) return;
    setDecisionBusyId(item.id);
    setErrorBanner(null);
    try {
      const resp = await fetch(
        apiUrl(`/api/gallery/admin/items/${encodeURIComponent(item.id)}/decision`),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${effectiveToken}`
          },
          body: JSON.stringify({ decision, reason })
        }
      );
      const body = await readJsonResponse(resp, 'Could not update approval decision.');
      if (!resp.ok) throw new Error(body.error || 'Could not update approval decision.');
      const msg = `${decision}: "${item.title}"`;
      setInfoBanner(msg);
      onFlash?.(msg);
      setRejectTarget(null);
      setRejectReason('');
      await loadDashboardData();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Approval action failed.');
    } finally {
      setDecisionBusyId(null);
    }
  };

  const handleTogglePublish = async (item: AdminGalleryItem) => {
    if (!effectiveToken || !isSuperMainAdmin) return;
    setErrorBanner(null);
    try {
      const resp = await fetch(apiUrl(`/api/gallery/admin/items/${encodeURIComponent(item.id)}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${effectiveToken}`
        },
        body: JSON.stringify({ isPublished: !item.isPublished })
      });
      const body = await readJsonResponse(resp, 'Could not update visibility.');
      if (!resp.ok) throw new Error(body.error || 'Could not update visibility.');
      onFlash?.(`${item.title} is now ${!item.isPublished ? 'Published' : 'Hidden'}.`);
      await loadDashboardData();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not change visibility.');
    }
  };

  const handleDeleteItem = async (item: AdminGalleryItem) => {
    if (!effectiveToken || !isSuperMainAdmin) return;
    setDeletingId(item.id);
    setErrorBanner(null);
    setInfoBanner(null);
    try {
      const resp = await fetch(apiUrl(`/api/gallery/admin/items/${encodeURIComponent(item.id)}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${effectiveToken}` }
      });
      const body = await readJsonResponse(resp, 'Delete failed.');
      if (!resp.ok) {
        throw new Error(body.error || 'Delete failed.');
      }
      const msg = `Deleted "${item.title}"${body.cloudinaryDeleted ? ' (purged from Cloudinary)' : ''}.`;
      setInfoBanner(msg);
      onFlash?.(msg);
      await loadDashboardData();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeletingId(null);
    }
  };

  const handlePreviewItem = async (item: AdminGalleryItem) => {
    if (item.mediaKind !== 'document') {
      setPreviewMediaItem(item);
      return;
    }
    if (!effectiveToken) return;
    setErrorBanner(null);
    try {
      const docUrl = isSuperMainAdmin
        ? apiUrl(`/api/gallery/admin/documents/${encodeURIComponent(item.id)}/download?mode=view`)
        : apiUrl(`/api/gallery/documents/${encodeURIComponent(item.id)}/download?mode=view`);
      const resp = await fetch(docUrl, {
        headers: isSuperMainAdmin ? { Authorization: `Bearer ${effectiveToken}` } : undefined
      });
      if (!resp.ok) {
        const body = await tryReadJsonResponse<{ error?: string }>(resp);
        throw new Error(body?.error || 'Could not retrieve document preview.');
      }
      const blob = await resp.blob();
      if (previewDocBlobUrl) URL.revokeObjectURL(previewDocBlobUrl);
      setPreviewDocBlobUrl(URL.createObjectURL(blob));
      setPreviewDocTitle(`${item.title} (${item.visibility.toUpperCase()})`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not preview document.');
    }
  };

  const filteredDirectoryCircles = useMemo(() => {
    const q = circleDirectorySearch.trim().toLowerCase();
    if (!q) return circleInventory;
    return circleInventory.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        (c.shortTag || '').toLowerCase().includes(q)
    );
  }, [circleInventory, circleDirectorySearch]);

  const activeCircleObj = useMemo(() => {
    if (activeTarget.kind !== 'circle') return null;
    return circleInventory.find((c) => c.id === activeTarget.circleId) || null;
  }, [activeTarget, circleInventory]);

  const targetDbBadgeLabel = useMemo(() => {
    if (newSectionKey === 'business_circles') {
      return `circles/${newCircleId || 'circle'}.db`;
    }
    if (newSectionKey.startsWith('kect_')) {
      return 'kect_india.db';
    }
    return 'kota_group_india.db';
  }, [newSectionKey, newCircleId]);

  const totalPages = Math.max(1, Math.ceil(items.length / ADMIN_PAGE_SIZE));
  const pagedItems = useMemo(
    () => items.slice((currentPage - 1) * ADMIN_PAGE_SIZE, currentPage * ADMIN_PAGE_SIZE),
    [items, currentPage]
  );

  // Unauthenticated gate (Authentication is exclusively handled via the official Admin Login / Portal)
  if (!isAuthenticated) {
    return (
      <div className="bg-white rounded-2xl border border-[#065f46]/25 p-6 shadow-xs max-w-xl mx-auto space-y-4 text-xs">
        <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
          <div className="p-2.5 bg-[#064e3b] text-[#fbbf24] rounded-xl shrink-0">
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#022c22]">
              Central Admin Gallery &amp; Documents Control
            </h3>
            <p className="text-slate-600 mt-0.5 leading-relaxed">
              Manage or inspect across KOTA GROUP INDIA, KECTINDIA, and all {circleInventory.length} independent Business Circle galleries via Cloudinary <span className="font-mono font-bold">fk1xrlm7</span> (Free Plan).
            </p>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Verified session required. Sign in through the official <strong>Super Main Admin Login Portal</strong> for full upload, approval, edit, and delete control, or sign in through a <strong>Regional / Member Portal</strong> for View-Only gallery inspection.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 text-xs">
      {/* Green & Gold Header */}
      <div className="bg-gradient-to-br from-[#022c22] via-[#064e3b] to-[#065f46] text-white rounded-2xl p-5 sm:p-6 border border-[#fbbf24]/35 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-[#fbbf24]/15 border border-[#fbbf24]/45 rounded-xl text-[#fbbf24] shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-white">
                Central Gallery &amp; Independent Circle Registry
              </h2>
              <span className="px-2.5 py-0.5 rounded-md bg-[#022c22]/85 text-[#fbbf24] font-mono text-[10px] font-bold border border-[#fbbf24]/30">
                Cloudinary: fk1xrlm7 · Free Plan
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-950/80 text-emerald-200 font-mono text-[10px] font-bold border border-emerald-400/30">
                {circleInventory.length} Independent Circle DBs
              </span>
            </div>
            <p className="text-emerald-100/90 mt-1 leading-relaxed">
              {isSuperMainAdmin
                ? `Super Main Admin Control (${effectiveDisplayName || 'Verified'}). KOTA GROUP (kota_group_india.db), KECTINDIA (kect_india.db), and each of the ${circleInventory.length} Business Circles (.data/circles/<id>.db) are physically isolated.`
                : `View-Only Admin Mode (${effectiveRole || 'Regional Admin'}). Only the single Super Main Admin may upload, approve, reject, edit, delete, or register Business Circle galleries.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isSuperMainAdmin && (
            <button
              type="button"
              onClick={() => setShowNewCirclePanel((v) => !v)}
              className="min-h-[40px] px-3.5 py-2 bg-[#fbbf24] hover:bg-amber-300 text-[#022c22] font-extrabold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
              <span>+ Future Circle</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAuditLog(!showAuditLog)}
            className="min-h-[40px] px-3.5 py-2 bg-[#022c22]/80 hover:bg-[#022c22] text-[#fbbf24] border border-[#fbbf24]/30 font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ClipboardList className="w-4 h-4" />
            <span>Audit Log ({auditLogs.length})</span>
          </button>
          <button
            type="button"
            onClick={() => void loadDashboardData()}
            disabled={loading}
            className="min-h-[40px] px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* View-Only Banner for Non-Main Admin */}
      {isViewOnlyAdmin && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-amber-950 flex items-start gap-3">
          <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-extrabold text-sm">View-Only Access Active ({effectiveRole})</h3>
            <p className="leading-relaxed mt-0.5">
              You may inspect approved public items across KOTA GROUP INDIA, KECTINDIA, and individual Business Circles, plus gallery audit logs. Uploading, editing, approving, rejecting, deleting, registering new circles, and viewing Private Documents are restricted exclusively to the Super Main Admin.
            </p>
          </div>
        </div>
      )}

      {/* Banners */}
      {errorBanner && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <span>{errorBanner}</span>
        </div>
      )}
      {infoBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
          <span>{infoBanner}</span>
        </div>
      )}

      {/* Register Future Business Circle Drawer (SUPER MAIN ADMIN ONLY) */}
      {isSuperMainAdmin && showNewCirclePanel && (
        <form
          onSubmit={handleRegisterFutureCircle}
          className="bg-emerald-50/80 border-2 border-[#065f46]/30 rounded-2xl p-5 space-y-3 shadow-xs"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#022c22] flex items-center gap-2">
                <FolderPlus className="w-4 h-4 text-[#065f46]" />
                <span>Provision New Business Circle Independent Gallery</span>
              </h3>
              <p className="text-slate-600 mt-0.5">
                Automatically creates a dedicated SQLite file (<span className="font-mono font-bold">.data/circles/&lt;circleId&gt;.db</span>) with independent Photos, Videos, and Documents galleries and DB-level isolation triggers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewCirclePanel(false)}
              className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="font-semibold text-slate-800">Circle Display Name *</span>
              <input
                type="text"
                required
                value={newFutureCircleName}
                onChange={(e) => setNewFutureCircleName(e.target.value)}
                placeholder="e.g. KOTA SOLAR & GREEN ENERGY"
                className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-xl bg-white"
              />
            </label>
            <label className="block space-y-1">
              <span className="font-semibold text-slate-800">Circle ID Slug (Optional)</span>
              <input
                type="text"
                value={newFutureCircleId}
                onChange={(e) => setNewFutureCircleId(e.target.value)}
                placeholder="Auto from name (e.g. kota_solar)"
                className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-xl bg-white font-mono text-[11px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="font-semibold text-slate-800">Short Badge Label (Optional)</span>
              <input
                type="text"
                value={newFutureShortTag}
                onChange={(e) => setNewFutureShortTag(e.target.value)}
                placeholder="e.g. Kota Solar"
                className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-xl bg-white"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewCirclePanel(false)}
              className="min-h-[38px] px-4 py-1.5 bg-white border border-slate-300 text-slate-700 font-bold rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingCircle}
              className="min-h-[38px] px-5 py-1.5 bg-[#064e3b] hover:bg-[#065f46] text-[#fbbf24] font-bold rounded-xl cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5"
            >
              <Database className="w-4 h-4" />
              <span>{creatingCircle ? 'Provisioning DB...' : 'Create Independent Circle Gallery'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Server-Side Cloudinary Readiness Banner */}
      {cloudinaryStatus && isSuperMainAdmin && (
        <div
          className={`rounded-2xl p-4 sm:p-5 border space-y-3 ${
            cloudinaryStatus.readyForSignedUpload
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <div className="flex items-start gap-3">
            {cloudinaryStatus.readyForSignedUpload ? (
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold">
                Cloudinary Environment: <span className="font-mono">{cloudinaryStatus.cloudName}</span> ({cloudinaryStatus.plan})
              </h3>
              <p className="leading-relaxed">{cloudinaryStatus.statusMessage}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { label: 'Cloudinary Environment', val: cloudinaryStatus.cloudName, ok: true },
              {
                label: 'Server API Key',
                val: cloudinaryStatus.hasApiKey ? 'Configured on Server' : 'Pending Server Secret',
                ok: cloudinaryStatus.hasApiKey
              },
              {
                label: 'Server API Secret',
                val: cloudinaryStatus.hasApiSecret ? 'Configured on Server' : 'Pending Server Secret',
                ok: cloudinaryStatus.hasApiSecret
              }
            ].map((row) => (
              <div
                key={row.label}
                className="px-3 py-2 rounded-xl bg-white/85 border border-slate-200 flex items-center justify-between gap-2"
              >
                <span className="font-mono text-[10px] font-bold text-slate-800">{row.label}</span>
                <span className={`font-bold ${row.ok ? 'text-emerald-700' : 'text-amber-800'}`}>
                  {row.val}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CENTRAL ENTITY & PER-CIRCLE GALLERY DIRECTORY */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-[#022c22] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#065f46]" />
              <span>Select Independent Gallery Target (Main, KECTINDIA &amp; All {circleInventory.length} Business Circles)</span>
            </h3>
            <p className="text-slate-500 mt-0.5">
              Selecting any Business Circle scopes the registry below to its dedicated database and pre-targets uploads directly to that circle.
            </p>
          </div>
          <label className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={circleDirectorySearch}
              onChange={(e) => setCircleDirectorySearch(e.target.value)}
              placeholder="Filter Business Circles..."
              className="w-full min-h-[36px] pl-8 pr-3 py-1 border border-slate-300 rounded-xl text-xs bg-slate-50"
            />
          </label>
        </div>

        {/* Core Platform Scopes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => handleSelectTarget({ kind: 'all' })}
            className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2 ${
              activeTarget.kind === 'all'
                ? 'bg-[#064e3b] text-white border-[#064e3b] shadow-xs'
                : 'bg-slate-50 hover:bg-emerald-50/60 text-slate-800 border-slate-200'
            }`}
          >
            <div>
              <div className={`font-extrabold text-xs ${activeTarget.kind === 'all' ? 'text-[#fbbf24]' : 'text-[#022c22]'}`}>
                All Registries Combined
              </div>
              <div className={`text-[10px] mt-0.5 ${activeTarget.kind === 'all' ? 'text-emerald-100' : 'text-slate-500'}`}>
                KOTA GROUP + KECTINDIA + {circleInventory.length} Circles
              </div>
            </div>
            <Layers className={`w-4 h-4 shrink-0 ${activeTarget.kind === 'all' ? 'text-[#fbbf24]' : 'text-[#065f46]'}`} />
          </button>

          <button
            type="button"
            onClick={() => handleSelectTarget({ kind: 'kota_group' })}
            className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2 ${
              activeTarget.kind === 'kota_group'
                ? 'bg-[#064e3b] text-white border-[#064e3b] shadow-xs'
                : 'bg-slate-50 hover:bg-emerald-50/60 text-slate-800 border-slate-200'
            }`}
          >
            <div>
              <div className={`font-extrabold text-xs ${activeTarget.kind === 'kota_group' ? 'text-[#fbbf24]' : 'text-[#022c22]'}`}>
                KOTA GROUP INDIA
              </div>
              <div className={`font-mono text-[10px] mt-0.5 ${activeTarget.kind === 'kota_group' ? 'text-emerald-100' : 'text-slate-500'}`}>
                kota_group_india.db · Photos / Videos / Docs
              </div>
            </div>
            <Building2 className={`w-4 h-4 shrink-0 ${activeTarget.kind === 'kota_group' ? 'text-[#fbbf24]' : 'text-[#065f46]'}`} />
          </button>

          <button
            type="button"
            onClick={() => handleSelectTarget({ kind: 'kectindia' })}
            className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2 ${
              activeTarget.kind === 'kectindia'
                ? 'bg-[#064e3b] text-white border-[#064e3b] shadow-xs'
                : 'bg-slate-50 hover:bg-emerald-50/60 text-slate-800 border-slate-200'
            }`}
          >
            <div>
              <div className={`font-extrabold text-xs ${activeTarget.kind === 'kectindia' ? 'text-[#fbbf24]' : 'text-[#022c22]'}`}>
                KECTINDIA Independent Trust
              </div>
              <div className={`font-mono text-[10px] mt-0.5 ${activeTarget.kind === 'kectindia' ? 'text-emerald-100' : 'text-slate-500'}`}>
                kect_india.db · Photos / Videos / Docs
              </div>
            </div>
            <Landmark className={`w-4 h-4 shrink-0 ${activeTarget.kind === 'kectindia' ? 'text-[#fbbf24]' : 'text-[#065f46]'}`} />
          </button>
        </div>

        {/* All 19+ Independent Business Circles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 max-h-72 overflow-y-auto pr-1">
          {filteredDirectoryCircles.map((circle) => {
            const isSelected = activeTarget.kind === 'circle' && activeTarget.circleId === circle.id;
            const c = circle.counts;
            return (
              <button
                key={circle.id}
                type="button"
                onClick={() => handleSelectTarget({ kind: 'circle', circleId: circle.id })}
                className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? 'bg-[#064e3b] text-white border-[#fbbf24] ring-1 ring-[#fbbf24]/50'
                    : 'bg-slate-50/80 hover:bg-emerald-50/50 text-slate-800 border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-1.5">
                  <span className={`font-extrabold text-[11px] leading-tight line-clamp-2 ${isSelected ? 'text-[#fbbf24]' : 'text-[#022c22]'}`}>
                    {circle.name}
                  </span>
                  <span
                    className={`font-mono text-[9px] px-1.5 py-0.5 rounded shrink-0 ${
                      isSelected ? 'bg-[#022c22] text-[#fbbf24]' : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {c?.total ?? 0}
                  </span>
                </div>
                <div className={`flex items-center justify-between text-[10px] font-mono ${isSelected ? 'text-emerald-100' : 'text-slate-500'}`}>
                  <span className="truncate">{circle.dbFile || `circles/${circle.id}.db`}</span>
                  <span className="shrink-0 ml-1">
                    {c?.photos ?? 0}P·{c?.videos ?? 0}V·{c?.documents ?? 0}D
                  </span>
                </div>
                {isSuperMainAdmin && ((c?.pendingReview ?? 0) > 0 || (c?.privateItems ?? 0) > 0) && (
                  <div className={`text-[9px] font-bold ${isSelected ? 'text-amber-200' : 'text-amber-700'}`}>
                    {c?.pendingReview ? `${c.pendingReview} Pending` : ''}
                    {c?.pendingReview && c?.privateItems ? ' · ' : ''}
                    {c?.privateItems ? `${c.privateItems} Private` : ''}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Upload / Add New Media Form (SUPER MAIN ADMIN ONLY) */}
      {isSuperMainAdmin && (
        <form
          onSubmit={handleCreateItem}
          className="bg-white rounded-2xl border border-[#065f46]/25 p-5 sm:p-6 shadow-xs space-y-4"
        >
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#022c22] flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#065f46]" />
                  <span>
                    Upload or Register Item{' '}
                    {activeCircleObj ? `for ${activeCircleObj.name}` : '(KOTA GROUP, KECTINDIA & Individual Circles)'}
                  </span>
                </h3>
                <p className="text-slate-500 mt-0.5">
                  Signed uploads route through the server to Cloudinary <span className="font-mono">fk1xrlm7</span> with isolated folder &amp; database separation.
                </p>
              </div>
              <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#064e3b] text-[#fbbf24] self-start">
                Target DB: {targetDbBadgeLabel}
              </span>
            </div>

            {/* 7 Section Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
              {SECTION_DEFINITIONS.map((sec) => (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => {
                    setNewSectionKey(sec.key);
                    setSelectedFile(null);
                    setNewCategory(
                      sec.defaultMediaKind === 'document'
                        ? 'Brochure & PDF'
                        : sec.defaultMediaKind === 'video'
                        ? 'Documentary'
                        : sec.key === 'business_circles'
                        ? 'Circle Showcase'
                        : 'Community Program'
                    );
                  }}
                  className={`min-h-[40px] px-2.5 py-1.5 rounded-lg font-bold text-[11px] cursor-pointer text-center ${
                    newSectionKey === sec.key
                      ? 'bg-[#064e3b] text-[#fbbf24] border border-[#fbbf24]/50'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {sec.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Business Circle Extra Options */}
          {newSectionKey === 'business_circles' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-emerald-50/50 border border-[#065f46]/20 p-3 rounded-xl">
              <label className="block space-y-1">
                <span className="font-semibold text-[#022c22] flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-[#065f46]" />
                  <span>Independent Business Circle ({circleInventory.length}) *</span>
                </span>
                <select
                  value={newCircleId}
                  onChange={(e) => setNewCircleId(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-semibold"
                >
                  {circleInventory.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.dbFile || `circles/${c.id}.db`})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-[#022c22]">Media Category in Circle *</span>
                <select
                  value={newCircleMediaKind}
                  onChange={(e) => {
                    setNewCircleMediaKind(e.target.value as 'photo' | 'video' | 'document');
                    setSelectedFile(null);
                  }}
                  className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-lg bg-white font-semibold"
                >
                  <option value="photo">Photos (JPEG / PNG / WEBP)</option>
                  <option value="video">Videos (MP4 / WEBM / YouTube)</option>
                  <option value="document">Documents &amp; Brochures (PDF)</option>
                </select>
              </label>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="block space-y-1 sm:col-span-2">
              <span className="font-semibold text-slate-700">Title *</span>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={
                  effectiveMediaKind === 'document'
                    ? 'e.g. Official Brochure or Charter PDF 2026'
                    : 'Title for photo or video'
                }
                className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
              />
            </label>

            <label className="block space-y-1">
              <span className="font-semibold text-slate-700">Category *</span>
              <input
                type="text"
                required
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Education, Welfare, Operations..."
                className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
              />
            </label>

            <label className="block space-y-1">
              <span className="font-semibold text-slate-700">
                {effectiveMediaKind === 'video' ? 'Duration (Optional)' : 'Location'}
              </span>
              {effectiveMediaKind === 'video' ? (
                <input
                  type="text"
                  value={newDuration}
                  onChange={(e) => setNewDuration(e.target.value)}
                  placeholder="e.g. 08:30"
                  className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                />
              ) : (
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="State / District / India"
                  className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                />
              )}
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">Source Type *</span>
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setUploadSource('file')}
                    className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                      uploadSource === 'file' ? 'bg-[#065f46] text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Upload to Cloudinary
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadSource('url')}
                    className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                      uploadSource === 'url' ? 'bg-[#065f46] text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    HTTPS / Embed URL
                  </button>
                </div>
              </div>

              {uploadSource === 'file' ? (
                <div className="space-y-2">
                  {cloudinaryStatus && !cloudinaryStatus.readyForSignedUpload && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-[11px] flex items-center justify-between gap-2">
                      <span>
                        Direct upload to <span className="font-mono font-bold">{cloudinaryStatus.cloudName}</span> is{' '}
                        <strong>Pending Server Env Keys</strong> ({cloudinaryStatus.missingEnvVars.join(' & ')}).
                      </span>
                      <button
                        type="button"
                        onClick={() => setUploadSource('url')}
                        className="px-2 py-1 rounded bg-[#064e3b] text-[#fbbf24] font-bold shrink-0 cursor-pointer"
                      >
                        Use URL Mode
                      </button>
                    </div>
                  )}
                  <label className="min-h-[44px] px-3 py-2 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 flex items-center justify-between gap-2 cursor-pointer hover:border-[#065f46]">
                    <span className="truncate text-slate-700 font-medium">
                      {selectedFile
                        ? `${selectedFile.name} (${formatBytes(selectedFile.size)})`
                        : effectiveMediaKind === 'photo'
                        ? 'Choose JPEG / PNG / WEBP image (max 18 MB)'
                        : effectiveMediaKind === 'video'
                        ? 'Choose MP4 / WEBM / MOV video (max 18 MB)'
                        : 'Choose PDF Brochure / Document (max 18 MB)'}
                    </span>
                    <Upload className="w-4 h-4 text-[#065f46] shrink-0" />
                    <input
                      type="file"
                      accept={
                        effectiveMediaKind === 'photo'
                          ? 'image/jpeg,image/png,image/webp'
                          : effectiveMediaKind === 'video'
                          ? 'video/mp4,video/webm,video/quicktime'
                          : 'application/pdf'
                      }
                      onChange={async (e) => {
                        const inputEl = e.currentTarget;
                        const file = inputEl.files?.[0] || null;
                        if (!file) {
                          setSelectedFile(null);
                          return;
                        }
                        if (effectiveMediaKind === 'photo') {
                          const check = await validateClientImageFile(file);
                          if (!check.ok) {
                            setErrorBanner(check.error);
                            setSelectedFile(null);
                            inputEl.value = '';
                            return;
                          }
                        } else if (file.size > 18 * 1024 * 1024) {
                          setErrorBanner('Selected file exceeds 18 MB Cloudinary Free Plan upload limit.');
                          setSelectedFile(null);
                          inputEl.value = '';
                          return;
                        }
                        setErrorBanner(null);
                        setSelectedFile(file);
                      }}
                      className="hidden"
                    />
                  </label>
                  {effectiveMediaKind === 'photo' && selectedFile && selectedPhotoPreviewUrl && (
                    <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3">
                      <img
                        src={selectedPhotoPreviewUrl}
                        alt="Photo upload preview"
                        className="w-16 h-14 object-cover rounded-lg border border-emerald-300 shrink-0 bg-white"
                      />
                      <div className="min-w-0 flex-1 text-[11px]">
                        <div className="font-bold text-[#022c22]">Photo Preview Verified</div>
                        <div className="text-slate-600 truncate">
                          {selectedFile.name} · {formatBytes(selectedFile.size)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        className="px-2 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    type="text"
                    required={uploadSource === 'url'}
                    value={newMediaUrl}
                    onChange={(e) => setNewMediaUrl(e.target.value)}
                    placeholder={
                      effectiveMediaKind === 'document'
                        ? 'https://res.cloudinary.com/fk1xrlm7/raw/upload/.../document.pdf'
                        : effectiveMediaKind === 'video'
                        ? 'https://res.cloudinary.com/fk1xrlm7/video/upload/... or YouTube URL'
                        : 'https://res.cloudinary.com/fk1xrlm7/image/upload/... or /assets/...'
                    }
                    className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                  />
                  {effectiveMediaKind === 'photo' &&
                    (newMediaUrl.trim().startsWith('https://') || newMediaUrl.trim().startsWith('/assets/')) && (
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                        <img
                          src={newMediaUrl.trim()}
                          alt="HTTPS Photo Preview"
                          className="w-16 h-12 object-cover rounded-lg border border-slate-300 shrink-0 bg-white"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/assets/kota-emblem.png';
                          }}
                        />
                        <span className="text-[11px] text-slate-600 truncate">HTTPS Photo Preview</span>
                      </div>
                    )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Display Date</span>
                <input
                  type="text"
                  value={newDisplayDate}
                  onChange={(e) => setNewDisplayDate(e.target.value)}
                  placeholder="November 2026"
                  className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Thumbnail URL (Optional)</span>
                <input
                  type="text"
                  value={newThumbUrl}
                  onChange={(e) => setNewThumbUrl(e.target.value)}
                  placeholder="https://... or /assets/..."
                  className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1 sm:col-span-1">
              <span className="font-semibold text-slate-700">Visibility Access *</span>
              <select
                value={newVisibility}
                onChange={(e) => setNewVisibility(e.target.value as GalleryVisibility)}
                className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold"
              >
                <option value="public">Public (Visible when Approved)</option>
                <option value="private">Private (Super Main Admin Only)</option>
              </select>
            </label>

            <label className="block space-y-1 sm:col-span-1">
              <span className="font-semibold text-slate-700">Initial Workflow Status *</span>
              <select
                value={newApprovalStatus}
                onChange={(e) => setNewApprovalStatus(e.target.value as GalleryApprovalStatus)}
                className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold"
              >
                <option value="Approved">Approved (Publish Now)</option>
                <option value="Pending Review">Pending Review (Hold Public)</option>
              </select>
            </label>

            <label className="block space-y-1 sm:col-span-1">
              <span className="font-semibold text-slate-700">Description</span>
              <input
                type="text"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Brief public/archive note..."
                className="w-full min-h-[42px] px-3 py-2 border border-slate-300 rounded-xl bg-white"
              />
            </label>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-5 py-2 bg-[#064e3b] hover:bg-[#065f46] text-[#fbbf24] font-bold rounded-xl cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4" />
              <span>{submitting ? 'Saving...' : `Save to ${targetDbBadgeLabel}`}</span>
            </button>
          </div>
        </form>
      )}

      {/* Audit Log Panel */}
      {showAuditLog && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="px-4 py-3 bg-[#022c22] text-white flex items-center justify-between">
            <h3 className="font-bold text-xs text-[#fbbf24]">
              Gallery Administrative Audit Trail ({auditLogs.length})
              {activeCircleObj ? ` — ${activeCircleObj.name}` : ''}
            </h3>
            <button
              type="button"
              onClick={() => setShowAuditLog(false)}
              className="text-emerald-200 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="overflow-x-auto max-h-64 overflow-y-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-slate-100 text-slate-700 font-bold sticky top-0">
                <tr>
                  <th className="px-3 py-2">Timestamp</th>
                  <th className="px-3 py-2">Actor / Role</th>
                  <th className="px-3 py-2">Scope / Action</th>
                  <th className="px-3 py-2">Outcome</th>
                  <th className="px-3 py-2">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-4 text-center text-slate-500">
                      No gallery audit logs recorded yet for this target.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-mono text-slate-500 whitespace-nowrap">
                        {log.created_at.slice(0, 19).replace('T', ' ')}
                      </td>
                      <td className="px-3 py-2 font-semibold text-slate-800">
                        {log.actor_name} <span className="text-slate-500">({log.actor_role})</span>
                      </td>
                      <td className="px-3 py-2 font-mono text-slate-700">
                        {log.circle_id ? `${log.circle_id} · ` : ''}
                        {log.action}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={`font-bold ${
                            log.outcome === 'SUCCESS' ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {log.outcome}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-slate-600">{log.details}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Existing Managed Items Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#022c22]">
                {activeTarget.kind === 'circle' && activeCircleObj
                  ? `${activeCircleObj.name} Independent Registry (${items.length})`
                  : activeTarget.kind === 'kectindia'
                  ? `KECTINDIA Gallery & Documents Registry (${items.length})`
                  : activeTarget.kind === 'kota_group'
                  ? `KOTA GROUP INDIA Registry (${items.length})`
                  : `All Isolated Gallery Registries (${items.length})`}
              </h3>
              <p className="text-slate-500 mt-0.5">
                Public galleries display strictly Approved, Public, and Published records from their isolated database.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title/category/date..."
                  className="min-h-[36px] pl-8 pr-3 py-1 border border-slate-300 rounded-lg text-xs"
                />
              </label>

              <select
                aria-label="Filter Media Type"
                value={mediaFilter}
                onChange={(e) => setMediaFilter(e.target.value as 'all' | GallerySection)}
                className="min-h-[36px] px-2.5 py-1 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
              >
                <option value="all">All Formats</option>
                <option value="photos">Photos</option>
                <option value="videos">Videos</option>
                <option value="documents">Documents (PDF)</option>
              </select>

              <select
                aria-label="Filter Approval Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | GalleryApprovalStatus)}
                className="min-h-[36px] px-2.5 py-1 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="Approved">Approved</option>
                <option value="Pending Review">Pending Review</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {activeTarget.kind !== 'circle' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSectionFilter('all')}
                className={`min-h-[34px] px-3 py-1 rounded-lg font-bold text-[11px] cursor-pointer ${
                  sectionFilter === 'all'
                    ? 'bg-[#064e3b] text-[#fbbf24]'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                All Sections
              </button>
              {SECTION_DEFINITIONS.filter((sec) => {
                if (activeTarget.kind === 'kota_group') return sec.key.startsWith('kota_');
                if (activeTarget.kind === 'kectindia') return sec.key.startsWith('kect_');
                return true;
              }).map((sec) => (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => setSectionFilter(sec.key)}
                  className={`min-h-[34px] px-3 py-1 rounded-lg font-bold text-[11px] cursor-pointer ${
                    sectionFilter === sec.key
                      ? 'bg-[#064e3b] text-[#fbbf24]'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {sec.shortLabel}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#022c22] text-emerald-100 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Section &amp; Preview</th>
                <th className="px-4 py-3">Title, Category &amp; DB</th>
                <th className="px-4 py-3">Approval &amp; Access</th>
                <th className="px-4 py-3">Public State</th>
                <th className="px-4 py-3 text-right">
                  {isSuperMainAdmin ? 'Super Main Admin Actions' : 'View Access'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No gallery items match the current filter.
                  </td>
                </tr>
              ) : (
                pagedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        {item.mediaKind === 'photo' ? (
                          <img
                            src={item.mediaUrl}
                            alt={item.title}
                            className="w-12 h-12 rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0"
                          />
                        ) : item.mediaKind === 'video' ? (
                          <div className="w-12 h-12 rounded-lg bg-[#064e3b] text-[#fbbf24] flex items-center justify-center shrink-0">
                            <Video className="w-5 h-5" />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5" />
                          </div>
                        )}
                        <div>
                          <span className="font-bold uppercase text-[10px] text-[#022c22] block">
                            {item.circleName
                              ? `${item.circleName} (${item.section})`
                              : SECTION_DEFINITIONS.find((s) => s.key === item.sectionKey)?.shortLabel || item.sectionKey}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500">{item.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{item.title}</div>
                      <div className="text-[11px] text-slate-500">
                        {item.category}
                        {item.displayDate ? ` · ${item.displayDate}` : ''}
                      </div>
                      <div className="font-mono text-[10px] text-emerald-800">
                        {item.databaseOrigin} · {item.storageProvider === 'cloudinary' ? `Cloudinary (${item.cloudinaryEnv})` : 'HTTPS URL'} · {formatBytes(item.fileSizeBytes)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px] space-y-1">
                      <div
                        className={`font-bold ${
                          item.approvalStatus === 'Approved'
                            ? 'text-emerald-700'
                            : item.approvalStatus === 'Rejected'
                            ? 'text-red-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {item.approvalStatus}
                      </div>
                      <div className="font-mono text-[10px] text-slate-600 uppercase">
                        {item.visibility === 'private' ? 'Private Admin-Only' : 'Public Scope'}
                      </div>
                      {item.rejectionReason && (
                        <div className="text-[10px] text-red-600 line-clamp-1">
                          Reason: {item.rejectionReason}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isSuperMainAdmin ? (
                        <button
                          type="button"
                          onClick={() => void handleTogglePublish(item)}
                          disabled={item.approvalStatus === 'Rejected'}
                          className={`min-h-[34px] px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                            item.isPublished && item.approvalStatus === 'Approved'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-300'
                          }`}
                        >
                          {item.isPublished ? (
                            <>
                              <Eye className="w-3.5 h-3.5" /> <span>Published</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" /> <span>Hidden</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="font-semibold text-slate-700">
                          {item.isPublished ? 'Published' : 'Hidden'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isSuperMainAdmin ? (
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handlePreviewItem(item)}
                            className="min-h-[34px] px-2.5 py-1 bg-[#064e3b] text-[#fbbf24] font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                          >
                            {item.mediaKind === 'video' ? (
                              <Play className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                            <span>{item.mediaKind === 'document' ? 'PDF' : 'Preview'}</span>
                          </button>
                          {item.approvalStatus !== 'Approved' && (
                            <button
                              type="button"
                              disabled={decisionBusyId === item.id}
                              onClick={() => void handleDecision(item, 'Approved')}
                              className="min-h-[34px] px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                          )}
                          {item.approvalStatus !== 'Rejected' && (
                            <button
                              type="button"
                              disabled={decisionBusyId === item.id}
                              onClick={() => {
                                setRejectTarget(item);
                                setRejectReason('');
                              }}
                              className="min-h-[34px] px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="min-h-[34px] px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => void handleDeleteItem(item)}
                            className="min-h-[34px] px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-700 font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{deletingId === item.id ? 'Deleting...' : 'Delete'}</span>
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => void handlePreviewItem(item)}
                            className="min-h-[34px] px-2.5 py-1 bg-[#064e3b] text-[#fbbf24] font-bold rounded-lg inline-flex items-center gap-1 cursor-pointer"
                          >
                            {item.mediaKind === 'video' ? (
                              <Play className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                            <span>{item.mediaKind === 'document' ? 'PDF' : 'Preview'}</span>
                          </button>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                            <Lock className="w-3.5 h-3.5" /> View Only
                          </span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
            <span className="font-mono text-slate-600">
              Page {currentPage} of {totalPages} ({items.length} total)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg bg-white border border-slate-300 font-bold disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 rounded-lg bg-white border border-slate-300 font-bold disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-70 bg-black/75 p-4 flex items-center justify-center backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleDecision(rejectTarget, 'Rejected', rejectReason.trim() || 'Rejected by Super Main Admin');
            }}
            className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border border-slate-200"
          >
            <div className="p-4 bg-[#022c22] text-white flex items-center justify-between">
              <h4 className="font-bold text-sm text-[#fbbf24]">Reject Gallery Item</h4>
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="p-1 text-emerald-200 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <p className="text-slate-700 font-semibold">
                Item: <span className="text-slate-950">{rejectTarget.title}</span>
              </p>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Rejection Remarks *</span>
                <textarea
                  rows={3}
                  required
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Explain why this item is rejected and withheld from public galleries..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </label>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="min-h-[38px] px-4 py-1.5 bg-slate-200 text-slate-800 font-bold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={decisionBusyId === rejectTarget.id}
                className="min-h-[38px] px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg cursor-pointer disabled:opacity-60"
              >
                Confirm Reject &amp; Unpublish
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-70 bg-black/75 p-4 flex items-center justify-center backdrop-blur-xs">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-slate-200"
          >
            <div className="p-4 bg-[#022c22] text-white flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-[#fbbf24]">Edit Gallery Item ({editingItem.id})</h4>
                <p className="text-[11px] text-emerald-100">
                  {editingItem.circleName ? `${editingItem.circleName} · ` : ''}
                  {editingItem.sectionKey} · {editingItem.databaseOrigin}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1 text-emerald-200 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs max-h-[75vh] overflow-y-auto">
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Title *</span>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-lg"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700">Category</span>
                  <input
                    type="text"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700">Display Date</span>
                  <input
                    type="text"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-lg"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700">Location</span>
                  <input
                    type="text"
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700">Visibility Access</span>
                  <select
                    value={editVisibility}
                    onChange={(e) => setEditVisibility(e.target.value as GalleryVisibility)}
                    className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="public">Public</option>
                    <option value="private">Private (Super Main Admin Only)</option>
                  </select>
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Duration (Videos)</span>
                <input
                  type="text"
                  value={editDuration}
                  onChange={(e) => setEditDuration(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-lg"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Media / PDF URL</span>
                <input
                  type="text"
                  required
                  value={editMediaUrl}
                  onChange={(e) => setEditMediaUrl(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-lg font-mono text-[11px]"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Thumbnail URL</span>
                <input
                  type="text"
                  value={editThumbUrl}
                  onChange={(e) => setEditThumbUrl(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-lg font-mono text-[11px]"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Description</span>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </label>
              <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editPublished}
                  onChange={(e) => setEditPublished(e.target.checked)}
                  className="w-4 h-4 accent-[#065f46]"
                />
                <span>Published (when Approved &amp; Public)</span>
              </label>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="min-h-[40px] px-4 py-1.5 bg-slate-200 text-slate-800 font-bold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="min-h-[40px] px-4 py-1.5 bg-[#064e3b] hover:bg-[#065f46] text-[#fbbf24] font-bold rounded-lg cursor-pointer disabled:opacity-60"
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Authenticated Private / Admin PDF Preview Modal */}
      {previewDocBlobUrl && previewDocTitle && (
        <div
          className="fixed inset-0 z-80 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => {
            URL.revokeObjectURL(previewDocBlobUrl);
            setPreviewDocBlobUrl(null);
            setPreviewDocTitle(null);
          }}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-[#022c22] text-white flex items-center justify-between">
              <span className="font-bold text-xs text-[#fbbf24] truncate">{previewDocTitle}</span>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(previewDocBlobUrl);
                  setPreviewDocBlobUrl(null);
                  setPreviewDocTitle(null);
                }}
                className="w-8 h-8 rounded-lg bg-[#064e3b] hover:bg-[#065f46] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <iframe src={previewDocBlobUrl} title={previewDocTitle} className="w-full flex-1 border-0" />
          </div>
        </div>
      )}

      {/* Photo Lightbox & Video Player Preview Modal */}
      {previewMediaItem && (
        <div
          className="fixed inset-0 z-80 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewMediaItem(null)}
        >
          <div
            className="bg-[#022c22] text-white rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl border border-[#fbbf24]/50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-emerald-800 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h4 className="font-bold text-xs text-[#fbbf24] truncate">{previewMediaItem.title}</h4>
                <p className="text-[10px] text-emerald-200 truncate">
                  {previewMediaItem.circleName || previewMediaItem.sectionKey} · {previewMediaItem.category} · {previewMediaItem.approvalStatus}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewMediaItem(null)}
                className="w-8 h-8 rounded-lg bg-[#064e3b] hover:bg-[#047857] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center p-2">
              {previewMediaItem.mediaKind === 'photo' ? (
                <img
                  src={previewMediaItem.mediaUrl}
                  alt={previewMediaItem.title}
                  className="max-h-[70vh] w-auto max-w-full object-contain rounded-lg"
                />
              ) : (() => {
                const resolved = resolveAdminVideoSource(previewMediaItem.mediaUrl);
                if (resolved.mode === 'embed') {
                  return (
                    <iframe
                      src={resolved.src}
                      title={previewMediaItem.title}
                      className="w-full aspect-16/9 border-0 rounded-lg"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  );
                }
                if (resolved.mode === 'native') {
                  return (
                    <video
                      src={resolved.src}
                      poster={previewMediaItem.thumbnailUrl || undefined}
                      controls
                      playsInline
                      className="w-full max-h-[70vh] rounded-lg bg-black"
                    />
                  );
                }
                return (
                  <div className="p-8 text-center text-xs text-emerald-200">
                    No playable video URL attached to this record yet.
                  </div>
                );
              })()}
            </div>
            {previewMediaItem.description && (
              <div className="px-4 py-2.5 text-[11px] text-emerald-100 border-t border-emerald-800">
                {previewMediaItem.description}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
