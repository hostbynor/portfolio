export type SoundEffect =
  | 'mouse'
  | 'coffee'
  | 'on'
  | 'off'
  | 'keyboard'
  | 'paper'
  | 'page1'
  | 'page2'
  | 'pc'
  | 'pencil'
  | 'plant'
  | 'miau'
  | 'disk'
  | 'exitMonitor'
  | 'click'
  | 'lechuck';

type SampleKey = 'lampOn' | 'lampOff' | 'paper' | 'keyboard' | 'mouse';

const SAMPLE_URLS: Record<SampleKey, string> = {
  lampOn: '/sounds/lamp-on.mp3',
  lampOff: '/sounds/lamp-off.mp3',
  paper: '/sounds/paper.mp3',
  keyboard: '/sounds/keyboard.mp3',
  mouse: '/sounds/mouse-click.mp3',
};

let audioCtx: AudioContext | null = null;
let initialized = false;
let prefetchStarted = false;

const rawSampleCache = new Map<SampleKey, ArrayBuffer>();
const rawSamplePromises = new Map<SampleKey, Promise<ArrayBuffer | null>>();
const decodedBufferCache = new Map<SampleKey, AudioBuffer>();
const decodingPromises = new Map<SampleKey, Promise<AudioBuffer | null>>();
let activeKeyboardSource: AudioBufferSourceNode | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return null;
    audioCtx = new AudioCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function fetchSampleRaw(key: SampleKey): Promise<ArrayBuffer | null> {
  const existing = rawSampleCache.get(key);
  if (existing) return Promise.resolve(existing);
  const inflight = rawSamplePromises.get(key);
  if (inflight) return inflight;

  const p = fetch(SAMPLE_URLS[key])
    .then((res) => (res.ok ? res.arrayBuffer() : null))
    .then((buf) => {
      if (buf) rawSampleCache.set(key, buf);
      return buf;
    })
    .catch(() => null);
  rawSamplePromises.set(key, p);
  return p;
}

function ensureDecodedSample(ctx: AudioContext, key: SampleKey): Promise<AudioBuffer | null> {
  const cached = decodedBufferCache.get(key);
  if (cached) return Promise.resolve(cached);
  const inflight = decodingPromises.get(key);
  if (inflight) return inflight;

  const p = fetchSampleRaw(key)
    .then((raw) => {
      if (!raw) return null;
      return ctx.decodeAudioData(raw.slice(0));
    })
    .then((decoded) => {
      if (decoded) decodedBufferCache.set(key, decoded);
      decodingPromises.delete(key);
      return decoded;
    })
    .catch(() => {
      decodingPromises.delete(key);
      return null;
    });
  decodingPromises.set(key, p);
  return p;
}

export function preloadDeskSounds(): void {
  if (typeof window === 'undefined' || prefetchStarted) return;
  prefetchStarted = true;
  (Object.keys(SAMPLE_URLS) as SampleKey[]).forEach((key) => {
    void fetchSampleRaw(key);
  });
}

