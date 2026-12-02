import type { AudioContextFactory, AudioContextLike } from './uiSound';

export type BgmToggleAction = 'play' | 'pause' | 'unlock';

export interface BgmChordVoicing {
  name: string;
  /** Warm low-mid pad frequencies (Hz) */
  pad: readonly number[];
  /** Delicate 4-step arpeggio sequence (Hz) */
  arpeggio: readonly number[];
}

/**
 * Serene, melancholic Y2K / No Surprises-inspired F-major progression
 * (Fmaj7 -> Bbmaj7 -> Gm9 -> C9sus4) designed to breathe softly beneath UI SFX.
 */
export const BGM_CHORD_PROGRESSION: readonly BgmChordVoicing[] = [
  {
    name: 'Fmaj7',
    pad: [174.61, 220.0, 261.63, 329.63], // F3, A3, C4, E4
    arpeggio: [349.23, 440.0, 523.25, 659.25], // F4, A4, C5, E5
  },
  {
    name: 'Bbmaj7',
    pad: [116.54, 233.08, 293.66, 349.23], // Bb2, Bb3, D4, F4
    arpeggio: [440.0, 349.23, 587.33, 523.25], // A4, F4, D5, C5
  },
  {
    name: 'Gm9',
    pad: [196.0, 233.08, 293.66, 349.23], // G3, Bb3, D4, F4
    arpeggio: [392.0, 440.0, 587.33, 466.16], // G4, A4, D5, Bb4
  },
  {
    name: 'C9sus4',
    pad: [130.81, 233.08, 293.66, 349.23], // C3, Bb3, D4, F4
    arpeggio: [349.23, 392.0, 523.25, 440.0], // F4, G4, C5, A4
  },
] as const;

export const BGM_DEFAULT_VOLUME = 0.48;
export const BGM_MAX_MASTER_GAIN = 0.14;
export const BGM_STEP_MS = 920; // ~65 BPM slow, meditative MiniDV drift

export function clampBgmVolume(volume: number): number {
  if (!Number.isFinite(volume)) return BGM_DEFAULT_VOLUME;
  return Math.min(1, Math.max(0, volume));
}

/**
 * Perceptual volume curve so slider movement feels natural and BGM never overpowers UI SFX.
 */
export function volumeToMasterGain(volume: number): number {
  const clamped = clampBgmVolume(volume);
  if (clamped <= 0) return 0.0001;
  return Math.max(0.0001, Math.pow(clamped, 1.55) * BGM_MAX_MASTER_GAIN);
}

/**
 * Pure decision rule for the BGM toggle button:
 * - If disabled, enable & play.
 * - If enabled but browser autoplay suspended initial playback, 1 click unlocks directly.
 * - Otherwise pause cleanly.
 */
export function resolveBgmToggleAction(
  enabled: boolean,
  needsGestureUnlock: boolean
): BgmToggleAction {
  if (!enabled) return 'play';
  if (needsGestureUnlock) return 'unlock';
  return 'pause';
}

export interface BgmStepNotes {
  chordIndex: number;
  chordName: string;
  subStep: number;
  isChordChange: boolean;
  padNotes: readonly number[];
  arpNote: number;
}

/**
 * Pure deterministic sequencer mapping any monotonically increasing step index
 * to its chord pad and arpeggio note.
 */
export function getBgmStepNotes(stepIndex: number): BgmStepNotes {
  const safeStep = Math.max(0, Math.floor(stepIndex));
  const chordIndex = Math.floor(safeStep / 4) % BGM_CHORD_PROGRESSION.length;
  const subStep = safeStep % 4;
  const chord = BGM_CHORD_PROGRESSION[chordIndex];
  return {
    chordIndex,
    chordName: chord.name,
    subStep,
    isChordChange: subStep === 0,
    padNotes: chord.pad,
    arpNote: chord.arpeggio[subStep],
  };
}

function createBrowserAudioContext(): AudioContextLike | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

function hasUserActivation(): boolean {
  if (typeof navigator === 'undefined') return true;
  const activation = (
    navigator as Navigator & {
      userActivation?: { hasBeenActive?: boolean };
    }
  ).userActivation;
  if (!activation) return true;
  return Boolean(activation.hasBeenActive);
}

