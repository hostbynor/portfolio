import test from 'node:test';
import assert from 'node:assert/strict';
import {
  IDLE_FAVICON_FRAME,
  REC_FAVICON_FRAMES,
  animateRecordingFavicon,
  buildFaviconDataUri,
  buildFaviconSvg,
  getNextFaviconFrameIndex,
  isAudioPlaybackActive,
} from './faviconRec';

test('buildFaviconSvg and buildFaviconDataUri render Noir n_ mark with REC circle opacity & color', () => {
  const idleSvg = buildFaviconSvg(IDLE_FAVICON_FRAME);
  assert.ok(idleSvg.includes('#0B0B0C'));
  assert.ok(idleSvg.includes('n_'));
  assert.ok(idleSvg.includes('fill="#E5372B"'));
  assert.ok(!idleSvg.includes('stroke-opacity'));

  const peakSvg = buildFaviconSvg(REC_FAVICON_FRAMES[0]);
  assert.ok(peakSvg.includes('fill="#FF4336"'));
  assert.ok(peakSvg.includes('fill-opacity="1.00"'));
  assert.ok(peakSvg.includes('stroke-opacity="0.42"'));

  const dimSvg = buildFaviconSvg(REC_FAVICON_FRAMES[2]);
  assert.ok(dimSvg.includes('fill="#8F211A"'));
  assert.ok(dimSvg.includes('fill-opacity="0.24"'));

  const uri = buildFaviconDataUri(REC_FAVICON_FRAMES[0]);
  assert.ok(uri.startsWith('data:image/svg+xml,'));
  assert.ok(decodeURIComponent(uri).includes('n_'));
});

test('getNextFaviconFrameIndex wraps cyclically and isAudioPlaybackActive tracks BGM/custom playback', () => {
  assert.equal(getNextFaviconFrameIndex(0, 4), 1);
  assert.equal(getNextFaviconFrameIndex(3, 4), 0);

  assert.equal(isAudioPlaybackActive({ bgmPlaying: false, customTrackPlaying: false }), false);
  assert.equal(isAudioPlaybackActive({ bgmPlaying: true, customTrackPlaying: false }), true);
  assert.equal(isAudioPlaybackActive({ bgmPlaying: false, customTrackPlaying: true }), true);
});

test('animateRecordingFavicon cycles frames while recording, honors reduced motion, and restores idle on stop', () => {
  const timerState: { callback: (() => void) | null; clearedId: number | null } = {
    callback: null,
    clearedId: null,
  };
  const applied: { frameIndex: number; active: boolean; href: string }[] = [];

  const animator = animateRecordingFavicon({
    intervalMs: 500,
    reducedMotion: false,
    setIntervalFn: (cb) => {
      timerState.callback = cb;
      return 42;
    },
    clearIntervalFn: (id) => {
      timerState.clearedId = id;
      timerState.callback = null;
    },
    onFrameApplied: (href, frameIndex, active) => {
      applied.push({ href, frameIndex, active });
    },
  });

  animator.setRecording(true);
  assert.equal(animator.isAnimating(), true);
  assert.equal(animator.getFrameIndex(), 0);
  assert.equal(applied.length, 1);
  assert.equal(applied[0].active, true);

  assert.ok(timerState.callback);
  timerState.callback();
  assert.equal(animator.getFrameIndex(), 1);
  timerState.callback();
  assert.equal(animator.getFrameIndex(), 2);
  assert.notEqual(applied[0].href, applied[2].href);

  // Switching to reduced motion stops flashing interval while preserving active state
  animator.setReducedMotion(true);
  assert.equal(timerState.clearedId, 42);
  assert.equal(animator.isAnimating(), false);

  // Stopping restores resting idle favicon
  animator.setRecording(false);
  const last = applied[applied.length - 1];
  assert.equal(last.active, false);
  assert.equal(last.frameIndex, -1);
  assert.equal(last.href, buildFaviconDataUri(IDLE_FAVICON_FRAME));

  animator.dispose();
});
