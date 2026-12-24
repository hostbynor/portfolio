import { XP_PROJECTS, XP_WINDOWS } from '../xp/xpData';
import { preloadDeskSounds } from './soundEngine';

const XP_CHROME_TIER1_ASSETS: readonly string[] = [
  '/img/office-picture.webp',
  '/img/nor-logo-white.webp',
  '/img/nor-logo-black.webp',
  '/img/nor-avatar.webp',
  '/img/icons/windows-icon.webp',
  '/img/icons/windows-header-window-icon.webp',
  '/img/icons/shutdown-icon.webp',
  '/img/icons/key-log-icon.webp',
  '/img/icons/info-icon.webp',
  '/img/icons/volume-icon-sm.webp',
  '/img/icons/mute-icon-sm.webp',
  '/img/icons/full-screen-icon-sm.webp',
  '/img/icons/trash-icon-lg.webp',
  '/img/icons/trash-icon-sm.webp',
  '/img/icons/explorer-icon-sm.webp',
  '/img/icons/windows-header-tools/back-arrow-green-icon.webp',
  '/img/icons/windows-header-tools/right-arrow-green-icon.webp',
  '/img/icons/windows-header-tools/right-green-arrow-icon.webp',
  '/img/icons/windows-header-tools/folder-opening-icon.webp',
  '/img/icons/windows-header-tools/folder-open-icon.webp',
  '/img/icons/windows-header-tools/magnifier-icon.webp',
  '/img/icons/windows-header-tools/open-folders.webp',
  '/img/icons/windows-header-tools/down-icon.webp',
  '/img/icons/windows-header-tools/projects.webp',
  '/img/icons/side-menu/top-icon-card-window.webp',
  '/img/icons/side-menu/top-icon-card-window-active.webp',
  '/img/icons/side-menu/github-icon.webp',
  '/img/icons/contact/email-icon-xs.webp',
  '/img/icons/side-menu/computer-icon.webp',
  '/img/icons/side-menu/documents-icon.webp',
  '/img/icons/side-menu/folder-image-icon.webp',
  '/img/icons/side-menu/info-system-icon.webp',
  '/img/icons/side-menu/programs-icon.webp',
  '/img/icons/side-menu/settings-icon.webp',
  '/img/icons/side-menu/networking-icon.webp',
];