/**
 * Procedural Y2K Noir / Lo-Fi Ambient Background Music Synthesizer.
 * Plays warm low-passed electric-piano pads, delicate arpeggio chimes, and subtle analog tape air
 * with smooth fade-in/fade-out and zero external asset dependencies.
 */
export class AmbientBgmEngine {
  private ctx: AudioContextLike | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private tapeNoiseSource: AudioBufferSourceNode | null = null;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private enabled: boolean;
  private playing = false;
  private volume: number;
  private stepIndex = 0;
  private readonly createContext: AudioContextFactory;
  private readonly onAutoplayBlocked?: () => void;
  private readonly onStarted?: () => void;
  private readonly onStopped?: () => void;

  constructor(options?: {
    initialEnabled?: boolean;
    initialVolume?: number;
    createContext?: AudioContextFactory;
    onAutoplayBlocked?: () => void;
    onStarted?: () => void;
    onStopped?: () => void;
  }) {
    this.enabled = options?.initialEnabled ?? true;
    this.volume = clampBgmVolume(options?.initialVolume ?? BGM_DEFAULT_VOLUME);
    this.createContext = options?.createContext ?? createBrowserAudioContext;
    this.onAutoplayBlocked = options?.onAutoplayBlocked;
    this.onStarted = options?.onStarted;
    this.onStopped = options?.onStopped;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(nextVolume: number): void {
    this.volume = clampBgmVolume(nextVolume);
    if (this.ctx && this.masterGain && this.playing) {
      const now = this.ctx.currentTime;
      const target = volumeToMasterGain(this.volume);
      this.masterGain.gain.cancelScheduledValues?.(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(0.0001, this.masterGain.gain.value || 0.0001),
        now
      );
      this.masterGain.gain.linearRampToValueAtTime(target, now + 0.18);
    }
  }

  private ensureGraph(): AudioContextLike | null {
    if (!this.ctx) {
      const created = this.createContext();
      if (!created) return null;
      this.ctx = created;

      const master = created.createGain();
      master.gain.setValueAtTime(0.0001, created.currentTime);
      master.connect(created.destination);
      this.masterGain = master;

      if (typeof created.createBiquadFilter === 'function') {
        const filter = created.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1180, created.currentTime);
        filter.Q.setValueAtTime(0.7, created.currentTime);
        filter.connect(master);
        this.filterNode = filter;
      }

      if (typeof created.addEventListener === 'function') {
        created.addEventListener('statechange', () => {
          if (this.ctx?.state === 'running' && this.enabled && !this.playing) {
            this.beginLoop();
          }
        });
      }
    }
    return this.ctx;
  }

  private startTapeFloor(ctx: AudioContextLike): void {
    if (
      this.tapeNoiseSource ||
      !this.masterGain ||
      typeof ctx.createBuffer !== 'function' ||
      typeof ctx.createBufferSource !== 'function' ||
      typeof ctx.createBiquadFilter !== 'function'
    ) {
      return;
    }

    const sampleRate = ctx.sampleRate || 44100;
    const length = Math.max(2048, Math.floor(sampleRate * 2.0));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 4207;
    let last = 0;
    for (let i = 0; i < length; i++) {
      seed = (seed * 16807) % 2147483647;
      const white = (seed / 2147483647) * 2 - 1;
      // Soft pink/brownish tape floor
      last = last * 0.88 + white * 0.12;
      data[i] = last;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, ctx.currentTime);
    filter.Q.setValueAtTime(0.8, ctx.currentTime);

    const floorGain = ctx.createGain();
    floorGain.gain.setValueAtTime(0.035, ctx.currentTime);

    src.connect(filter);
    filter.connect(floorGain);
    floorGain.connect(this.masterGain);
    src.start(ctx.currentTime);
    this.tapeNoiseSource = src;
  }

  private stopTapeFloor(): void {
    if (this.tapeNoiseSource) {
      try {
        this.tapeNoiseSource.stop();
        this.tapeNoiseSource.disconnect?.();
      } catch {
        // Ignore already stopped source
      }
      this.tapeNoiseSource = null;
    }
  }

