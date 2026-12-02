import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_UI_SOUND_EVENTS,
  BUTTON_SCALE_HZ,
  CARD_SCALE_HZ,
  DEFAULT_SFX_VOLUME,
  FILM_SLIDE_BODY_HZ,
  SFX_MASTER_GAIN_SCALE,
  STORY_MORPH_EVENTS,
  STORY_SCENE_SCALE_HZ,
  SWATCH_SCALE_HZ,
  UiSoundEngine,
  clampSfxVolume,
  computeSfxGainScale,
  detectMorphTransition,
  detectStorySceneSnap,
  getSoundRecipe,
  getStorySceneSnapFreq,
  resolveSoundToggleAction,
  shouldTriggerBootSound,
  shouldTriggerSound,
} from './uiSound.ts';
import type { AudioContextLike } from './uiSound.ts';

function createMockAudioContext() {
  const startedOscillators: Array<{
    type: OscillatorType;
    startTime: number;
    stopTime: number;
    freqStart: number;
  }> = [];
  const startedNoiseBursts: Array<{ startTime: number; stopTime: number }> = [];
  const peakGains: number[] = [];

  const ctx: AudioContextLike = {
    currentTime: 1.0,
    state: 'running',
    sampleRate: 44100,
    destination: {} as AudioNode,
    resume: async () => undefined,
    close: async () => undefined,
    createOscillator: () => {
      const record = {
        type: 'sine' as OscillatorType,
        startTime: 0,
        stopTime: 0,
        freqStart: 0,
      };
      return {
        get type() {
          return record.type;
        },
        set type(val: OscillatorType) {
          record.type = val;
        },
        frequency: {
          setValueAtTime: (freq: number) => {
            record.freqStart = freq;
          },
          exponentialRampToValueAtTime: () => undefined,
        },
        connect: () => undefined,
        start: (t: number) => {
          record.startTime = t;
          startedOscillators.push(record);
        },
        stop: (t: number) => {
          record.stopTime = t;
        },
      } as unknown as OscillatorNode;
    },
    createGain: () =>
      ({
        gain: {
          setValueAtTime: () => undefined,
          linearRampToValueAtTime: (val: number) => {
            peakGains.push(val);
          },
          exponentialRampToValueAtTime: () => undefined,
        },
        connect: () => undefined,
      }) as unknown as GainNode,
    createBiquadFilter: () =>
      ({
        type: 'lowpass',
        Q: { setValueAtTime: () => undefined },
        frequency: {
          setValueAtTime: () => undefined,
          exponentialRampToValueAtTime: () => undefined,
        },
        connect: () => undefined,
      }) as unknown as BiquadFilterNode,
    createBuffer: (_channels: number, length: number) =>
      ({
        getChannelData: () => new Float32Array(length),
      }) as unknown as AudioBuffer,
    createBufferSource: () => {
      const record = { startTime: 0, stopTime: 0 };
      return {
        buffer: null,
        connect: () => undefined,
        start: (t: number) => {
          record.startTime = t;
          startedNoiseBursts.push(record);
        },
        stop: (t: number) => {
          record.stopTime = t;
        },
      } as unknown as AudioBufferSourceNode;
    },
  };

  return { ctx, startedOscillators, startedNoiseBursts, peakGains };
}

