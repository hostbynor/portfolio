import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBackToTopDockGeometry,
  computeSceneTransform,
  computeScrollTimeline,
  computeStoryProgress,
  filterProjectsByRole,
  formatTimecode,
  validateContactForm,
} from './storyMath';
import { PROJECTS } from '../data/portfolioData';

test('computeScrollTimeline maps opening scroll to Scene 00 with high noise and no bloom', () => {
  const tops = [0, 900, 2200, 3500, 4800, 6100, 7400, 8700];
  const state = computeScrollTimeline(tops, false);
  assert.equal(state.chapterIndex, 0);
  assert.equal(state.bloom, 0);
  assert.equal(state.isLit, false);
  assert.equal(state.storyProgress, 0);
  assert.ok(state.noise > 0.9);
});

test('computeScrollTimeline transitions smoothly into ivory bloom at Scene 07', () => {
  const tops = [-8700, -7800, -6500, -5200, -3900, -2600, -1300, 0];
  const state = computeScrollTimeline(tops, false);
  assert.equal(state.chapterIndex, 7);
  assert.equal(state.bloom, 1);
  assert.equal(state.isLit, true);
  assert.equal(state.noise, 0);
  assert.equal(state.endCopyOpacity, 1);
  assert.equal(state.storyProgress, 1);
});

test('computeStoryProgress clamps and normalizes scroll depth across 8 scenes', () => {
  assert.equal(computeStoryProgress(-1, 8), 0);
  assert.equal(computeStoryProgress(0, 8), 0);
  assert.equal(computeStoryProgress(3.5, 8), 0.5);
  assert.equal(computeStoryProgress(7, 8), 1);
  assert.equal(computeStoryProgress(10, 8), 1);
});

test('computeScrollTimeline zeroes noise immediately when stillMode (calm) is active', () => {
  const tops = [0, 900, 2200, 3500, 4800, 6100, 7400, 8700];
  const state = computeScrollTimeline(tops, true);
  assert.equal(state.noise, 0);
});

test('formatTimecode produces 25fps MiniDV timecode in desktop and compact modes', () => {
  assert.equal(formatTimecode(0, false), 'SP 00:00:00');
  assert.equal(formatTimecode(1.25, false), 'SP 00:05:00');
  assert.equal(formatTimecode(1.37, true), '00:05:12');
});

test('filterProjectsByRole filters accurately across all roles', () => {
  const all = filterProjectsByRole(PROJECTS, 'All');
  assert.equal(all.length, PROJECTS.length);

  const devops = filterProjectsByRole(PROJECTS, 'DevOps');
  assert.ok(devops.length >= 2);
  assert.ok(devops.every((p) => p.roles.includes('DevOps')));

  const ba = filterProjectsByRole(PROJECTS, 'Business Analyst');
  assert.ok(ba.length >= 2);
  assert.ok(ba.every((p) => p.roles.includes('Business Analyst')));
});

test('validateContactForm rejects empty or invalid input and accepts valid inquiries', () => {
  const emptyResult = validateContactForm({
    name: '',
    email: 'invalid',
    topic: 'Tuyển dụng',
    message: 'ngắn',
  });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.message);

  const okResult = validateContactForm({
    name: 'Minh Anh',
    email: 'minh.anh@example.com',
    topic: 'Hợp tác dự án',
    message: 'Chào Phúc, mình muốn trao đổi về vị trí thực tập DevOps.',
  });
  assert.equal(okResult.valid, true);
  assert.deepEqual(okResult.errors, {});

  const enEmptyResult = validateContactForm(
    {
      name: '',
      email: 'bad',
      topic: 'hiring',
      message: 'short',
    },
    'en'
  );
  assert.equal(enEmptyResult.valid, false);
  assert.match(enEmptyResult.errors.name ?? '', /at least 2 characters/i);
  assert.match(enEmptyResult.errors.email ?? '', /valid email/i);
  assert.match(enEmptyResult.errors.message ?? '', /at least 10 characters/i);
});

test('computeSceneTransform is strictly continuous across every scene boundary including 03 and 04', () => {
  // Choose elapsed where sin(elapsed * 0.4) is near peak (~0.999) to catch any rotation snap
  const elapsed = Math.PI / 0.8;
  const eps = 0.0005;

  for (const boundary of [1, 2, 3, 4, 5, 6]) {
    const before = computeSceneTransform(boundary - eps, elapsed, 1.6, false, false, 0.12, -0.08);
    const after = computeSceneTransform(boundary + eps, elapsed, 1.6, false, false, 0.12, -0.08);

    assert.ok(
      Math.abs(after.ry - before.ry) < 0.002,
      `Rotation ry jumped at scene boundary ${boundary}: ${before.ry} -> ${after.ry}`
    );
    assert.ok(
      Math.abs(after.sc - before.sc) < 0.002,
      `Scale sc jumped at scene boundary ${boundary}: ${before.sc} -> ${after.sc}`
    );
    assert.ok(
      Math.abs(after.ox - before.ox) < 0.002 && Math.abs(after.oy - before.oy) < 0.002,
      `Offset jumped at scene boundary ${boundary}`
    );
  }

  // Also verify midpoint morph = 0.5 between Scene 00 and Scene 01 has zero desktop scale jump
  const s0Before = computeSceneTransform(0.5 - eps, elapsed, 1.6, false, false, 0, 0);
  const s0After = computeSceneTransform(0.5 + eps, elapsed, 1.6, false, false, 0, 0);
  assert.ok(
    Math.abs(s0After.sc - s0Before.sc) < 0.002,
    `Scale jumped at Scene 00->01 midpoint: ${s0Before.sc} -> ${s0After.sc}`
  );
});

