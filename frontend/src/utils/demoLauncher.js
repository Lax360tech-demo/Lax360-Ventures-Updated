/**
 * Validates and sanitizes Live Demo URLs.
 * Never falls back to lax360.in.
 */
export function getSafeDemoUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/live-demo/') || trimmed.startsWith('/demos/')) {
    if (trimmed.includes('..') || /[<>"'`]/.test(trimmed)) return null;
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function openLiveDemoUrl(rawUrl) {
  const safe = getSafeDemoUrl(rawUrl);
  if (!safe) return false;
  window.open(safe, '_blank', 'noopener,noreferrer');
  return true;
}
