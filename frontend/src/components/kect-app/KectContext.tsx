import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  KECT_STATUTORY_PROFILE,
  KECT_ADMINISTRATION_BOARD,
  KECT_NATIONAL_COMMITTEES,
  KECT_7_COTTAGE_SECTORS,
  KectProjectActivity,
  INITIAL_KECT_PROJECTS,
  KectRegistrationEntry,
  INITIAL_KECT_REGISTRATIONS,
  KectChatMessage,
  INITIAL_KECT_CHAT_MESSAGES,
  KectGalleryPhoto,
  INITIAL_KECT_PHOTOS,
  KectGalleryVideo,
  INITIAL_KECT_VIDEOS,
  KectDocumentRecord,
  INITIAL_KECT_DOCUMENTS,
  KECT_AUDIT_LOG_INITIAL,
  KECT_STORAGE_KEYS
} from '../../data/kectInitialData';
import {
  KectAdminRole,
  KectAdminSession,
  KectAdminWingMember,
  KectAdminWingPermissions,
  KectAdminWingPublicMember,
  KectApprovalState,
  KectApprovedTeamEntry,
  KectChatAuthSession,
  KectChatChannelType,
  KectChatFileAttachment,
  KectChatLevel,
  KectChatNetworkMessage,
  KectCodRecord,
  KectDbAccessStatus,
  KectGeoChairman,
  KectGeoCommitteeMember,
  KectGeoDiscrepancy,
  KectGeoLayoutData,
  KectGeoLevel,
  KectGeoLiveCamera,
  KectGeoMediaItem,
  KectMainAdminAuthStatus,
  KectNotificationLog,
  KectPublicPreferredMethod,
  KectPublicSubmission,
  KectPublicSubmissionCategory,
  KectPublicSubmissionMessage,
  KectPublicSubmissionStatus,
  KectPublicSubmissionType,
  KectStateChairmanPublicSummary,
  KectStatePcCustomRecord,
  KectUnifiedApplication,
  KectUploadedDocument,
  KectVillageProject,
  KectVillageProjectCategory,
  KectVillageProjectStatus,
  ManagedDbHealthItem,
  ManagedDatabaseInspectionItem,
  BackupSnapshotRecord,
  BackupVerificationResult,
  BackupRestoreResult,
  KotaGroupDb02Summary
} from '../../types/kectTypes';
import { readJsonResponse, tryReadJsonResponse } from '../../utils/safeJson';
import { useApp } from '../../context/AppContext';

export interface KectEnquiryEntry {
  refId: string;
  name: string;
  mobile: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: string;
}

export interface KectCodSummary {
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  generatedTrustIdCards: number;
  generatedWelfareCards: number;
  failedCardGeneration: number;
}

export interface KectChatParticipant {
  participantId: string;
  fullName: string;
  designation: string;
  roleType: 'main_admin' | 'admin' | 'committee_member' | 'staff';
  level: KectChatLevel;
  state: string;
  district: string;
  mandal: string;
  village: string;
  codNumber?: string;
  online: boolean;
}

export interface KectDbGeoMandalNode {
  name: string;
  villages: string[];
}

export interface KectDbGeoDistrictNode {
  name: string;
  mandals: KectDbGeoMandalNode[];
}

export interface KectDbGeoStateNode {
  name: string;
  districts: KectDbGeoDistrictNode[];
}

const UNIFIED_STORAGE_KEYS = {
  APPS: 'KECT_CIRCLE_ISOLATED_UNIFIED_APPS_V2',
  DOCS: 'KECT_CIRCLE_ISOLATED_PROTECTED_DOCS_V2',
  NOTIFS: 'KECT_CIRCLE_ISOLATED_NOTIFS_V2',
  TEAM: 'KECT_CIRCLE_ISOLATED_APPROVED_TEAM_V2',
  STATE_PCS: 'KECT_CIRCLE_ISOLATED_STATE_PC_RECORDS_V2',
  ADMIN_SESSION: 'KECT_CIRCLE_ISOLATED_ADMIN_SESSION_V2',
  VILLAGE_PROJECTS: 'KECT_CIRCLE_ISOLATED_VILLAGE_PROJECTS_V2',
  CHAT_SESSION: 'KECT_CIRCLE_ISOLATED_CHAT_SESSION_V2'
};

interface KectContextType {
  registrations: KectRegistrationEntry[];
  projects: KectProjectActivity[];
  chatMessages: KectChatMessage[];
  auditLogs: string[];
  enquiries: KectEnquiryEntry[];
  photos: KectGalleryPhoto[];
  videos: KectGalleryVideo[];
  documents: KectDocumentRecord[];
  submitRegistration: (
    entry: Omit<
      KectRegistrationEntry,
      'refId' | 'status' | 'level1Approved' | 'level2Approved' | 'level3Approved' | 'appliedDate' | 'validTill'
    >
  ) => KectRegistrationEntry;
  approveRegistrationLevel: (refId: string, level: 1 | 2 | 3) => void;
  rejectRegistration: (refId: string) => void;
  updateProject: (updated: KectProjectActivity) => void;
  sendChatMessage: (channel: string, content: string) => void;
  deleteChatMessageWithLog: (msgId: string) => void;
  logPrintAction: (msgId: string) => void;
  submitEnquiry: (data: Omit<KectEnquiryEntry, 'refId' | 'submittedAt'>) => KectEnquiryEntry;
  addGalleryPhoto: (photo: Omit<KectGalleryPhoto, 'id'>) => void;
  deleteGalleryPhoto: (id: number) => void;
  addDocument: (doc: Omit<KectDocumentRecord, 'id'>) => KectDocumentRecord;
  deleteDocument: (id: string) => void;
  exportFullBackupJson: () => void;
  resetKectDatabase: () => void;

  // Unified Registration, Welfare Card, Committee, Skill Development & RBAC States
  unifiedApplications: KectUnifiedApplication[];
  notificationLogs: KectNotificationLog[];
  approvedTeam: KectApprovedTeamEntry[];
  statePcRecords: KectStatePcCustomRecord[];
  dbGeoHierarchy: KectDbGeoStateNode[];
  adminSession: KectAdminSession | null;
  isMainAdminVerified: boolean;
  fetchGeoHierarchy: () => Promise<void>;
  submitUnifiedApplication: (
    appData: Omit<
      KectUnifiedApplication,
      | 'applicationId'
      | 'status'
      | 'submittedAt'
      | 'updatedAt'
      | 'validTill'
      | 'trackingLink'
      | 'verificationUrl'
      | 'qrPayload'
      | 'history'
      | 'documentIds'
      | 'documentSummaries'
    >,
    uploadedDocs: Array<Omit<KectUploadedDocument, 'id' | 'uploadedAt'>>
  ) => Promise<{ application: KectUnifiedApplication; notifications: KectNotificationLog[] }>;
  lookupApplicantApplications: (
    query: string,
    dob?: string
  ) => Promise<{ applications: KectUnifiedApplication[]; notifications: KectNotificationLog[] }>;
  requestApplicantOtp: (
    applicationId: string,
    mobile: string
  ) => Promise<{
    challengeId: string;
    expiresAt: string;
    smsDelivered: boolean;
    smsStatus: string;
    gatewayMessage: string;
    stagingOtp?: string;
  }>;
  verifyApplicantOtp: (
    applicationId: string,
    challengeId: string,
    mobile: string,
    otp: string
  ) => Promise<{ verified: boolean; verificationToken: string; expiresAt: string }>;
  applicantVerifyTokens: Record<string, string>;
  updateApplicantContact: (
    applicationId: string,
    mobileVerification: string,
    updates: { whatsapp?: string; email?: string; residentialAddress?: string },
    verificationToken?: string
  ) => Promise<KectUnifiedApplication>;
  loginKectAdmin: (params: {
    email?: string;
    password?: string;
    pin?: string;
    role: KectAdminRole;
    assignedState?: string;
    assignedDistrict?: string;
    assignedMandal?: string;
    assignedVillage?: string;
  }) => Promise<KectAdminSession | { mfaRequired: true; challengeToken: string; displayName?: string; email?: string }>;
  verifyMainAdminMfa: (params: {
    challengeToken: string;
    code?: string;
    backupCode?: string;
  }) => Promise<KectAdminSession>;
  logoutKectAdmin: () => void;
  refreshAdminData: () => Promise<void>;
  verifyOrUpdateApplication: (
    applicationId: string,
    action: 'verify' | 'request_docs' | 'allocate_centre',
    note?: string,
    allocatedTrainingCentre?: string
  ) => Promise<KectUnifiedApplication>;
  approveUnifiedApplication: (
    applicationId: string,
    note?: string,
    allocatedTrainingCentre?: string
  ) => Promise<KectUnifiedApplication>;
  rejectUnifiedApplication: (applicationId: string, reason: string) => Promise<KectUnifiedApplication>;
  retryNotification: (notificationId: string) => Promise<KectNotificationLog>;
  fetchProtectedDocument: (
    docId: string,
    applicantMobile?: string,
    applicationId?: string
  ) => Promise<KectUploadedDocument>;
  verifyQrRecord: (idOrCardNo: string) => Promise<Record<string, unknown> | null>;
  saveStatePcRecord: (
    rec: Omit<KectStatePcCustomRecord, 'id' | 'status' | 'createdBy' | 'createdAt'> & {
      id?: string;
      status?: 'Approved' | 'Pending';
    }
  ) => Promise<KectStatePcCustomRecord>;
  deleteStatePcRecord: (id: string) => Promise<void>;

  // COD Management & Monitoring
  codRecords: KectCodRecord[];
  codSummary: KectCodSummary | null;
  fetchCodRecords: () => Promise<void>;
  updateCodStatus: (
    codNumber: string,
    cardStatus: 'Active' | 'Suspended' | 'Revoked',
    reason: string
  ) => Promise<KectCodRecord>;
  retryCodGeneration: (applicationId: string) => Promise<void>;
  runCodBackfill: () => Promise<number>;
  exportCodRegistry: () => Promise<void>;

  // Village Projects & Geographical Integrity Audit
  villageProjects: KectVillageProject[];
  geoDiscrepancies: KectGeoDiscrepancy[];
  fetchVillageProjects: () => Promise<void>;
  saveVillageProject: (
    proj: Partial<KectVillageProject> & {
      state: string;
      district: string;
      mandal: string;
      village: string;
      category: KectVillageProjectCategory;
      title: string;
    }
  ) => Promise<KectVillageProject>;
  updateVillageProjectStatus: (
    id: string,
    updates: {
      status?: KectVillageProjectStatus;
      description?: string;
      beneficiariesCount?: number;
      budgetOrNotes?: string;
    }
  ) => Promise<KectVillageProject>;
  runGeoAudit: () => Promise<KectGeoDiscrepancy[]>;

  // 5-Level Real-Time WebSocket Chat Network + Village Direct Admin
  chatSession: KectChatAuthSession | null;
  chatTestMode: boolean;
  chatNetworkMessages: KectChatNetworkMessage[];
  chatDirectory: KectChatParticipant[];
  chatFiles: KectChatFileAttachment[];
  wsConnected: boolean;
  lastWebRtcSignal: { type: string; payload: any } | null;
  clearWebRtcSignal: () => void;
  sendWebRtcSignal: (type: string, payload: Record<string, any>) => void;
  loginChatSession: (params: {
    adminToken?: string;
    credential?: string;
    mobile?: string;
    testPersonaId?: string;
    testDb?: boolean;
  }) => Promise<KectChatAuthSession>;
  logoutChatSession: () => void;
  toggleChatTestMode: (enabled: boolean) => void;
  fetchChatMessages: (
    opts?: { channelId?: string; channelType?: string; search?: string; villageDirect?: boolean },
    overrideSession?: KectChatAuthSession
  ) => Promise<KectChatNetworkMessage[]>;
  fetchChatDirectory: (overrideSession?: KectChatAuthSession) => Promise<KectChatParticipant[]>;
  fetchChatFiles: (
    search?: string,
    ext?: string,
    overrideSession?: KectChatAuthSession
  ) => Promise<KectChatFileAttachment[]>;
  uploadChatFile: (file: {
    fileName: string;
    mimeType: string;
    dataUrl: string;
    sizeBytes: number;
  }) => Promise<KectChatFileAttachment>;
  downloadChatFile: (fileId: string) => Promise<{ fileName: string; mimeType: string; dataUrl: string }>;
  sendNetworkMessage: (
    msg: {
      channelId: string;
      channelType: KectChatChannelType;
      level: KectChatLevel;
      content: string;
      mediaKind?: 'text' | 'file' | 'audio' | 'video';
      attachmentId?: string;
      recipientId?: string;
      targetState?: string;
      targetDistrict?: string;
      targetMandal?: string;
      targetVillage?: string;
      replyToId?: string;
      replySnippet?: string;
      forwardedFromId?: string;
      directTopic?: KectChatNetworkMessage['directTopic'];
    },
    overrideSession?: KectChatAuthSession
  ) => Promise<KectChatNetworkMessage>;
  markNetworkMessageRead: (messageId: string) => Promise<void>;
  reviewVillageDirectMessage: (
    messageId: string,
    reviewStatus: 'Reviewed' | 'Action Taken',
    actionTakenNote?: string
  ) => Promise<KectChatNetworkMessage>;
  deleteNetworkMessage: (messageId: string) => Promise<void>;

  // Public Suggestions & Complaints (Chat Network Public Access + Direct Main Admin)
  publicAdminSubmissions: KectPublicSubmission[];
  requestPublicOtp: (
    mobile: string,
    purpose: 'submit' | 'track',
    testDb?: boolean
  ) => Promise<{
    challengeId: string;
    expiresAt: string;
    smsDelivered: boolean;
    smsStatus: string;
    gatewayMessage: string;
    sandboxOtp?: string;
  }>;
  verifyPublicOtp: (
    challengeId: string,
    mobile: string,
    otp: string,
    testDb?: boolean
  ) => Promise<{
    verified: boolean;
    verificationToken: string;
    mobile: string;
    purpose: string;
    expiresAt: string;
  }>;
  uploadPublicFile: (
    file: { fileName: string; mimeType: string; dataUrl: string; sizeBytes: number; communicationId?: string },
    verificationToken?: string,
    testDb?: boolean
  ) => Promise<KectChatFileAttachment>;
  submitPublicCommunication: (
    payload: {
      verificationToken: string;
      submissionType: KectPublicSubmissionType;
      category: KectPublicSubmissionCategory;
      fullName: string;
      mobile: string;
      email?: string;
      state: string;
      district: string;
      mandal: string;
      village: string;
      subject: string;
      details: string;
      preferredMethod: KectPublicPreferredMethod;
      privacyConsentAccepted: boolean;
      attachmentId?: string;
    },
    testDb?: boolean
  ) => Promise<{
    communicationId: string;
    submission: KectPublicSubmission;
    notificationResult: { channel: string; status: string; detail: string };
  }>;
  trackPublicCommunication: (
    params: { communicationId: string; mobile: string; verificationToken: string },
    testDb?: boolean
  ) => Promise<KectPublicSubmission>;
  replyPublicTrackedSubmission: (
    params: {
      communicationId: string;
      mobile: string;
      verificationToken: string;
      messageText: string;
      attachmentId?: string;
    },
    testDb?: boolean
  ) => Promise<KectPublicSubmissionMessage>;
  fetchPublicAdminSubmissions: (
    testDb?: boolean,
    overrideChatSession?: KectChatAuthSession
  ) => Promise<KectPublicSubmission[]>;
  updatePublicSubmissionAction: (
    communicationId: string,
    updates: { status?: KectPublicSubmissionStatus; assignedTo?: string; adminRemarks?: string },
    testDb?: boolean
  ) => Promise<{ submission: KectPublicSubmission; notificationResult: { channel: string; status: string; detail: string } }>;
  replyPublicSubmissionAsAdmin: (
    communicationId: string,
    payload: { messageText: string; attachmentId?: string; dispatchExternal?: boolean },
    testDb?: boolean
  ) => Promise<{ message: KectPublicSubmissionMessage; deliveryResult: { channel: string; status: string; detail: string } }>;
  downloadPublicSubmissionFile: (
    fileId: string,
    verificationToken?: string,
    testDb?: boolean
  ) => Promise<{ fileName: string; mimeType: string; dataUrl: string }>;

