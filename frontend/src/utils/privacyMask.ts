/**
 * Frontend Privacy & Contact Masking Helper
 *
 * Ensures public views, status trackers, and non-Super-Main-Admin dashboards
 * never display raw personal mobile numbers or email addresses.
 */

export const APPROVED_PUBLIC_PHONE = '+91 8247214979';
export const APPROVED_PUBLIC_ALT_PHONE = '+91 891 278 4099';
export const APPROVED_PUBLIC_EMAIL_GROUP = 'kotagroup2017@gmail.com';
export const APPROVED_PUBLIC_EMAIL_KECT = 'kotaeducation@gmail.com';

export function maskPhoneDisplay(raw: unknown): string {
  const s = String(raw || '').trim();
  if (!s) return 'Protected';
  if (s.includes('****') || s.includes('XXXX') || s.toLowerCase().includes('protected')) {
    return s;
  }
  const digits = s.replace(/\D/g, '');
  if (digits.length < 4) return '******';
  const tail = digits.slice(-4);
  if (digits.length >= 11 && digits.startsWith('91')) {
    return `+91 ******${tail}`;
  }
  return `XXXXXX${tail}`;
}

export function maskEmailDisplay(raw: unknown): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s.includes('***@')) return s;
  if (!s.includes('@')) return '***@***';
  const [local, domain] = s.split('@');
  if (!domain) return '***@***';
  const head = local.slice(0, 1) || '*';
  const dParts = domain.split('.');
  const tld = dParts.length > 1 ? `.${dParts[dParts.length - 1]}` : '';
  const hostLead = (dParts[0] || '*').slice(0, 2);
  return `${head}***@${hostLead}***${tld}`;
}
