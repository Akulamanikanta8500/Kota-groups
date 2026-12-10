import { KectCommitteeLevelId } from '../data/kectCommitteesData';

export type KectApplicationType = 'skill_development' | 'welfare_card' | 'committee';

export type KectAppStatus =
  | 'Pending Approval'
  | 'Verified by Jurisdiction Admin'
  | 'Additional Documents Requested'
  | 'Approved'
  | 'Rejected';

export type KectAdminRole =
  | 'main_admin'
  | 'admin_member'
  | 'state_chairman'
  | 'state_admin'
  | 'district_admin'
  | 'mandal_admin'
  | 'village_admin';

export interface KectAdminWingPermissions {
  canViewStateChairmen: boolean;
  canManageGeoMedia: boolean;
  canViewApplications: boolean;
  canViewOwnAccount: boolean;
}

export interface KectAdminSession {
  role: KectAdminRole;
  displayName: string;
  email?: string;
  assignedState?: string;
  assignedDistrict?: string;
  assignedMandal?: string;
  assignedVillage?: string;
  memberId?: string;
  username?: string;
  permissions?: KectAdminWingPermissions;
  mustChangePassword?: boolean;
  token: string;
  authenticatedAt: string;
}

export interface KectUploadedDocument {
  id: string;
  docType: 'photo' | 'identity' | 'address' | 'education' | 'supporting';
  label: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  uploadedAt: string;
}

export interface KectNotificationLog {
  id: string;
  applicationId: string;
  stage:
    | 'Application Submitted'
    | 'Received by Main Admin'
    | 'Application Approved'
    | 'Application Rejected'
    | 'Additional Documents Requested'
    | 'ID Card Generated'
    | 'Download Link Available';
  channel: 'WhatsApp' | 'Email' | 'SMS';
  recipient: string;
  status: 'Dispatched' | 'Provider Config Required' | 'Failed';
  attempts: number;
  lastAttemptAt: string;
  subject: string;
  messageBody: string;
  trackingLink: string;
  providerResponse: string;
}

export type KectCardStatus = 'Active' | 'Suspended' | 'Revoked' | 'Failed';

export interface KectCodRecord {
  codNumber: string;
  cardNumber: string;
  applicationId: string;
  candidateId: string;
  fullName: string;
  cardType: 'Trust ID Card' | 'Welfare Card' | 'Skill Development ID Card';
  committeeLevel: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
  approvalDate: string;
  cardGenerationDate: string;
  generationStatus: 'Generated' | 'Failed';
  generationError?: string;
  cardStatus: KectCardStatus;
  verificationStatus: 'Verified' | 'Suspended' | 'Revoked';
  statusReason?: string;
  updatedAt: string;
}

export interface KectUnifiedApplication {
  applicationId: string;
  issuedCardNumber?: string;
  codNumber?: string;
  cardStatus?: KectCardStatus;
  type: KectApplicationType;
  status: KectAppStatus;
  rejectionReason?: string;
  requestedDocsNote?: string;
  submittedAt: string;
  updatedAt: string;
  approvedAt?: string;
  approvedBy?: string;
  validTill: string;
  privacyConsentAccepted: boolean;
  privacyConsentTimestamp: string;
  declarationAccepted: boolean;
  trackingLink: string;
  cardDownloadLink?: string;
  verificationUrl: string;
  qrPayload: string;

  // Applicant Core Details
  fullName: string;
  fatherOrHusbandName: string;
  dob: string;
  gender?: string;
  bloodGroup?: string;
  mobile: string;
  whatsapp: string;
  email: string;
  residentialAddress: string;
  pincode?: string;
  photoUrl: string;

  // 6-Level Geographical Details
  state: string;
  district: string;
  parliamentaryConstituency: string;
  assemblyConstituency: string;
  mandal: string;
  village: string;

  // Skill Development Specific Fields
  skillCategoryId?: string;
  skillCategoryName?: string;
  skillId?: string;
  skillCode?: string;
  skillName?: string;
  educationalQualification?: string;
  previousExperience?: string;
  trainingRequired?: string;
  preferredTrainingCentre?: string;
  allocatedTrainingCentre?: string;
  employmentInterest?: 'Employment' | 'Self-Employment' | 'Business' | 'SHG Cooperative';

  // Welfare Card Specific Fields
  occupation?: string;
  familyDetails?: string;
  annualFamilyIncome?: string;
  aadhaarNumber?: string;

