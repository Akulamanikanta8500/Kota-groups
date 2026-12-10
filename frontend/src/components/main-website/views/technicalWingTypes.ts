export const TECHNICAL_SUPPORT_CATEGORIES = [
  'Mobile Application Support',
  'Website Support',
  'Login and Registration Problems',
  'Technical Errors',
  'Database and Server Problems',
  'Email and WhatsApp Integration',
  'Audio and Video Call Problems',
  'Other Technical Issues'
] as const;

export type TechnicalSupportCategory = (typeof TECHNICAL_SUPPORT_CATEGORIES)[number];

export interface TechWingChatSession {
  chatToken: string;
  participantId: string;
  fullName: string;
  designation: string;
  roleType: 'main_admin' | 'tech_support_staff' | 'public_tech_guest';
  level: string;
  state: string;
  district: string;
  mandal: string;
  village: string;
  isTestDb?: boolean;
}

export interface TechWingDirectoryParticipant {
  participantId: string;
  fullName: string;
  designation: string;
  roleType: string;
  level: string;
  state: string;
  district: string;
  online: boolean;
}

export interface TechWingChatAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  fileExt: string;
  sizeBytes: number;
  uploadedBy: string;
  uploadedAt: string;
}

export interface TechWingChatMessage {
  id: string;
  channelId: string;
  channelType: string;
  senderId: string;
  senderName: string;
  senderDesignation: string;
  recipientId?: string;
  content: string;
  mediaKind: string;
  attachmentId?: string;
  attachmentMeta?: TechWingChatAttachment | null;
  deliveryStatus: string;
  readBy: string[];
  createdAt: string;
}

export interface TechWingAvailability {
  humanSupportOnline: boolean;
  humanAgentsOnlineCount: number;
  automatedDeskActive: boolean;
  withinStandardHumanHours: boolean;
  standardHumanHoursLabel: string;
  serverTimeIst: string;
  staffSummary: Array<{
    participantId: string;
    fullName: string;
    designation: string;
    specialization: string;
    online: boolean;
  }>;
}

export interface TechWingTicketReply {
  id: string;
  ticketId: string;
  senderRole: string;
  senderId: string;
  senderName: string;
  messageText: string;
  isAutomated: boolean;
  createdAt: string;
}

export interface TechWingTicketHistoryItem {
  timestamp: string;
  action: string;
  actor: string;
  status: string;
  note?: string;
}

export interface TechWingTicket {
  ticketId: string;
  circleId: string;
  circleName: string;
  category: string;
  fullName: string;
  mobile: string;
  email?: string;
  subject: string;
  description: string;
  status: 'Pending' | 'Processing' | 'Resolved' | 'Closed';
  assignedStaffId?: string;
  assignedStaffName?: string;
  attachmentFileId?: string;
  attachmentMeta?: TechWingChatAttachment | null;
  autoAcknowledged: boolean;
  autoAckNote?: string;
  history: TechWingTicketHistoryItem[];
  createdAt: string;
  updatedAt: string;
  replies?: TechWingTicketReply[];
}

export interface TechWingStaffMember {
  id: string;
  participantId: string;
  fullName: string;
  designation: string;
  specialization: string;
  username: string;
  isActive: boolean;
  online: boolean;
  createdBy: string;
  createdAt: string;
}

export interface TechWingAdminAuth {
  token: string;
  role: 'main_admin' | 'tech_support_staff';
  displayName: string;
  participantId: string;
  email?: string;
}

export interface TechWingBlockedUser {
  id: string;
  participant_id?: string | null;
  mobile?: string | null;
  reason: string;
  blocked_by: string;
  is_active: number;
  created_at: string;
}

export interface TechWingAbuseReport {
  id: string;
  reporter_id: string;
  reporter_name: string;
  reported_participant_id?: string | null;
  ticket_id?: string | null;
  reason: string;
  details?: string | null;
  status: string;
  reviewed_by?: string | null;
  created_at: string;
}