function playDecodedBuffer(
  ctx: AudioContext,
  key: SampleKey,
  buffer: AudioBuffer,
  gainValue: number,
  playbackRate = 1,
  onStart?: () => void,
): void {
  if (key === 'keyboard' && activeKeyboardSource) {
    try {
      activeKeyboardSource.stop();
    } catch {
      // Already stopped
    }
    activeKeyboardSource = null;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.playbackRate.setValueAtTime(playbackRate, ctx.currentTime);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  src.connect(gain);
  gain.connect(ctx.destination);
  if (key === 'keyboard') {
    activeKeyboardSource = src;
    src.onended = () => {
      if (activeKeyboardSource === src) {
        activeKeyboardSource = null;
      }
    };
  }
  src.start(ctx.currentTime);
  onStart?.();
}

function tryPlayRealSample(
  ctx: AudioContext,
  key: SampleKey,
  gainValue: number,
  playbackRate = 1,
  onStart?: () => void,
): boolean {
  const cached = decodedBufferCache.get(key);
  if (cached) {
    playDecodedBuffer(ctx, key, cached, gainValue, playbackRate, onStart);
    return true;
  }
  void ensureDecodedSample(ctx, key).then((decoded) => {
    if (decoded) {
      playDecodedBuffer(ctx, key, decoded, gainValue, playbackRate, onStart);
    }
  });
  return rawSampleCache.has(key) || rawSamplePromises.has(key);
}

export function initSoundOnFirstGesture(): void {
  if (typeof window === 'undefined') return;
  preloadDeskSounds();
  if (initialized) return;
  initialized = true;
  const events: Array<keyof WindowEventMap> = [
    'pointerdown',
    'pointerup',
    'touchend',
    'keydown',
  ];
  const unlock = () => {
    const ctx = getCtx();
    if (!ctx) return;
    (Object.keys(SAMPLE_URLS) as SampleKey[]).forEach((key) => {
      void ensureDecodedSample(ctx, key);
    });
    if (ctx.state === 'running') {
      events.forEach((evt) => {
        window.removeEventListener(evt, unlock, { capture: true });
      });
    }
  };
  events.forEach((evt) => {
    window.addEventListener(evt, unlock, { capture: true, passive: true });
  });
}

function playNoiseBurst(
  ctx: AudioContext,
  duration: number,
  freq: number,
  q: number,
  gainPeak: number,
  startOffset = 0,
  decay = 4.5,
): void {
  const now = ctx.currentTime + startOffset;
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp((-i / bufferSize) * decay);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, now);
  filter.Q.setValueAtTime(q, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.006, duration * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

function playTone(
  ctx: AudioContext,
  type: OscillatorType,
  startFreq: number,
  endFreq: number,
  duration: number,
  gainPeak: number,
  startOffset = 0,
): void {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  if (endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.01, duration * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/**
 * Desk & retro OS audio engine combining zero-latency real recorded foley samples
 * (keyboard, mouse click, desk lamp switch on/off, paper rustle/page turn)
 * with procedural Web Audio cues.
 */
export function playSound(name: SoundEffect, onStart?: () => void): void {
  const ctx = getCtx();
  if (!ctx) {
    onStart?.();
    return;
  }

  switch (name) {
    case 'click':
      if (tryPlayRealSample(ctx, 'mouse', 0.45, 1.06, onStart)) return;
      playNoiseBurst(ctx, 0.018, 3600, 3.0, 0.14);
      playTone(ctx, 'triangle', 1420, 680, 0.028, 0.09);
      onStart?.();
      break;
    case 'mouse':
      if (tryPlayRealSample(ctx, 'mouse', 0.8, 1.0, onStart)) return;
      playNoiseBurst(ctx, 0.022, 4200, 2.8, 0.16, 0);
      playTone(ctx, 'square', 1800, 720, 0.014, 0.04, 0);
      playNoiseBurst(ctx, 0.016, 3100, 2.5, 0.11, 0.055);
      onStart?.();
      break;
    case 'on':
      if (tryPlayRealSample(ctx, 'lampOn', 0.82, 1.0, onStart)) return;
      playNoiseBurst(ctx, 0.028, 3200, 2.2, 0.17, 0);
      playTone(ctx, 'triangle', 580, 1080, 0.045, 0.1, 0.005);
      onStart?.();
      break;
    case 'off':
      if (tryPlayRealSample(ctx, 'lampOff', 0.82, 1.0, onStart)) return;
      playNoiseBurst(ctx, 0.026, 2200, 2.0, 0.16, 0);
      playTone(ctx, 'triangle', 620, 280, 0.05, 0.095, 0.005);
      onStart?.();
      break;
    case 'keyboard':
      if (tryPlayRealSample(ctx, 'keyboard', 0.85, 1.0, onStart)) return;
      [0.048, 0.082, 0.218, 0.303, 0.345, 0.435, 0.493, 0.565, 0.643].forEach((offset, idx) => {
        const isHeavy = idx === 4 || idx === 8;
        playNoiseBurst(ctx, isHeavy ? 0.036 : 0.024, isHeavy ? 1650 : 2250 + idx * 95, 2.5, isHeavy ? 0.17 : 0.12, offset);
        playTone(ctx, 'triangle', isHeavy ? 340 : 470 + idx * 30, 160, 0.026, 0.06, offset);
      });
      onStart?.();
      break;
    case 'coffee':
      // Ceramic mug resonant clink + gentle liquid ring
      playTone(ctx, 'sine', 1180, 1140, 0.18, 0.11, 0);
      playTone(ctx, 'sine', 2380, 2310, 0.12, 0.045, 0.005);
      playNoiseBurst(ctx, 0.06, 920, 1.5, 0.05, 0.02, 2.5);
      break;
    case 'pencil':
      // Wooden pencil light double-tap & roll on desk
      playTone(ctx, 'triangle', 840, 520, 0.045, 0.11, 0);
      playNoiseBurst(ctx, 0.02, 1800, 2.0, 0.07, 0);
      playTone(ctx, 'triangle', 760, 490, 0.04, 0.075, 0.075);
      playTone(ctx, 'triangle', 710, 470, 0.035, 0.045, 0.14);
      break;
    case 'plant':
      // Soft multi-leaf foliage rustle
      playNoiseBurst(ctx, 0.16, 1600, 1.1, 0.1, 0, 2.2);
      playNoiseBurst(ctx, 0.15, 2600, 1.3, 0.08, 0.07, 2.4);
      playNoiseBurst(ctx, 0.12, 1950, 1.2, 0.05, 0.15, 2.8);
      break;
    case 'paper':
      if (tryPlayRealSample(ctx, 'paper', 0.72, 1.0)) return;
      playNoiseBurst(ctx, 0.22, 1450, 0.85, 0.12, 0, 2.4);
      playNoiseBurst(ctx, 0.14, 2400, 1.0, 0.06, 0.06, 3.0);
      break;
    case 'page1':
      if (tryPlayRealSample(ctx, 'paper', 0.68, 0.94)) return;
      playNoiseBurst(ctx, 0.24, 1450, 0.85, 0.12, 0, 2.2);
      playNoiseBurst(ctx, 0.12, 2800, 1.1, 0.065, 0.12, 3.5);
      break;
    case 'page2':
      if (tryPlayRealSample(ctx, 'paper', 0.68, 1.08)) return;
      playNoiseBurst(ctx, 0.24, 1900, 0.85, 0.12, 0, 2.2);
      playNoiseBurst(ctx, 0.12, 2800, 1.1, 0.065, 0.12, 3.5);
      break;
    case 'pc':
      // Retro CRT degauss thump + warm high-voltage tube hum + startup chime
      playTone(ctx, 'sawtooth', 95, 138, 0.26, 0.065, 0);
      playTone(ctx, 'sine', 660, 990, 0.14, 0.05, 0.07);
      playTone(ctx, 'sine', 1320, 1320, 0.18, 0.04, 0.16);
      break;
    case 'miau':
      // Expressive soft cat meow glide
      playTone(ctx, 'triangle', 580, 960, 0.14, 0.085, 0);
      playTone(ctx, 'sine', 1160, 1880, 0.12, 0.03, 0.01);
      playTone(ctx, 'triangle', 960, 520, 0.22, 0.08, 0.12);
      break;
    case 'disk':
      // 3.5" Floppy shutter mechanical click-clack
      playNoiseBurst(ctx, 0.04, 1900, 2.2, 0.13, 0);
      playTone(ctx, 'square', 280, 175, 0.035, 0.055, 0.015);
      playNoiseBurst(ctx, 0.025, 2900, 2.6, 0.09, 0.055);
      break;
    case 'exitMonitor':
      // Clean, noise-free CRT glass zoom-out glide (pure warm sine harmonics, zero static)
      playTone(ctx, 'sine', 520, 235, 0.21, 0.055, 0);
      playTone(ctx, 'sine', 780, 352, 0.16, 0.022, 0.015);
      playTone(ctx, 'triangle', 170, 96, 0.18, 0.03, 0);
      break;
    case 'lechuck': {
      // Cheerful Monkey Island-inspired calypso marimba motif
      const motif: Array<[number, number]> = [
        [329.63, 0.06], // E4
        [392.0, 0.18],  // G4
        [440.0, 0.3],   // A4
        [493.88, 0.42], // B4
        [440.0, 0.56],  // A4
        [392.0, 0.68],  // G4
        [329.63, 0.82], // E4
      ];
      motif.forEach(([freq, offset]) => {
        playTone(ctx, 'triangle', freq, freq, 0.13, 0.08, offset);
        playTone(ctx, 'sine', freq * 2, freq * 2, 0.06, 0.025, offset);
      });
      break;
    }
  }
}
