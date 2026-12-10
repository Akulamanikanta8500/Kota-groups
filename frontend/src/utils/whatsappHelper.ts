export const OFFICIAL_WHATSAPP_DIGITS = '918247214979';
export const OFFICIAL_WHATSAPP_DISPLAY = '+91 8247214979';

export type WhatsAppNotificationEventType =
  | 'REGISTRATION_RECEIVED'
  | 'APPLICATION_ID_GENERATED'
  | 'APPROVAL'
  | 'REJECTION'
  | 'APPLICATION_STATUS';

export interface WhatsAppConsentPreferences {
  optedIn: boolean;
  allowRegistrationAlerts: boolean;
  allowIdAlerts: boolean;
  allowApprovalRejectionAlerts: boolean;
  allowStatusAlerts: boolean;
}

export function normalizeIndianPhoneDigits(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]\d{9}$/.test(digits.slice(1))) {
    return `91${digits.slice(1)}`;
  }
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return digits;
  }
  return digits.length >= 10 && digits.length <= 15 ? digits : '';
}

export function buildOfficialWhatsAppChatUrl(message?: string): string {
  const base = `https://wa.me/${OFFICIAL_WHATSAPP_DIGITS}`;
  if (!message || !message.trim()) return base;
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}
