/**
 * Resolves API endpoint URLs seamlessly across Web, PWA, and Capacitor Android APK (`https://localhost`).
 * When building a standalone APK pointing to a hosted backend, configure `VITE_API_BASE_URL` at build time.
 */
export function apiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const rawBase = String(import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (!rawBase) return cleanPath;
  return `${rawBase}${cleanPath}`;
}
