import type { Language } from './i18n';

export type CredentialKind = 'coursera' | 'certification' | 'award';
export type CredentialKindFilter = 'all' | CredentialKind;

export type CredentialFormat = 'specialization' | 'course' | 'official' | 'award';

export type CredentialDomain =
  | 'DevOps'
  | 'Developer'
  | 'Business Analyst'
  | 'AI & Security'
  | 'Languages';

export type CredentialDomainFilter = 'All' | CredentialDomain;

export type CredentialViewMode = 'grid' | 'list';

export interface LocalizedText {
  vi: string;
  en: string;
}

export interface CredentialItem {
  id: string;
  code: string;
  kind: CredentialKind;
  format: CredentialFormat;
  domain: CredentialDomain;
  title: LocalizedText;
  issuer: string;
  platform: string;
  date: string; // YYYY-MM for deterministic sorting
  displayDate: string;
  verifyUrl?: string;
  credentialId?: string;
  image?: string;
  awardImageKey?: string;
  specializationId?: string;
  specializationTitle?: LocalizedText;
  summary: LocalizedText;
  skills: string[];
  featured?: boolean;
  isSample?: boolean;
}

export interface CredentialFilterState {
  kind: CredentialKindFilter;
  domain: CredentialDomainFilter;
  query: string;
}

export interface CredentialStats {
  total: number;
  courseraCount: number;
  certificationCount: number;
  awardCount: number;
  specializationCount: number;
  featuredCount: number;
}

export type VaultEntry =
  | {
      type: 'single';
      item: CredentialItem;
      sortDate: string;
    }
  | {
      type: 'specialization';
      specializationId: string;
      title: LocalizedText;
      issuer: string;
      platform: string;
      domain: CredentialDomain;
      parentItem: CredentialItem | null;
      courses: CredentialItem[];
      sortDate: string;
      verifyUrl?: string;
    };

export interface ParsedCourseraUrl {
  valid: boolean;
  normalizedUrl: string;
  credentialId: string | null;
  isSpecialization: boolean;
}

/**
 * Removes Vietnamese and Latin diacritics for forgiving client-side search.
 */
export function normalizeSearchText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

/**
 * Validates and normalizes Coursera certificate / specialization verify URLs.
 * Supports:
 * - https://coursera.org/verify/ABC123XYZ
 * - https://www.coursera.org/account/accomplishments/verify/ABC123XYZ
 * - https://www.coursera.org/account/accomplishments/specialization/ABC123XYZ
 * - https://www.coursera.org/account/accomplishments/specialization/certificate/ABC123XYZ
 * - https://www.coursera.org/account/accomplishments/professional-cert/ABC123XYZ
 * - https://www.coursera.org/account/accomplishments/certificate/ABC123XYZ
 */
export function parseCourseraVerifyUrl(rawUrl: string): ParsedCourseraUrl {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, normalizedUrl: '', credentialId: null, isSpecialization: false };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return { valid: false, normalizedUrl: '', credentialId: null, isSpecialization: false };
  }

  const host = parsed.hostname.toLowerCase();
  if (host !== 'coursera.org' && host !== 'www.coursera.org') {
    return { valid: false, normalizedUrl: '', credentialId: null, isSpecialization: false };
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  if (segments.length < 2) {
    return { valid: false, normalizedUrl: '', credentialId: null, isSpecialization: false };
  }

  const lowerSegments = segments.map((s) => s.toLowerCase());
  const isVerifyRoot = lowerSegments[0] === 'verify' && segments.length >= 2;
  const isAccomplishment =
    lowerSegments[0] === 'account' &&
    lowerSegments[1] === 'accomplishments' &&
    segments.length >= 4;

  if (!isVerifyRoot && !isAccomplishment) {
    return { valid: false, normalizedUrl: '', credentialId: null, isSpecialization: false };
  }

  const isSpecialization =
    lowerSegments.includes('specialization') ||
    lowerSegments.includes('professional-cert');

  const rawId = segments[segments.length - 1];
  const credentialId = /^[A-Za-z0-9_-]{4,40}$/.test(rawId) ? rawId : null;
  if (!credentialId) {
    return { valid: false, normalizedUrl: '', credentialId: null, isSpecialization: false };
  }

  const normalizedUrl = isSpecialization
    ? `https://www.coursera.org/account/accomplishments/specialization/${credentialId}`
    : `https://www.coursera.org/verify/${credentialId}`;

  return {
    valid: true,
    normalizedUrl,
    credentialId,
    isSpecialization,
  };
}

export function sortCredentialsByDate(items: readonly CredentialItem[]): CredentialItem[] {
  return [...items].sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    if (dateDiff !== 0) return dateDiff;
    return a.code.localeCompare(b.code);
  });
}

export function filterCredentials(
  items: readonly CredentialItem[],
  filter: CredentialFilterState,
  lang: Language
): CredentialItem[] {
  const q = normalizeSearchText(filter.query);

  const filtered = items.filter((item) => {
    if (filter.kind !== 'all' && item.kind !== filter.kind) {
      return false;
    }
    if (filter.domain !== 'All' && item.domain !== filter.domain) {
      return false;
    }
    if (!q) return true;

    const haystack = normalizeSearchText(
      [
        item.title[lang],
        item.title.vi,
        item.title.en,
        item.issuer,
        item.platform,
        item.domain,
        item.code,
        item.displayDate,
        item.credentialId ?? '',
        item.specializationTitle?.[lang] ?? '',
        item.summary[lang],
        item.skills.join(' '),
      ].join(' ')
    );

    return haystack.includes(q);
  });

  return sortCredentialsByDate(filtered);
}

