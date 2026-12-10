/**
 * Stage 2 Field-Level Privacy & PII Masking Engine
 *
 * Strictly enforces:
 * - Super Main Admin (`main_admin`) receives full unmasked records.
 * - ALL other users (public, state_admin, district_admin, mandal_admin,
 *   village_admin, admin_member, state_chairman, ceo, managing_partner,
 *   tech_support_staff, chat participants) receive strictly masked phone numbers,
 *   WhatsApp numbers, and email addresses across every payload and text field.
 */

export function maskPhone(raw: unknown): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  const digits = s.replace(/\D/g, '');
  if (digits.length < 4) return '******';
  const tail = digits.slice(-4);
  if (digits.length >= 11 && digits.startsWith('91')) {
    return `+91 ******${tail}`;
  }
  return `XXXXXX${tail}`;
}

export function maskEmail(raw: unknown): string {
  const s = String(raw || '').trim();
  if (!s || !s.includes('@')) return s ? '***@***' : '';
  const [local, domain] = s.split('@');
  if (!domain) return '***@***';
  const head = local.slice(0, 1) || '*';
  const dParts = domain.split('.');
  const tld = dParts.length > 1 ? `.${dParts[dParts.length - 1]}` : '';
  const hostLead = (dParts[0] || '*').slice(0, 2);
  return `${head}***@${hostLead}***${tld}`;
}

const EMBEDDED_EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const EMBEDDED_PHONE_RE = /(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g;

export function maskFreeTextPii(raw: unknown): string {
  const s = String(raw || '');
  if (!s) return '';
  return s
    .replace(EMBEDDED_EMAIL_RE, (m) => maskEmail(m))
    .replace(EMBEDDED_PHONE_RE, (m) => maskPhone(m));
}

const PHONE_KEY_RE = /(phone|mobile|whatsapp|contact|tel|fax)/i;
const EMAIL_KEY_RE = /email/i;

export function maskStructuredPii<T>(value: T, isMainAdmin: boolean): T {
  if (isMainAdmin || value === null || value === undefined) {
    return value;
  }
  if (typeof value === 'string') {
    return maskFreeTextPii(value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => maskStructuredPii(item, false)) as unknown as T;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === null || v === undefined) {
        out[k] = v;
      } else if (typeof v === 'string') {
        if (EMAIL_KEY_RE.test(k)) {
          out[k] = maskEmail(v);
        } else if (PHONE_KEY_RE.test(k)) {
          out[k] = maskPhone(v);
        } else {
          out[k] = maskFreeTextPii(v);
        }
      } else if (typeof v === 'object') {
        out[k] = maskStructuredPii(v, false);
      } else {
        out[k] = v;
      }
    }
    return out as T;
  }
  return value;
}

export function maskKectApplication<T extends Record<string, any>>(appObj: T, isMainAdmin: boolean): T {
  if (isMainAdmin || !appObj) return appObj;
  const masked = maskStructuredPii(appObj, false);
  return {
    ...masked,
    mobile: maskPhone(appObj.mobile),
    whatsapp: maskPhone(appObj.whatsapp || appObj.mobile),
    email: maskEmail(appObj.email),
    emergencyContact: appObj.emergencyContact ? maskPhone(appObj.emergencyContact) : appObj.emergencyContact,
    address: appObj.address ? '[Protected Address — Super Main Admin Only]' : '',
    piiMasked: true
  };
}

export function maskCircleEntry<T extends Record<string, any>>(entry: T, isMainAdmin: boolean): T {
  if (isMainAdmin || !entry) return entry;
  return {
    ...entry,
    title: maskFreeTextPii(entry.title),
    amountOrScope: maskFreeTextPii(entry.amountOrScope),
    description: maskFreeTextPii(entry.description),
    applicantMobile: entry.applicantMobile ? maskPhone(entry.applicantMobile) : '',
    applicantEmail: entry.applicantEmail ? maskEmail(entry.applicantEmail) : undefined,
    payload: entry.payload ? maskStructuredPii(entry.payload, false) : entry.payload,
    piiMasked: true
  };
}

export function maskAdminWingRecord<T extends Record<string, any>>(member: T, isMainAdmin: boolean): T {
  if (isMainAdmin || !member) return member;
  return {
    ...member,
    contactDetails: member.contactDetails ? maskPhone(member.contactDetails) : 'Protected',
    email: member.email ? maskEmail(member.email) : 'Protected',
    piiMasked: true
  };
}