  // Committee Specific Fields
  committeeLevel?: KectCommitteeLevelId;
  committeeLevelLabel?: string;
  committeeOptionId?: string;
  committeeOptionCode?: string;
  committeeCategoryName?: string;
  committeeDesignation?: string;
  seatSlot?: number;

  // Verification & History
  verifiedByJurisdiction?: string;
  jurisdictionNote?: string;
  history: Array<{
    timestamp: string;
    actor: string;
    action: string;
    note?: string;
  }>;

  // Document Metadata (actual binary stored in protected document vault)
  documentIds: string[];
  documentSummaries: Array<{
    id: string;
    docType: KectUploadedDocument['docType'];
    label: string;
    fileName: string;
    mimeType: string;
    uploadedAt: string;
  }>;
}

export interface KectApprovedTeamEntry {
  memberId: string;
  applicationId: string;
  codNumber?: string;
  cardNumber?: string;
  cardStatus?: KectCardStatus;
  sourceType: KectApplicationType;
  fullName: string;
  photoUrl: string;
  designation: string;
  categoryOrSkill: string;
  committeeLevel?: KectCommitteeLevelId;
  state: string;
  district: string;
  parliamentaryConstituency: string;
  assemblyConstituency: string;
  mandal: string;
  village: string;
  approvedAt: string;
  validTill: string;
  mobileMasked: string;
  emailMasked: string;
}

export interface KectStatePcCustomRecord {
  id: string;
  stateName: string;
  pcName: string;
  pcNumber: number;
  assemblyName?: string;
  districtName?: string;
  mandalName?: string;
  villageName?: string;
  title: string;
  coordinatorName: string;
  coordinatorPhone: string;
  notes: string;
  status: 'Approved' | 'Pending';
  createdBy: string;
  createdAt: string;
}

export type KectVillageProjectCategory =
  | KectStandardProjectCategory
  | 'Mini Departmental Store'
  | 'Skill Development Centre'
  | 'Manufacturing Centre'
  | 'Village School'
  | 'Hospital'
  | 'Blood Donation'
  | 'Welfare Activity'
  | 'Village Development Report';

export type KectVillageProjectStatus =
  | 'Proposed'
  | 'Pending Approval'
  | 'Approved'
  | 'Ongoing'
  | 'Completed';

export interface KectVillageProject {
  id: string;
  state: string;
  district: string;
  parliamentaryConstituency: string;
  assemblyConstituency: string;
  mandal: string;
  village: string;
  category: KectVillageProjectCategory;
  title: string;
  description: string;
  status: KectVillageProjectStatus;
  leadMemberName: string;
  leadMemberId?: string;
  beneficiariesCount?: number;
  budgetOrNotes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface KectGeoDiscrepancy {
  sourceTable: 'applications' | 'team_members' | 'village_projects' | 'state_pc_records';
  recordId: string;
  issue: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
}

export type KectChatLevel = 'national' | 'state' | 'district' | 'mandal' | 'village';
export type KectChatChannelType =
  | 'committee_group'
  | 'staff_group'
  | 'private'
  | 'ho_broadcast'
  | 'reporting_chain'
  | 'village_direct_admin';

export interface KectChatAuthSession {
  chatToken: string;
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
  applicationId?: string;
  isTestDb?: boolean;
}

export interface KectChatFileAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  fileExt: string;
  sizeBytes: number;
  uploadedBy: string;
  uploadedAt: string;
}

export interface KectChatNetworkMessage {
  id: string;
  channelId: string;
  channelType: KectChatChannelType;
  level: KectChatLevel;
  senderId: string;
  senderName: string;
  senderDesignation: string;
  senderLevel: KectChatLevel;
  senderState: string;
  senderDistrict: string;
  senderMandal: string;
  senderVillage: string;
  recipientId?: string;
  targetState?: string;
  targetDistrict?: string;
  targetMandal?: string;
  targetVillage?: string;
  content: string;
  mediaKind: 'text' | 'file' | 'audio' | 'video';
  attachmentId?: string;
  attachmentMeta?: KectChatFileAttachment | null;
  replyToId?: string;
  replySnippet?: string;
  forwardedFromId?: string;
  directTopic?: 'Complaint' | 'Suggestion' | 'Urgent Information' | 'Project Report' | 'General';
  reviewStatus?: 'Sent' | 'Reviewed' | 'Action Taken';
  actionTakenNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  deliveryStatus: 'Sent' | 'Delivered' | 'Read';
  readBy: string[];
  createdAt: string;
}