test('getSoundRecipe returns subtle, audible tone and noise specs for all 30 UI, hover, action, boot, scene-snap, and morph sound events', () => {
  assert.equal(STORY_MORPH_EVENTS.length, 7);
  assert.equal(ALL_UI_SOUND_EVENTS.length, 30);

  for (const event of ALL_UI_SOUND_EVENTS) {
    const recipe = getSoundRecipe(event, 1);
    assert.ok(
      recipe.tones.length >= 1,
      `Expected at least one oscillator tone for ${event}`
    );
    const minFreq = event === 'boot-up' ? 45 : 80;
    for (const tone of recipe.tones) {
      assert.ok(tone.startFreq >= minFreq && tone.startFreq <= 2400);
      assert.ok(tone.endFreq >= minFreq && tone.endFreq <= 2400);
      assert.ok(tone.durationSec > 0 && tone.durationSec <= 0.28);
      assert.ok(tone.peakGain > 0 && tone.peakGain <= 0.045);
    }
    for (const burst of recipe.noise) {
      assert.ok(burst.durationSec > 0 && burst.durationSec <= 0.28);
      assert.ok(burst.peakGain > 0 && burst.peakGain <= 0.04);
    }
  }

  // Boot-up sound is explicitly low-frequency and brief with filtered analog texture
  const bootRecipe = getSoundRecipe('boot-up', 1);
  assert.ok(bootRecipe.tones[0].startFreq >= 45 && bootRecipe.tones[0].startFreq < 90);
  assert.ok(bootRecipe.tones[0].durationSec <= 0.25);
  assert.ok(bootRecipe.noise.length >= 1);

  // Every dark-stage morph recipe has a distinct forward vs reverse sonic contour
  for (const morphEvent of STORY_MORPH_EVENTS) {
    const fwd = getSoundRecipe(morphEvent, 1);
    const rev = getSoundRecipe(morphEvent, -1);
    assert.ok(fwd.noise.length >= 1, `Expected sculpted noise sweep for ${morphEvent}`);
    assert.notDeepEqual(fwd, rev, `Expected directional variation for ${morphEvent}`);
  }

  // Directional UI recipes clearly distinguish forward/down (+1) vs reverse/up (-1)
  const snapDown = getSoundRecipe('scroll-snap', 1).tones[0];
  const snapUp = getSoundRecipe('scroll-snap', -1).tones[0];
  assert.ok(snapDown.endFreq > snapDown.startFreq);
  assert.ok(snapUp.endFreq < snapUp.startFreq);

  const ff = getSoundRecipe('rewind-whoosh', 1).tones[0];
  const rew = getSoundRecipe('rewind-whoosh', -1).tones[0];
  assert.ok(ff.endFreq > ff.startFreq);
  assert.ok(rew.endFreq < rew.startFreq);

  const toggleOn = getSoundRecipe('toggle-switch', 1).tones[0];
  const toggleOff = getSoundRecipe('toggle-switch', -1).tones[0];
  assert.ok(toggleOn.endFreq > toggleOn.startFreq);
  assert.ok(toggleOff.endFreq < toggleOff.startFreq);
});

test('detectMorphTransition identifies forward and reverse crossings across all 7 dark-stage morphs', () => {
  assert.equal(detectMorphTransition(0.1, 0.2), null);
  assert.deepEqual(detectMorphTransition(0.2, 0.35), {
    segment: 0,
    event: 'morph-noir-nor',
    direction: 1,
  });
  assert.deepEqual(detectMorphTransition(1.1, 1.4), {
    segment: 1,
    event: 'morph-trajectory',
    direction: 1,
  });
  assert.deepEqual(detectMorphTransition(3.1, 3.35), {
    segment: 3,
    event: 'morph-cassette',
    direction: 1,
  });
  assert.deepEqual(detectMorphTransition(6.1, 6.32), {
    segment: 6,
    event: 'morph-bloom',
    direction: 1,
  });

  // Reverse crossings flip direction to -1
  assert.deepEqual(detectMorphTransition(6.32, 6.1), {
    segment: 6,
    event: 'morph-bloom',
    direction: -1,
  });
  assert.deepEqual(detectMorphTransition(5.5, 5.15), {
    segment: 5,
    event: 'morph-nor-gate',
    direction: -1,
  });

  // Rapid multi-segment jump picks the destination segment cleanly
  assert.deepEqual(detectMorphTransition(0.0, 4.5), {
    segment: 4,
    event: 'morph-horizon',
    direction: 1,
  });
});

test('resolveSoundToggleAction unlocks directly on first click when autoplay blocked instead of forcing mute-then-unmute', () => {
  assert.equal(resolveSoundToggleAction(false, true), 'unlock');
  assert.equal(resolveSoundToggleAction(false, false), 'mute');
  assert.equal(resolveSoundToggleAction(true, false), 'unmute');
  assert.equal(resolveSoundToggleAction(true, true), 'unmute');
});