  // Database Access (Main Admin Only, No Default Password)
  dbAccessStatus: KectDbAccessStatus;
  dbAccessToken: string | null;
  fetchDbAccessStatus: () => Promise<KectDbAccessStatus>;
  setOrResetDbPassword: (action: 'set' | 'reset', newPassword?: string) => Promise<KectDbAccessStatus>;
  loginDbAccess: (params: { mainAdminEmail?: string; mainAdminPassword?: string; dbPassword: string }) => Promise<void>;
  logoutDbAccess: () => Promise<void>;
  fetchDbDatabases: () => Promise<{ databases: ManagedDatabaseInspectionItem[]; fetchedAt: string }>;
  fetchDbRecords: (
    table: string,
    dbKey?: string
  ) => Promise<{
    dbKey?: string;
    dbLabel?: string;
    dbFile?: string;
    readOnlyInConsole?: boolean;
    tables?: string[];
    table: string;
    counts: Record<string, number>;
    rows: Record<string, unknown>[];
    fetchedAt: string;
  }>;
  updateDbRecord: (table: string, id: string, updates: Record<string, unknown>) => Promise<void>;
  deleteDbRecord: (table: string, id: string) => Promise<void>;
  exportDbRecords: (table?: string, dbKey?: string) => Promise<Record<string, unknown>>;
  fetchDbHealthInventory: () => Promise<{ databases: ManagedDbHealthItem[]; checkedAt: string }>;
  fetchBackupSnapshots: () => Promise<{ snapshots: BackupSnapshotRecord[]; databases: ManagedDbHealthItem[] }>;
  createVerifiedBackup: (
    scope?: string,
    reason?: string
  ) => Promise<{ created: boolean; snapshots: BackupSnapshotRecord[] }>;
  verifyBackupSnapshot: (snapshotId: string) => Promise<BackupVerificationResult>;
  restoreBackupSnapshot: (
    snapshotId: string,
    confirmPhrase: string,
    dbKeys?: string[]
  ) => Promise<BackupRestoreResult>;
  fetchDb02Status: () => Promise<KotaGroupDb02Summary>;

  // Geo Level Layouts (Chairman, 12 Projects, Committee, Media, Live Camera, Units)
  fetchGeoLayoutData: (params: {
    level: KectGeoLevel;
    state: string;
    district?: string;
    mandal?: string;
    village?: string;
  }) => Promise<KectGeoLayoutData>;
  saveGeoChairman: (params: {
    level: KectGeoLevel;
    state: string;
    district?: string;
    mandal?: string;
    village?: string;
    chairmanName: string;
    photoUrl?: string;
    photoAction?: 'keep' | 'replace' | 'remove';
  }) => Promise<KectGeoChairman>;
  saveGeoCommitteeMember: (params: {
    id?: string;
    level: KectGeoLevel;
    state: string;
    district?: string;
    mandal?: string;
    village?: string;
    fullName: string;
    designation: string;
    hierarchyRank?: number;
    photoUrl?: string;
    isApproved?: boolean;
  }) => Promise<KectGeoCommitteeMember>;
  deleteGeoCommitteeMember: (id: string) => Promise<void>;
  saveGeoMediaItem: (params: {
    level: KectGeoLevel;
    state: string;
    district?: string;
    mandal?: string;
    village?: string;
    projectCategory?: string;
    mediaType: 'photo' | 'video';
    title: string;
    mediaUrl: string;
    caption?: string;
    isPublic?: boolean;
  }) => Promise<KectGeoMediaItem>;
  deleteGeoMediaItem: (id: string) => Promise<void>;
  saveGeoLiveCamera: (params: {
    level: KectGeoLevel;
    state: string;
    district?: string;
    mandal?: string;
    village?: string;
    title?: string;
    streamUrl?: string;
    isAuthorized: boolean;
    isPublic: boolean;
    statusNote?: string;
  }) => Promise<KectGeoLiveCamera>;
  registerGeoUnit: (params: {
    level: 'district' | 'mandal' | 'village';
    state: string;
    district?: string;
    mandal?: string;
    village?: string;
  }) => Promise<void>;
  saveGeoProject: (
    proj: Partial<KectVillageProject> & {
      state: string;
      category: KectVillageProjectCategory;
      title: string;
    }
  ) => Promise<KectVillageProject>;
  deleteGeoProject: (id: string) => Promise<void>;

  // Administration Wing (10 Members), State Chairmen (36 States/UTs) & Member Auth
  adminWingPublic: KectAdminWingPublicMember[];
  adminWingMembers: KectAdminWingMember[];
  stateChairmenPublic: KectStateChairmanPublicSummary[];
  stateChairmenAdmin: KectGeoChairman[];
  fetchAdminWingPublic: () => Promise<KectAdminWingPublicMember[]>;
  fetchAdminWingPrivate: () => Promise<KectAdminWingMember[]>;
  createAdminWingMember: (payload: {
    slotNumber?: number;
    memberCode: string;
    fullName: string;
    designation: string;
    department: string;
    state: string;
    district: string;
    contactDetails: string;
    email: string;
    joiningDate: string;
    photoUrl?: string;
    isActive?: boolean;
    username: string;
    password: string;
    permissions?: KectAdminWingPermissions;
  }) => Promise<KectAdminWingMember>;
  updateAdminWingMember: (
    memberId: string,
    payload: {
      memberCode?: string;
      fullName?: string;
      designation?: string;
      department?: string;
      state?: string;
      district?: string;
      contactDetails?: string;
      email?: string;
      joiningDate?: string;
      photoUrl?: string;
      photoAction?: 'keep' | 'replace' | 'remove';
      isActive?: boolean;
      username?: string;
      password?: string;
      permissions?: KectAdminWingPermissions;
    }
  ) => Promise<KectAdminWingMember>;
  updateAdminWingPhoto: (
    memberId: string,
    photoUrl: string,
    photoAction?: 'replace' | 'remove'
  ) => Promise<KectAdminWingMember>;
  setAdminWingStatus: (memberId: string, isActive: boolean) => Promise<KectAdminWingMember>;
  resetAdminWingPassword: (memberId: string, tempPassword: string) => Promise<void>;
  deleteAdminWingMember: (memberId: string) => Promise<void>;
  fetchStateChairmenPublic: () => Promise<KectStateChairmanPublicSummary[]>;
  fetchStateChairmenAdmin: () => Promise<KectGeoChairman[]>;
  saveStateChairmanRecord: (
    stateName: string,
    payload: {
      chairmanName?: string;
      designation?: string;
      memberId?: string;
      contactDetails?: string;
      email?: string;
      appointmentDate?: string;
      approvalStatus?: KectApprovalState;
      isActive?: boolean;
      photoUrl?: string;
      photoAction?: 'keep' | 'replace' | 'remove';
      username?: string;
      password?: string;
    }
  ) => Promise<KectGeoChairman>;
  loginMemberOrChairman: (params: { username: string; password: string }) => Promise<KectAdminSession>;
  changeOwnPassword: (params: { currentPassword: string; newPassword: string }) => Promise<void>;
  verifyForgotPassword: (params: {
    username: string;
    memberCode: string;
    contactOrEmail: string;
  }) => Promise<{ verified: boolean; resetToken: string; expiresAt: string; fullName: string }>;
  completeForgotPasswordReset: (params: { resetToken: string; newPassword: string }) => Promise<void>;

  // Main Admin Authentication & Password Management
  mainAdminStatus: KectMainAdminAuthStatus;
  fetchMainAdminStatus: (tokenOverride?: string) => Promise<KectMainAdminAuthStatus>;
  initializeMainAdminAccount: (params: {
    email: string;
    bootstrapToken: string;
    ownerVerificationSecret?: string;
    challengeId?: string;
    otp?: string;
    newPassword: string;
    confirmPassword: string;
    recoverySecret: string;
  }) => Promise<KectAdminSession>;
  changeMainAdminPassword: (params: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<void>;
  requestMainAdminRecoveryOtp: (email: string) => Promise<{
    sent: boolean;
    challengeId?: string;
    emailGatewayConfigured: boolean;
  }>;
  verifyMainAdminRecovery: (params: {
    email: string;
    challengeId?: string;
    otp?: string;
    recoverySecret?: string;
    trustRegNumber?: string;
  }) => Promise<{ verified: boolean; resetToken: string; expiresAt: string }>;
  completeMainAdminPasswordReset: (params: {
    resetToken: string;
    newPassword: string;
    confirmPassword: string;
    newRecoverySecret?: string;
  }) => Promise<void>;
}

const KectContext = createContext<KectContextType | undefined>(undefined);

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as T;
    }
  } catch {
    // ignore parse error
  }
  return fallback;
}

