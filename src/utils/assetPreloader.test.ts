import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { XP_WINDOWS } from '../xp/xpData';
import { getTier1XpAssets, getTier2XpAssets } from './assetPreloader';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

test('Tier 1 XP assets include wallpaper, logos, avatar, and all XP window icons without duplicates', () => {
  const tier1 = getTier1XpAssets();
  assert.equal(new Set(tier1).size, tier1.length, 'Tier 1 must have no duplicates');
  assert.ok(tier1.includes('/img/office-picture.webp'));
  assert.ok(tier1.includes('/img/logo-portfolio-white.webp'));
  assert.ok(tier1.includes('/img/profile-picture.webp'));

  for (const win of XP_WINDOWS) {
    assert.ok(tier1.includes(win.imgSrc), `Tier 1 missing imgSrc: ${win.imgSrc}`);
    assert.ok(tier1.includes(win.iconSrc), `Tier 1 missing iconSrc: ${win.iconSrc}`);
  }
});

test('Tier 2 XP assets do not overlap Tier 1, have no duplicates, and exclude heavy video files', () => {
  const tier1Set = new Set(getTier1XpAssets());
  const tier2 = getTier2XpAssets();

  assert.equal(new Set(tier2).size, tier2.length, 'Tier 2 must have no duplicates');
  for (const url of tier2) {
    assert.equal(tier1Set.has(url), false, `Tier 2 overlaps Tier 1: ${url}`);
    assert.equal(/\.(mp4|webm)$/i.test(url), false, `Tier 2 must not preload videos: ${url}`);
  }
  assert.ok(tier2.includes('/img/icons/cv/tran-nhat-phuc-cv.webp'));
  assert.ok(tier2.includes('/img/icons/minesweeper/smile.webp'));
  assert.ok(tier2.includes('/img/icons/pictures/carroussel/paris.webp'));

  // Ensure the only Tier 2 CV asset is the updated portrait
  const tier2CvAssets = tier2.filter((u) => u.includes('/icons/cv/'));
  assert.deepEqual(tier2CvAssets, ['/img/icons/cv/tran-nhat-phuc-cv.webp']);
});

test('Every preloaded Tier 1 and Tier 2 asset exists on disk under public/', () => {
  const all = [...getTier1XpAssets(), ...getTier2XpAssets()];
  for (const url of all) {
    const absPath = path.join(PUBLIC_DIR, url.replace(/^\//, ''));
    assert.ok(fs.existsSync(absPath), `Missing preloaded asset on disk: ${url}`);
  }
});