/**
 * Groups Coursera courses belonging to the same specialization into collapsible bundles,
 * while preserving standalone certificates and awards at top level sorted newest-first.
 */
export function groupCredentials(
  items: readonly CredentialItem[],
  enableGrouping: boolean
): VaultEntry[] {
  const sorted = sortCredentialsByDate(items);
  if (!enableGrouping) {
    return sorted.map((item) => ({
      type: 'single',
      item,
      sortDate: item.date,
    }));
  }

  const specBuckets = new Map<string, CredentialItem[]>();
  const singles: CredentialItem[] = [];

  for (const item of sorted) {
    if (item.specializationId) {
      const bucket = specBuckets.get(item.specializationId) ?? [];
      bucket.push(item);
      specBuckets.set(item.specializationId, bucket);
    } else {
      singles.push(item);
    }
  }

  const entries: VaultEntry[] = singles.map((item) => ({
    type: 'single',
    item,
    sortDate: item.date,
  }));

  for (const [specId, bucket] of specBuckets.entries()) {
    const parentItem = bucket.find((item) => item.format === 'specialization') ?? null;
    const courses = sortCredentialsByDate(
      bucket.filter((item) => item.format !== 'specialization')
    );

    // If only a single course matched (e.g., narrow search) and no parent specialization, render flat
    if (!parentItem && courses.length === 1) {
      entries.push({
        type: 'single',
        item: courses[0],
        sortDate: courses[0].date,
      });
      continue;
    }

    const anchor = parentItem ?? courses[0];
    const newestDate = bucket.reduce(
      (max, item) => (item.date > max ? item.date : max),
      anchor.date
    );

    entries.push({
      type: 'specialization',
      specializationId: specId,
      title: parentItem?.title ?? anchor.specializationTitle ?? anchor.title,
      issuer: anchor.issuer,
      platform: anchor.platform,
      domain: anchor.domain,
      parentItem,
      courses,
      sortDate: newestDate,
      verifyUrl: parentItem?.verifyUrl,
    });
  }

  return entries.sort((a, b) => b.sortDate.localeCompare(a.sortDate));
}

export function computeCredentialStats(items: readonly CredentialItem[]): CredentialStats {
  const specIds = new Set<string>();
  let courseraCount = 0;
  let certificationCount = 0;
  let awardCount = 0;
  let featuredCount = 0;

  for (const item of items) {
    if (item.kind === 'coursera') courseraCount++;
    else if (item.kind === 'certification') certificationCount++;
    else if (item.kind === 'award') awardCount++;

    if (item.specializationId) specIds.add(item.specializationId);
    if (item.featured) featuredCount++;
  }

  return {
    total: items.length,
    courseraCount,
    certificationCount,
    awardCount,
    specializationCount: specIds.size,
    featuredCount,
  };
}

/**
 * Selects curated non-award certificate highlights for Section 03 so they complement
 * the Awards table directly above without repeating the exact same rows.
 */
export function getFeaturedCertificates(
  items: readonly CredentialItem[],
  limit = 4
): CredentialItem[] {
  const nonAwards = sortCredentialsByDate(items.filter((i) => i.kind !== 'award'));
  const featured = nonAwards.filter((i) => i.featured);
  if (featured.length >= limit) {
    return featured.slice(0, limit);
  }
  const seen = new Set(featured.map((i) => i.id));
  const rest = nonAwards.filter((i) => !seen.has(i.id));
  return [...featured, ...rest].slice(0, limit);
}

export function buildCourseraCredentialEntry(params: {
  url: string;
  title: string;
  issuer?: string;
  domain?: CredentialDomain;
  date?: string;
  image?: string;
  index: number;
}): CredentialItem {
  const parsed = parseCourseraVerifyUrl(params.url);
  const codePrefix = parsed.isSpecialization ? 'SPEC' : 'CERT';
  const padded = String(params.index).padStart(2, '0');
  const now = new Date();
  const defaultDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const isoDate = params.date && /^\d{4}-\d{2}$/.test(params.date) ? params.date : defaultDate;
  const [yr, mo] = isoDate.split('-');
  const displayDate = `${mo}/${yr}`;
  const cleanTitle = params.title.trim() || `Coursera Certificate ${padded}`;
  const cleanIssuer = params.issuer?.trim() || 'Coursera';

  return {
    id: `coursera-${(parsed.credentialId ?? `item-${padded}`).toLowerCase()}`,
    code: `${codePrefix} ${padded}`,
    kind: 'coursera',
    format: parsed.isSpecialization ? 'specialization' : 'course',
    domain: params.domain ?? 'Developer',
    title: {
      vi: cleanTitle,
      en: cleanTitle,
    },
    issuer: cleanIssuer,
    platform: 'Coursera',
    date: isoDate,
    displayDate,
    verifyUrl: parsed.valid ? parsed.normalizedUrl : params.url.trim(),
    credentialId: parsed.credentialId ?? undefined,
    image: params.image,
    summary: {
      vi: `Chứng chỉ hoàn thành trên Coursera do ${cleanIssuer} cấp, có thể đối chiếu trực tiếp qua mã xác thực.`,
      en: `Verified Coursera credential issued by ${cleanIssuer}, verifiable via official completion URL.`,
    },
    skills: [params.domain ?? 'Developer', cleanIssuer],
    featured: parsed.isSpecialization,
  };
}
