export type Language = 'vi' | 'en';

export const LANGUAGE_STORAGE_KEY = 'nor-portfolio-lang';

/**
 * Resolves initial UI language from URL query param (?lang=en|vi), stored preference,
 * or defaults to Vietnamese ('vi') to preserve the brand's primary editorial voice.
 */
export function resolveInitialLanguage(
  storedValue?: string | null,
  queryLang?: string | null
): Language {
  const normalizedQuery = queryLang?.trim().toLowerCase();
  if (normalizedQuery === 'en' || normalizedQuery === 'vi') {
    return normalizedQuery;
  }
  const normalizedStored = storedValue?.trim().toLowerCase();
  if (normalizedStored === 'en' || normalizedStored === 'vi') {
    return normalizedStored;
  }
  return 'vi';
}

/**
 * Toggles cleanly between Vietnamese and English.
 */
export function toggleLanguage(current: Language): Language {
  return current === 'vi' ? 'en' : 'vi';
}

/**
 * Document <title> localized for the active language.
 */
export function getDocumentTitle(lang: Language): string {
  return lang === 'en'
    ? 'Nor — Tran Nhat Phuc · Software Engineer, DevOps & Business Analyst'
    : 'Nor — Trần Nhật Phúc · Developer, DevOps & Business Analyst';
}