test('shouldTriggerSound enforces mute gate and cooldown interval', () => {
  assert.equal(shouldTriggerSound(true, 0, 500, 100), false);
  assert.equal(shouldTriggerSound(false, 0, 500, 100), true);
  assert.equal(shouldTriggerSound(false, 500, 550, 100), false);
  assert.equal(shouldTriggerSound(false, 500, 620, 100), true);
});

test('UiSoundEngine synthesizes both oscillators and filtered noise bursts when unmuted and silences cleanly when muted', () => {
  let mockNow = 1000;
  const { ctx, startedOscillators, startedNoiseBursts } = createMockAudioContext();

  const engine = new UiSoundEngine({
    initialMuted: false,
    createContext: () => ctx,
    now: () => mockNow,
  });

  // Menu open triggers 3 tones + 1 shutter click noise burst
  assert.equal(engine.play('menu-open', { fromUserGesture: true }), true);
  assert.equal(startedOscillators.length, 3);
  assert.equal(startedNoiseBursts.length, 1);

  // Rapid duplicate within cooldown is suppressed
  mockNow += 20;
  assert.equal(engine.play('menu-open', { fromUserGesture: true }), false);
  assert.equal(startedOscillators.length, 3);

  // Copy success triggers crisp 2-tone latch + paper-stamp noise burst
  mockNow += 100;
  assert.equal(engine.play('copy-success', { fromUserGesture: true }), true);
  assert.equal(startedOscillators.length, 5);
  assert.equal(startedNoiseBursts.length, 2);

  // Mute disables playback completely across every event
  engine.setMuted(true);
  mockNow += 500;
  assert.equal(engine.play('modal-open', { fromUserGesture: true }), false);
  assert.equal(engine.play('hover-tick', { fromUserGesture: true }), false);
  assert.equal(engine.play('hover-film-slide', { fromUserGesture: true }), false);
  assert.equal(engine.play('form-success', { fromUserGesture: true }), false);
  assert.equal(startedOscillators.length, 5);

  // Unmuting restores playback cleanly
  engine.setMuted(false);
  assert.equal(engine.play('rewind-whoosh', { direction: -1, fromUserGesture: true }), true);
  assert.equal(startedOscillators.length, 6);
  assert.equal(startedNoiseBursts.length, 3);

  engine.dispose();
});

test('UiSoundEngine plays immediately on initial scroll when AudioContext starts running and signals blocked when suspended', () => {
  let mockNow = 1000;
  let unlockedCount = 0;
  let blockedCount = 0;

  // Case 1: Browser permits audio on initial scroll (running immediately)
  const runningMock = createMockAudioContext();
  const runningEngine = new UiSoundEngine({
    initialMuted: false,
    createContext: () => runningMock.ctx,
    now: () => mockNow,
    onUnlocked: () => {
      unlockedCount++;
    },
    onAutoplayBlocked: () => {
      blockedCount++;
    },
  });

  assert.equal(
    runningEngine.play('morph-noir-nor', { direction: 1, fromUserGesture: false }),
    true
  );
  assert.equal(runningMock.startedOscillators.length, 2);
  assert.equal(unlockedCount, 1);
  assert.equal(blockedCount, 0);
  runningEngine.dispose();

  // Case 2: Browser suspends AudioContext until gesture; signal blocked and do not queue dead tones
  const suspendedMock = createMockAudioContext();
  Object.defineProperty(suspendedMock.ctx, 'state', {
    value: 'suspended',
    configurable: true,
  });

  // Simulate navigator.userActivation.hasBeenActive = false
  const prevDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', {
    value: { userActivation: { hasBeenActive: false } },
    configurable: true,
  });

  try {
    const blockedEngine = new UiSoundEngine({
      initialMuted: false,
      createContext: () => suspendedMock.ctx,
      now: () => mockNow,
      onAutoplayBlocked: () => {
        blockedCount++;
      },
    });

    assert.equal(
      blockedEngine.play('morph-noir-nor', { direction: 1, fromUserGesture: false }),
      false
    );
    assert.equal(suspendedMock.startedOscillators.length, 0);
    assert.equal(blockedCount, 1);
    blockedEngine.dispose();
  } finally {
    if (prevDescriptor) {
      Object.defineProperty(globalThis, 'navigator', prevDescriptor);
    } else {
      delete (globalThis as { navigator?: unknown }).navigator;
    }
  }
});

