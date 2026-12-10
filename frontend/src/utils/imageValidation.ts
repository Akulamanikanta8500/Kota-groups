export const ALLOWED_PHOTO_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
export const ALLOWED_PHOTO_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
export const MAX_PHOTO_UPLOAD_BYTES = 18 * 1024 * 1024;

function hasPolyglotMarkup(bytes: Uint8Array): boolean {
  const headText = new TextDecoder('latin1').decode(bytes.subarray(0, Math.min(bytes.length, 2048))).toLowerCase();
  return (
    headText.includes('<svg') ||
    headText.includes('<script') ||
    headText.includes('<!doctype html') ||
    headText.includes('<html')
  );
}

export function verifyClientImageMagicBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 12 || hasPolyglotMarkup(bytes)) {
    return false;
  }
  const cleanMime = mimeType.toLowerCase();
  if (cleanMime === 'image/png') {
    const isPngSig =
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a;
    const isIhdr =
      bytes.length >= 24 &&
      bytes[12] === 0x49 &&
      bytes[13] === 0x48 &&
      bytes[14] === 0x44 &&
      bytes[15] === 0x52;
    return isPngSig && isIhdr;
  }
  if (cleanMime === 'image/jpeg' || cleanMime === 'image/jpg') {
    const isSoi = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const fourth = bytes[3];
    const validMarker =
      (fourth >= 0xe0 && fourth <= 0xef) ||
      fourth === 0xdb ||
      (fourth >= 0xc0 && fourth <= 0xcf) ||
      fourth === 0xfe;
    return isSoi && validMarker;
  }
  if (cleanMime === 'image/webp') {
    const isRiff =
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
    const isWebp =
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
    return isRiff && isWebp;
  }
  return false;
}

export async function validateClientImageFile(
  file: File
): Promise<{ ok: true } | { ok: false; error: string }> {
  const mime = String(file.type || '').toLowerCase();
  if (!ALLOWED_PHOTO_MIMES.has(mime)) {
    return {
      ok: false,
      error: 'Only JPEG, PNG, or WEBP image files are allowed.'
    };
  }
  if (!ALLOWED_PHOTO_EXTENSIONS.test(file.name || '')) {
    return {
      ok: false,
      error: 'Invalid photo file extension. Use .jpg, .jpeg, .png, or .webp.'
    };
  }
  if (file.size <= 0 || file.size > MAX_PHOTO_UPLOAD_BYTES) {
    return {
      ok: false,
      error: 'Photo file size must be between 1 byte and 18 MB for Cloudinary Free Plan upload.'
    };
  }

  try {
    const slice = await file.slice(0, 2048).arrayBuffer();
    const bytes = new Uint8Array(slice);
    if (!verifyClientImageMagicBytes(bytes, mime)) {
      return {
        ok: false,
        error: 'Security validation failed: file binary contents do not match a valid JPEG, PNG, or WEBP photograph.'
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Unable to inspect selected image file.' };
  }
}

export function formatGalleryUploadDate(rawIsoOrDate?: string): string {
  const clean = String(rawIsoOrDate || '').trim();
  if (!clean) return '2026';
  const parsed = new Date(clean);
  if (Number.isFinite(parsed.getTime()) && clean.includes('-')) {
    return parsed.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }
  return clean;
}