const XP_APP_TIER2_ASSETS: readonly string[] = [
  // CV portrait & Badges
  '/img/icons/cv/tran-nhat-phuc-cv.webp',
  '/img/windows-xp-badges.webp',
  // Contact toolbar icons
  '/img/icons/contact/send-icon.webp',
  '/img/icons/contact/cut-icon.webp',
  '/img/icons/contact/copy-icon.webp',
  '/img/icons/contact/paste-icon.webp',
  '/img/icons/contact/undo-icon.webp',
  '/img/icons/contact/check-icon.webp',
  '/img/icons/contact/spelling-icon.webp',
  '/img/icons/contact/attach-icon.webp',
  '/img/icons/contact/priority-icon.webp',
  '/img/icons/contact/sign-icon.webp',
  '/img/icons/contact/mailto-icon.webp',
  // Documents & Doom
  '/img/icons/documents/txt-icon.webp',
  '/img/icons/doom/doom-background.webp',
  // Music player controls
  '/img/icons/music/logo_spotify.svg',
  '/img/icons/music/play-icon.webp',
  '/img/icons/music/play-icon-hover.webp',
  '/img/icons/music/pause-icon.webp',
  '/img/icons/music/next-icon.webp',
  '/img/icons/music/previous-icon.webp',
  // Pictures app & carousel
  '/img/icons/pictures/bg-picture.webp',
  '/img/icons/pictures/bg-picture-menu.webp',
  '/img/icons/pictures/left.svg',
  '/img/icons/pictures/right.svg',
  '/img/icons/pictures/previous-icon.svg',
  '/img/icons/pictures/next-icon.svg',
  '/img/icons/pictures/carroussel/berlin.webp',
  '/img/icons/pictures/carroussel/colette.webp',
  '/img/icons/pictures/carroussel/gdansk.webp',
  '/img/icons/pictures/carroussel/lorient.webp',
  '/img/icons/pictures/carroussel/paris.webp',
  '/img/icons/pictures/carroussel/poznan.webp',
  '/img/icons/pictures/carroussel/rennes.webp',
  '/img/icons/pictures/carroussel/warszawa.webp',
  // Services icons
  '/img/icons/services/antenna-icon-lg.webp',
  '/img/icons/services/automation-icon-lg.webp',
  '/img/icons/services/business-website-icon-lg.webp',
  '/img/icons/services/docker-icon-lg.webp',
  '/img/icons/services/ecommerce-icon-lg.webp',
  '/img/icons/services/mobile-icon-lg.webp',
  '/img/icons/services/pipeline-icon-lg.webp',
  '/img/icons/services/portfolio-icon-lg.webp',
  '/img/icons/services/pwa-icon-lg.webp',
  '/img/icons/services/script-icon-lg.webp',
  '/img/icons/services/website-maintenance-icon-lg.webp',
  // Minesweeper sprites
  '/img/icons/minesweeper/smile.webp',
  '/img/icons/minesweeper/surprise.webp',
  '/img/icons/minesweeper/dead.webp',
  '/img/icons/minesweeper/win.webp',
  '/img/icons/minesweeper/flag.webp',
  '/img/icons/minesweeper/question.webp',
  '/img/icons/minesweeper/mine-ceil.webp',
  '/img/icons/minesweeper/mine-death.webp',
  '/img/icons/minesweeper/digit-.webp',
  '/img/icons/minesweeper/digit0.webp',
  '/img/icons/minesweeper/digit1.webp',
  '/img/icons/minesweeper/digit2.webp',
  '/img/icons/minesweeper/digit3.webp',
  '/img/icons/minesweeper/digit4.webp',
  '/img/icons/minesweeper/digit5.webp',
  '/img/icons/minesweeper/digit6.webp',
  '/img/icons/minesweeper/digit7.webp',
  '/img/icons/minesweeper/digit8.webp',
  '/img/icons/minesweeper/digit9.webp',
  '/img/icons/minesweeper/open0.webp',
  '/img/icons/minesweeper/open1.webp',
  '/img/icons/minesweeper/open2.webp',
  '/img/icons/minesweeper/open3.webp',
  '/img/icons/minesweeper/open4.webp',
  '/img/icons/minesweeper/open5.webp',
  '/img/icons/minesweeper/open6.webp',
  '/img/icons/minesweeper/open7.webp',
  '/img/icons/minesweeper/open8.webp',
  // Side menu extras
  '/img/icons/side-menu/board-icon.webp',
  '/img/icons/side-menu/image.webp',
  '/img/icons/side-menu/new-folder-icon.webp',
  '/img/icons/side-menu/picture-online-icon.webp',
  '/img/icons/side-menu/print-picture-icon.webp',
  '/img/icons/side-menu/publish-web-icon.webp',
  '/img/icons/side-menu/screen-icon.webp',
  '/img/icons/side-menu/share-folder-icon.webp',
  '/img/icons/side-menu/shared-documents-icon.webp',
];

const XP_SYSTEM_AUDIO_URLS: readonly string[] = [
  '/sounds/start-windows.mp3',
  '/sounds/shutdown-windows.mp3',
];