export type KectPublicSubmissionType = 'Suggestion' | 'Complaint';
export type KectPublicSubmissionCategory = 'Suggestion' | 'Complaint' | 'Feedback' | 'General Enquiry';
export type KectPublicPreferredMethod = 'Phone Call' | 'SMS' | 'WhatsApp' | 'Email';
export type KectPublicSubmissionStatus = 'Submitted' | 'Under Review' | 'Assigned' | 'Resolved' | 'Closed';

export interface KectPublicHistoryEntry {
  timestamp: string;
  actor: string;
  action: string;
  note?: string;
}

export interface KectPublicSubmissionMessage {
  id: string;
  communicationId: string;
  senderRole: 'public' | 'main_admin';
  senderName: string;
  messageText: string;
  attachmentId?: string;
  attachmentMeta?: KectChatFileAttachment | null;
  deliveryChannel?: string;
  deliveryStatus?: string;
  deliveryNote?: string;
  createdAt: string;
}

export interface KectPublicSubmission {
  communicationId: string;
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
  status: KectPublicSubmissionStatus;
  assignedTo?: string;
  adminRemarks?: string;
  privacyConsentAccepted: boolean;
  privacyConsentAt: string;
  history: KectPublicHistoryEntry[];
  createdAt: string;
  updatedAt: string;
  messages?: KectPublicSubmissionMessage[];
}

export type KectGeoLevel = 'state' | 'district' | 'mandal' | 'village';

export type KectStandardProjectCategory =
  | 'Mini Departmental Stores'
  | 'Skill Development Training Centres'
  | 'Manufacturing Units'
  | 'Schools'
  | 'Housing 🏡'
  | 'Ashramams'
  | 'Risky Homes'
  | 'Agricultural Projects'
  | 'Energy Systems'
  | 'Water Projects'
  | 'Medical Services'
  | 'Hospitals 🏥';

export type KectApprovalState = 'Pending' | 'Approved' | 'Rejected';

export interface KectGeoChairman {
  geoId: string;
  level: KectGeoLevel;
  state: string;
  district?: string;
  mandal?: string;
  village?: string;
  chairmanName: string;
  roleTitle: string;
  photoUrl?: string;
  designation?: string;
  memberId?: string;
  contactDetails?: string;
  email?: string;
  appointmentDate?: string;
  approvalStatus?: KectApprovalState;
  isActive?: boolean;
  hasCredentials?: boolean;
  username?: string;
  updatedBy?: string;
  updatedAt?: string;
}

