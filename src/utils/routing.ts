export type AppRoute =
  | { kind: 'home' }
  | { kind: 'not-found'; requestedPath: string };

/**
 * Normalizes a browser pathname by collapsing duplicate slashes,
 * ensuring a leading slash, and stripping trailing slashes (except root "/").
 */
export function normalizePathname(pathname: string): string {
  const trimmed = (pathname || '/').trim();
  const collapsed = trimmed.replace(/\/{2,}/g, '/');
  const withLead = collapsed.startsWith('/') ? collapsed : `/${collapsed}`;
  if (withLead.length > 1 && withLead.endsWith('/')) {
    return withLead.slice(0, -1);
  }
  return withLead;
}

/**
 * Resolves the active SPA route from location pathname + search string.
 * Root "/" and "/index.html" resolve to the portfolio home view unless
 * the explicit preview flag "?404=1" or "?notfound=1" is provided.
 * Any other path resolves to the 404 NotFoundPage view.
 */
export function resolveAppRoute(pathname: string, search = ''): AppRoute {
  const normalized = normalizePathname(pathname);
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const forceNotFound = params.get('404') === '1' || params.get('notfound') === '1';

  if (forceNotFound) {
    return {
      kind: 'not-found',
      requestedPath: normalized === '/' ? '/404' : normalized,
    };
  }

  if (normalized === '/' || normalized === '/index.html') {
    return { kind: 'home' };
  }

  return {
    kind: 'not-found',
    requestedPath: normalized,
  };
}

/**
 * Safely decodes and truncates an unknown route path for display in the 404 OSD stamp
 * so long or malformed URLs never break single-line typography.
 */
export function formatMissingPath(pathname: string, maxLength = 42): string {
  const normalized = normalizePathname(pathname);
  let decoded = normalized;
  try {
    decoded = decodeURIComponent(normalized);
  } catch {
    decoded = normalized;
  }
  if (decoded.length <= maxLength) return decoded;
  const keep = Math.max(8, maxLength - 1);
  return `${decoded.slice(0, keep)}…`;
}