function dedupe(urls: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const url of urls) {
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

/**
 * Tier 1: Critical assets needed immediately when entering Windows XP
 * (wallpaper, login/boot logos, profile avatar, desktop & Start Menu icons, Explorer chrome).
 */
export function getTier1XpAssets(): string[] {
  const urls: string[] = [...XP_CHROME_TIER1_ASSETS];
  for (const win of XP_WINDOWS) {
    urls.push(win.imgSrc, win.iconSrc);
  }
  return dedupe(urls);
}

/**
 * Tier 2: Secondary app imagery preloaded gently in background idle batches
 * (project icons, tool badges, screenshots, CV photo, Minesweeper sprites, Pictures carousel).
 */
export function getTier2XpAssets(): string[] {
  const tier1Set = new Set(getTier1XpAssets());
  const urls: string[] = [...XP_APP_TIER2_ASSETS];

  for (const proj of XP_PROJECTS) {
    urls.push(proj.icon);
    for (const tool of proj.tools) {
      urls.push(tool.icon);
    }
    if (proj.tasksDetailed?.en) {
      for (const sec of proj.tasksDetailed.en) {
        if (sec.images) {
          for (const img of sec.images) {
            urls.push(img.src);
          }
        }
      }
    }
  }

  return dedupe(urls).filter((url) => !tier1Set.has(url));
}

// Strong references prevent browser GC from evicting decoded bitmaps before XP mounts
const decodedImages = new Map<string, HTMLImageElement>();
const inflightImages = new Map<string, Promise<void>>();
const audioElementCache = new Map<string, HTMLAudioElement>();

let tier1Promise: Promise<void> | null = null;
let tier2Started = false;
let preloadingStarted = false;

function yieldToMain(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  const win = window as unknown as { scheduler?: { yield?: () => Promise<void> } };
  if (win.scheduler?.yield) {
    return win.scheduler.yield();
  }
  return new Promise((resolve) => window.setTimeout(resolve, 0));
}

export function preloadImage(url: string, priority: 'low' | 'auto' = 'auto'): Promise<void> {
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve();
  }
  if (decodedImages.has(url)) {
    return Promise.resolve();
  }
  const existing = inflightImages.get(url);
  if (existing) {
    return existing;
  }

  const p = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    if ('fetchPriority' in img) {
      (img as HTMLImageElement & { fetchPriority: string }).fetchPriority = priority;
    }

    let settled = false;
    const finish = (keep: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      if (keep) {
        decodedImages.set(url, img);
      }
      inflightImages.delete(url);
      resolve();
    };

    const timer = window.setTimeout(() => finish(false), 6000);

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(
          () => finish(true),
          () => finish(true),
        );
      } else {
        finish(true);
      }
    };
    img.onerror = () => finish(false);
    img.src = url;
  });

  inflightImages.set(url, p);
  return p;
}

function preloadXpSystemAudio(): void {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
  for (const url of XP_SYSTEM_AUDIO_URLS) {
    if (audioElementCache.has(url)) continue;
    try {
      const el = new Audio();
      el.preload = 'auto';
      el.src = url;
      el.load();
      audioElementCache.set(url, el);
    } catch {
      // Ignore audio preload failures
    }
  }
}

export function playPreloadedXpAudio(src: string, volume: number): void {
  if (typeof window === 'undefined' || volume <= 0) return;
  const clamped = Math.max(0, Math.min(1, volume));
  try {
    const cached = audioElementCache.get(src);
    if (cached) {
      // Clone if already playing, otherwise reuse warm decoded audio element
      const player = !cached.paused && cached.currentTime > 0
        ? (cached.cloneNode(true) as HTMLAudioElement)
        : cached;
      player.currentTime = 0;
      player.volume = clamped;
      player.play().catch(() => {});
      return;
    }
    const audio = new Audio(src);
    audio.volume = clamped;
    audio.play().catch(() => {});
  } catch {
    // Ignore autoplay errors
  }
}

async function preloadBatch(
  urls: string[],
  concurrency: number,
  priority: 'low' | 'auto' = 'auto',
): Promise<void> {
  if (urls.length === 0) return;
  let cursor = 0;
  const workerCount = Math.min(concurrency, urls.length);
  const workers: Promise<void>[] = [];

  for (let i = 0; i < workerCount; i++) {
    workers.push(
      (async () => {
        let deadline = performance.now() + 50;
        while (cursor < urls.length) {
          if (performance.now() >= deadline) {
            await yieldToMain();
            deadline = performance.now() + 50;
          }
          const idx = cursor++;
          await preloadImage(urls[idx], priority);
        }
      })(),
    );
  }

  await Promise.all(workers);
}

const XP_CRITICAL_FONT_SPECS: readonly string[] = [
  'italic 700 48px "XP Trebuchet"',
  '700 18px "XP Trebuchet"',
  '400 16px "XP Trebuchet"',
  '400 13px "XP Tahoma"',
  '700 13px "XP Tahoma"',
  '400 16px "Franklin Gothic Medium"',
  '400 14px "XP Verdana"',
];