test('Scene 06 NOR gate sits left before collapsing to dead-center single point prior to Scene 07 ivory bloom', () => {
  const atGate = computeSceneTransform(6.0, 2, 1.6, false, false, 0, 0);
  assert.equal(atGate.collapse, 0);
  assert.ok(atGate.ox < -0.3, `Expected Scene 06 NOR gate on left (ox < -0.3), got ${atGate.ox}`);

  const atSingularity = computeSceneTransform(6.5, 2, 1.6, false, false, 0, 0);
  assert.equal(atSingularity.collapse, 1);
  assert.equal(atSingularity.morph, 1);
  assert.equal(atSingularity.ox, 0);
  assert.equal(atSingularity.oy, 0);
});

test('Scene layouts vary across Scenes 01-06 instead of repeating text-left/visual-right on every scene', () => {
  const s1 = computeSceneTransform(1, 0, 1.6, false, true, 0, 0);
  const s2 = computeSceneTransform(2, 0, 1.6, false, true, 0, 0);
  const s3 = computeSceneTransform(3, 0, 1.6, false, true, 0, 0);
  const s4 = computeSceneTransform(4, 0, 1.6, false, true, 0, 0);
  const s5 = computeSceneTransform(5, 0, 1.6, false, true, 0, 0);
  const s6 = computeSceneTransform(6, 0, 1.6, false, true, 0, 0);

  // Scene 01 & 04: visual right; Scene 02 & 06: visual left; Scene 03: upper-center; Scene 05: dead-center horizon
  assert.ok(s1.ox > 0.3);
  assert.ok(s2.ox < -0.3);
  assert.equal(s3.ox, 0);
  assert.ok(s3.oy > 0.2);
  assert.ok(s3.sc <= 0.48);
  assert.ok(s4.ox > 0.3);
  assert.equal(s5.ox, 0);
  assert.equal(s5.oy, 0);
  assert.ok(s6.ox < -0.3);
});

test('computeBackToTopDockGeometry glides smoothly from bottom-right corner into exact footer slot', () => {
  const base = {
    isHomeRoute: true,
    storyIsLit: false,
    archiveTop: -1200,
    viewportWidth: 1440,
    viewportHeight: 900,
    gliderWidth: 140,
    gliderHeight: 36,
    edgeInset: 20,
    bottomInset: 16,
    dockRange: 180,
  };
  // floatCenterX = 1440 - 20 - 70 = 1350, floatCenterY = 900 - 16 - 18 = 866

  // Hidden on 404 route or dark story scenes
  assert.equal(
    computeBackToTopDockGeometry({
      ...base,
      isHomeRoute: false,
      storyIsLit: true,
      archiveTop: 0,
      footerSlotRect: { left: 1120, top: 848, width: 112, height: 36 },
    }).mode,
    'hidden'
  );
  assert.equal(
    computeBackToTopDockGeometry({
      ...base,
      storyIsLit: false,
      archiveTop: 1200,
      footerSlotRect: { left: 1120, top: 3200, width: 112, height: 36 },
    }).mode,
    'hidden'
  );

  // Floats at bottom-right as soon as Scene 07 blooms white
  const floating = computeBackToTopDockGeometry({
    ...base,
    storyIsLit: true,
    archiveTop: 950,
    footerSlotRect: { left: 1120, top: 2800, width: 112, height: 36 },
  });
  assert.equal(floating.mode, 'floating');
  assert.equal(floating.dockProgress, 0);
  assert.equal(floating.centerX, 1350);
  assert.equal(floating.centerY, 866);

  // Mid-approach: halfway between dockRange (180px below) and floatCenterY (866) -> slotCenterY = 956
  const docking = computeBackToTopDockGeometry({
    ...base,
    footerSlotRect: { left: 1120, top: 938, width: 112, height: 36 },
  });
  assert.equal(docking.mode, 'docking');
  assert.ok(Math.abs(docking.dockProgress - 0.5) < 1e-6);
  // slotCenterX = 1176; midpoint between 1350 and 1176 is 1263
  assert.ok(Math.abs(docking.centerX - 1263) < 1e-6);
  assert.equal(docking.centerY, 866);

  // Exact handoff boundary (slotCenterY === floatCenterY) -> zero pixel delta
  const exactHandoff = computeBackToTopDockGeometry({
    ...base,
    footerSlotRect: { left: 1120, top: 848, width: 112, height: 36 },
  });
  assert.equal(exactHandoff.mode, 'docked');
  assert.equal(exactHandoff.dockProgress, 1);
  assert.equal(exactHandoff.centerX, 1176);
  assert.equal(exactHandoff.centerY, 866);

  // Once footer scrolls higher above the rail, remains docked cleanly on footer slot
  const dockedAbove = computeBackToTopDockGeometry({
    ...base,
    footerSlotRect: { left: 1120, top: 760, width: 112, height: 36 },
  });
  assert.equal(dockedAbove.mode, 'docked');
  assert.equal(dockedAbove.dockProgress, 1);
  assert.equal(dockedAbove.centerX, 1176);
  assert.equal(dockedAbove.centerY, 778);
});