  private triggerStep(stepIdx: number): void {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const dest: AudioNode = this.filterNode ?? this.masterGain;
    const now = ctx.currentTime;
    const step = getBgmStepNotes(stepIdx);

    // 1. Warm sustained electric-piano chord pad on chord boundaries
    if (step.isChordChange) {
      const chordDur = (BGM_STEP_MS * 4) / 1000;
      for (let i = 0; i < step.padNotes.length; i++) {
        const freq = step.padNotes[i];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        // Subtle analog detune for warm tape chorus depth
        osc.type = i === 0 ? 'sine' : 'triangle';
        const driftFreq = freq * (i % 2 === 0 ? 1.0014 : 0.9986);
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(driftFreq, now + chordDur);

        const peak = i === 0 ? 0.2 : 0.11;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.42);
        gain.gain.exponentialRampToValueAtTime(peak * 0.58, now + chordDur * 0.78);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + chordDur + 0.18);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + chordDur + 0.22);
      }
    }

    // 2. Delicate No-Surprises-inspired bell/Rhodes arpeggio note every beat
    const arpDur = 1.45;
    const arpOsc = ctx.createOscillator();
    const arpGain = ctx.createGain();
    arpOsc.type = 'sine';
    arpOsc.frequency.setValueAtTime(step.arpNote, now);
    arpGain.gain.setValueAtTime(0.0001, now);
    arpGain.gain.linearRampToValueAtTime(0.18, now + 0.024);
    arpGain.gain.exponentialRampToValueAtTime(0.0001, now + arpDur);
    arpOsc.connect(arpGain);
    arpGain.connect(dest);
    arpOsc.start(now);
    arpOsc.stop(now + arpDur + 0.04);

    // Soft octave shimmer ghost echo (+280ms) for dreamy late-night depth
    const echoDelay = 0.28;
    const echoOsc = ctx.createOscillator();
    const echoGain = ctx.createGain();
    echoOsc.type = 'sine';
    echoOsc.frequency.setValueAtTime(step.arpNote * 2, now + echoDelay);
    echoGain.gain.setValueAtTime(0.0001, now + echoDelay);
    echoGain.gain.linearRampToValueAtTime(0.042, now + echoDelay + 0.03);
    echoGain.gain.exponentialRampToValueAtTime(0.0001, now + echoDelay + 0.9);
    echoOsc.connect(echoGain);
    echoGain.connect(dest);
    echoOsc.start(now + echoDelay);
    echoOsc.stop(now + echoDelay + 0.94);
  }

  private beginLoop(): void {
    if (!this.ctx || !this.masterGain || this.playing) return;
    this.playing = true;
    const now = this.ctx.currentTime;
    const target = volumeToMasterGain(this.volume);
    this.masterGain.gain.cancelScheduledValues?.(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + 0.75);

    this.startTapeFloor(this.ctx);
    this.triggerStep(this.stepIndex++);

    this.timerId = setInterval(() => {
      if (!this.playing || !this.enabled) return;
      this.triggerStep(this.stepIndex++);
    }, BGM_STEP_MS);

    this.onStarted?.();
  }

  public start(fromUserGesture = false): boolean {
    this.enabled = true;
    const ctx = this.ensureGraph();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      if (!fromUserGesture && !hasUserActivation()) {
        this.onAutoplayBlocked?.();
        return false;
      }
      void ctx
        .resume()
        .then(() => {
          if (this.ctx?.state === 'running' && this.enabled && !this.playing) {
            this.beginLoop();
          } else if (this.ctx?.state !== 'running' && this.enabled) {
            this.onAutoplayBlocked?.();
          }
        })
        .catch(() => {
          this.onAutoplayBlocked?.();
        });
      return true;
    }

    if (ctx.state === 'running') {
      if (!this.playing) {
        this.beginLoop();
      }
      return true;
    }

    return false;
  }

  public pause(): void {
    this.enabled = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }

    const wasPlaying = this.playing;
    this.playing = false;

    if (this.ctx && this.masterGain && wasPlaying) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues?.(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(0.0001, this.masterGain.gain.value || 0.0001),
        now
      );
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    }

    this.stopTapeFloor();
    this.onStopped?.();
  }

  public dispose(): void {
    this.pause();
    if (this.ctx) {
      void this.ctx.close().catch(() => {
        // Ignore close errors
      });
      this.ctx = null;
    }
    this.masterGain = null;
    this.filterNode = null;
  }
}