test('shouldTriggerBootSound and UiSoundEngine.playBootOnce fire the low-frequency boot SFX strictly once', () => {
  assert.equal(shouldTriggerBootSound(false, false), true);
  assert.equal(shouldTriggerBootSound(true, false), false);
  assert.equal(shouldTriggerBootSound(false, true), false);

  let mockNow = 1000;
  const { ctx, startedOscillators, startedNoiseBursts } = createMockAudioContext();
  const engine = new UiSoundEngine({
    initialMuted: false,
    createContext: () => ctx,
    now: () => mockNow,
  });

  // First call plays boot-up (2 low-frequency tones + 1 filtered noise puff)
  assert.equal(engine.hasPlayedBoot(), false);
  assert.equal(engine.playBootOnce(false), true);
  assert.equal(engine.hasPlayedBoot(), true);
  assert.equal(startedOscillators.length, 2);
  assert.ok(startedOscillators[0].freqStart < 90);
  assert.equal(startedNoiseBursts.length, 1);

  // Subsequent calls — even well past cooldown — never replay boot-up
  mockNow += 5000;
  assert.equal(engine.playBootOnce(false), false);
  assert.equal(engine.playBootOnce(true), false);
  assert.equal(startedOscillators.length, 2);

  // Muted engine never plays boot-up
  const mutedMock = createMockAudioContext();
  const mutedEngine = new UiSoundEngine({
    initialMuted: true,
    createContext: () => mutedMock.ctx,
    now: () => mockNow,
  });
  assert.equal(mutedEngine.playBootOnce(true), false);
  assert.equal(mutedMock.startedOscillators.length, 0);

  // Suspended context on mount automatically flushes boot-up exactly once on statechange -> running
  const deferredMock = createMockAudioContext();
  const stateChangeListeners: Array<() => void> = [];
  let bootCallbackCount = 0;
  let currentState: AudioContextState = 'suspended';
  Object.defineProperty(deferredMock.ctx, 'state', {
    get: () => currentState,
    configurable: true,
  });
  deferredMock.ctx.addEventListener = (_type, listener) => {
    stateChangeListeners.push(listener);
  };

  const prevNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', {
    value: { userActivation: { hasBeenActive: false } },
    configurable: true,
  });

  try {
    const deferredEngine = new UiSoundEngine({
      initialMuted: false,
      createContext: () => deferredMock.ctx,
      now: () => mockNow,
      onBootPlayed: () => {
        bootCallbackCount++;
      },
    });

    assert.equal(deferredEngine.playBootOnce(false), false);
    assert.equal(deferredMock.startedOscillators.length, 0);
    assert.equal(bootCallbackCount, 0);

    // Simulate AudioContext becoming running (either audio thread ready or user gesture)
    currentState = 'running';
    for (const fn of stateChangeListeners) fn();
    assert.equal(deferredMock.startedOscillators.length, 2);
    assert.equal(bootCallbackCount, 1);
    assert.equal(deferredEngine.hasPlayedBoot(), true);

    // A second statechange never replays boot-up
    mockNow += 2000;
    for (const fn of stateChangeListeners) fn();
    assert.equal(deferredMock.startedOscillators.length, 2);
    assert.equal(bootCallbackCount, 1);

    deferredEngine.dispose();
  } finally {
    if (prevNav) {
      Object.defineProperty(globalThis, 'navigator', prevNav);
    } else {
      delete (globalThis as { navigator?: unknown }).navigator;
    }
  }

  engine.dispose();
  mutedEngine.dispose();
});

