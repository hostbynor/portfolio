import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AmbientBgmEngine,
  BGM_CHORD_PROGRESSION,
  BGM_DEFAULT_VOLUME,
  BGM_MAX_MASTER_GAIN,
  clampBgmVolume,
  getBgmStepNotes,
  resolveBgmToggleAction,
  volumeToMasterGain,
} from './ambientBgm.ts';
import type { AudioContextLike } from './uiSound.ts';

function createMockBgmAudioContext(initialState: AudioContextState = 'running') {
  let state: AudioContextState = initialState;
  const startedOscillators: Array<{ type: OscillatorType; freq: number }> = [];
  const stateListeners: Array<() => void> = [];
  let tapeStarted = 0;

  const ctx: AudioContextLike = {
    currentTime: 0.5,
    get state() {
      return state;
    },
    sampleRate: 44100,
    destination: {} as AudioNode,
    addEventListener: (_type, listener) => {
      stateListeners.push(listener);
    },
    resume: async () => {
      state = 'running';
      for (const fn of stateListeners) fn();
    },
    close: async () => {
      state = 'closed';
    },
    createOscillator: () => {
      const rec = { type: 'sine' as OscillatorType, freq: 0 };
      return {
        get type() {
          return rec.type;
        },
        set type(v: OscillatorType) {
          rec.type = v;
        },
        frequency: {
          setValueAtTime: (f: number) => {
            rec.freq = f;
          },
          linearRampToValueAtTime: () => undefined,
        },
        connect: () => undefined,
        start: () => {
          startedOscillators.push(rec);
        },
        stop: () => undefined,
      } as unknown as OscillatorNode;
    },
    createGain: () =>
      ({
        gain: {
          value: 0.0001,
          setValueAtTime: () => undefined,
          linearRampToValueAtTime: () => undefined,
          exponentialRampToValueAtTime: () => undefined,
          cancelScheduledValues: () => undefined,
        },
        connect: () => undefined,
      }) as unknown as GainNode,
    createBiquadFilter: () =>
      ({
        type: 'lowpass',
        Q: { setValueAtTime: () => undefined },
        frequency: { setValueAtTime: () => undefined },
        connect: () => undefined,
      }) as unknown as BiquadFilterNode,
    createBuffer: (_c: number, len: number) =>
      ({
        getChannelData: () => new Float32Array(len),
      }) as unknown as AudioBuffer,
    createBufferSource: () =>
      ({
        buffer: null,
        loop: false,
        connect: () => undefined,
        start: () => {
          tapeStarted++;
        },
        stop: () => undefined,
        disconnect: () => undefined,
      }) as unknown as AudioBufferSourceNode,
  };

  return {
    ctx,
    startedOscillators,
    getTapeStarted: () => tapeStarted,
    setState: (next: AudioContextState) => {
      state = next;
      for (const fn of stateListeners) fn();
    },
  };
}

test('clampBgmVolume and volumeToMasterGain map slider range cleanly with gentle ceiling', () => {
  assert.equal(clampBgmVolume(Number.NaN), BGM_DEFAULT_VOLUME);
  assert.equal(clampBgmVolume(-0.4), 0);
  assert.equal(clampBgmVolume(1.8), 1);
  assert.equal(clampBgmVolume(0.5), 0.5);

  assert.equal(volumeToMasterGain(0), 0.0001);
  assert.ok(volumeToMasterGain(0.5) > 0.01 && volumeToMasterGain(0.5) < BGM_MAX_MASTER_GAIN);
  assert.ok(Math.abs(volumeToMasterGain(1) - BGM_MAX_MASTER_GAIN) < 0.0001);
});

test('getBgmStepNotes cycles deterministically across all 4 Noir chords and arpeggio beats', () => {
  assert.equal(BGM_CHORD_PROGRESSION.length, 4);

  const step0 = getBgmStepNotes(0);
  assert.equal(step0.chordName, 'Fmaj7');
  assert.equal(step0.isChordChange, true);
  assert.equal(step0.subStep, 0);
  assert.equal(step0.padNotes.length, 4);

  const step1 = getBgmStepNotes(1);
  assert.equal(step1.chordName, 'Fmaj7');
  assert.equal(step1.isChordChange, false);
  assert.equal(step1.subStep, 1);

  const step4 = getBgmStepNotes(4);
  assert.equal(step4.chordName, 'Bbmaj7');
  assert.equal(step4.isChordChange, true);

  const step16 = getBgmStepNotes(16);
  assert.equal(step16.chordName, 'Fmaj7');
  assert.equal(step16.chordIndex, 0);
});

test('resolveBgmToggleAction unlocks on first click when autoplay blocked instead of pausing', () => {
  assert.equal(resolveBgmToggleAction(false, false), 'play');
  assert.equal(resolveBgmToggleAction(false, true), 'play');
  assert.equal(resolveBgmToggleAction(true, true), 'unlock');
  assert.equal(resolveBgmToggleAction(true, false), 'pause');
});

test('AmbientBgmEngine synthesizes warm chord pad, arpeggio, and tape floor on start and pauses cleanly', () => {
  const mock = createMockBgmAudioContext('running');
  let startedCount = 0;
  let stoppedCount = 0;

  const engine = new AmbientBgmEngine({
    initialEnabled: true,
    initialVolume: 0.5,
    createContext: () => mock.ctx,
    onStarted: () => startedCount++,
    onStopped: () => stoppedCount++,
  });

  assert.equal(engine.start(true), true);
  assert.equal(engine.isPlaying(), true);
  assert.equal(startedCount, 1);
  // Step 0 triggers 4 pad tones + 1 arpeggio tone + 1 shimmer echo = 6 oscillators
  assert.equal(mock.startedOscillators.length, 6);
  assert.equal(mock.getTapeStarted(), 1);

  engine.pause();
  assert.equal(engine.isPlaying(), false);
  assert.equal(engine.isEnabled(), false);
  assert.equal(stoppedCount, 1);

  engine.dispose();
});

test('AmbientBgmEngine signals autoplay blocked when suspended and resumes automatically on statechange', () => {
  const mock = createMockBgmAudioContext('suspended');
  let blockedCount = 0;
  let startedCount = 0;

  const prevNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', {
    value: { userActivation: { hasBeenActive: false } },
    configurable: true,
  });

  try {
    const engine = new AmbientBgmEngine({
      initialEnabled: true,
      createContext: () => mock.ctx,
      onAutoplayBlocked: () => blockedCount++,
      onStarted: () => startedCount++,
    });

    assert.equal(engine.start(false), false);
    assert.equal(blockedCount, 1);
    assert.equal(engine.isPlaying(), false);
    assert.equal(mock.startedOscillators.length, 0);

    // Unlock transitions state to running -> loop begins automatically
    mock.setState('running');
    assert.equal(engine.isPlaying(), true);
    assert.equal(startedCount, 1);
    assert.equal(mock.startedOscillators.length, 6);

    engine.dispose();
  } finally {
    if (prevNav) {
      Object.defineProperty(globalThis, 'navigator', prevNav);
    } else {
      delete (globalThis as { navigator?: unknown }).navigator;
    }
  }
});