let xpFontsPromise: Promise<void> | null = null;

function preloadXpFonts(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts?.load) {
    return Promise.resolve();
  }
  if (!xpFontsPromise) {
    xpFontsPromise = Promise.all(
      XP_CRITICAL_FONT_SPECS.map((spec) => document.fonts.load(spec).catch(() => [])),
    ).then(() => undefined);
  }
  return xpFontsPromise;
}

/**
 * Guarantees the Welcome screen's bold-italic XP Trebuchet font is already loaded
 * before displaying the screen (instant no-op if already preloaded on mount).
 */
export function ensureWelcomeFontReady(maxWaitMs = 280): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts?.load) {
    return Promise.resolve();
  }
  const welcomeSpec = 'italic 700 48px "XP Trebuchet"';
  try {
    if (document.fonts.check(welcomeSpec, 'Welcome')) {
      return Promise.resolve();
    }
  } catch {
    // Fallback to load()
  }
  return Promise.race([
    document.fonts.load(welcomeSpec, 'Welcome').then(() => undefined).catch(() => undefined),
    new Promise<void>((resolve) => window.setTimeout(resolve, maxWaitMs)),
  ]);
}

export interface PreloadConcurrencyConfig {
  tier1Concurrency?: number;
  tier2Concurrency?: number;
  tier2ChunkSize?: number;
}

/**
 * Eagerly preload and decode all Tier 1 Windows XP desktop/chrome assets and fonts.
 * Safe to call multiple times (returns the shared promise).
 */
export function preloadCriticalXpAssets(concurrency = 6): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (!tier1Promise) {
    preloadXpSystemAudio();
    tier1Promise = Promise.all([
      preloadXpFonts(),
      preloadBatch(getTier1XpAssets(), Math.max(1, concurrency)),
    ]).then(() => undefined);
  }
  return tier1Promise;
}

function scheduleIdle(cb: () => void): void {
  if (typeof window === 'undefined') return;
  const ric = (window as unknown as {
    requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number;
  }).requestIdleCallback;
  if (typeof ric === 'function') {
    ric(cb, { timeout: 1400 });
  } else {
    window.setTimeout(cb, 140);
  }
}

/**
 * Gently preload Tier 2 app assets in small idle chunks so opening any XP app
 * (My Projects, My CV, Minesweeper, My Pictures, Services) feels instantaneous.
 */
export function preloadBackgroundXpAssets(chunkSize = 6, concurrency = 4): void {
  if (typeof window === 'undefined' || tier2Started) return;
  tier2Started = true;
  const queue = getTier2XpAssets();
  const safeChunk = Math.max(1, chunkSize);
  const safeConcurrency = Math.max(1, concurrency);
  let offset = 0;

  const nextChunk = () => {
    if (offset >= queue.length) return;
    const slice = queue.slice(offset, offset + safeChunk);
    offset += safeChunk;
    preloadBatch(slice, safeConcurrency, 'low').finally(() => {
      if (offset < queue.length) {
        scheduleIdle(nextChunk);
      }
    });
  };

  scheduleIdle(nextChunk);
}

/**
 * Starts Tier 1 + Tier 2 Windows XP image/font preloading without competing with the initial 3D intro animation.
 * Safe to call multiple times.
 */
export function startXpAssetPreloading(config: PreloadConcurrencyConfig = {}): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (preloadingStarted) {
    return tier1Promise ?? Promise.resolve();
  }
  preloadingStarted = true;
  const t1 = config.tier1Concurrency ?? 6;
  const t2 = config.tier2Concurrency ?? 4;
  const chunk = config.tier2ChunkSize ?? 6;
  const p = preloadCriticalXpAssets(t1);
  p.finally(() => {
    preloadBackgroundXpAssets(chunk, t2);
  });
  return p;
}

/**
 * Entry point warming up desk SFX + Windows XP assets immediately.
 */
export function startAssetPreloading(config: PreloadConcurrencyConfig = {}): void {
  if (typeof window === 'undefined') return;
  preloadDeskSounds();
  startXpAssetPreloading(config);
}