test('story-scene-snap rises strictly in pitch from Scene 00 to 07 when scrolling down and descends in reverse when scrolling up', () => {
  assert.equal(STORY_SCENE_SCALE_HZ.length, 8);
  for (let i = 1; i < STORY_SCENE_SCALE_HZ.length; i++) {
    assert.ok(
      getStorySceneSnapFreq(i) > getStorySceneSnapFreq(i - 1),
      `Expected scene ${i} pitch to exceed scene ${i - 1}`
    );
  }

  // Forward snap (Scene 1 -> 2): direction +1, ascending micro-glide into targetHz
  const fwdSnap = detectStorySceneSnap(1, 2);
  assert.deepEqual(fwdSnap, {
    sceneIndex: 2,
    direction: 1,
    freqHz: STORY_SCENE_SCALE_HZ[2],
  });
  const fwdRecipe = getSoundRecipe('story-scene-snap', 1, 2);
  assert.ok(fwdRecipe.tones[0].endFreq > fwdRecipe.tones[0].startFreq);
  assert.equal(fwdRecipe.tones[0].endFreq, STORY_SCENE_SCALE_HZ[2]);

  // Reverse snap (Scene 5 -> 4): direction -1, descending micro-glide into lower targetHz
  const revSnap = detectStorySceneSnap(5, 4);
  assert.deepEqual(revSnap, {
    sceneIndex: 4,
    direction: -1,
    freqHz: STORY_SCENE_SCALE_HZ[4],
  });
  const revRecipe = getSoundRecipe('story-scene-snap', -1, 4);
  assert.ok(revRecipe.tones[0].endFreq < revRecipe.tones[0].startFreq);
  assert.equal(revRecipe.tones[0].endFreq, STORY_SCENE_SCALE_HZ[4]);

  // Same scene produces no duplicate trigger
  assert.equal(detectStorySceneSnap(3, 3), null);
  assert.equal(detectStorySceneSnap(null, 0), null);

  // Engine synthesizes strictly rising oscillator frequencies across Scenes 0 -> 7
  let mockNow = 1000;
  const { ctx, startedOscillators } = createMockAudioContext();
  const engine = new UiSoundEngine({
    initialMuted: false,
    createContext: () => ctx,
    now: () => mockNow,
  });

  const mainFreqs: number[] = [];
  for (let scene = 0; scene < 8; scene++) {
    mockNow += 200;
    const beforeLen = startedOscillators.length;
    assert.equal(
      engine.play('story-scene-snap', {
        direction: 1,
        sceneIndex: scene,
        fromUserGesture: true,
      }),
      true
    );
    mainFreqs.push(startedOscillators[beforeLen].freqStart);
  }
  for (let i = 1; i < mainFreqs.length; i++) {
    assert.ok(mainFreqs[i] > mainFreqs[i - 1]);
  }
  engine.dispose();
});

