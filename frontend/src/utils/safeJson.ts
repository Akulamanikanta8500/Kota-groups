/**
 * Safe JSON response parser that never crashes on HTML error pages ("Unexpected token '<'").
 * Reads raw text first, checks Content-Type and HTML signatures, and parses JSON cleanly.
 */
export async function readJsonResponse<T = any>(
  resp: Response,
  fallbackError?: string
): Promise<T> {
  const contentType = (resp.headers.get('content-type') || '').toLowerCase();
  const rawText = await resp.text();
  const trimmed = rawText.trim();

  if (!trimmed) {
    if (!resp.ok) {
      throw new Error(fallbackError || `Request failed with empty response (HTTP ${resp.status}).`);
    }
    return {} as T;
  }

  const looksLikeHtml =
    trimmed.startsWith('<') ||
    contentType.includes('text/html') ||
    contentType.includes('application/xhtml');

  if (looksLikeHtml) {
    if (resp.status >= 500) {
      throw new Error(
        `Server returned an HTML error page instead of JSON (HTTP ${resp.status}). Please try again shortly.`
      );
    }
    throw new Error(
      `API returned an HTML page instead of JSON (HTTP ${resp.status}). Please check the endpoint URL and server routing.`
    );
  }

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    throw new Error(
      fallbackError || `Invalid JSON response received from server (HTTP ${resp.status}).`
    );
  }
}

/**
 * Best-effort JSON reader for optional / background requests.
 * Returns null instead of throwing when the response is empty, HTML, or malformed JSON.
 */
export async function tryReadJsonResponse<T = any>(resp: Response): Promise<T | null> {
  try {
    const contentType = (resp.headers.get('content-type') || '').toLowerCase();
    const rawText = await resp.text();
    const trimmed = rawText.trim();
    if (
      !trimmed ||
      trimmed.startsWith('<') ||
      contentType.includes('text/html') ||
      contentType.includes('application/xhtml')
    ) {
      return null;
    }
    return JSON.parse(trimmed) as T;
  } catch {
    return null;
  }
}