export const KectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    mainAdminServerToken,
    mainAdminServerName,
    adminServerRole,
    adminSessionExpiresAt,
    adminMfaEnabled,
    setMainAdminServerSession
  } = useApp();
  const prevAppMainTokenRef = useRef<string | null>(null);

  const [registrations, setRegistrations] = useState<KectRegistrationEntry[]>(() =>
    loadFromStorage(KECT_STORAGE_KEYS.REGISTRATIONS, INITIAL_KECT_REGISTRATIONS)
  );
  const [projects, setProjects] = useState<KectProjectActivity[]>(() => {
    const normalized = loadFromStorage(KECT_STORAGE_KEYS.PROJECTS, INITIAL_KECT_PROJECTS).map((project) => {
      if (project.id === 1 && project.image === '/assets/tiles/kota_education_and_charitable_trust.jpg') {
        return { ...project, image: '/assets/aistudio/skill_9c0df651.jpeg' };
      }
      if (project.id === 2 && project.image === '/assets/aistudio/photo-4_b4656516.jpeg') {
        return { ...project, image: '/assets/aistudio/hospital__2__01acf446.jpeg' };
      }
      if (project.id === 3 && project.image === '/assets/tiles/founder_kota_narasimha_murthy.jpg') {
        return { ...project, image: '/assets/aistudio/woman_a69f3e8f.jpeg' };
      }
      if (project.id === 4 && project.image === 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?w=600&auto=format&fit=crop&q=80') {
        return { ...project, image: '/assets/aistudio/water_413662c8.jpeg' };
      }
      if (project.id === 5 && project.image === 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=600&auto=format&fit=crop&q=80') {
        return { ...project, image: '/assets/aistudio/solor_df8f98ab.jpeg' };
      }
      if (project.id === 6 && project.image === '/assets/aistudio/photo-4_b4656516.jpeg') {
        return { ...project, image: '/assets/aistudio/oldage_aade64ee.jpeg' };
      }
      if (project.id === 7 && project.image === 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=600&auto=format&fit=crop&q=80') {
        return { ...project, image: '/assets/aistudio/risky_home_94342f5c.jpeg' };
      }
      return project;
    });
    const existingIds = new Set(normalized.map((p) => p.id));
    const missingDefaults = INITIAL_KECT_PROJECTS.filter((p) => !existingIds.has(p.id));
    return missingDefaults.length > 0 ? [...normalized, ...missingDefaults] : normalized;
  });
  const [chatMessages, setChatMessages] = useState<KectChatMessage[]>(() =>
    loadFromStorage(KECT_STORAGE_KEYS.CHAT, INITIAL_KECT_CHAT_MESSAGES)
  );
  const [auditLogs, setAuditLogs] = useState<string[]>(() =>
    loadFromStorage(KECT_STORAGE_KEYS.AUDIT, KECT_AUDIT_LOG_INITIAL)
  );
  const [enquiries, setEnquiries] = useState<KectEnquiryEntry[]>(() =>
    loadFromStorage(KECT_STORAGE_KEYS.ENQUIRIES, [])
  );
  const [photos, setPhotos] = useState<KectGalleryPhoto[]>(() =>
    loadFromStorage(KECT_STORAGE_KEYS.GALLERY_PHOTOS, INITIAL_KECT_PHOTOS)
  );
  const [videos, setVideos] = useState<KectGalleryVideo[]>(() =>
    loadFromStorage(KECT_STORAGE_KEYS.GALLERY_VIDEOS, INITIAL_KECT_VIDEOS)
  );
  const [documents, setDocuments] = useState<KectDocumentRecord[]>(() =>
    loadFromStorage(KECT_STORAGE_KEYS.DOCUMENTS, INITIAL_KECT_DOCUMENTS)
  );

  // Unified App State (private admin arrays stay memory-only until Main Admin verified)
  const [unifiedApplications, setUnifiedApplications] = useState<KectUnifiedApplication[]>([]);
  const [protectedDocs, setProtectedDocs] = useState<Record<string, KectUploadedDocument>>({});
  const [notificationLogs, setNotificationLogs] = useState<KectNotificationLog[]>([]);
  const [approvedTeam, setApprovedTeam] = useState<KectApprovedTeamEntry[]>(() =>
    loadFromStorage(UNIFIED_STORAGE_KEYS.TEAM, [])
  );
  const [statePcRecords, setStatePcRecords] = useState<KectStatePcCustomRecord[]>(() =>
    loadFromStorage(UNIFIED_STORAGE_KEYS.STATE_PCS, [])
  );
  const [dbGeoHierarchy, setDbGeoHierarchy] = useState<KectDbGeoStateNode[]>([]);
  const [adminSession, setAdminSession] = useState<KectAdminSession | null>(() => {
    const stored = loadFromStorage<KectAdminSession | null>(UNIFIED_STORAGE_KEYS.ADMIN_SESSION, null);
    if (!stored) return null;
    // Keep main_admin tokens strictly in React memory; remove any legacy persisted main_admin entry
    if (stored.role === 'admin_member' || stored.role === 'state_chairman') {
      return stored;
    }
    if (stored.role === 'main_admin') {
      try {
        localStorage.removeItem(UNIFIED_STORAGE_KEYS.ADMIN_SESSION);
      } catch {
        // ignore storage error
      }
    }
    return null;
  });
  const [isMainAdminVerified, setIsMainAdminVerified] = useState<boolean>(false);
  const [adminWingPublic, setAdminWingPublic] = useState<KectAdminWingPublicMember[]>([]);
  const [adminWingMembers, setAdminWingMembers] = useState<KectAdminWingMember[]>([]);
  const [stateChairmenPublic, setStateChairmenPublic] = useState<KectStateChairmanPublicSummary[]>([]);
  const [stateChairmenAdmin, setStateChairmenAdmin] = useState<KectGeoChairman[]>([]);

  // COD & Village Projects & Geo Discrepancies
  const [codRecords, setCodRecords] = useState<KectCodRecord[]>([]);
  const [codSummary, setCodSummary] = useState<KectCodSummary | null>(null);
  const [villageProjects, setVillageProjects] = useState<KectVillageProject[]>(() =>
    loadFromStorage(UNIFIED_STORAGE_KEYS.VILLAGE_PROJECTS, [])
  );
  const [geoDiscrepancies, setGeoDiscrepancies] = useState<KectGeoDiscrepancy[]>([]);

  // Real-time WebSocket Chat Network State
  const [chatSession, setChatSession] = useState<KectChatAuthSession | null>(() =>
    loadFromStorage(UNIFIED_STORAGE_KEYS.CHAT_SESSION, null)
  );
  const [chatTestMode, setChatTestMode] = useState<boolean>(() => Boolean(loadFromStorage<KectChatAuthSession | null>(UNIFIED_STORAGE_KEYS.CHAT_SESSION, null)?.isTestDb));
  const [chatNetworkMessages, setChatNetworkMessages] = useState<KectChatNetworkMessage[]>([]);
  const [chatDirectory, setChatDirectory] = useState<KectChatParticipant[]>([]);
  const [chatFiles, setChatFiles] = useState<KectChatFileAttachment[]>([]);
  const [publicAdminSubmissions, setPublicAdminSubmissions] = useState<KectPublicSubmission[]>([]);
  const [wsConnected, setWsConnected] = useState<boolean>(false);
  const [lastWebRtcSignal, setLastWebRtcSignal] = useState<{ type: string; payload: any } | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // Database Access State (memory-only token, zero default password)
  const [dbAccessToken, setDbAccessToken] = useState<string | null>(null);
  const [dbAccessStatus, setDbAccessStatus] = useState<KectDbAccessStatus>({
    configured: false,
    updatedAt: null,
    authorized: false
  });
  const dbAccessStatusRef = useRef<KectDbAccessStatus>(dbAccessStatus);
  dbAccessStatusRef.current = dbAccessStatus;
  const [mainAdminStatus, setMainAdminStatus] = useState<KectMainAdminAuthStatus>({
    initialized: undefined,
    mustChangePassword: false,
    hasRecoveryKey: false,
    emailGatewayConfigured: false,
    emailGatewayProvider: 'Resend',
    emailGatewayState: 'Pending',
    emailGatewayStatusMessage: 'Status requires authenticated Main Admin session.',
    lockedUntil: null,
    passwordUpdatedAt: null,
    redacted: true,
    setupOpen: false
  });
  const [applicantVerifyTokens, setApplicantVerifyTokens] = useState<Record<string, string>>({});

  // Sync legacy KECT storage
  useEffect(() => {
    localStorage.setItem(KECT_STORAGE_KEYS.REGISTRATIONS, JSON.stringify(registrations));
  }, [registrations]);
  useEffect(() => {
    localStorage.setItem(KECT_STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
  }, [projects]);
  useEffect(() => {
    localStorage.setItem(KECT_STORAGE_KEYS.CHAT, JSON.stringify(chatMessages));
  }, [chatMessages]);
  useEffect(() => {
    localStorage.setItem(KECT_STORAGE_KEYS.AUDIT, JSON.stringify(auditLogs));
  }, [auditLogs]);
  useEffect(() => {
    localStorage.setItem(KECT_STORAGE_KEYS.ENQUIRIES, JSON.stringify(enquiries));
  }, [enquiries]);
  useEffect(() => {
    localStorage.setItem(KECT_STORAGE_KEYS.GALLERY_PHOTOS, JSON.stringify(photos));
  }, [photos]);
  useEffect(() => {
    localStorage.setItem(KECT_STORAGE_KEYS.GALLERY_VIDEOS, JSON.stringify(videos));
  }, [videos]);
  useEffect(() => {
    localStorage.setItem(KECT_STORAGE_KEYS.DOCUMENTS, JSON.stringify(documents));
  }, [documents]);

  // Scrub legacy private storage keys so public visitors never inherit stale private data
  useEffect(() => {
    localStorage.removeItem(UNIFIED_STORAGE_KEYS.APPS);
    localStorage.removeItem(UNIFIED_STORAGE_KEYS.DOCS);
    localStorage.removeItem(UNIFIED_STORAGE_KEYS.NOTIFS);
  }, []);

  useEffect(() => {
    localStorage.setItem(UNIFIED_STORAGE_KEYS.TEAM, JSON.stringify(approvedTeam));
  }, [approvedTeam]);
  useEffect(() => {
    localStorage.setItem(UNIFIED_STORAGE_KEYS.STATE_PCS, JSON.stringify(statePcRecords));
  }, [statePcRecords]);
  useEffect(() => {
    localStorage.setItem(UNIFIED_STORAGE_KEYS.VILLAGE_PROJECTS, JSON.stringify(villageProjects));
  }, [villageProjects]);
  useEffect(() => {
    if (adminSession && adminSession.role !== 'main_admin') {
      localStorage.setItem(UNIFIED_STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(adminSession));
    } else {
      localStorage.removeItem(UNIFIED_STORAGE_KEYS.ADMIN_SESSION);
    }
  }, [adminSession]);

  // Unified Single Super Main Admin SSO sync from AppContext -> KectContext (memory-only, role === 'main_admin' only)
  useEffect(() => {
    const appMainToken = adminServerRole === 'main_admin' && mainAdminServerToken ? mainAdminServerToken : null;
    const prevToken = prevAppMainTokenRef.current;

    if (appMainToken) {
      if (adminSession?.role !== 'main_admin' || adminSession?.token !== appMainToken) {
        setAdminSession({
          role: 'main_admin',
          displayName: mainAdminServerName || 'Super Main Admin',
          token: appMainToken,
          authenticatedAt: new Date().toISOString()
        });
        setIsMainAdminVerified(true);
      }
    } else if (prevToken && adminSession?.role === 'main_admin') {
      setIsMainAdminVerified(false);
      setAdminSession(null);
      setUnifiedApplications([]);
      setNotificationLogs([]);
      setProtectedDocs({});
      setCodRecords([]);
      setCodSummary(null);
      setGeoDiscrepancies([]);
      setPublicAdminSubmissions([]);
      setAdminWingMembers([]);
      setStateChairmenAdmin([]);
      setDbAccessToken(null);
      setDbAccessStatus((prev) => ({ ...prev, authorized: false }));
    }

    prevAppMainTokenRef.current = appMainToken;
  }, [mainAdminServerToken, mainAdminServerName, adminServerRole, adminSession?.role, adminSession?.token]);

  useEffect(() => {
    if (chatSession) {
      localStorage.setItem(UNIFIED_STORAGE_KEYS.CHAT_SESSION, JSON.stringify(chatSession));
    } else {
      localStorage.removeItem(UNIFIED_STORAGE_KEYS.CHAT_SESSION);
    }
  }, [chatSession]);

  // Validate stored admin/member/chairman token on server; only Main Admin keeps isMainAdminVerified
  useEffect(() => {
    if (!adminSession?.token) {
      setIsMainAdminVerified(false);
      setUnifiedApplications([]);
      setNotificationLogs([]);
      setProtectedDocs({});
      setCodRecords([]);
      setCodSummary(null);
      setGeoDiscrepancies([]);
      setAdminWingMembers([]);
      setStateChairmenAdmin([]);
      return;
    }

    let cancelled = false;
    const currentRole = adminSession.role;
    fetch('/api/kect/admin/session', {
      headers: { Authorization: `Bearer ${adminSession.token}` }
    })
      .then((r) => (r.ok ? tryReadJsonResponse(r) : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.authenticated && data.isMainAdmin && data.role === 'main_admin') {
          setIsMainAdminVerified(true);
          setAdminSession((prev) => {
            if (!prev) return prev;
            const nextDisplayName = data.displayName || prev.displayName;
            const nextEmail = data.email || prev.email;
            const nextMustChange = Boolean(data.mustChangePassword);
            if (
              prev.displayName === nextDisplayName &&
              prev.email === nextEmail &&
              Boolean(prev.mustChangePassword) === nextMustChange
            ) {
              return prev;
            }
            return {
              ...prev,
              displayName: nextDisplayName,
              email: nextEmail,
              mustChangePassword: nextMustChange
            };
          });
        } else if (data?.authenticated && (data.role === 'admin_member' || data.role === 'state_chairman')) {
          setIsMainAdminVerified(false);
          setAdminSession((prev) => {
            if (!prev) return prev;
            const nextDisplayName = data.displayName || prev.displayName;
            const nextPermissions = data.permissions || prev.permissions;
            const nextMustChange = Boolean(data.mustChangePassword);
            if (
              prev.displayName === nextDisplayName &&
              Boolean(prev.mustChangePassword) === nextMustChange &&
              JSON.stringify(prev.permissions || null) === JSON.stringify(nextPermissions || null)
            ) {
              return prev;
            }
            return {
              ...prev,
              displayName: nextDisplayName,
              permissions: nextPermissions,
              mustChangePassword: nextMustChange
            };
          });
        } else {
          setIsMainAdminVerified(false);
          setAdminSession(null);
          setUnifiedApplications([]);
          setNotificationLogs([]);
          setProtectedDocs({});
          setCodRecords([]);
          setCodSummary(null);
          setGeoDiscrepancies([]);
          setAdminWingMembers([]);
          setStateChairmenAdmin([]);
          if (currentRole === 'main_admin') {
            setMainAdminServerSession(null);
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsMainAdminVerified(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [adminSession?.token, adminSession?.role]);

  const fetchGeoHierarchy = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (adminSession?.token && isMainAdminVerified) {
        headers.Authorization = `Bearer ${adminSession.token}`;
      }
      const resp = await fetch('/api/kect/geo/hierarchy', { headers });
      if (resp.ok) {
        const data = await tryReadJsonResponse<any>(resp);
        if (data && Array.isArray(data.states)) {
          setDbGeoHierarchy(data.states);
        }
      }
    } catch {
      // keep existing state if offline
    }
  }, [adminSession?.token, isMainAdminVerified]);

  const fetchVillageProjects = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (adminSession?.token && isMainAdminVerified) {
        headers.Authorization = `Bearer ${adminSession.token}`;
      }
      const resp = await fetch('/api/kect/village-projects', { headers });
      if (resp.ok) {
        const data = await tryReadJsonResponse<any>(resp);
        if (data && Array.isArray(data.projects)) {
          setVillageProjects(data.projects);
        }
      }
    } catch {
      // keep cache if offline
    }
  }, [adminSession?.token, isMainAdminVerified]);

  // Initial public sync (runs once on mount so auth updates never re-trigger public rosters)
  useEffect(() => {
    fetch('/api/kect/team')
      .then((r) => (r.ok ? tryReadJsonResponse(r) : null))
      .then((data) => {
        if (data?.members) setApprovedTeam(data.members);
      })
      .catch(() => {});

    fetch('/api/kect/admin-wing/public')
      .then((r) => (r.ok ? tryReadJsonResponse(r) : null))
      .then((data) => {
        if (Array.isArray(data?.members)) setAdminWingPublic(data.members);
      })
      .catch(() => {});

    fetch('/api/kect/state-chairmen/public')
      .then((r) => (r.ok ? tryReadJsonResponse(r) : null))
      .then((data) => {
        if (Array.isArray(data?.chairmen)) {
          setStateChairmenPublic((prev) =>
            JSON.stringify(prev) === JSON.stringify(data.chairmen) ? prev : data.chairmen
          );
        }
      })
      .catch(() => {});
  }, []);

  // Auth-scoped sync of State-PC records, Village Projects & DB Geo Hierarchy
  useEffect(() => {
    const stateHeaders: Record<string, string> = {};
    if (adminSession?.token && isMainAdminVerified) {
      stateHeaders.Authorization = `Bearer ${adminSession.token}`;
    }
    fetch('/api/kect/state-records', { headers: stateHeaders })
      .then((r) => (r.ok ? tryReadJsonResponse(r) : null))
      .then((data) => {
        if (data?.records) setStatePcRecords(data.records);
      })
      .catch(() => {});

    fetchVillageProjects();
    fetchGeoHierarchy();
  }, [fetchVillageProjects, fetchGeoHierarchy, adminSession?.token, isMainAdminVerified]);

  const appendAudit = (entry: string) => {
    setAuditLogs((prev) => [`${new Date().toISOString()} - ${entry}`, ...prev]);
  };

  // Legacy KECT handlers
  const submitRegistration: KectContextType['submitRegistration'] = (data) => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newRefId = `KECT-APP-2026-${randomNum}`;
    const newRecord: KectRegistrationEntry = {
      ...data,
      refId: newRefId,
      status: 'Under State Review',
      level1Approved: false,
      level2Approved: false,
      level3Approved: false,
      appliedDate: new Date().toISOString().split('T')[0],
      validTill: '2029-12-31'
    };
    setRegistrations((prev) => [newRecord, ...prev]);
    appendAudit(`NEW REGISTRATION SUBMITTED: ${newRefId} (${data.name} - ${data.category})`);
    return newRecord;
  };

  const approveRegistrationLevel = (refId: string, level: 1 | 2 | 3) => {
    setRegistrations((prev) =>
      prev.map((app) => {
        if (app.refId !== refId) return app;
        const updated = { ...app };
        if (level === 1) updated.level1Approved = true;
        if (level === 2) updated.level2Approved = true;
        if (level === 3) {
          updated.level3Approved = true;
          updated.status = 'Card Issued';
        } else if (updated.level1Approved && updated.level2Approved) {
          updated.status = 'Approved';
        } else if (updated.level1Approved) {
          updated.status = 'National Scrutiny';
        }
        return updated;
      })
    );
    appendAudit(`APPROVAL LEVEL ${level} APPLIED: ${refId} verified in autonomous KECT workflow.`);
  };

  const rejectRegistration = (refId: string) => {
    setRegistrations((prev) => prev.map((app) => (app.refId === refId ? { ...app, status: 'Rejected' } : app)));
    appendAudit(`APPLICATION REJECTED: ${refId} returned with scrutiny remarks.`);
  };

  const updateProject = (updated: KectProjectActivity) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    appendAudit(`PROJECT UPDATED: #${updated.id} "${updated.title}" updated by Main Admin.`);
  };

  const sendChatMessage = (channel: string, content: string) => {
    const newMsg: KectChatMessage = {
      id: `MSG-${String(chatMessages.length + 1).padStart(3, '0')}`,
      sender: 'Sri Kota Narasimha Murthy',
      role: 'Managing Trustee & Founder',
      level: 'Main Admin',
      channel,
      content: content.trim(),
      timestamp: 'Just now'
    };
    setChatMessages((prev) => [...prev, newMsg]);
    appendAudit(`CHAT BROADCAST [${channel}]: ${newMsg.id} sent.`);
  };

  const deleteChatMessageWithLog = (msgId: string) => {
    setChatMessages((prev) => prev.filter((m) => m.id !== msgId));
    appendAudit(`MAIN ADMIN OVERRIDE: Deleted message ${msgId} by authorized signature.`);
  };

  const logPrintAction = (msgId: string) => {
    appendAudit(`MAIN ADMIN EXPORT: Certified transcript generated for ${msgId}.`);
  };

  const submitEnquiry: KectContextType['submitEnquiry'] = (data) => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const entry: KectEnquiryEntry = {
      ...data,
      refId: `KECT-ENQ-2026-${randomNum}`,
      submittedAt: new Date().toISOString()
    };
    setEnquiries((prev) => [entry, ...prev]);
    appendAudit(`ENQUIRY RECEIVED: ${entry.refId} from ${data.name}`);
    return entry;
  };

  const addGalleryPhoto: KectContextType['addGalleryPhoto'] = (photo) => {
    if (!adminSession || adminSession.role !== 'main_admin' || !isMainAdminVerified) {
      throw new Error('Only verified Super Main Admin can add photos to KECT Gallery.');
    }
    const nextId = photos.reduce((max, p) => Math.max(max, p.id), 0) + 1;
    setPhotos((prev) => [{ ...photo, id: nextId }, ...prev]);
    appendAudit(`MEDIA ADDED: Gallery photo "${photo.title}" uploaded to KECT archives.`);
  };

  const deleteGalleryPhoto = (id: number) => {
    if (!adminSession || adminSession.role !== 'main_admin' || !isMainAdminVerified) {
      throw new Error('Only verified Super Main Admin can remove photos from KECT Gallery.');
    }
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    appendAudit(`MEDIA REMOVED: Gallery photo #${id} archived by Main Admin.`);
  };

  const addDocument: KectContextType['addDocument'] = (doc) => {
    const nextDoc: KectDocumentRecord = {
      ...doc,
      id: `DOC-KECT-${String(documents.length + 1).padStart(2, '0')}`
    };
    setDocuments((prev) => [nextDoc, ...prev]);
    appendAudit(`STATUTORY DOCUMENT UPLOADED: ${nextDoc.id} "${nextDoc.title}" (${nextDoc.referenceNo}).`);
    return nextDoc;
  };

  const deleteDocument = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    appendAudit(`DOCUMENT REMOVED: ${id} removed from KECT statutory vault.`);
  };

  const exportFullBackupJson = () => {
    if (!adminSession || adminSession.role !== 'main_admin' || !isMainAdminVerified) {
      throw new Error('Only authenticated Super Main Admin can export KECT statutory backup JSON.');
    }
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(
        JSON.stringify(
          {
            profile: KECT_STATUTORY_PROFILE,
            administrationBoard: KECT_ADMINISTRATION_BOARD,
            nationalCommittees: KECT_NATIONAL_COMMITTEES,
            cottageSkillSectors: KECT_7_COTTAGE_SECTORS,
            registrations,
            unifiedApplications,
            approvedTeam,
            codRecords,
            villageProjects,
            notificationLogs,
            statePcRecords,
            projects,
            photos,
            videos,
            documents,
            chatMessages,
            enquiries,
            auditLogs,
            exportedAt: new Date().toISOString()
          },
          null,
          2
        )
      );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `kect-india-autonomous-backup-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const resetKectDatabase = () => {
    setRegistrations(INITIAL_KECT_REGISTRATIONS);
    setProjects(INITIAL_KECT_PROJECTS);
    setChatMessages(INITIAL_KECT_CHAT_MESSAGES);
    setAuditLogs(KECT_AUDIT_LOG_INITIAL);
    setPhotos(INITIAL_KECT_PHOTOS);
    setVideos(INITIAL_KECT_VIDEOS);
    setDocuments(INITIAL_KECT_DOCUMENTS);
    setEnquiries([]);
  };

  // ===========================================================================
  // UNIFIED WORKFLOW API
  // ===========================================================================
  const submitUnifiedApplication: KectContextType['submitUnifiedApplication'] = async (appData, uploadedDocs) => {
    try {
      const resp = await fetch('/api/kect/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ application: appData, documents: uploadedDocs })
      });
      const body = await readJsonResponse(resp);
      if (!resp.ok) {
        throw new Error(body.error || 'Submission rejected by server.');
      }

      const savedApp: KectUnifiedApplication = body.application;
      const newNotifs: KectNotificationLog[] = body.notifications || [];

      setUnifiedApplications((prev) => [savedApp, ...prev.filter((a) => a.applicationId !== savedApp.applicationId)]);
      setNotificationLogs((prev) => [...newNotifs, ...prev]);

      const docMap: Record<string, KectUploadedDocument> = {};
      savedApp.documentSummaries.forEach((summary, idx) => {
        if (uploadedDocs[idx]) {
          docMap[summary.id] = {
            ...uploadedDocs[idx],
            id: summary.id,
            uploadedAt: summary.uploadedAt
          };
        }
      });
      setProtectedDocs((prev) => ({ ...prev, ...docMap }));
      appendAudit(`SERVER RECORD SAVED: ${savedApp.applicationId} (${savedApp.fullName})`);
      return { application: savedApp, notifications: newNotifs };
    } catch (err) {
      if (err instanceof TypeError) {
        const now = new Date().toISOString();
        const duplicateKey = appData.skillId || appData.committeeOptionId || appData.type;
        const dup = unifiedApplications.find(
          (a) =>
            a.mobile.trim() === appData.mobile.trim() &&
            a.type === appData.type &&
            (a.skillId || a.committeeOptionId || a.type) === duplicateKey &&
            a.status !== 'Rejected'
        );
        if (dup) {
          throw new Error(`Duplicate application prevented: ${appData.mobile} already exists (${dup.applicationId}).`);
        }

        const rand = Math.floor(10000 + Math.random() * 90000);
        const prefix =
          appData.type === 'skill_development'
            ? 'KECT-SD'
            : appData.type === 'welfare_card'
            ? 'KECT-WC'
            : `KECT-CMT-${(appData.committeeLevel || 'NAT').toUpperCase().slice(0, 3)}`;
        const applicationId = `${prefix}-2026-${rand}`;
        const origin = window.location.origin;
        const trackingLink = `${origin}/#kect-track-${applicationId}`;
        const verificationUrl = `${origin}/#kect-verify-${applicationId}`;

        const docIds: string[] = [];
        const docSummaries: KectUnifiedApplication['documentSummaries'] = [];
        const localDocMap: Record<string, KectUploadedDocument> = {};

        uploadedDocs.forEach((d, idx) => {
          const docId = `DOC-${applicationId}-${idx + 1}`;
          docIds.push(docId);
          docSummaries.push({
            id: docId,
            docType: d.docType,
            label: d.label,
            fileName: d.fileName,
            mimeType: d.mimeType,
            uploadedAt: now
          });
          localDocMap[docId] = { ...d, id: docId, uploadedAt: now };
        });

        const savedApp: KectUnifiedApplication = {
          ...appData,
          applicationId,
          status: 'Pending Approval',
          submittedAt: now,
          updatedAt: now,
          validTill: '2029-12-31',
          trackingLink,
          verificationUrl,
          qrPayload: JSON.stringify({ id: applicationId, verify: verificationUrl }),
          documentIds: docIds,
          documentSummaries: docSummaries,
          history: [
            {
              timestamp: now,
              actor: appData.fullName,
              action: 'Submitted (Offline Queue)',
              note: `Saved in isolated KECT queue for ${appData.state} > ${appData.district}`
            }
          ]
        };

        const channels: Array<'WhatsApp' | 'Email' | 'SMS'> = ['WhatsApp', 'Email', 'SMS'];
        const localNotifs: KectNotificationLog[] = channels.map((ch, idx) => ({
          id: `NTF-LOC-${Date.now()}-${idx}`,
          applicationId,
          stage: 'Application Submitted',
          channel: ch,
          recipient: ch === 'Email' ? appData.email : ch === 'WhatsApp' ? appData.whatsapp || appData.mobile : appData.mobile,
          status: 'Provider Config Required',
          attempts: 1,
          lastAttemptAt: now,
          subject: `KECT INDIA Application Received – ${applicationId}`,
          messageBody: `Submitted for ${appData.fullName} with Pending Approval status.`,
          trackingLink,
          providerResponse: 'Saved offline; connect server notification gateway to dispatch.'
        }));

        setProtectedDocs((prev) => ({ ...prev, ...localDocMap }));
        setUnifiedApplications((prev) => [savedApp, ...prev]);
        setNotificationLogs((prev) => [...localNotifs, ...prev]);
        appendAudit(`OFFLINE APPLICATION SAVED: ${applicationId} (${appData.fullName})`);
        return { application: savedApp, notifications: localNotifs };
      }
      throw err;
    }
  };

  // ===========================================================================
  // COD MANAGEMENT & CARD GENERATION MONITORING (MAIN ADMIN)
  // ===========================================================================
  const fetchCodRecords = useCallback(async () => {
    if (!adminSession || adminSession.role !== 'main_admin') return;
    try {
      const resp = await fetch('/api/kect/admin/cod-records', {
        headers: { Authorization: `Bearer ${adminSession.token}` }
      });
      if (resp.ok) {
        const data = await tryReadJsonResponse<any>(resp);
        if (data) {
          setCodRecords(data.records || []);
          setCodSummary(data.summary || null);
        }
      }
    } catch {
      // ignore offline
    }
  }, [adminSession]);

  const runGeoAudit = useCallback(async () => {
    if (!adminSession || adminSession.role !== 'main_admin') return [];
    const resp = await fetch('/api/kect/admin/geo-audit', {
      headers: { Authorization: `Bearer ${adminSession.token}` }
    });
    const body = await readJsonResponse(resp, 'Geo audit failed.');
    if (!resp.ok) throw new Error(body.error || 'Geo audit failed.');
    setGeoDiscrepancies(body.discrepancies || []);
    return (body.discrepancies || []) as KectGeoDiscrepancy[];
  }, [adminSession]);

  const refreshAdminData = useCallback(async () => {
    if (!adminSession) return;
    const isMain = adminSession.role === 'main_admin';
    const canViewApps =
      adminSession.role === 'admin_member' && Boolean(adminSession.permissions?.canViewApplications);
    if (!isMain && !canViewApps) return;
    try {
      const resp = await fetch('/api/kect/applications', {
        headers: { Authorization: `Bearer ${adminSession.token}` }
      });
      if (resp.ok) {
        const data = await tryReadJsonResponse<any>(resp);
        if (data) {
          setUnifiedApplications(data.applications || []);
          setNotificationLogs(data.notifications || []);
          if (Array.isArray(data.auditLogs) && isMain) setAuditLogs(data.auditLogs);
        }
      } else if (isMain) {
        const errBody =
          resp.status === 422 ? await tryReadJsonResponse<{ httpStatus?: number }>(resp) : null;
        if (
          resp.status === 401 ||
          resp.status === 403 ||
          (resp.status === 422 && errBody?.httpStatus === 403)
        ) {
          setIsMainAdminVerified(false);
          setAdminSession(null);
          setUnifiedApplications([]);
          setNotificationLogs([]);
          return;
        }
      }
      const teamResp = await fetch('/api/kect/team');
      if (teamResp.ok) {
        const td = await tryReadJsonResponse<any>(teamResp);
        if (td?.members) setApprovedTeam(td.members);
      }
      if (isMain) {
        const stResp = await fetch('/api/kect/state-records', {
          headers: { Authorization: `Bearer ${adminSession.token}` }
        });
        if (stResp.ok) {
          const sd = await tryReadJsonResponse<any>(stResp);
          if (sd?.records) setStatePcRecords(sd.records);
        }
        await fetchVillageProjects();
        await fetchGeoHierarchy();
        await runGeoAudit().catch(() => {});
        await fetchCodRecords();
      }
    } catch {
      // Keep local cache if offline
    }
  }, [adminSession, fetchVillageProjects, fetchGeoHierarchy, runGeoAudit, fetchCodRecords]);

  const fetchMainAdminStatus = useCallback(async (tokenOverride?: string): Promise<KectMainAdminAuthStatus> => {
    const activeToken =
      tokenOverride ||
      (adminSession?.role === 'main_admin' ? adminSession.token : null) ||
      mainAdminServerToken;
    const headers: Record<string, string> = {};
    if (activeToken) {
      headers.Authorization = `Bearer ${activeToken}`;
    }
    const resp = await fetch('/api/kect/admin/main-status', { headers });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to check Main Admin status.');
    const isRedacted = Boolean(body.redacted);
    const statusObj: KectMainAdminAuthStatus = isRedacted
      ? {
          initialized: undefined,
          mustChangePassword: false,
          hasRecoveryKey: false,
          emailGatewayConfigured: false,
          emailGatewayProvider: 'Resend',
          emailGatewayState: 'Pending',
          emailGatewayStatusMessage: 'Status requires authenticated Main Admin session.',
          lockedUntil: null,
          passwordUpdatedAt: null,
          redacted: true,
          setupOpen: false
        }
      : {
          initialized: Boolean(body.initialized),
          mustChangePassword: Boolean(body.mustChangePassword),
          hasRecoveryKey: Boolean(body.hasRecoveryKey),
          emailGatewayConfigured: Boolean(body.emailGatewayConfigured),
          emailGatewayProvider: body.emailGatewayProvider || 'Resend',
          emailGatewayState: body.emailGatewayConfigured ? 'Configured' : 'Pending',
          emailGatewayStatusMessage:
            body.emailGatewayStatusMessage ||
            (body.emailGatewayConfigured
              ? 'Resend Email API configured.'
              : 'Resend Email API Pending — RESEND_API_KEY is not configured in server environment.'),
          lockedUntil: body.lockedUntil || null,
          passwordUpdatedAt: body.passwordUpdatedAt || null,
          redacted: false,
          setupOpen: Boolean(body.setupOpen)
        };
    setMainAdminStatus(statusObj);
    return statusObj;
  }, [adminSession?.role, adminSession?.token, mainAdminServerToken]);

  useEffect(() => {
    fetchMainAdminStatus().catch(() => {});
  }, [fetchMainAdminStatus]);

  const initializeMainAdminAccount: KectContextType['initializeMainAdminAccount'] = async (params) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Main-Admin-Bootstrap-Token': params.bootstrapToken
    };
    if (adminSession?.token) headers.Authorization = `Bearer ${adminSession.token}`;
    const resp = await fetch('/api/kect/admin/main-initialize', {
      method: 'POST',
      headers,
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Main Admin initialization failed.');

    const session: KectAdminSession = {
      role: 'main_admin',
      displayName: body.displayName,
      email: body.email,
      mustChangePassword: false,
      token: body.token,
      authenticatedAt: body.authenticatedAt
    };
    setAdminSession(session);
    setIsMainAdminVerified(true);
    setMainAdminServerSession({
      token: session.token,
      displayName: session.displayName,
      role: 'main_admin',
      expiresAt: body.expiresAt || null,
      mfaEnabled: Boolean(body.mfaEnabled)
    });
    await fetchMainAdminStatus(session.token).catch(() => {});

    const appsResp = await fetch('/api/kect/applications', {
      headers: { Authorization: `Bearer ${session.token}` }
    });
    if (appsResp.ok) {
      const data = await tryReadJsonResponse<any>(appsResp);
      if (data) {
        setUnifiedApplications(data.applications || []);
        setNotificationLogs(data.notifications || []);
      }
    }
    return session;
  };

  const finalizeMainAdminLoginSession = async (body: any): Promise<KectAdminSession> => {
    const session: KectAdminSession = {
      role: body.role,
      displayName: body.displayName,
      email: body.email,
      mustChangePassword: Boolean(body.mustChangePassword),
      assignedState: body.assignedState,
      assignedDistrict: body.assignedDistrict,
      assignedMandal: body.assignedMandal,
      assignedVillage: body.assignedVillage,
      token: body.token,
      authenticatedAt: body.authenticatedAt
    };
    setAdminSession(session);
    setIsMainAdminVerified(true);
    if (body.role === 'main_admin') {
      setMainAdminServerSession({
        token: session.token,
        displayName: session.displayName,
        role: 'main_admin',
        expiresAt: body.expiresAt || null,
        mfaEnabled: Boolean(body.mfaEnabled)
      });
    }
    await fetchMainAdminStatus(session.token).catch(() => {});

    const appsResp = await fetch('/api/kect/applications', {
      headers: { Authorization: `Bearer ${session.token}` }
    });
    if (appsResp.ok) {
      const data = await tryReadJsonResponse<any>(appsResp);
      if (data) {
        setUnifiedApplications(data.applications || []);
        setNotificationLogs(data.notifications || []);
      }
    }
    return session;
  };

  const loginKectAdmin: KectContextType['loginKectAdmin'] = async (params) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (adminSession?.token && adminSession.role !== 'main_admin') {
      headers.Authorization = `Bearer ${adminSession.token}`;
    }
    const resp = await fetch('/api/kect/admin/login', {
      method: 'POST',
      headers,
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Admin login failed.');
    if (body.mfaRequired && body.challengeToken) {
      return {
        mfaRequired: true,
        challengeToken: body.challengeToken,
        displayName: body.displayName,
        email: body.email
      };
    }
    if (body.role !== 'main_admin') {
      throw new Error('Access Denied: Dashboard operation is restricted strictly to Main Admin.');
    }

    return finalizeMainAdminLoginSession(body);
  };

  const verifyMainAdminMfa: KectContextType['verifyMainAdminMfa'] = async (params) => {
    const resp = await fetch('/api/kect/admin/login/mfa-verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'MFA verification failed.');
    if (body.role !== 'main_admin') {
      throw new Error('Access Denied: Restricted to Main Admin.');
    }
    return finalizeMainAdminLoginSession(body);
  };

  const changeMainAdminPassword: KectContextType['changeMainAdminPassword'] = async (params) => {
    if (!adminSession?.token || adminSession.role !== 'main_admin') {
      throw new Error('Forbidden: Only authenticated Main Admin can change the Main Admin password.');
    }
    const resp = await fetch('/api/kect/admin/main-change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to change Main Admin password.');

    const nextToken = body.token || adminSession.token;
    const nextName = body.displayName || adminSession.displayName;
    setAdminSession((prev) =>
      prev
        ? {
            ...prev,
            token: nextToken,
            displayName: nextName,
            email: body.email || prev.email,
            mustChangePassword: false,
            authenticatedAt: body.authenticatedAt || prev.authenticatedAt
          }
        : prev
    );
    setMainAdminServerSession({
      token: nextToken,
      displayName: nextName,
      role: 'main_admin',
      expiresAt: body.expiresAt || adminSessionExpiresAt || null,
      mfaEnabled: adminMfaEnabled
    });
    setDbAccessToken(null);
    setDbAccessStatus((prev) => ({ ...prev, authorized: false }));
    await fetchMainAdminStatus().catch(() => {});
  };

  const requestMainAdminRecoveryOtp: KectContextType['requestMainAdminRecoveryOtp'] = async (email) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (adminSession?.token) headers.Authorization = `Bearer ${adminSession.token}`;
    const resp = await fetch('/api/kect/admin/main-forgot/request-otp', {
      method: 'POST',
      headers,
      body: JSON.stringify({ email })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to request recovery OTP.');
    return body;
  };

  const verifyMainAdminRecovery: KectContextType['verifyMainAdminRecovery'] = async (params) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (adminSession?.token) headers.Authorization = `Bearer ${adminSession.token}`;
    const resp = await fetch('/api/kect/admin/main-forgot/verify', {
      method: 'POST',
      headers,
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Main Admin identity verification failed.');
    return body;
  };

  const completeMainAdminPasswordReset: KectContextType['completeMainAdminPasswordReset'] = async (params) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (adminSession?.token) headers.Authorization = `Bearer ${adminSession.token}`;
    const resp = await fetch('/api/kect/admin/main-forgot/reset', {
      method: 'POST',
      headers,
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to reset Main Admin password.');
    setIsMainAdminVerified(false);
    setAdminSession(null);
    setMainAdminServerSession(null);
    setDbAccessToken(null);
    setDbAccessStatus((prev) => ({ ...prev, authorized: false }));
    await fetchMainAdminStatus().catch(() => {});
  };

  const logoutKectAdmin = () => {
    const token = adminSession?.token;
    const wasMainAdmin = adminSession?.role === 'main_admin';
    if (token) {
      fetch('/api/kect/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      }).catch(() => {});
    }
    setIsMainAdminVerified(false);
    setAdminSession(null);
    if (wasMainAdmin) {
      setMainAdminServerSession(null);
    }
    setUnifiedApplications([]);
    setNotificationLogs([]);
    setProtectedDocs({});
    setCodRecords([]);
    setCodSummary(null);
    setGeoDiscrepancies([]);
    setPublicAdminSubmissions([]);
    setAdminWingMembers([]);
    setStateChairmenAdmin([]);
    setDbAccessToken(null);
    setDbAccessStatus((prev) => ({ ...prev, authorized: false }));
    localStorage.removeItem(UNIFIED_STORAGE_KEYS.ADMIN_SESSION);
  };

  const lookupApplicantApplications: KectContextType['lookupApplicantApplications'] = async (query, dob) => {
    try {
      const resp = await fetch('/api/kect/applicant/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, dob })
      });
      const body = await readJsonResponse(resp);
      if (!resp.ok) throw new Error(body.error || 'Not found.');
      return { applications: body.applications || [], notifications: body.notifications || [] };
    } catch (err) {
      if (err instanceof TypeError) {
        const q = query.trim().toLowerCase();
        const found = unifiedApplications.filter(
          (a) =>
            a.applicationId.toLowerCase() === q ||
            a.mobile.toLowerCase() === q ||
            (a.codNumber && a.codNumber.toLowerCase() === q)
        );
        if (found.length === 0) throw new Error('No matching KECT application found.');
        const notifs = notificationLogs.filter((n) => found.some((f) => f.applicationId === n.applicationId));
        return { applications: found, notifications: notifs };
      }
      throw err;
    }
  };

  const requestApplicantOtp: KectContextType['requestApplicantOtp'] = async (applicationId, mobile) => {
    const cleanMobile = mobile.replace(/\D/g, '').slice(-10);
    const resp = await fetch('/api/kect/applicant/otp/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId, mobile: cleanMobile })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to send verification OTP.');
    return body;
  };

  const verifyApplicantOtp: KectContextType['verifyApplicantOtp'] = async (
    applicationId,
    challengeId,
    mobile,
    otp
  ) => {
    const cleanMobile = mobile.replace(/\D/g, '').slice(-10);
    const resp = await fetch('/api/kect/applicant/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId, challengeId, mobile: cleanMobile, otp: otp.trim() })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok || !body.verificationToken) throw new Error(body.error || 'OTP verification failed.');
    setApplicantVerifyTokens((prev) => ({ ...prev, [applicationId]: body.verificationToken }));
    return body;
  };

  const updateApplicantContact: KectContextType['updateApplicantContact'] = async (
    applicationId,
    mobileVerification,
    updates,
    verificationToken
  ) => {
    const activeVerifyToken = verificationToken || applicantVerifyTokens[applicationId] || '';
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (adminSession?.token && adminSession.role === 'main_admin') {
      headers.Authorization = `Bearer ${adminSession.token}`;
    }
    if (activeVerifyToken) {
      headers['x-kect-applicant-verify'] = activeVerifyToken;
    }
    const resp = await fetch('/api/kect/applicant/update-contact', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        applicationId,
        mobileVerification,
        verificationToken: activeVerifyToken || undefined,
        ...updates
      })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to update contact details.');
    const updated: KectUnifiedApplication = body.application;
    setUnifiedApplications((prev) => prev.map((a) => (a.applicationId === applicationId ? updated : a)));
    return updated;
  };

  const verifyOrUpdateApplication: KectContextType['verifyOrUpdateApplication'] = async (
    applicationId,
    action,
    note,
    allocatedTrainingCentre
  ) => {
    if (!adminSession) throw new Error('Admin login required.');
    const resp = await fetch('/api/kect/admin/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify({ applicationId, action, note, allocatedTrainingCentre })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Verification failed.');
    const updated: KectUnifiedApplication = body.application;
    setUnifiedApplications((prev) => prev.map((a) => (a.applicationId === applicationId ? updated : a)));
    if (Array.isArray(body.notifications) && body.notifications.length > 0) {
      setNotificationLogs((prev) => [...body.notifications, ...prev]);
    }
    return updated;
  };

  const approveUnifiedApplication: KectContextType['approveUnifiedApplication'] = async (
    applicationId,
    note,
    allocatedTrainingCentre
  ) => {
    if (!adminSession) throw new Error('Main Admin login required.');
    const resp = await fetch('/api/kect/admin/approve', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify({ applicationId, note, allocatedTrainingCentre })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Approval failed.');
    const updated: KectUnifiedApplication = body.application;
    setUnifiedApplications((prev) => prev.map((a) => (a.applicationId === applicationId ? updated : a)));
    if (body.teamMember) {
      setApprovedTeam((prev) => [body.teamMember, ...prev.filter((m) => m.applicationId !== updated.applicationId)]);
    }
    if (Array.isArray(body.notifications)) {
      setNotificationLogs((prev) => [...body.notifications, ...prev]);
    }
    if (adminSession.role === 'main_admin') {
      fetchCodRecords().catch(() => {});
    }
    appendAudit(`APPROVED BY MAIN ADMIN: ${applicationId} (COD: ${updated.codNumber || updated.issuedCardNumber})`);
    return updated;
  };

  const rejectUnifiedApplication: KectContextType['rejectUnifiedApplication'] = async (applicationId, reason) => {
    if (!adminSession) throw new Error('Main Admin login required.');
    const resp = await fetch('/api/kect/admin/reject', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify({ applicationId, reason })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Rejection failed.');
    const updated: KectUnifiedApplication = body.application;
    setUnifiedApplications((prev) => prev.map((a) => (a.applicationId === applicationId ? updated : a)));
    setApprovedTeam((prev) => prev.filter((m) => m.applicationId !== applicationId));
    if (Array.isArray(body.notifications)) {
      setNotificationLogs((prev) => [...body.notifications, ...prev]);
    }
    if (adminSession.role === 'main_admin') {
      fetchCodRecords().catch(() => {});
    }
    appendAudit(`REJECTED BY MAIN ADMIN: ${applicationId} (${reason})`);
    return updated;
  };

  const retryNotification: KectContextType['retryNotification'] = async (notificationId) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can retry notifications.');
    }
    const resp = await fetch('/api/kect/notifications/retry', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify({ notificationId })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Notification retry failed.');
    const row = body.notification;
    const normalized: KectNotificationLog = {
      id: row.id,
      applicationId: row.application_id || row.applicationId,
      stage: row.stage,
      channel: row.channel,
      recipient: row.recipient,
      status: row.status,
      attempts: row.attempts,
      lastAttemptAt: row.last_attempt_at || row.lastAttemptAt,
      subject: row.subject,
      messageBody: row.message_body || row.messageBody,
      trackingLink: row.tracking_link || row.trackingLink,
      providerResponse: row.provider_response || row.providerResponse
    };
    setNotificationLogs((prev) => prev.map((n) => (n.id === notificationId ? normalized : n)));
    return normalized;
  };

  const fetchProtectedDocument: KectContextType['fetchProtectedDocument'] = async (
    docId,
    applicantMobile,
    applicationId
  ) => {
    const headers: Record<string, string> = {};
    if (adminSession?.token) {
      headers.Authorization = `Bearer ${adminSession.token}`;
    }
    const activeVerifyToken = applicationId ? applicantVerifyTokens[applicationId] : '';
    if (activeVerifyToken) {
      headers['x-kect-applicant-verify'] = activeVerifyToken;
    }
    const qsParams = new URLSearchParams();
    if (applicantMobile) qsParams.set('mobile', applicantMobile);
    if (activeVerifyToken) qsParams.set('token', activeVerifyToken);
    const qs = qsParams.toString() ? `?${qsParams.toString()}` : '';
    const resp = await fetch(`/api/kect/documents/${encodeURIComponent(docId)}${qs}`, { headers });
    if (resp.ok) {
      return await readJsonResponse<KectUploadedDocument>(resp, 'Unable to read document.');
    }
    if (protectedDocs[docId] && (adminSession?.role === 'main_admin' || activeVerifyToken)) {
      return protectedDocs[docId];
    }
    const err = (await tryReadJsonResponse<{ error?: string }>(resp)) || { error: 'Document access denied.' };
    throw new Error(err.error || 'Document access denied.');
  };

  const verifyQrRecord: KectContextType['verifyQrRecord'] = async (idOrCardNo) => {
    try {
      const resp = await fetch(`/api/kect/verify/${encodeURIComponent(idOrCardNo.trim())}`);
      if (resp.ok) return await tryReadJsonResponse<Record<string, unknown>>(resp);
    } catch {
      // fallback
    }
    return null;
  };

  const saveStatePcRecord: KectContextType['saveStatePcRecord'] = async (rec) => {
    if (!adminSession) throw new Error('Admin login required.');
    const resp = await fetch('/api/kect/state-records', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify(rec)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to save State/PC record.');
    const saved: KectStatePcCustomRecord = body.record;
    setStatePcRecords((prev) => [saved, ...prev.filter((r) => r.id !== saved.id)]);
    return saved;
  };

  const deleteStatePcRecord: KectContextType['deleteStatePcRecord'] = async (id) => {
    if (!adminSession) throw new Error('Main Admin login required.');
    const resp = await fetch(`/api/kect/state-records/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminSession.token}` }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Forbidden: Delete denied.');
    setStatePcRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const updateCodStatus: KectContextType['updateCodStatus'] = async (codNumber, cardStatus, reason) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can update COD status.');
    }
    const resp = await fetch('/api/kect/admin/cod-status', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify({ codNumber, cardStatus, reason })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to update COD card status.');
    const updated: KectCodRecord = body.record;
    setCodRecords((prev) => prev.map((r) => (r.codNumber === codNumber ? updated : r)));
    setUnifiedApplications((prev) =>
      prev.map((a) => (a.applicationId === updated.applicationId ? { ...a, cardStatus: updated.cardStatus } : a))
    );
    setApprovedTeam((prev) =>
      prev.map((m) => (m.applicationId === updated.applicationId ? { ...m, cardStatus: updated.cardStatus } : m))
    );
    return updated;
  };

  const retryCodGeneration: KectContextType['retryCodGeneration'] = async (applicationId) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can retry COD card generation.');
    }
    const resp = await fetch(`/api/kect/admin/cod-retry/${encodeURIComponent(applicationId)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminSession.token}` }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Retry generation failed.');
    if (body.application) {
      setUnifiedApplications((prev) =>
        prev.map((a) => (a.applicationId === applicationId ? body.application : a))
      );
    }
    await fetchCodRecords();
  };

  const runCodBackfill = async () => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can run COD backfill.');
    }
    const resp = await fetch('/api/kect/admin/cod-backfill', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminSession.token}` }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'COD backfill failed.');
    await fetchCodRecords();
    await refreshAdminData();
    return Number(body.backfilledCount || 0);
  };

  const exportCodRegistry = async () => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Main Admin required to export COD registry.');
    }
    const resp = await fetch('/api/kect/admin/cod-export', {
      headers: { Authorization: `Bearer ${adminSession.token}` }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'COD export failed.');
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(body, null, 2));
    const anchor = document.createElement('a');
    anchor.setAttribute('href', dataStr);
    anchor.setAttribute('download', `kect-cod-registry-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  // ===========================================================================
  // VILLAGE PROJECTS TRACKING
  // ===========================================================================
  const saveVillageProject: KectContextType['saveVillageProject'] = async (proj) => {
    if (!adminSession) {
      throw new Error('Authorized KECT Admin / Coordinator login required to submit village projects.');
    }
    const resp = await fetch('/api/kect/village-projects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify(proj)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to save village project.');
    const saved: KectVillageProject = body.project;
    setVillageProjects((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
    return saved;
  };

  const updateVillageProjectStatus: KectContextType['updateVillageProjectStatus'] = async (id, updates) => {
    if (!adminSession) throw new Error('Admin login required.');
    const resp = await fetch(`/api/kect/village-projects/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify(updates)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to update project.');
    const updated: KectVillageProject = body.project;
    setVillageProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
    return updated;
  };

  // ===========================================================================
  // 5-LEVEL REAL-TIME WEBSOCKET CHAT NETWORK + TEST DB ISOLATION
  // ===========================================================================
  const buildChatHeaders = useCallback(
    (sess?: KectChatAuthSession | null, extra?: Record<string, string>) => {
      const active = sess || chatSession;
      const isTest = active?.isTestDb ?? chatTestMode;
      const headers: Record<string, string> = {
        ...(extra || {})
      };
      if (active?.chatToken) {
        headers['X-Kect-Chat-Token'] = active.chatToken;
      }
      if (isTest) {
        headers['X-Kect-Test-Db'] = '1';
      }
      return headers;
    },
    [chatSession, chatTestMode]
  );

  const fetchChatDirectory = useCallback(
    async (overrideSession?: KectChatAuthSession) => {
      const active = overrideSession || chatSession;
      if (!active) return [];
      const resp = await fetch('/api/kect/chat/directory', {
        headers: buildChatHeaders(active)
      });
      if (!resp.ok) return [];
      const data = await tryReadJsonResponse<any>(resp);
      if (!data) return [];
      const parts: KectChatParticipant[] = data.participants || [];
      setChatDirectory(parts);
      return parts;
    },
    [chatSession, buildChatHeaders]
  );

  const fetchChatMessages = useCallback(
    async (
      opts?: { channelId?: string; channelType?: string; search?: string; villageDirect?: boolean },
      overrideSession?: KectChatAuthSession
    ) => {
      const active = overrideSession || chatSession;
      if (!active) return [];
      const params = new URLSearchParams();
      if (opts?.channelId) params.set('channelId', opts.channelId);
      if (opts?.channelType) params.set('channelType', opts.channelType);
      if (opts?.search) params.set('search', opts.search);
      if (opts?.villageDirect) params.set('villageDirect', '1');
      if (active.isTestDb) params.set('testDb', '1');

      const resp = await fetch(`/api/kect/chat/messages?${params.toString()}`, {
        headers: buildChatHeaders(active)
      });
      if (!resp.ok) return [];
      const data = await tryReadJsonResponse<any>(resp);
      if (!data) return [];
      const msgs: KectChatNetworkMessage[] = data.messages || [];
      setChatNetworkMessages((prev) => {
        if (!opts?.channelId && !opts?.channelType && !opts?.villageDirect && !opts?.search) {
          return msgs;
        }
        const byId = new Map<string, KectChatNetworkMessage>();
        for (const m of prev) byId.set(m.id, m);
        for (const m of msgs) byId.set(m.id, m);
        return Array.from(byId.values()).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      });
      return msgs;
    },
    [chatSession, buildChatHeaders]
  );

  const fetchChatFiles = useCallback(
    async (search?: string, ext?: string, overrideSession?: KectChatAuthSession) => {
      const active = overrideSession || chatSession;
      if (!active) return [];
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (ext) params.set('ext', ext);
      if (active.isTestDb) params.set('testDb', '1');
      const resp = await fetch(`/api/kect/chat/files?${params.toString()}`, {
        headers: buildChatHeaders(active)
      });
      if (!resp.ok) return [];
      const data = await tryReadJsonResponse<any>(resp);
      if (!data) return [];
      const files: KectChatFileAttachment[] = data.files || [];
      setChatFiles(files);
      return files;
    },
    [chatSession, buildChatHeaders]
  );

  const loginChatSession: KectContextType['loginChatSession'] = async (params) => {
    const useTest = Boolean(params.testDb ?? chatTestMode);
    const resp = await fetch(`/api/kect/chat/auth${useTest ? '?testDb=1' : ''}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(useTest ? { 'X-Kect-Test-Db': '1' } : {})
      },
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) {
      throw new Error(body.error || 'Chat Network authentication denied.');
    }
    const sess: KectChatAuthSession = body.session;
    setChatSession(sess);
    setChatTestMode(Boolean(sess.isTestDb));
    await Promise.all([
      fetchChatMessages(undefined, sess),
      fetchChatDirectory(sess),
      fetchChatFiles(undefined, undefined, sess)
    ]);
    return sess;
  };

  const logoutChatSession = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setWsConnected(false);
    setChatSession(null);
    setChatNetworkMessages([]);
    setChatDirectory([]);
    setChatFiles([]);
  };

  const toggleChatTestMode = (enabled: boolean) => {
    logoutChatSession();
    setChatTestMode(enabled);
  };

  // Manage live WebSocket lifecycle whenever chatSession changes
  useEffect(() => {
    if (!chatSession?.chatToken) {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setWsConnected(false);
      return;
    }

    let closedByEffect = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const connect = () => {
      if (closedByEffect) return;
      const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const url = `${proto}://${window.location.host}/ws/kect-chat?chatToken=${encodeURIComponent(
        chatSession.chatToken
      )}&testDb=${chatSession.isTestDb ? '1' : '0'}`;

      const sock = new WebSocket(url);
      wsRef.current = sock;

      sock.onopen = () => {
        if (!closedByEffect) {
          setWsConnected(true);
          fetchChatDirectory(chatSession);
          fetchChatMessages(undefined, chatSession);
        }
      };

      sock.onmessage = (evt) => {
        try {
          const frame = JSON.parse(evt.data);
          if (!frame || !frame.type) return;
          if (frame.type === 'ws:message' && frame.payload) {
            const msg: KectChatNetworkMessage = frame.payload;
            setChatNetworkMessages((prev) => {
              if (prev.some((m) => m.id === msg.id)) {
                return prev.map((m) => (m.id === msg.id ? msg : m));
              }
              return [...prev, msg];
            });
            if (msg.attachmentMeta) {
              setChatFiles((prev) =>
                prev.some((f) => f.id === msg.attachmentMeta!.id) ? prev : [msg.attachmentMeta!, ...prev]
              );
            }
          } else if (frame.type === 'ws:read' && frame.payload) {
            const { messageId, readBy } = frame.payload;
            setChatNetworkMessages((prev) =>
              prev.map((m) => (m.id === messageId ? { ...m, readBy, deliveryStatus: 'Read' } : m))
            );
          } else if (frame.type === 'ws:review' && frame.payload) {
            const updated: KectChatNetworkMessage = frame.payload;
            setChatNetworkMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
          } else if (frame.type === 'ws:deleted' && frame.payload) {
            const { messageId } = frame.payload;
            setChatNetworkMessages((prev) => prev.filter((m) => m.id !== messageId));
          } else if (frame.type === 'ws:presence' && frame.payload) {
            const { participantId, online } = frame.payload;
            setChatDirectory((prev) =>
              prev.map((p) => (p.participantId === participantId ? { ...p, online } : p))
            );
          } else if (frame.type === 'ws:public_submission' && frame.payload) {
            const sub: KectPublicSubmission = frame.payload;
            setPublicAdminSubmissions((prev) =>
              prev.some((s) => s.communicationId === sub.communicationId)
                ? prev.map((s) => (s.communicationId === sub.communicationId ? sub : s))
                : [sub, ...prev]
            );
          } else if (frame.type === 'ws:public_updated' && frame.payload) {
            const updatedSub: KectPublicSubmission = frame.payload;
            setPublicAdminSubmissions((prev) =>
              prev.map((s) => (s.communicationId === updatedSub.communicationId ? updatedSub : s))
            );
          } else if (frame.type === 'ws:public_message' && frame.payload) {
            const pubMsg: KectPublicSubmissionMessage = frame.payload;
            setPublicAdminSubmissions((prev) =>
              prev.map((s) => {
                if (s.communicationId !== pubMsg.communicationId) return s;
                const existing = s.messages || [];
                const nextMsgs = existing.some((m) => m.id === pubMsg.id) ? existing : [...existing, pubMsg];
                return { ...s, messages: nextMsgs, updatedAt: pubMsg.createdAt };
              })
            );
          } else if (typeof frame.type === 'string' && frame.type.startsWith('webrtc:')) {
            setLastWebRtcSignal({ type: frame.type, payload: frame.payload });
          }
        } catch {
          // ignore invalid JSON frames
        }
      };

      sock.onclose = () => {
        setWsConnected(false);
        if (!closedByEffect) {
          reconnectTimer = setTimeout(connect, 2500);
        }
      };

      sock.onerror = () => {
        setWsConnected(false);
      };
    };

    connect();

    return () => {
      closedByEffect = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setWsConnected(false);
    };
  }, [chatSession, fetchChatDirectory, fetchChatMessages]);

  const sendWebRtcSignal = (type: string, payload: Record<string, any>) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload }));
    }
  };

  const clearWebRtcSignal = () => setLastWebRtcSignal(null);

  const uploadChatFile: KectContextType['uploadChatFile'] = async (file) => {
    if (!chatSession) throw new Error('Chat login required to upload files.');
    const resp = await fetch('/api/kect/chat/files', {
      method: 'POST',
      headers: buildChatHeaders(chatSession, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(file)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'File upload failed.');
    const saved: KectChatFileAttachment = body.file;
    setChatFiles((prev) => [saved, ...prev.filter((f) => f.id !== saved.id)]);
    return saved;
  };

  const downloadChatFile: KectContextType['downloadChatFile'] = async (fileId) => {
    if (!chatSession) throw new Error('Chat login required to download files.');
    const resp = await fetch(`/api/kect/chat/files/${encodeURIComponent(fileId)}`, {
      headers: buildChatHeaders(chatSession)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Download failed.');
    return {
      fileName: body.fileName,
      mimeType: body.mimeType,
      dataUrl: body.dataUrl
    };
  };

  const sendNetworkMessage: KectContextType['sendNetworkMessage'] = async (msg, overrideSession) => {
    const active = overrideSession || chatSession;
    if (!active) throw new Error('Authenticated Chat Network session required.');
    const resp = await fetch('/api/kect/chat/messages', {
      method: 'POST',
      headers: buildChatHeaders(active, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(msg)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Message send failed.');
    const saved: KectChatNetworkMessage = body.message;
    setChatNetworkMessages((prev) =>
      prev.some((m) => m.id === saved.id) ? prev.map((m) => (m.id === saved.id ? saved : m)) : [...prev, saved]
    );
    return saved;
  };

  const markNetworkMessageRead: KectContextType['markNetworkMessageRead'] = async (messageId) => {
    if (!chatSession) return;
    await fetch(`/api/kect/chat/messages/${encodeURIComponent(messageId)}/read`, {
      method: 'POST',
      headers: buildChatHeaders(chatSession)
    }).catch(() => {});
  };

  const reviewVillageDirectMessage: KectContextType['reviewVillageDirectMessage'] = async (
    messageId,
    reviewStatus,
    actionTakenNote
  ) => {
    const headers: Record<string, string> = buildChatHeaders(chatSession, { 'Content-Type': 'application/json' });
    if (adminSession?.token) {
      headers.Authorization = `Bearer ${adminSession.token}`;
    }
    const resp = await fetch(`/api/kect/chat/messages/${encodeURIComponent(messageId)}/review`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ reviewStatus, actionTakenNote })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to update message review status.');
    const updated: KectChatNetworkMessage = body.message;
    setChatNetworkMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    return updated;
  };

  const deleteNetworkMessage: KectContextType['deleteNetworkMessage'] = async (messageId) => {
    const headers: Record<string, string> = buildChatHeaders(chatSession);
    if (adminSession?.token && adminSession.role === 'main_admin') {
      headers.Authorization = `Bearer ${adminSession.token}`;
    }
    const resp = await fetch(`/api/kect/chat/messages/${encodeURIComponent(messageId)}`, {
      method: 'DELETE',
      headers
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Forbidden: Delete failed.');
    setChatNetworkMessages((prev) => prev.filter((m) => m.id !== messageId));
  };

  // ===========================================================================
  // PUBLIC SUGGESTIONS & COMPLAINTS (OPEN ACCESS + OTP + DIRECT MAIN ADMIN)
  // ===========================================================================
  const buildPublicHeaders = useCallback(
    (opts?: { testDb?: boolean; verificationToken?: string; overrideChatSession?: KectChatAuthSession; json?: boolean }) => {
      const activeChat = opts?.overrideChatSession || chatSession;
      const useTest = opts?.testDb ?? chatTestMode;
      const headers: Record<string, string> = {};
      if (opts?.json) headers['Content-Type'] = 'application/json';
      if (useTest) headers['X-Kect-Test-Db'] = '1';
      if (opts?.verificationToken) headers['X-Kect-Public-Verify'] = opts.verificationToken;
      if (activeChat?.chatToken) headers['X-Kect-Chat-Token'] = activeChat.chatToken;
      if (adminSession?.token && adminSession.role === 'main_admin') {
        headers.Authorization = `Bearer ${adminSession.token}`;
      }
      return headers;
    },
    [chatSession, chatTestMode, adminSession]
  );

  const requestPublicOtp: KectContextType['requestPublicOtp'] = async (mobile, purpose, testDb) => {
    const resp = await fetch('/api/kect/public-chat/otp/request', {
      method: 'POST',
      headers: buildPublicHeaders({ testDb, json: true }),
      body: JSON.stringify({ mobile, purpose })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to generate OTP challenge.');
    return body;
  };

  const verifyPublicOtp: KectContextType['verifyPublicOtp'] = async (challengeId, mobile, otp, testDb) => {
    const resp = await fetch('/api/kect/public-chat/otp/verify', {
      method: 'POST',
      headers: buildPublicHeaders({ testDb, json: true }),
      body: JSON.stringify({ challengeId, mobile, otp })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'OTP verification failed.');
    return body;
  };

  const uploadPublicFile: KectContextType['uploadPublicFile'] = async (file, verificationToken, testDb) => {
    const resp = await fetch('/api/kect/public-chat/files', {
      method: 'POST',
      headers: buildPublicHeaders({ testDb, verificationToken, json: true }),
      body: JSON.stringify({ ...file, verificationToken })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'File upload failed.');
    return body.file;
  };

  const submitPublicCommunication: KectContextType['submitPublicCommunication'] = async (payload, testDb) => {
    const resp = await fetch('/api/kect/public-chat/submissions', {
      method: 'POST',
      headers: buildPublicHeaders({ testDb, verificationToken: payload.verificationToken, json: true }),
      body: JSON.stringify(payload)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Public submission failed.');
    return body;
  };

  const trackPublicCommunication: KectContextType['trackPublicCommunication'] = async (params, testDb) => {
    const resp = await fetch('/api/kect/public-chat/track', {
      method: 'POST',
      headers: buildPublicHeaders({ testDb, verificationToken: params.verificationToken, json: true }),
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Tracking lookup failed.');
    return body.submission;
  };

  const replyPublicTrackedSubmission: KectContextType['replyPublicTrackedSubmission'] = async (params, testDb) => {
    const resp = await fetch('/api/kect/public-chat/track/reply', {
      method: 'POST',
      headers: buildPublicHeaders({ testDb, verificationToken: params.verificationToken, json: true }),
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to send follow-up reply.');
    return body.message;
  };

  const fetchPublicAdminSubmissions = useCallback(
    async (testDb?: boolean, overrideChatSession?: KectChatAuthSession) => {
      const resp = await fetch('/api/kect/public-chat/admin/submissions', {
        headers: buildPublicHeaders({ testDb, overrideChatSession })
      });
      const body = await readJsonResponse(resp);
      if (!resp.ok) throw new Error(body.error || 'Forbidden: Main Admin authorization required.');
      const subs: KectPublicSubmission[] = body.submissions || [];
      setPublicAdminSubmissions(subs);
      return subs;
    },
    [buildPublicHeaders]
  );

  const updatePublicSubmissionAction: KectContextType['updatePublicSubmissionAction'] = async (
    communicationId,
    updates,
    testDb
  ) => {
    const resp = await fetch(`/api/kect/public-chat/admin/submissions/${encodeURIComponent(communicationId)}/action`, {
      method: 'POST',
      headers: buildPublicHeaders({ testDb, json: true }),
      body: JSON.stringify(updates)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to update submission status.');
    const updated: KectPublicSubmission = body.submission;
    setPublicAdminSubmissions((prev) =>
      prev.map((s) => (s.communicationId === updated.communicationId ? updated : s))
    );
    return body;
  };

  const replyPublicSubmissionAsAdmin: KectContextType['replyPublicSubmissionAsAdmin'] = async (
    communicationId,
    payload,
    testDb
  ) => {
    const resp = await fetch(`/api/kect/public-chat/admin/submissions/${encodeURIComponent(communicationId)}/reply`, {
      method: 'POST',
      headers: buildPublicHeaders({ testDb, json: true }),
      body: JSON.stringify(payload)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to send Main Admin reply.');
    const savedMsg: KectPublicSubmissionMessage = body.message;
    setPublicAdminSubmissions((prev) =>
      prev.map((s) => {
        if (s.communicationId !== communicationId) return s;
        const existing = s.messages || [];
        return {
          ...s,
          messages: existing.some((m) => m.id === savedMsg.id) ? existing : [...existing, savedMsg],
          updatedAt: savedMsg.createdAt
        };
      })
    );
    return body;
  };

  const downloadPublicSubmissionFile: KectContextType['downloadPublicSubmissionFile'] = async (
    fileId,
    verificationToken,
    testDb
  ) => {
    const resp = await fetch(`/api/kect/public-chat/files/${encodeURIComponent(fileId)}`, {
      headers: buildPublicHeaders({ testDb, verificationToken })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Protected attachment download denied.');
    return {
      fileName: body.fileName,
      mimeType: body.mimeType,
      dataUrl: body.dataUrl
    };
  };

  // ===========================================================================
  // DATABASE ACCESS SECURITY (MAIN ADMIN ONLY, NO DEFAULT PASSWORD)
  // ===========================================================================
  const fetchDbAccessStatus = useCallback(async () => {
    const headers: Record<string, string> = {};
    if (adminSession?.token) headers.Authorization = `Bearer ${adminSession.token}`;
    if (dbAccessToken) headers['X-Kect-Db-Token'] = dbAccessToken;
    try {
      const resp = await fetch('/api/kect/db/status', { headers });
      if (resp.ok) {
        const data = await tryReadJsonResponse<KectDbAccessStatus>(resp);
        if (data) {
          setDbAccessStatus((prev) =>
            prev.configured === data.configured &&
            prev.updatedAt === data.updatedAt &&
            prev.authorized === data.authorized &&
            prev.expiresAt === data.expiresAt
              ? prev
              : data
          );
          if (!data.authorized && dbAccessToken) {
            setDbAccessToken(null);
          }
          return data;
        }
      }
    } catch {
      // keep previous status if offline
    }
    return dbAccessStatusRef.current;
  }, [adminSession?.token, dbAccessToken]);

  useEffect(() => {
    fetchDbAccessStatus();
  }, [fetchDbAccessStatus]);

  const setOrResetDbPassword: KectContextType['setOrResetDbPassword'] = async (action, newPassword) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only authenticated Main Admin can create, change, or reset the Database Access Password.');
    }
    const resp = await fetch('/api/kect/admin/db-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify({ action, newPassword })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to update Database Access Password.');
    // Password change or reset invalidates active DB tokens
    setDbAccessToken(null);
    const nextStatus: KectDbAccessStatus = {
      configured: Boolean(body.configured),
      updatedAt: body.updatedAt || null,
      authorized: false
    };
    setDbAccessStatus(nextStatus);
    return nextStatus;
  };

  const loginDbAccess: KectContextType['loginDbAccess'] = async ({ mainAdminEmail, mainAdminPassword, dbPassword }) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (adminSession?.token) {
      headers.Authorization = `Bearer ${adminSession.token}`;
    }
    const resp = await fetch('/api/kect/db/login', {
      method: 'POST',
      headers,
      body: JSON.stringify({ mainAdminEmail, mainAdminPassword, dbPassword })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Database access denied.');

    if (body.adminSession?.token) {
      const sess: KectAdminSession = {
        role: 'main_admin',
        displayName: body.adminSession.displayName,
        email: body.adminSession.email,
        token: body.adminSession.token,
        authenticatedAt: body.adminSession.authenticatedAt
      };
      setAdminSession(sess);
      setIsMainAdminVerified(true);
    }
    setDbAccessToken(body.dbToken);
    setDbAccessStatus((prev) => ({
      ...prev,
      configured: true,
      authorized: true,
      expiresAt: body.expiresAt || prev.expiresAt || null
    }));
  };

  const logoutDbAccess = async () => {
    if (dbAccessToken) {
      await fetch('/api/kect/db/logout', {
        method: 'POST',
        headers: { 'X-Kect-Db-Token': dbAccessToken }
      }).catch(() => {});
    }
    setDbAccessToken(null);
    setDbAccessStatus((prev) => ({ ...prev, authorized: false, expiresAt: null }));
  };

  const fetchDbDatabases: KectContextType['fetchDbDatabases'] = useCallback(async () => {
    if (!adminSession || adminSession.role !== 'main_admin' || !dbAccessToken) {
      throw new Error('Multi-database inspection requires authenticated Main Admin and Database login.');
    }
    const resp = await fetch('/api/kect/db/databases', {
      headers: {
        Authorization: `Bearer ${adminSession.token}`,
        'X-Kect-Db-Token': dbAccessToken
      }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Unable to list registered databases.');
    return body;
  }, [adminSession, dbAccessToken]);

  const fetchDbRecords: KectContextType['fetchDbRecords'] = useCallback(
    async (table, dbKey = 'kect_india') => {
      if (!adminSession || adminSession.role !== 'main_admin' || !dbAccessToken) {
        throw new Error('Database access requires authenticated Main Admin and Database login.');
      }
      const qs = new URLSearchParams({ dbKey, table });
      const resp = await fetch(`/api/kect/db/records?${qs.toString()}`, {
        headers: {
          Authorization: `Bearer ${adminSession.token}`,
          'X-Kect-Db-Token': dbAccessToken
        }
      });
      const body = await readJsonResponse(resp);
      if (!resp.ok) throw new Error(body.error || 'Database query denied.');
      return body;
    },
    [adminSession, dbAccessToken]
  );

  const updateDbRecord: KectContextType['updateDbRecord'] = async (table, id, updates) => {
    if (!adminSession || adminSession.role !== 'main_admin' || !dbAccessToken) {
      throw new Error('Unauthorized database edit attempt blocked.');
    }
    const resp = await fetch(`/api/kect/db/records/${encodeURIComponent(table)}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`,
        'X-Kect-Db-Token': dbAccessToken
      },
      body: JSON.stringify(updates)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Database record update failed.');
    await fetchVillageProjects();
    await fetchGeoHierarchy();
  };

  const deleteDbRecord: KectContextType['deleteDbRecord'] = async (table, id) => {
    if (!adminSession || adminSession.role !== 'main_admin' || !dbAccessToken) {
      throw new Error('Unauthorized database deletion attempt blocked.');
    }
    const resp = await fetch(`/api/kect/db/records/${encodeURIComponent(table)}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${adminSession.token}`,
        'X-Kect-Db-Token': dbAccessToken
      }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Database record deletion failed.');
    await fetchVillageProjects();
    await fetchGeoHierarchy();
  };

  const exportDbRecords: KectContextType['exportDbRecords'] = async (table = 'all', dbKey = 'kect_india') => {
    if (!adminSession || adminSession.role !== 'main_admin' || !dbAccessToken) {
      throw new Error('Unauthorized database export blocked.');
    }
    const qs = new URLSearchParams({ dbKey, table });
    const resp = await fetch(`/api/kect/db/export?${qs.toString()}`, {
      headers: {
        Authorization: `Bearer ${adminSession.token}`,
        'X-Kect-Db-Token': dbAccessToken
      }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Database export denied.');
    return body;
  };

  const fetchDbHealthInventory: KectContextType['fetchDbHealthInventory'] = useCallback(async () => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only the Super Main Admin can inspect Multi-Database health.');
    }
    const resp = await fetch('/api/admin/backups/inventory', {
      headers: { Authorization: `Bearer ${adminSession.token}` }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Unable to fetch database health inventory.');
    return body;
  }, [adminSession]);

  const fetchBackupSnapshots: KectContextType['fetchBackupSnapshots'] = useCallback(async () => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only the Super Main Admin can view backup snapshots.');
    }
    const resp = await fetch('/api/admin/backups', {
      headers: { Authorization: `Bearer ${adminSession.token}` }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Unable to load backup snapshots.');
    return body;
  }, [adminSession]);

  const createVerifiedBackup: KectContextType['createVerifiedBackup'] = useCallback(
    async (scope = 'all', reason = 'Manual Super Main Admin Backup') => {
      if (!adminSession || adminSession.role !== 'main_admin') {
        throw new Error('Only the Super Main Admin can create database backups.');
      }
      const resp = await fetch('/api/admin/backups/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSession.token}`
        },
        body: JSON.stringify({ scope, reason })
      });
      const body = await readJsonResponse(resp);
      if (!resp.ok) throw new Error(body.error || 'Verified backup creation failed.');
      return body;
    },
    [adminSession]
  );

  const verifyBackupSnapshot: KectContextType['verifyBackupSnapshot'] = useCallback(
    async (snapshotId) => {
      if (!adminSession || adminSession.role !== 'main_admin') {
        throw new Error('Only the Super Main Admin can verify backup snapshots.');
      }
      const resp = await fetch(`/api/admin/backups/${encodeURIComponent(snapshotId)}/verify`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSession.token}` }
      });
      const body = await readJsonResponse(resp);
      if (!resp.ok) throw new Error(body.error || 'Backup verification failed.');
      return body;
    },
    [adminSession]
  );

  const restoreBackupSnapshot: KectContextType['restoreBackupSnapshot'] = useCallback(
    async (snapshotId, confirmPhrase, dbKeys) => {
      if (!adminSession || adminSession.role !== 'main_admin' || !dbAccessToken) {
        throw new Error('Database restoration requires both Super Main Admin login and unlocked Database Access Password.');
      }
      const resp = await fetch(`/api/admin/backups/${encodeURIComponent(snapshotId)}/restore`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSession.token}`,
          'X-Kect-Db-Token': dbAccessToken
        },
        body: JSON.stringify({ confirmPhrase, dbKeys })
      });
      const body = await readJsonResponse(resp);
      if (!resp.ok) throw new Error(body.error || 'Database restoration failed.');
      return body;
    },
    [adminSession, dbAccessToken]
  );

  const fetchDb02Status: KectContextType['fetchDb02Status'] = useCallback(async () => {
    const resp = await fetch('/api/kota-group/db02/status');
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Unable to inspect KOTA GROUP INDIA Database 02 status.');
    return body;
  }, []);

  // ===========================================================================
  // GEO LEVEL LAYOUTS (CHAIRMAN, COMMITTEE, PROJECTS, GALLERY, LIVE CAMERA)
  // ===========================================================================
  const fetchGeoLayoutData: KectContextType['fetchGeoLayoutData'] = useCallback(
    async ({ level, state, district = '', mandal = '', village = '' }) => {
      const qs = new URLSearchParams({ level, state, district, mandal, village });
      const headers: Record<string, string> = {};
      if (adminSession?.token && isMainAdminVerified) {
        headers.Authorization = `Bearer ${adminSession.token}`;
      }
      const resp = await fetch(`/api/kect/geo/layout-data?${qs.toString()}`, { headers });
      const body = await readJsonResponse(resp);
      if (!resp.ok) throw new Error(body.error || 'Failed to load geographical layout data.');
      return body as KectGeoLayoutData;
    },
    [adminSession?.token, isMainAdminVerified]
  );

  const saveGeoChairman: KectContextType['saveGeoChairman'] = async (params) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can update Chairman profile.');
    }
    const resp = await fetch('/api/kect/geo/chairman', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to save Chairman name.');
    return body.chairman as KectGeoChairman;
  };

  const saveGeoCommitteeMember: KectContextType['saveGeoCommitteeMember'] = async (params) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can manage Committee members.');
    }
    const resp = await fetch('/api/kect/geo/committee', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to save Committee member.');
    return body.member as KectGeoCommitteeMember;
  };

  const deleteGeoCommitteeMember: KectContextType['deleteGeoCommitteeMember'] = async (id) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can remove Committee members.');
    }
    const resp = await fetch(`/api/kect/geo/committee/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminSession.token}` }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to remove Committee member.');
  };

  const saveGeoMediaItem: KectContextType['saveGeoMediaItem'] = async (params) => {
    const isMain = adminSession?.role === 'main_admin';
    const canMemberMedia =
      adminSession?.role === 'admin_member' && Boolean(adminSession.permissions?.canManageGeoMedia);
    if (!adminSession || (!isMain && !canMemberMedia)) {
      throw new Error('Only Main Admin or an authorized Administration Member can add gallery or project media.');
    }
    const resp = await fetch('/api/kect/geo/media', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to upload media item.');
    return body.item as KectGeoMediaItem;
  };

  const deleteGeoMediaItem: KectContextType['deleteGeoMediaItem'] = async (id) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can delete media.');
    }
    const resp = await fetch(`/api/kect/geo/media/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminSession.token}` }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to delete media.');
  };

  const saveGeoLiveCamera: KectContextType['saveGeoLiveCamera'] = async (params) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can configure Office Live Camera.');
    }
    const resp = await fetch('/api/kect/geo/camera', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to update Office Live Camera.');
    return body.camera as KectGeoLiveCamera;
  };

  const registerGeoUnit: KectContextType['registerGeoUnit'] = async (params) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can register geographical units.');
    }
    const resp = await fetch('/api/kect/geo/units', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to register geographical unit.');
    await fetchGeoHierarchy();
  };

  const saveGeoProject: KectContextType['saveGeoProject'] = async (proj) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can register State/District/Mandal/Village projects.');
    }
    const resp = await fetch('/api/kect/geo/projects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify(proj)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to save project record.');
    const saved: KectVillageProject = body.project;
    setVillageProjects((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
    await fetchGeoHierarchy();
    return saved;
  };

  const deleteGeoProject: KectContextType['deleteGeoProject'] = async (id) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can delete projects.');
    }
    const resp = await fetch(`/api/kect/geo/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminSession.token}` }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to delete project record.');
    setVillageProjects((prev) => prev.filter((p) => p.id !== id));
  };

  // ===========================================================================
  // ADMINISTRATION WING (10) + ALL-INDIA STATE CHAIRMEN (36) + MEMBER AUTH
  // ===========================================================================
  const fetchAdminWingPublic = useCallback(async () => {
    const resp = await fetch('/api/kect/admin-wing/public');
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to load public Administration Wing roster.');
    const list = (body.members || []) as KectAdminWingPublicMember[];
    setAdminWingPublic(list);
    return list;
  }, []);

  const fetchAdminWingPrivate = useCallback(async () => {
    if (!adminSession?.token) throw new Error('Authentication required.');
    const resp = await fetch('/api/kect/admin/admin-wing', {
      headers: { Authorization: `Bearer ${adminSession.token}` }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to load Administration Wing records.');
    const list = (body.members || []) as KectAdminWingMember[];
    setAdminWingMembers(list);
    return list;
  }, [adminSession?.token]);

  const createAdminWingMember: KectContextType['createAdminWingMember'] = async (payload) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can add Administration Wing members.');
    }
    const resp = await fetch('/api/kect/admin/admin-wing', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify(payload)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to create Administration Member.');
    const saved = body.member as KectAdminWingMember;
    setAdminWingMembers((prev) => [...prev.filter((m) => m.id !== saved.id), saved].sort((a, b) => a.slotNumber - b.slotNumber));
    await fetchAdminWingPublic();
    return saved;
  };

  const updateAdminWingMember: KectContextType['updateAdminWingMember'] = async (memberId, payload) => {
    if (!adminSession?.token) throw new Error('Authentication required.');
    const resp = await fetch(`/api/kect/admin/admin-wing/${encodeURIComponent(memberId)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify(payload)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to update Administration Member.');
    const saved = body.member as KectAdminWingMember;
    setAdminWingMembers((prev) =>
      prev.map((m) => (m.id === saved.id ? saved : m)).sort((a, b) => a.slotNumber - b.slotNumber)
    );
    await fetchAdminWingPublic();
    return saved;
  };

  const updateAdminWingPhoto: KectContextType['updateAdminWingPhoto'] = async (
    memberId,
    photoUrl,
    photoAction = 'replace'
  ) => {
    if (!adminSession?.token) throw new Error('Authentication required.');
    const resp = await fetch(`/api/kect/admin/admin-wing/${encodeURIComponent(memberId)}/photo`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify({ photoUrl, photoAction })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to update photograph.');
    const saved = body.member as KectAdminWingMember;
    setAdminWingMembers((prev) => prev.map((m) => (m.id === saved.id ? saved : m)));
    await fetchAdminWingPublic();
    return saved;
  };

  const setAdminWingStatus: KectContextType['setAdminWingStatus'] = async (memberId, isActive) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can activate or deactivate Administration Members.');
    }
    const resp = await fetch(`/api/kect/admin/admin-wing/${encodeURIComponent(memberId)}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify({ isActive })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to change member status.');
    const saved = body.member as KectAdminWingMember;
    setAdminWingMembers((prev) => prev.map((m) => (m.id === saved.id ? saved : m)));
    await fetchAdminWingPublic();
    return saved;
  };

  const resetAdminWingPassword: KectContextType['resetAdminWingPassword'] = async (memberId, tempPassword) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can reset Administration Member passwords.');
    }
    const resp = await fetch(`/api/kect/admin/admin-wing/${encodeURIComponent(memberId)}/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify({ tempPassword })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to reset temporary password.');
    setAdminWingMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, hasPassword: true, mustChangePassword: true } : m))
    );
  };

  const deleteAdminWingMember: KectContextType['deleteAdminWingMember'] = async (memberId) => {
    if (!adminSession || adminSession.role !== 'main_admin') {
      throw new Error('Only Main Admin can remove Administration Members.');
    }
    const resp = await fetch(`/api/kect/admin/admin-wing/${encodeURIComponent(memberId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminSession.token}` }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to remove Administration Member.');
    setAdminWingMembers((prev) => prev.filter((m) => m.id !== memberId));
    await fetchAdminWingPublic();
  };

  const fetchStateChairmenPublic = useCallback(async () => {
    const resp = await fetch('/api/kect/state-chairmen/public');
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to load public State Chairmen directory.');
    const list = (body.chairmen || []) as KectStateChairmanPublicSummary[];
    setStateChairmenPublic((prev) =>
      JSON.stringify(prev) === JSON.stringify(list) ? prev : list
    );
    return list;
  }, []);

  const fetchStateChairmenAdmin = useCallback(async () => {
    if (!adminSession?.token) throw new Error('Authentication required.');
    const resp = await fetch('/api/kect/admin/state-chairmen', {
      headers: { Authorization: `Bearer ${adminSession.token}` }
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to load State Chairmen records.');
    const list = (body.chairmen || []) as KectGeoChairman[];
    setStateChairmenAdmin(list);
    return list;
  }, [adminSession?.token]);

  const saveStateChairmanRecord: KectContextType['saveStateChairmanRecord'] = async (stateName, payload) => {
    if (!adminSession?.token) throw new Error('Authentication required.');
    const resp = await fetch(`/api/kect/admin/state-chairmen/${encodeURIComponent(stateName)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify(payload)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to save State Chairman record.');
    const saved = body.chairman as KectGeoChairman;
    setStateChairmenAdmin((prev) => [...prev.filter((c) => c.geoId !== saved.geoId), saved]);
    await fetchStateChairmenPublic();
    return saved;
  };

  const loginMemberOrChairman: KectContextType['loginMemberOrChairman'] = async ({ username, password }) => {
    const resp = await fetch('/api/kect/member-auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Login failed.');

    const session: KectAdminSession = {
      role: body.role,
      displayName: body.displayName,
      assignedState: body.assignedState,
      assignedDistrict: body.assignedDistrict,
      memberId: body.memberId,
      username: body.username,
      permissions: body.permissions,
      mustChangePassword: Boolean(body.mustChangePassword),
      token: body.token,
      authenticatedAt: body.authenticatedAt
    };
    setAdminSession(session);
    setIsMainAdminVerified(false);
    return session;
  };

  const changeOwnPassword: KectContextType['changeOwnPassword'] = async ({ currentPassword, newPassword }) => {
    if (!adminSession?.token) throw new Error('Please log in first.');
    const resp = await fetch('/api/kect/member-auth/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`
      },
      body: JSON.stringify({ currentPassword, newPassword })
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to change password.');
    setAdminSession((prev) => (prev ? { ...prev, mustChangePassword: false } : prev));
  };

  const verifyForgotPassword: KectContextType['verifyForgotPassword'] = async (params) => {
    const resp = await fetch('/api/kect/member-auth/forgot-password/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Account verification failed.');
    return body as { verified: boolean; resetToken: string; expiresAt: string; fullName: string };
  };

  const completeForgotPasswordReset: KectContextType['completeForgotPasswordReset'] = async (params) => {
    const resp = await fetch('/api/kect/member-auth/forgot-password/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    const body = await readJsonResponse(resp);
    if (!resp.ok) throw new Error(body.error || 'Failed to reset password.');
  };

  return (
    <KectContext.Provider
      value={{
        registrations,
        projects,
        chatMessages,
        auditLogs,
        enquiries,
        photos,
        videos,
        documents,
        submitRegistration,
        approveRegistrationLevel,
        rejectRegistration,
        updateProject,
        sendChatMessage,
        deleteChatMessageWithLog,
        logPrintAction,
        submitEnquiry,
        addGalleryPhoto,
        deleteGalleryPhoto,
        addDocument,
        deleteDocument,
        exportFullBackupJson,
        resetKectDatabase,
        unifiedApplications,
        notificationLogs,
        approvedTeam,
        statePcRecords,
        dbGeoHierarchy,
        adminSession,
        isMainAdminVerified,
        fetchGeoHierarchy,
        submitUnifiedApplication,
        lookupApplicantApplications,
        requestApplicantOtp,
        verifyApplicantOtp,
        applicantVerifyTokens,
        updateApplicantContact,
        loginKectAdmin,
        verifyMainAdminMfa,
        logoutKectAdmin,
        refreshAdminData,
        verifyOrUpdateApplication,
        approveUnifiedApplication,
        rejectUnifiedApplication,
        retryNotification,
        fetchProtectedDocument,
        verifyQrRecord,
        saveStatePcRecord,
        deleteStatePcRecord,
        codRecords,
        codSummary,
        fetchCodRecords,
        updateCodStatus,
        retryCodGeneration,
        runCodBackfill,
        exportCodRegistry,
        villageProjects,
        geoDiscrepancies,
        fetchVillageProjects,
        saveVillageProject,
        updateVillageProjectStatus,
        runGeoAudit,
        chatSession,
        chatTestMode,
        chatNetworkMessages,
        chatDirectory,
        chatFiles,
        wsConnected,
        lastWebRtcSignal,
        clearWebRtcSignal,
        sendWebRtcSignal,
        loginChatSession,
        logoutChatSession,
        toggleChatTestMode,
        fetchChatMessages,
        fetchChatDirectory,
        fetchChatFiles,
        uploadChatFile,
        downloadChatFile,
        sendNetworkMessage,
        markNetworkMessageRead,
        reviewVillageDirectMessage,
        deleteNetworkMessage,
        publicAdminSubmissions,
        requestPublicOtp,
        verifyPublicOtp,
        uploadPublicFile,
        submitPublicCommunication,
        trackPublicCommunication,
        replyPublicTrackedSubmission,
        fetchPublicAdminSubmissions,
        updatePublicSubmissionAction,
        replyPublicSubmissionAsAdmin,
        downloadPublicSubmissionFile,
        dbAccessStatus,
        dbAccessToken,
        fetchDbAccessStatus,
        setOrResetDbPassword,
        loginDbAccess,
        logoutDbAccess,
        fetchDbDatabases,
        fetchDbRecords,
        updateDbRecord,
        deleteDbRecord,
        exportDbRecords,
        fetchDbHealthInventory,
        fetchBackupSnapshots,
        createVerifiedBackup,
        verifyBackupSnapshot,
        restoreBackupSnapshot,
        fetchDb02Status,
        fetchGeoLayoutData,
        saveGeoChairman,
        saveGeoCommitteeMember,
        deleteGeoCommitteeMember,
        saveGeoMediaItem,
        deleteGeoMediaItem,
        saveGeoLiveCamera,
        registerGeoUnit,
        saveGeoProject,
        deleteGeoProject,
        adminWingPublic,
        adminWingMembers,
        stateChairmenPublic,
        stateChairmenAdmin,
        fetchAdminWingPublic,
        fetchAdminWingPrivate,
        createAdminWingMember,
        updateAdminWingMember,
        updateAdminWingPhoto,
        setAdminWingStatus,
        resetAdminWingPassword,
        deleteAdminWingMember,
        fetchStateChairmenPublic,
        fetchStateChairmenAdmin,
        saveStateChairmanRecord,
        loginMemberOrChairman,
        changeOwnPassword,
        verifyForgotPassword,
        completeForgotPasswordReset,
        mainAdminStatus,
        fetchMainAdminStatus,
        initializeMainAdminAccount,
        changeMainAdminPassword,
        requestMainAdminRecoveryOtp,
        verifyMainAdminRecovery,
        completeMainAdminPasswordReset
      }}
    >
      {children}
    </KectContext.Provider>
  );
};

export const useKect = () => {
  const ctx = useContext(KectContext);
  if (!ctx) {
    throw new Error('useKect must be used within a KectProvider');
  }
  return ctx;
};
