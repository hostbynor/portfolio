#!/usr/bin/env node
/**
 * Quick Coursera Verify URL Importer for src/data/credentials.json
 *
 * Usage:
 *   1. Copy scripts/coursera-links.example.txt -> scripts/coursera-links.txt
 *   2. Paste your Coursera verify URLs (one per line), optionally with `| Domain | YYYY-MM | /certs/file.png`
 *   3. Run:
 *        node scripts/import-coursera.mjs
 *      Or pass URLs directly:
 *        node scripts/import-coursera.mjs https://coursera.org/verify/XXXX https://coursera.org/verify/YYYY
 *      Add --replace-samples to remove starter sample Coursera entries automatically.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_FILE = path.join(ROOT_DIR, 'src', 'data', 'credentials.json');
const DEFAULT_LINKS_FILE = path.join(ROOT_DIR, 'scripts', 'coursera-links.txt');

const VALID_DOMAINS = new Set([
  'DevOps',
  'Developer',
  'Business Analyst',
  'AI & Security',
  'Languages',
]);

function parseCourseraUrl(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let parsed;
  try {
    parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase();
  if (host !== 'coursera.org' && host !== 'www.coursera.org') return null;
  const segments = parsed.pathname.split('/').filter(Boolean);
  if (segments.length < 2) return null;
  const lower = segments.map((s) => s.toLowerCase());
  const isSpec =
    lower.includes('specialization') || lower.includes('professional-cert');
  const credentialId = segments[segments.length - 1];
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(credentialId)) return null;

  return {
    credentialId,
    isSpecialization: isSpec,
    normalizedUrl: isSpec
      ? `https://www.coursera.org/account/accomplishments/specialization/${credentialId}`
      : `https://www.coursera.org/verify/${credentialId}`,
  };
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

function extractMeta(html, key) {
  const regex = new RegExp(
    `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`,
    'i'
  );
  const match = html.match(regex);
  if (match) return decodeHtmlEntities(match[1]);

  const reverseRegex = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
    'i'
  );
  const reverseMatch = html.match(reverseRegex);
  return reverseMatch ? decodeHtmlEntities(reverseMatch[1]) : '';
}

function inferDomain(text) {
  const lower = text.toLowerCase();
  if (/(docker|kubernetes|devops|ci\/cd|linux|cloud|nginx|aws|gcp|terraform|ansible)/.test(lower)) {
    return 'DevOps';
  }
  if (/(business analysis|agile|scrum|project management|product|requirements|jira|figma|ux)/.test(lower)) {
    return 'Business Analyst';
  }
  if (/(machine learning|deep learning|ai|security|blockchain|cyber|neural|llm|data science)/.test(lower)) {
    return 'AI & Security';
  }
  if (/(japanese|english|ielts|jlpt|aptis|language)/.test(lower)) {
    return 'Languages';
  }
  return 'Developer';
}

async function fetchCourseraMetadata(url, fallbackId) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NorPortfolioImporter/1.0)',
        Accept: 'text/html',
      },
      redirect: 'follow',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const ogTitle = extractMeta(html, 'og:title');
    const ogDesc = extractMeta(html, 'og:description');
    const titleTag = html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? '';

    let cleanTitle = (ogTitle || decodeHtmlEntities(titleTag))
      .replace(/^Completion Certificate for\s+/i, '')
      .replace(/\s*\|\s*Coursera$/i, '')
      .trim();

    let issuer = 'Coursera';
    const offeredBy = ogDesc.match(/offered by\s+([^.,;]+)/i);
    if (offeredBy) {
      issuer = `${offeredBy[1].trim()} · Coursera`;
    }

    if (!cleanTitle) {
      cleanTitle = `Coursera Certificate (${fallbackId})`;
    }

    return { title: cleanTitle, issuer, description: ogDesc };
  } catch (err) {
    console.warn(`  [warn] Could not fetch metadata for ${url} (${err.message}); using fallback.`);
    return {
      title: `Coursera Certificate (${fallbackId})`,
      issuer: 'Coursera',
      description: '',
    };
  }
}

async function main() {
  const args = process.argv.slice(2);
  const replaceSamples = args.includes('--replace-samples');
  const urlArgs = args.filter((a) => !a.startsWith('--'));

  const rawLines = [];
  if (urlArgs.length > 0) {
    rawLines.push(...urlArgs);
  } else {
    try {
      const content = await fs.readFile(DEFAULT_LINKS_FILE, 'utf8');
      rawLines.push(...content.split(/\r?\n/));
    } catch {
      console.error(
        `No URLs passed and ${path.relative(ROOT_DIR, DEFAULT_LINKS_FILE)} not found.\n` +
          `Copy scripts/coursera-links.example.txt -> scripts/coursera-links.txt or pass URLs as arguments.`
      );
      process.exit(1);
    }
  }

  const parsedEntries = rawLines
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const [rawUrl, rawDomain, rawDate, rawImage] = line.split('|').map((s) => s.trim());
      const parsed = parseCourseraUrl(rawUrl);
      if (!parsed) {
        console.warn(`[skip] Invalid Coursera URL: ${rawUrl}`);
        return null;
      }
      return {
        ...parsed,
        domain: rawDomain && VALID_DOMAINS.has(rawDomain) ? rawDomain : undefined,
        date: rawDate && /^\d{4}-\d{2}$/.test(rawDate) ? rawDate : undefined,
        image: rawImage || undefined,
      };
    })
    .filter(Boolean);

  if (parsedEntries.length === 0) {
    console.log('No valid Coursera URLs found to import.');
    return;
  }

  const existingRaw = await fs.readFile(DATA_FILE, 'utf8');
  let catalog = JSON.parse(existingRaw);

  if (replaceSamples) {
    const before = catalog.length;
    catalog = catalog.filter((item) => !item.isSample);
    console.log(`Removed ${before - catalog.length} sample Coursera placeholder entries.`);
  }

  const existingKeys = new Set(
    catalog.flatMap((item) => [
      item.credentialId?.toLowerCase(),
      item.verifyUrl?.toLowerCase(),
    ]).filter(Boolean)
  );

  let nextIndex =
    catalog.filter((item) => item.kind === 'coursera' || item.kind === 'certification').length + 1;
  let added = 0;

  for (const entry of parsedEntries) {
    if (
      existingKeys.has(entry.credentialId.toLowerCase()) ||
      existingKeys.has(entry.normalizedUrl.toLowerCase())
    ) {
      console.log(`[skip] Already exists: ${entry.credentialId}`);
      continue;
    }

    console.log(`[fetch] ${entry.normalizedUrl}`);
    const meta = await fetchCourseraMetadata(entry.normalizedUrl, entry.credentialId);
    const domain = entry.domain ?? inferDomain(`${meta.title} ${meta.description}`);
    const now = new Date();
    const isoDate =
      entry.date ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const [yr, mo] = isoDate.split('-');
    const codePrefix = entry.isSpecialization ? 'SPEC' : 'CERT';
    const padded = String(nextIndex++).padStart(2, '0');

    catalog.unshift({
      id: `coursera-${entry.credentialId.toLowerCase()}`,
      code: `${codePrefix} ${padded}`,
      kind: 'coursera',
      format: entry.isSpecialization ? 'specialization' : 'course',
      domain,
      title: {
        vi: meta.title,
        en: meta.title,
      },
      issuer: meta.issuer,
      platform: 'Coursera',
      date: isoDate,
      displayDate: `${mo}/${yr}`,
      verifyUrl: entry.normalizedUrl,
      credentialId: entry.credentialId,
      ...(entry.image ? { image: entry.image } : {}),
      summary: {
        vi: `Chứng chỉ hoàn thành trên Coursera do ${meta.issuer} cấp, xác thực trực tuyến qua mã ${entry.credentialId}.`,
        en:
          meta.description ||
          `Verified Coursera credential issued by ${meta.issuer} (ID: ${entry.credentialId}).`,
      },
      skills: [domain, meta.issuer.replace(/\s*·\s*Coursera$/i, '')],
      featured: entry.isSpecialization,
    });

    existingKeys.add(entry.credentialId.toLowerCase());
    existingKeys.add(entry.normalizedUrl.toLowerCase());
    added++;
  }

  await fs.writeFile(DATA_FILE, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
  console.log(`\nDone! Added ${added} Coursera credential(s) to src/data/credentials.json.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