test('all SFX recipes use warm low-passed lo-fi timbres harmonized to F-major pentatonic to blend with ambient BGM', () => {
  // F-major pentatonic pitch classes (MIDI % 12): F=5, G=7, A=9, C=0, D=2
  const F_PENTATONIC_CLASSES = new Set([0, 2, 5, 7, 9]);
  const toNearestMidiClass = (hz: number) => {
    const midi = Math.round(69 + 12 * Math.log2(hz / 440));
    return ((midi % 12) + 12) % 12;
  };

  // Every step of the dark-stage scene snap ladder is strictly in F-major pentatonic (F3..A4)
  assert.equal(STORY_SCENE_SCALE_HZ[0], 174.61);
  assert.equal(STORY_SCENE_SCALE_HZ[STORY_SCENE_SCALE_HZ.length - 1], 440.0);
  for (const hz of STORY_SCENE_SCALE_HZ) {
    assert.ok(
      F_PENTATONIC_CLASSES.has(toNearestMidiClass(hz)),
      `Expected ${hz} Hz to belong to F-major pentatonic`
    );
  }

  // Every UI/boot/scene-snap/morph recipe avoids harsh sawtooth waves, harsh highpass clicks, and unfiltered bright peaks
  for (const event of ALL_UI_SOUND_EVENTS) {
    for (const dir of [1, -1] as const) {
      const recipe = getSoundRecipe(event, dir, 3);
      for (const tone of recipe.tones) {
        assert.ok(
          tone.type === 'sine' || tone.type === 'triangle',
          `Expected warm sine/triangle waveform for ${event}, got ${tone.type}`
        );
        assert.ok(
          typeof tone.lowpassHz === 'number' && tone.lowpassHz <= 1800,
          `Expected warm lowpassHz <= 1800 for ${event}, got ${tone.lowpassHz}`
        );
      }
      for (const burst of recipe.noise) {
        assert.notEqual(
          burst.filterType,
          'highpass',
          `Expected warm bandpass/lowpass noise (no harsh highpass) for ${event}`
        );
        assert.ok(
          burst.startFreq <= 2800 && burst.endFreq <= 2800,
          `Expected warm papery noise frequencies <= 2800 Hz for ${event}`
        );
      }
    }
  }

  // Distinct hover SFX families & action outcome recipes
  assert.equal(SWATCH_SCALE_HZ.length, 6);
  assert.equal(FILM_SLIDE_BODY_HZ.length, 5);
  assert.equal(BUTTON_SCALE_HZ.length, 4);
  assert.equal(CARD_SCALE_HZ.length, 5);

  // Hovering across swatches, cards, and award film-slides steps strictly upward in F-major pentatonic
  for (let i = 1; i < SWATCH_SCALE_HZ.length; i++) {
    const prev = getSoundRecipe('hover-swatch', 1, i - 1);
    const curr = getSoundRecipe('hover-swatch', 1, i);
    assert.ok(curr.tones[0].startFreq > prev.tones[0].startFreq);
  }
  for (let i = 1; i < CARD_SCALE_HZ.length; i++) {
    const prev = getSoundRecipe('hover-card', 1, i - 1);
    const curr = getSoundRecipe('hover-card', 1, i);
    assert.ok(curr.tones[0].startFreq > prev.tones[0].startFreq);
  }
  for (let i = 1; i < FILM_SLIDE_BODY_HZ.length; i++) {
    const prev = getSoundRecipe('hover-film-slide', 1, i - 1);
    const curr = getSoundRecipe('hover-film-slide', 1, i);
    assert.ok(curr.tones[0].startFreq > prev.tones[0].startFreq);
  }

  // Hovering awards rows, text cards, swatches, and links plays pure warm musical notes with zero clicking noise bursts
  for (const pureHoverEvent of [
    'hover-film-slide',
    'hover-card',
    'hover-swatch',
    'hover-tick',
  ] as const) {
    const recipe = getSoundRecipe(pureHoverEvent, 1, 2);
    assert.equal(
      recipe.noise.length,
      0,
      `Expected zero percussive clicking noise bursts for ${pureHoverEvent}`
    );
    assert.ok(recipe.tones.length >= 1);
  }
  const filmSlide = getSoundRecipe('hover-film-slide', 1, 2);
  assert.ok(filmSlide.tones.length >= 2);
  assert.equal(filmSlide.tones[0].startFreq, FILM_SLIDE_BODY_HZ[2]);

  // Every hover family and action outcome has a distinct sonic signature
  const signatures = [
    getSoundRecipe('hover-button', 1, 0),
    getSoundRecipe('hover-swatch', 1, 0),
    getSoundRecipe('hover-film-slide', 1, 0),
    getSoundRecipe('hover-card', 1, 0),
    getSoundRecipe('hover-tick', 1, 0),
    getSoundRecipe('copy-success', 1, 0),
    getSoundRecipe('download-chime', 1, 0),
    getSoundRecipe('form-success', 1, 0),
    getSoundRecipe('form-error', 1, 0),
    getSoundRecipe('action-error', 1, 0),
  ].map((r) => JSON.stringify(r));
  assert.equal(new Set(signatures).size, signatures.length);
});