export interface KectAdminWingMember {
  id: string;
  slotNumber: number;
  memberCode: string;
  fullName: string;
  designation: string;
  department: string;
  state: string;
  district: string;
  contactDetails: string;
  email: string;
  joiningDate: string;
  photoUrl: string;
  isActive: boolean;
  username: string;
  hasPassword: boolean;
  mustChangePassword: boolean;
  permissions: KectAdminWingPermissions;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface KectAdminWingPublicMember {
  id: string;
  slotNumber: number;
  memberCode: string;
  fullName: string;
  designation: string;
  department: string;
  state: string;
  district: string;
  joiningDate: string;
  photoUrl: string;
  isActive: boolean;
}

export interface KectStateChairmanPublicSummary {
  geoId: string;
  state: string;
  chairmanName: string;
  designation: string;
  memberId?: string;
  photoUrl?: string;
  appointmentDate?: string;
  isAppointed: boolean;
}

export interface KectGeoCommitteeMember {
  id: string;
  geoId: string;
  level: KectGeoLevel;
  state: string;
  district: string;
  mandal: string;
  village: string;
  fullName: string;
  designation: string;
  hierarchyRank: number;
  photoUrl: string;
  isApproved: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface KectGeoMediaItem {
  id: string;
  geoId: string;
  level: KectGeoLevel;
  state: string;
  district: string;
  mandal: string;
  village: string;
  projectCategory?: string;
  mediaType: 'photo' | 'video';
  title: string;
  mediaUrl: string;
  caption?: string;
  isPublic: boolean;
  createdBy: string;
  createdAt: string;
}

export interface KectGeoLiveCamera {
  id: string;
  geoId: string;
  level: KectGeoLevel;
  state: string;
  district: string;
  mandal: string;
  village: string;
  title: string;
  streamUrl?: string;
  isAuthorized: boolean;
  isPublic: boolean;
  statusNote?: string;
  updatedBy?: string;
  updatedAt?: string;
}

export interface KectGeoLayoutData {
  geoId: string;
  level: KectGeoLevel;
  chairman: KectGeoChairman;
  committeeMembers: KectGeoCommitteeMember[];
  mediaItems: KectGeoMediaItem[];
  liveCameras: KectGeoLiveCamera[];
  customBannerUrl?: string;
}

export interface KectDbAccessStatus {
  configured: boolean;
  updatedAt: string | null;
  authorized: boolean;
  expiresAt?: string | null;
  sessionTtlMinutes?: number;
}

export interface KectStateChairmanProfile {
  stateKey: string;
  stateName: string;
  stateCode?: string;
  stateType?: 'State' | 'Union Territory';
  capital?: string;
  chairmanName: string;
  designation: string;
  memberId: string;
  phone?: string;
  email?: string;
  appointmentDate?: string;
  approvalStatus: KectApprovalState | 'Unappointed';
  isActive: boolean;
  photoUrl?: string;
  photoAssetId?: string;
  photoVersionCount?: number;
  allowSelfProfileUpdate?: boolean;
  username?: string;
  hasCredentials?: boolean;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface KectMemberAuthSession {
  token: string;
  accountType: 'admin_member' | 'state_chairman';
  accountId: string;
  username: string;
  displayName: string;
  designation: string;
  assignedState?: string;
  permissions: KectAdminWingPermissions;
  mustChangePassword: boolean;
  authenticatedAt: string;
}

export interface KectMediaArchiveEntry {
  id: string;
  entityType: string;
  entityKey: string;
  versionNum: number;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  isCurrent: boolean;
  uploadedBy: string;
  createdAt: string;
  assetUrl: string;
}

export interface KectMainAdminAuthStatus {
  initialized?: boolean;
  mustChangePassword: boolean;
  hasRecoveryKey: boolean;
  emailGatewayConfigured: boolean;
  emailGatewayProvider?: string;
  emailGatewayState?: 'Configured' | 'Pending';
  emailGatewayStatusMessage?: string;
  lockedUntil: string | null;
  passwordUpdatedAt: string | null;
  redacted?: boolean;
  setupOpen?: boolean;
}

export type ManagedDbKind = 'vault' | 'kect' | 'kota_group' | 'circle' | 'support';

export interface ManagedDbHealthItem {
  dbKey: string;
  label: string;
  kind: ManagedDbKind;
  dbFile: string;
  sizeBytes: number;
  tableCount: number;
  rowCountTotal: number;
  integrityCheck: string;
  updatedAt: string | null;
}

export interface ManagedDatabaseInspectionItem {
  dbKey: string;
  label: string;
  kind: ManagedDbKind;
  dbFile: string;
  tableCount: number;
  rowCountTotal: number;
  tables: string[];
  writableInConsole: boolean;
}

export interface BackupSnapshotFileEntry {
  dbKey: string;
  label: string;
  kind: ManagedDbKind;
  relativeTarget: string;
  backupFilename: string;
  sizeBytes: number;
  sha256: string;
  rowCountTotal: number;
  integrityCheck: string;
}

export interface BackupSnapshotRecord {
  snapshotId: string;
  kind: 'manual' | 'scheduled' | 'pre_migration' | 'pre_restore';
  scope: string;
  reason: string;
  dbCount: number;
  totalBytes: number;
  manifestSha256: string;
  integrityVerified: boolean;
  createdBy: string;
  createdAt: string;
  lastVerifiedAt: string | null;
  lastRestoredAt: string | null;
  filesPresentOnDisk: boolean;
  files: BackupSnapshotFileEntry[];
}

export interface BackupVerificationResult {
  verified: boolean;
  verifiedAt: string;
  results: Array<{ dbKey: string; exists: boolean; sha256Match: boolean; integrityCheck: string }>;
}

export interface BackupRestoreResult {
  restored: boolean;
  restoredAt: string;
  preRestoreRollbackSnapshotId: string;
  restoredDatabases: Array<{ dbKey: string; integrityOk: boolean }>;
  databases: ManagedDbHealthItem[];
  snapshots: BackupSnapshotRecord[];
}

export interface KotaGroupDb02Summary {
  dbKey: string;
  dbFile: string;
  dbRole: string;
  firmName: string;
  firmRegNumber: string;
  initializedAt: string | null;
  updatedAt: string | null;
  counts: Record<string, number>;
}


