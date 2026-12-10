export type CircleWorkflowStatus =
  | 'Pending'
  | 'CEO Approved'
  | 'Managing Partner Approved'
  | 'Main Admin Final Approved';

export type CircleActorRole = 'ceo' | 'managing_partner' | 'main_admin';

export interface CircleGovernanceSummary {
  circleId: string;
  circleName: string;
  shortTag: string;
  dbIsolated: boolean;
  dbFile: string;
  hasCeo: boolean;
  hasManagingPartner: boolean;
  counts: {
    pending: number;
    ceoApproved: number;
    mpApproved: number;
    finalApproved: number;
    total: number;
  };
}

export interface CircleStageApproval {
  id: string;
  decision: string;
  approverId: string;
  approverName: string;
  approverRole: CircleActorRole;
  remarks: string;
  approvedAt: string;
  ceoApprovalId?: string;
  mpApprovalId?: string;
}

export interface CircleAuditRecord {
  id: number;
  circleId: string;
  entryId: string | null;
  stage: string;
  action: string;
  fromStatus: string | null;
  toStatus: string | null;
  actorRole: string;
  actorId: string;
  actorName: string;
  remarks: string | null;
  timestamp: string;
}

export interface CircleGovernanceEntry {
  entryId: string;
  circleId: string;
  title: string;
  entryType: string;
  applicantName: string;
  applicantMobile: string;
  locationSummary: string;
  amountOrScope: string;
  description: string;
  overallStatus: CircleWorkflowStatus;
  operationalActive: boolean;
  createdByRole: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  ceoApproval: CircleStageApproval | null;
  managingPartnerApproval: CircleStageApproval | null;
  mainAdminApproval: CircleStageApproval | null;
  auditHistory: CircleAuditRecord[];
}

export interface CircleOfficerInfo {
  id: string;
  circleId: string;
  role: 'ceo' | 'managing_partner';
  fullName: string;
  designation: string;
  username?: string;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
}

export interface CircleAuthSession {
  token: string;
  circleId: string;
  circleName: string;
  role: CircleActorRole;
  actorId: string;
  actorName: string;
  designation: string;
  authenticatedAt: string;
}

export const EXCLUDED_GOVERNANCE_CIRCLES = new Set([
  'kota_education_and_charitable_trust',
  'indians_power'
]);

export function formatGovernanceTimestamp(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

export function getStatusButtonClasses(status: CircleWorkflowStatus): string {
  switch (status) {
    case 'Pending':
      return 'bg-orange-500 hover:bg-orange-600 text-white border border-orange-600';
    case 'CEO Approved':
      return 'bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700';
    case 'Managing Partner Approved':
      return 'bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700';
    case 'Main Admin Final Approved':
      return 'bg-blue-600 hover:bg-blue-700 text-white border border-blue-700';
  }
}

export function getStatusSurfaceClasses(status: CircleWorkflowStatus): string {
  switch (status) {
    case 'Pending':
      return 'bg-orange-50 text-orange-900 border border-orange-300';
    case 'CEO Approved':
      return 'bg-emerald-50 text-emerald-900 border border-emerald-300';
    case 'Managing Partner Approved':
      return 'bg-emerald-50 text-emerald-900 border border-emerald-300';
    case 'Main Admin Final Approved':
      return 'bg-blue-50 text-blue-900 border border-blue-300';
  }
}