test('clampSfxVolume, computeSfxGainScale, and UiSoundEngine.setVolume scale loudness cleanly and silence at 0', () => {
  assert.equal(clampSfxVolume(Number.NaN), DEFAULT_SFX_VOLUME);
  assert.equal(clampSfxVolume(-0.4), 0);
  assert.equal(clampSfxVolume(1.8), 1);
  assert.equal(clampSfxVolume(0.5), 0.5);
  assert.ok(computeSfxGainScale(DEFAULT_SFX_VOLUME) > 3.5);
  assert.equal(computeSfxGainScale(1), SFX_MASTER_GAIN_SCALE);
  assert.equal(computeSfxGainScale(0), 0);

  let mockNow = 1000;
  const { ctx, startedOscillators, peakGains } = createMockAudioContext();
  const engine = new UiSoundEngine({
    initialMuted: false,
    initialVolume: 0.3,
    createContext: () => ctx,
    now: () => mockNow,
  });

  assert.equal(engine.getVolume(), 0.3);
  assert.equal(engine.play('hover-button', { fromUserGesture: true }), true);
  const lowGain = peakGains[0];

  mockNow += 200;
  engine.setVolume(0.95);
  assert.equal(engine.getVolume(), 0.95);
  const beforeHigh = peakGains.length;
  assert.equal(engine.play('hover-button', { fromUserGesture: true }), true);
  const highGain = peakGains[beforeHigh];
  assert.ok(highGain > lowGain * 2.5, `Expected higher SFX volume to scale gain (${highGain} vs ${lowGain})`);

  // Setting volume to 0 cleanly skips audio synthesis
  mockNow += 200;
  engine.setVolume(0);
  const oscBeforeZero = startedOscillators.length;
  assert.equal(engine.play('hover-button', { fromUserGesture: true }), false);
  assert.equal(startedOscillators.length, oscBeforeZero);

  engine.dispose();
});

test('tryAutoUnlock succeeds immediately when AudioContext starts running and playBootOnce defers cleanly when suspended on gesture', async () => {
  let mockNow = 1000;
  let unlockedCount = 0;

  const prevNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', {
    value: { userActivation: { hasBeenActive: false } },
    configurable: true,
  });

  try {
    // 1. Fresh AudioContext that starts running (e.g. Firefox or returning Chrome MEI) unlocks immediately
    const runningMock = createMockAudioContext();
    const autoEngine = new UiSoundEngine({
      initialMuted: false,
      createContext: () => runningMock.ctx,
      now: () => mockNow,
      onUnlocked: () => {
        unlockedCount++;
      },
    });
    assert.equal(autoEngine.tryAutoUnlock(false), true);
    assert.equal(autoEngine.isUnlocked(), true);
    assert.equal(unlockedCount, 1);
    autoEngine.dispose();

    // 2. Suspended AudioContext on first gesture defers boot-up until resume() transitions to running
    const suspendedMock = createMockAudioContext();
    let state: AudioContextState = 'suspended';
    Object.defineProperty(suspendedMock.ctx, 'state', {
      get: () => state,
      configurable: true,
    });
    let resolveResume!: () => void;
    suspendedMock.ctx.resume = () =>
      new Promise<void>((resolve) => {
        resolveResume = () => {
          state = 'running';
          resolve();
        };
      });

    let bootPlayedCount = 0;
    const gestureEngine = new UiSoundEngine({
      initialMuted: false,
      createContext: () => suspendedMock.ctx,
      now: () => mockNow,
      onBootPlayed: () => {
        bootPlayedCount++;
      },
    });

    assert.equal(gestureEngine.playBootOnce(true), false);
    assert.equal(gestureEngine.hasPlayedBoot(), false);
    assert.equal(suspendedMock.startedOscillators.length, 0);

    resolveResume();
    await new Promise((r) => setTimeout(r, 0));

    assert.equal(gestureEngine.hasPlayedBoot(), true);
    assert.equal(bootPlayedCount, 1);
    assert.equal(suspendedMock.startedOscillators.length, 2);
    gestureEngine.dispose();
  } finally {
    if (prevNav) {
      Object.defineProperty(globalThis, 'navigator', prevNav);
    } else {
      delete (globalThis as { navigator?: unknown }).navigator;
    }
  }
});


