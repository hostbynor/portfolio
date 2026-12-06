export type StoryMorphSoundEvent =
  | 'morph-noir-nor'
  | 'morph-trajectory'
  | 'morph-orbit'
  | 'morph-cassette'
  | 'morph-horizon'
  | 'morph-nor-gate'
  | 'morph-bloom';

export type UiSoundEvent =
  | 'scroll-snap'
  | 'scroll-boundary'
  | 'menu-open'
  | 'menu-close'
  | 'menu-tab'
  | 'modal-open'
  | 'modal-close'
  | 'filter-switch'
  | 'hover-tick'
  | 'hover-button'
  | 'hover-swatch'
  | 'hover-film-slide'
  | 'hover-card'
  | 'copy-success'
  | 'download-chime'
  | 'toggle-switch'
  | 'form-success'
  | 'form-error'
  | 'action-error'
  | 'rewind-whoosh'
  | 'sound-on'
  | 'boot-up'
  | 'story-scene-snap'
  | StoryMorphSoundEvent;

export type PlayUiSound = (
  event: UiSoundEvent,
  options?: { direction?: 1 | -1; sceneIndex?: number; fromUserGesture?: boolean }
) => void;

export type SoundToggleAction = 'mute' | 'unmute' | 'unlock';

/**
 * Pure decision rule for the top-right SFX toggle button:
 * - If muted, always unmute and unlock.
 * - If unmuted but browser autoplay blocked initial scroll audio, a single click unlocks
 *   audio directly instead of forcing the user to mute and unmute twice.
 * - Otherwise toggle cleanly to muted.
 */
export function resolveSoundToggleAction(
  muted: boolean,
  needsGestureUnlock: boolean
): SoundToggleAction {
  if (muted) return 'unmute';
  if (needsGestureUnlock) return 'unlock';
  return 'mute';
}

export const DEFAULT_SFX_VOLUME = 0.78;
export const SFX_MASTER_GAIN_SCALE = 5.2;
export const MAX_VOICE_GAIN = 0.36;

export function clampSfxVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_SFX_VOLUME;
  return Math.max(0, Math.min(1, value));
}

export function computeSfxGainScale(volume: number): number {
  return clampSfxVolume(volume) * SFX_MASTER_GAIN_SCALE;
}

/**
 * Pure one-shot guard ensuring the Y2K boot sound effect plays at most once per mount.
 */
export function shouldTriggerBootSound(
  hasBooted: boolean,
  muted: boolean
): boolean {
  return !hasBooted && !muted;
}

export interface SoundToneSpec {
  type: OscillatorType;
  startFreq: number;
  endFreq: number;
  delaySec: number;
  durationSec: number;
  peakGain: number;
  /** Optional lowpass filter cutoff in Hz to warm richer waveforms */
  lowpassHz?: number;
}

export interface SoundNoiseSpec {
  filterType: BiquadFilterType;
  startFreq: number;
  endFreq: number;
  q: number;
  delaySec: number;
  durationSec: number;
  peakGain: number;
}

export interface SoundRecipe {
  tones: SoundToneSpec[];
  noise: SoundNoiseSpec[];
}

export const STORY_MORPH_EVENTS: readonly StoryMorphSoundEvent[] = [
  'morph-noir-nor',
  'morph-trajectory',
  'morph-orbit',
  'morph-cassette',
  'morph-horizon',
  'morph-nor-gate',
  'morph-bloom',
] as const;

export const STORY_MORPH_THRESHOLDS: readonly number[] = [
  0.28, // 0 -> 1: NOIR splits letter i into nor_ + REC dot
  1.28, // 1 -> 2: NOR sweeps into PTIT ascending trajectory
  2.28, // 2 -> 3: Trajectory swirls into 3 orbital role rings
  3.28, // 3 -> 4: Rings latch into 3D MiniDV cassette
  4.28, // 4 -> 5: Cassette settles into tranquil No Surprises wave
  5.28, // 5 -> 6: Wave folds into universal NOR(0,0)=1 logic gate
  6.24, // 6 -> 7: NOR gate pinches to 1 point & blooms into ivory light
] as const;

export interface MorphTransitionHit {
  segment: number;
  event: StoryMorphSoundEvent;
  direction: 1 | -1;
}

/**
 * Pure detector that identifies when continuous StoryStage scroll position (`0..7`)
 * crosses the active particle morph trigger of any of the 7 dark-stage shape transitions.
 */
export function detectMorphTransition(
  prevPos: number,
  nextPos: number
): MorphTransitionHit | null {
  if (!Number.isFinite(prevPos) || !Number.isFinite(nextPos) || prevPos === nextPos) {
    return null;
  }

  const forward = nextPos > prevPos;
  if (forward) {
    // Pick the highest threshold crossed so rapid jumps play the destination morph cleanly
    for (let i = STORY_MORPH_THRESHOLDS.length - 1; i >= 0; i--) {
      const th = STORY_MORPH_THRESHOLDS[i];
      if (prevPos < th && nextPos >= th) {
        return { segment: i, event: STORY_MORPH_EVENTS[i], direction: 1 };
      }
    }
  } else {
    // Scrolling upward: pick the lowest threshold crossed
    for (let i = 0; i < STORY_MORPH_THRESHOLDS.length; i++) {
      const th = STORY_MORPH_THRESHOLDS[i];
      if (prevPos >= th && nextPos < th) {
        return { segment: i, event: STORY_MORPH_EVENTS[i], direction: -1 };
      }
    }
  }

  return null;
}

export const ALL_UI_SOUND_EVENTS: readonly UiSoundEvent[] = [
  'scroll-snap',
  'scroll-boundary',
  'menu-open',
  'menu-close',
  'menu-tab',
  'modal-open',
  'modal-close',
  'filter-switch',
  'hover-tick',
  'hover-button',
  'hover-swatch',
  'hover-film-slide',
  'hover-card',
  'copy-success',
  'download-chime',
  'toggle-switch',
  'form-success',
  'form-error',
  'action-error',
  'rewind-whoosh',
  'sound-on',
  'boot-up',
  'story-scene-snap',
  ...STORY_MORPH_EVENTS,
] as const;

/**
 * 6-step F-major pentatonic harmonic palette for hovering the 6 brand color swatches
 * (Noir -> Charcoal -> Graphite -> LCD Silver -> Ivory -> REC Red).
 */
export const SWATCH_SCALE_HZ: readonly number[] = [
  349.23, // F4
  392.0,  // G4
  440.0,  // A4
  523.25, // C5
  587.33, // D5
  698.46, // F5
] as const;

/**
 * 5-step rising F-major pentatonic Rhodes bell notes (F4..D5) layered with crisp matte paper rustle
 * for the awards photo / 35mm film slide hover rows.
 */
export const FILM_SLIDE_BODY_HZ: readonly number[] = [
  349.23, // F4
  392.0,  // G4
  440.0,  // A4
  523.25, // C5
  587.33, // D5
] as const;

/**
 * 4-step tactile switch harmonic scale in F-major pentatonic for hovering buttons & CTAs.
 */
export const BUTTON_SCALE_HZ: readonly number[] = [
  261.63, // C4
  293.66, // D4
  349.23, // F4
  392.0,  // G4
] as const;

/**
 * 5-step cardstock paper + warm Rhodes chord scale in F-major pentatonic for hovering cards & tiles.
 */
export const CARD_SCALE_HZ: readonly number[] = [
  349.23, // F4
  440.0,  // A4
  523.25, // C5
  587.33, // D5
  698.46, // F5
] as const;

/**
 * 8-step ascending F-major pentatonic scale (Scenes 00 -> 07: F3 -> A4) so scrolling down
 * the dark stage raises the same warm Rhodes/felt snap tone step-by-step, and scrolling up
 * descends in exact reverse — 100% consonant over every chord of the F-major ambient BGM.
 */
export const STORY_SCENE_SCALE_HZ: readonly number[] = [
  174.61, // Scene 00: F3
  196.0,  // Scene 01: G3
  220.0,  // Scene 02: A3
  261.63, // Scene 03: C4
  293.66, // Scene 04: D4
  349.23, // Scene 05: F4
  392.0,  // Scene 06: G4
  440.0,  // Scene 07: A4 (warm luminous peak)
] as const;

export function getStorySceneSnapFreq(sceneIndex: number): number {
  const safeIdx = Number.isFinite(sceneIndex)
    ? Math.max(0, Math.min(STORY_SCENE_SCALE_HZ.length - 1, Math.round(sceneIndex)))
    : 0;
  return STORY_SCENE_SCALE_HZ[safeIdx];
}

export interface StorySceneSnapHit {
  sceneIndex: number;
  direction: 1 | -1;
  freqHz: number;
}

/**
 * Pure detector returning a pitch-stepped snap event whenever the active dark-stage scene index changes.
 */
export function detectStorySceneSnap(
  prevScene: number | null,
  nextScene: number
): StorySceneSnapHit | null {
  if (prevScene === null || !Number.isFinite(nextScene) || prevScene === nextScene) {
    return null;
  }
  const clamped = Math.max(
    0,
    Math.min(STORY_SCENE_SCALE_HZ.length - 1, Math.round(nextScene))
  );
  return {
    sceneIndex: clamped,
    direction: clamped > prevScene ? 1 : -1,
    freqHz: getStorySceneSnapFreq(clamped),
  };
}

/**
 * Pure synthesizer recipe table tuned strictly to F-major pentatonic (F, G, A, C, D)
 * with warm, low-passed felt-Rhodes and muted analog tape textures so every UI sound
 * melts naturally into the F-major Noir Lo-Fi ambient BGM (Fmaj7 -> Bbmaj7 -> Gm9 -> C9sus4).
 */
export function getSoundRecipe(
  event: UiSoundEvent,
  direction: 1 | -1 = 1,
  sceneIndex = 0
): SoundRecipe {
  switch (event) {
    case 'scroll-snap': {
      // Soft Rhodes/felt pluck: F4 -> G4 scrolling down, G4 -> F4 scrolling up
      const startFreq = direction >= 0 ? 349.23 : 392.0;
      const endFreq = direction >= 0 ? 392.0 : 349.23;
      return {
        tones: [
          {
            type: 'sine',
            startFreq,
            endFreq,
            delaySec: 0,
            durationSec: 0.068,
            peakGain: 0.02,
            lowpassHz: 1120,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: direction >= 0 ? 860 : 1040,
            endFreq: direction >= 0 ? 1180 : 720,
            q: 2.2,
            delaySec: 0,
            durationSec: 0.02,
            peakGain: 0.009,
          },
        ],
      };
    }

    case 'scroll-boundary':
      // Soft muted woody bass settle (C3 -> F2)
      return {
        tones: [
          {
            type: 'triangle',
            startFreq: 130.81,
            endFreq: 87.31,
            delaySec: 0,
            durationSec: 0.095,
            peakGain: 0.026,
            lowpassHz: 320,
          },
        ],
        noise: [
          {
            filterType: 'lowpass',
            startFreq: 380,
            endFreq: 160,
            q: 1.0,
            delaySec: 0,
            durationSec: 0.036,
            peakGain: 0.012,
          },
        ],
      };

    case 'menu-open':
      // Warm ascending F-major Rhodes triad (F3 -> A3 -> C4) + felt tape brush
      return {
        tones: [
          {
            type: 'sine',
            startFreq: 174.61,
            endFreq: 174.61,
            delaySec: 0.01,
            durationSec: 0.085,
            peakGain: 0.022,
            lowpassHz: 1050,
          },
          {
            type: 'sine',
            startFreq: 220.0,
            endFreq: 220.0,
            delaySec: 0.055,
            durationSec: 0.095,
            peakGain: 0.021,
            lowpassHz: 1120,
          },
          {
            type: 'triangle',
            startFreq: 261.63,
            endFreq: 261.63,
            delaySec: 0.1,
            durationSec: 0.11,
            peakGain: 0.014,
            lowpassHz: 1180,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: 640,
            endFreq: 1180,
            q: 1.8,
            delaySec: 0,
            durationSec: 0.03,
            peakGain: 0.011,
          },
        ],
      };

    case 'menu-close':
      // Soft descending F-major settle (C4 -> A3, G3 -> F3)
      return {
        tones: [
          {
            type: 'sine',
            startFreq: 261.63,
            endFreq: 220.0,
            delaySec: 0,
            durationSec: 0.075,
            peakGain: 0.02,
            lowpassHz: 1020,
          },
          {
            type: 'sine',
            startFreq: 196.0,
            endFreq: 174.61,
            delaySec: 0.048,
            durationSec: 0.095,
            peakGain: 0.019,
            lowpassHz: 940,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: 1050,
            endFreq: 480,
            q: 1.6,
            delaySec: 0.035,
            durationSec: 0.032,
            peakGain: 0.01,
          },
        ],
      };

    case 'menu-tab': {
      // Gentle felt detent in F pentatonic (C4 <-> D4)
      const startFreq = direction >= 0 ? 261.63 : 293.66;
      const endFreq = direction >= 0 ? 293.66 : 261.63;
      return {
        tones: [
          {
            type: 'sine',
            startFreq,
            endFreq,
            delaySec: 0,
            durationSec: 0.055,
            peakGain: 0.018,
            lowpassHz: 1080,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: direction >= 0 ? 820 : 1120,
            endFreq: direction >= 0 ? 1180 : 780,
            q: 2.0,
            delaySec: 0,
            durationSec: 0.018,
            peakGain: 0.008,
          },
        ],
      };
    }

    case 'modal-open':
      // Warm MiniDV cassette latch + F-major fifth bloom (F3 -> A3, C4 -> F4)
      return {
        tones: [
          {
            type: 'triangle',
            startFreq: 174.61,
            endFreq: 220.0,
            delaySec: 0.012,
            durationSec: 0.09,
            peakGain: 0.02,
            lowpassHz: 980,
          },
          {
            type: 'sine',
            startFreq: 261.63,
            endFreq: 349.23,
            delaySec: 0.055,
            durationSec: 0.12,
            peakGain: 0.02,
            lowpassHz: 1180,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: 580,
            endFreq: 1150,
            q: 2.0,
            delaySec: 0,
            durationSec: 0.034,
            peakGain: 0.011,
          },
        ],
      };

    case 'modal-close':
      // Soft felt cassette release (C4 -> F3)
      return {
        tones: [
          {
            type: 'sine',
            startFreq: 261.63,
            endFreq: 174.61,
            delaySec: 0,
            durationSec: 0.095,
            peakGain: 0.02,
            lowpassHz: 920,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: 980,
            endFreq: 460,
            q: 1.7,
            delaySec: 0.01,
            durationSec: 0.042,
            peakGain: 0.011,
          },
        ],
      };

    case 'filter-switch': {
      // Soft Rhodes step (A3 <-> C4)
      const base = direction >= 0 ? 220.0 : 261.63;
      const target = direction >= 0 ? 261.63 : 220.0;
      return {
        tones: [
          {
            type: 'triangle',
            startFreq: base,
            endFreq: target,
            delaySec: 0,
            durationSec: 0.058,
            peakGain: 0.019,
            lowpassHz: 1080,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: 1120,
            endFreq: 820,
            q: 2.6,
            delaySec: 0,
            durationSec: 0.018,
            peakGain: 0.009,
          },
        ],
      };
    }

    case 'hover-tick':
      // Soft velvety felt-piano note for light links & tabs (D4 -> C4) — zero clicking noise
      return {
        tones: [
          {
            type: 'sine',
            startFreq: 293.66,
            endFreq: 261.63,
            delaySec: 0,
            durationSec: 0.085,
            peakGain: 0.02,
            lowpassHz: 1120,
          },
        ],
        noise: [],
      };

    case 'hover-button': {
      // Subtle warm F-major pentatonic harmonic tap for buttons & CTAs
      const safeIdx = Number.isFinite(sceneIndex)
        ? Math.abs(Math.round(sceneIndex)) % BUTTON_SCALE_HZ.length
        : 0;
      const baseHz = BUTTON_SCALE_HZ[safeIdx];
      const nextHz = BUTTON_SCALE_HZ[Math.min(BUTTON_SCALE_HZ.length - 1, safeIdx + 1)];
      const endHz = safeIdx === BUTTON_SCALE_HZ.length - 1 ? 440.0 : nextHz;
      return {
        tones: [
          {
            type: 'triangle',
            startFreq: baseHz,
            endFreq: endHz,
            delaySec: 0,
            durationSec: 0.064,
            peakGain: 0.026,
            lowpassHz: 1280,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: 1180,
            endFreq: 860,
            q: 1.9,
            delaySec: 0,
            durationSec: 0.015,
            peakGain: 0.007,
          },
        ],
      };
    }

    case 'hover-swatch': {
      // Pure warm lo-fi Rhodes glass-bell note stepped across the 6 brand swatches (F4..F5)
      const safeIdx = Number.isFinite(sceneIndex)
        ? Math.max(0, Math.min(SWATCH_SCALE_HZ.length - 1, Math.round(sceneIndex)))
        : 0;
      const noteHz = SWATCH_SCALE_HZ[safeIdx];
      return {
        tones: [
          {
            type: 'sine',
            startFreq: noteHz,
            endFreq: noteHz,
            delaySec: 0,
            durationSec: 0.145,
            peakGain: 0.028,
            lowpassHz: 1560,
          },
          {
            type: 'triangle',
            startFreq: noteHz * 0.5,
            endFreq: noteHz * 0.5,
            delaySec: 0.008,
            durationSec: 0.11,
            peakGain: 0.012,
            lowpassHz: 960,
          },
        ],
        noise: [],
      };
    }

    case 'hover-film-slide': {
      // Pure warm F-major pentatonic Rhodes bell note — zero percussive noise bursts
      const safeIdx = Number.isFinite(sceneIndex)
        ? Math.max(0, Math.min(FILM_SLIDE_BODY_HZ.length - 1, Math.round(sceneIndex)))
        : 0;
      const noteHz = FILM_SLIDE_BODY_HZ[safeIdx];
      return {
        tones: [
          {
            type: 'sine',
            startFreq: noteHz,
            endFreq: noteHz,
            delaySec: 0,
            durationSec: 0.21,
            peakGain: 0.03,
            lowpassHz: 1520,
          },
          {
            type: 'triangle',
            startFreq: noteHz * 0.5,
            endFreq: noteHz * 0.5,
            delaySec: 0.012,
            durationSec: 0.16,
            peakGain: 0.013,
            lowpassHz: 980,
          },
          {
            type: 'sine',
            startFreq: noteHz * 2,
            endFreq: noteHz * 2,
            delaySec: 0.018,
            durationSec: 0.11,
            peakGain: 0.007,
            lowpassHz: 1750,
          },
        ],
        noise: [],
      };
    }

    case 'hover-card': {
      // Pure velvety felt-Rhodes note in F-major pentatonic (F4..F5) — zero clicking/paper noise
      const safeIdx = Number.isFinite(sceneIndex)
        ? Math.abs(Math.round(sceneIndex)) % CARD_SCALE_HZ.length
        : 0;
      const noteHz = CARD_SCALE_HZ[safeIdx];
      return {
        tones: [
          {
            type: 'sine',
            startFreq: noteHz,
            endFreq: noteHz,
            delaySec: 0,
            durationSec: 0.155,
            peakGain: 0.025,
            lowpassHz: 1280,
          },
          {
            type: 'sine',
            startFreq: noteHz * 0.5,
            endFreq: noteHz * 0.5,
            delaySec: 0.01,
            durationSec: 0.12,
            peakGain: 0.012,
            lowpassHz: 820,
          },
        ],
        noise: [],
      };
    }

    case 'copy-success':
      // Crisp Rhodes fourth latch (C4 -> F4) + subtle paper-stamp click
      return {
        tones: [
          {
            type: 'sine',
            startFreq: 261.63,
            endFreq: 261.63,
            delaySec: 0,
            durationSec: 0.072,
            peakGain: 0.028,
            lowpassHz: 1260,
          },
          {
            type: 'sine',
            startFreq: 349.23,
            endFreq: 349.23,
            delaySec: 0.052,
            durationSec: 0.125,
            peakGain: 0.03,
            lowpassHz: 1340,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: 1220,
            endFreq: 880,
            q: 2.6,
            delaySec: 0,
            durationSec: 0.018,
            peakGain: 0.015,
          },
        ],
      };

    case 'download-chime':
      // Serene 3-note F-major archive cascade (F4 -> A4 -> C5) + soft tape-write air sweep
      return {
        tones: [
          {
            type: 'sine',
            startFreq: 349.23,
            endFreq: 349.23,
            delaySec: 0,
            durationSec: 0.08,
            peakGain: 0.026,
            lowpassHz: 1260,
          },
          {
            type: 'sine',
            startFreq: 440.0,
            endFreq: 440.0,
            delaySec: 0.062,
            durationSec: 0.092,
            peakGain: 0.028,
            lowpassHz: 1320,
          },
          {
            type: 'triangle',
            startFreq: 523.25,
            endFreq: 523.25,
            delaySec: 0.125,
            durationSec: 0.145,
            peakGain: 0.025,
            lowpassHz: 1380,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: 520,
            endFreq: 1280,
            q: 1.6,
            delaySec: 0.01,
            durationSec: 0.095,
            peakGain: 0.014,
          },
        ],
      };

    case 'toggle-switch': {
      // Warm analog rocker (A3 <-> D4) + muted tape brush
      const on = direction >= 0;
      return {
        tones: [
          {
            type: 'triangle',
            startFreq: on ? 220.0 : 293.66,
            endFreq: on ? 293.66 : 220.0,
            delaySec: 0.008,
            durationSec: 0.068,
            peakGain: 0.026,
            lowpassHz: 1060,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: on ? 640 : 1220,
            endFreq: on ? 1280 : 520,
            q: 1.9,
            delaySec: 0,
            durationSec: 0.036,
            peakGain: 0.015,
          },
        ],
      };
    }

    case 'form-success':
      // Warm Fmaj9 lo-fi Rhodes resolution (F4 -> A4 -> C5 -> G5) + subtle air bloom
      return {
        tones: [
          {
            type: 'sine',
            startFreq: 349.23,
            endFreq: 349.23,
            delaySec: 0,
            durationSec: 0.095,
            peakGain: 0.025,
            lowpassHz: 1280,
          },
          {
            type: 'sine',
            startFreq: 440.0,
            endFreq: 440.0,
            delaySec: 0.06,
            durationSec: 0.105,
            peakGain: 0.027,
            lowpassHz: 1320,
          },
          {
            type: 'sine',
            startFreq: 523.25,
            endFreq: 523.25,
            delaySec: 0.12,
            durationSec: 0.125,
            peakGain: 0.028,
            lowpassHz: 1360,
          },
          {
            type: 'triangle',
            startFreq: 783.99,
            endFreq: 783.99,
            delaySec: 0.18,
            durationSec: 0.165,
            peakGain: 0.022,
            lowpassHz: 1420,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: 480,
            endFreq: 1360,
            q: 1.5,
            delaySec: 0.04,
            durationSec: 0.12,
            peakGain: 0.014,
          },
        ],
      };

    case 'form-error':
      // Distinct muted low wooden double-tap (D3 -> C3, C3 -> A2) + soft rubber thud
      return {
        tones: [
          {
            type: 'triangle',
            startFreq: 146.83,
            endFreq: 130.81,
            delaySec: 0,
            durationSec: 0.08,
            peakGain: 0.03,
            lowpassHz: 440,
          },
          {
            type: 'triangle',
            startFreq: 130.81,
            endFreq: 110.0,
            delaySec: 0.082,
            durationSec: 0.105,
            peakGain: 0.032,
            lowpassHz: 380,
          },
        ],
        noise: [
          {
            filterType: 'lowpass',
            startFreq: 380,
            endFreq: 190,
            q: 1.2,
            delaySec: 0,
            durationSec: 0.042,
            peakGain: 0.017,
          },
        ],
      };

    case 'action-error':
      // Muted cassette-jam / soft low double-knock (G2 -> F2) when copy or download fails
      return {
        tones: [
          {
            type: 'triangle',
            startFreq: 98.0,
            endFreq: 87.31,
            delaySec: 0,
            durationSec: 0.068,
            peakGain: 0.03,
            lowpassHz: 340,
          },
          {
            type: 'triangle',
            startFreq: 98.0,
            endFreq: 87.31,
            delaySec: 0.075,
            durationSec: 0.085,
            peakGain: 0.028,
            lowpassHz: 300,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: 480,
            endFreq: 260,
            q: 2.0,
            delaySec: 0,
            durationSec: 0.036,
            peakGain: 0.018,
          },
          {
            filterType: 'bandpass',
            startFreq: 420,
            endFreq: 220,
            q: 2.0,
            delaySec: 0.072,
            durationSec: 0.042,
            peakGain: 0.016,
          },
        ],
      };

    case 'rewind-whoosh': {
      // Warm analog tape sweep (F3 <-> C4)
      const forward = direction >= 0;
      return {
        tones: [
          {
            type: 'triangle',
            startFreq: forward ? 174.61 : 261.63,
            endFreq: forward ? 261.63 : 174.61,
            delaySec: 0,
            durationSec: 0.145,
            peakGain: 0.019,
            lowpassHz: 960,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: forward ? 460 : 1320,
            endFreq: forward ? 1320 : 440,
            q: 1.5,
            delaySec: 0,
            durationSec: 0.145,
            peakGain: 0.015,
          },
        ],
      };
    }

    case 'sound-on':
      // Warm F-tonic fifth Rhodes ping (F4 -> C5)
      return {
        tones: [
          {
            type: 'sine',
            startFreq: 349.23,
            endFreq: 349.23,
            delaySec: 0,
            durationSec: 0.068,
            peakGain: 0.022,
            lowpassHz: 1260,
          },
          {
            type: 'sine',
            startFreq: 523.25,
            endFreq: 523.25,
            delaySec: 0.055,
            durationSec: 0.11,
            peakGain: 0.024,
            lowpassHz: 1320,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: 960,
            endFreq: 1280,
            q: 1.8,
            delaySec: 0,
            durationSec: 0.018,
            peakGain: 0.008,
          },
        ],
      };

    case 'boot-up':
      // Brief, warm F-tonic CRT / MiniDV power-on swell (Bb1 -> F2, C3 -> F3)
      return {
        tones: [
          {
            type: 'sine',
            startFreq: 58.27,
            endFreq: 87.31,
            delaySec: 0,
            durationSec: 0.23,
            peakGain: 0.028,
            lowpassHz: 260,
          },
          {
            type: 'triangle',
            startFreq: 130.81,
            endFreq: 174.61,
            delaySec: 0.055,
            durationSec: 0.18,
            peakGain: 0.015,
            lowpassHz: 480,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: 320,
            endFreq: 780,
            q: 1.8,
            delaySec: 0,
            durationSec: 0.075,
            peakGain: 0.011,
          },
        ],
      };

    case 'story-scene-snap': {
      // Unified dark-stage felt-Rhodes chime stepping smoothly up the warm F-major pentatonic scale
      // (F3 -> A4 across Scenes 00 -> 07) on scroll down, and descending in exact reverse on scroll up.
      const targetHz = getStorySceneSnapFreq(sceneIndex);
      const startHz = direction >= 0 ? targetHz * 0.96 : targetHz * 1.04;
      // Soft pure octave overtone (2x) keeps every step 100% inside F-major pentatonic
      const octaveHz = Math.min(1760, targetHz * 2);
      return {
        tones: [
          {
            type: 'sine',
            startFreq: startHz,
            endFreq: targetHz,
            delaySec: 0,
            durationSec: 0.16,
            peakGain: 0.026,
            lowpassHz: 1150,
          },
          {
            type: 'triangle',
            startFreq: octaveHz,
            endFreq: octaveHz,
            delaySec: 0.014,
            durationSec: 0.125,
            peakGain: 0.009,
            lowpassHz: 1050,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: Math.min(1600, 620 + sceneIndex * 85),
            endFreq: Math.min(1720, 740 + sceneIndex * 85),
            q: 2.2,
            delaySec: 0,
            durationSec: 0.02,
            peakGain: 0.01,
          },
        ],
      };
    }

    case 'morph-noir-nor': {
      // Scene 00 -> 01: Warm F-pentatonic Rhodes slide + soft felt brush
      const fwd = direction >= 0;
      return {
        tones: [
          {
            type: 'triangle',
            startFreq: fwd ? 293.66 : 174.61,
            endFreq: fwd ? 174.61 : 293.66,
            delaySec: 0.01,
            durationSec: 0.13,
            peakGain: 0.02,
            lowpassHz: 920,
          },
          {
            type: 'sine',
            startFreq: fwd ? 440.0 : 523.25,
            endFreq: fwd ? 523.25 : 440.0,
            delaySec: 0.065,
            durationSec: 0.14,
            peakGain: 0.018,
            lowpassHz: 1220,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: fwd ? 780 : 1320,
            endFreq: fwd ? 1360 : 680,
            q: 2.0,
            delaySec: 0,
            durationSec: 0.075,
            peakGain: 0.012,
          },
        ],
      };
    }

    case 'morph-trajectory': {
      // Scene 01 -> 02: Ascending F-major Rhodes trajectory (F3 -> A3 -> C4)
      const fwd = direction >= 0;
      const notes = fwd ? [174.61, 220.0, 261.63] : [261.63, 220.0, 174.61];
      return {
        tones: [
          {
            type: 'sine',
            startFreq: notes[0],
            endFreq: notes[0],
            delaySec: 0,
            durationSec: 0.095,
            peakGain: 0.018,
            lowpassHz: 1050,
          },
          {
            type: 'sine',
            startFreq: notes[1],
            endFreq: notes[1],
            delaySec: 0.058,
            durationSec: 0.11,
            peakGain: 0.019,
            lowpassHz: 1140,
          },
          {
            type: 'triangle',
            startFreq: notes[2],
            endFreq: notes[2],
            delaySec: 0.115,
            durationSec: 0.135,
            peakGain: 0.017,
            lowpassHz: 1220,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: fwd ? 560 : 1280,
            endFreq: fwd ? 1280 : 560,
            q: 1.8,
            delaySec: 0,
            durationSec: 0.14,
            peakGain: 0.011,
          },
        ],
      };
    }

    case 'morph-orbit': {
      // Scene 02 -> 03: Three warm orbital F-pentatonic voices (F3->G3, A3->C4, C4->D4)
      const fwd = direction >= 0;
      return {
        tones: [
          {
            type: 'sine',
            startFreq: fwd ? 174.61 : 196.0,
            endFreq: fwd ? 196.0 : 174.61,
            delaySec: 0,
            durationSec: 0.18,
            peakGain: 0.017,
            lowpassHz: 1050,
          },
          {
            type: 'sine',
            startFreq: fwd ? 220.0 : 261.63,
            endFreq: fwd ? 261.63 : 220.0,
            delaySec: 0.035,
            durationSec: 0.17,
            peakGain: 0.017,
            lowpassHz: 1120,
          },
          {
            type: 'triangle',
            startFreq: fwd ? 261.63 : 293.66,
            endFreq: fwd ? 293.66 : 261.63,
            delaySec: 0.07,
            durationSec: 0.16,
            peakGain: 0.014,
            lowpassHz: 1200,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: fwd ? 620 : 1320,
            endFreq: fwd ? 1320 : 620,
            q: 2.2,
            delaySec: 0.01,
            durationSec: 0.17,
            peakGain: 0.012,
          },
        ],
      };
    }

    case 'morph-cassette': {
      // Scene 03 -> 04: Warm analog MiniDV reel spin-up + damped latch (F3->C4, G4->F4)
      const fwd = direction >= 0;
      return {
        tones: [
          {
            type: 'triangle',
            startFreq: fwd ? 174.61 : 261.63,
            endFreq: fwd ? 261.63 : 174.61,
            delaySec: 0,
            durationSec: 0.145,
            peakGain: 0.021,
            lowpassHz: 860,
          },
          {
            type: 'sine',
            startFreq: fwd ? 392.0 : 349.23,
            endFreq: fwd ? 349.23 : 392.0,
            delaySec: 0.085,
            durationSec: 0.065,
            peakGain: 0.017,
            lowpassHz: 1120,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: fwd ? 540 : 1240,
            endFreq: fwd ? 1240 : 540,
            q: 1.9,
            delaySec: 0,
            durationSec: 0.125,
            peakGain: 0.013,
          },
          {
            filterType: 'bandpass',
            startFreq: 1180,
            endFreq: 860,
            q: 2.2,
            delaySec: 0.082,
            durationSec: 0.024,
            peakGain: 0.01,
          },
        ],
      };
    }

    case 'morph-horizon': {
      // Scene 04 -> 05: Serene No Surprises F-pentatonic sine horizon (C5->G4, C4->F3)
      const fwd = direction >= 0;
      return {
        tones: [
          {
            type: 'sine',
            startFreq: fwd ? 523.25 : 392.0,
            endFreq: fwd ? 392.0 : 523.25,
            delaySec: 0.015,
            durationSec: 0.22,
            peakGain: 0.018,
            lowpassHz: 1160,
          },
          {
            type: 'sine',
            startFreq: fwd ? 261.63 : 174.61,
            endFreq: fwd ? 174.61 : 261.63,
            delaySec: 0.03,
            durationSec: 0.24,
            peakGain: 0.017,
            lowpassHz: 920,
          },
        ],
        noise: [
          {
            filterType: 'lowpass',
            startFreq: fwd ? 1180 : 360,
            endFreq: fwd ? 360 : 1180,
            q: 1.1,
            delaySec: 0,
            durationSec: 0.2,
            peakGain: 0.012,
          },
        ],
      };
    }

    case 'morph-nor-gate': {
      // Scene 05 -> 06: Warm analog relay pulse in F pentatonic (G3, G3 -> C4 + F4)
      const fwd = direction >= 0;
      return {
        tones: [
          {
            type: 'triangle',
            startFreq: fwd ? 196.0 : 349.23,
            endFreq: fwd ? 196.0 : 293.66,
            delaySec: 0,
            durationSec: 0.055,
            peakGain: 0.019,
            lowpassHz: 980,
          },
          {
            type: 'triangle',
            startFreq: fwd ? 196.0 : 261.63,
            endFreq: fwd ? 196.0 : 220.0,
            delaySec: 0.058,
            durationSec: 0.055,
            peakGain: 0.019,
            lowpassHz: 980,
          },
          {
            type: 'sine',
            startFreq: fwd ? 349.23 : 196.0,
            endFreq: fwd ? 349.23 : 174.61,
            delaySec: 0.115,
            durationSec: 0.145,
            peakGain: 0.02,
            lowpassHz: 1220,
          },
          {
            type: 'sine',
            startFreq: fwd ? 261.63 : 220.0,
            endFreq: fwd ? 261.63 : 196.0,
            delaySec: 0.115,
            durationSec: 0.145,
            peakGain: 0.015,
            lowpassHz: 1120,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: 1280,
            endFreq: 820,
            q: 2.0,
            delaySec: 0.108,
            durationSec: 0.024,
            peakGain: 0.01,
          },
        ],
      };
    }

    case 'morph-bloom': {
      // Scene 06 -> 07: Singularity pinch -> warm F-major bloom (G3->C4, C4, F4, A4)
      const fwd = direction >= 0;
      return {
        tones: [
          {
            type: 'triangle',
            startFreq: fwd ? 196.0 : 440.0,
            endFreq: fwd ? 261.63 : 196.0,
            delaySec: 0,
            durationSec: 0.17,
            peakGain: 0.019,
            lowpassHz: 1150,
          },
          {
            type: 'sine',
            startFreq: fwd ? 261.63 : 349.23,
            endFreq: fwd ? 261.63 : 261.63,
            delaySec: 0.07,
            durationSec: 0.22,
            peakGain: 0.018,
            lowpassHz: 1220,
          },
          {
            type: 'sine',
            startFreq: fwd ? 349.23 : 261.63,
            endFreq: fwd ? 349.23 : 220.0,
            delaySec: 0.1,
            durationSec: 0.22,
            peakGain: 0.017,
            lowpassHz: 1280,
          },
          {
            type: 'sine',
            startFreq: fwd ? 440.0 : 220.0,
            endFreq: fwd ? 440.0 : 174.61,
            delaySec: 0.13,
            durationSec: 0.21,
            peakGain: 0.014,
            lowpassHz: 1360,
          },
        ],
        noise: [
          {
            filterType: 'bandpass',
            startFreq: fwd ? 520 : 1420,
            endFreq: fwd ? 1420 : 520,
            q: 1.6,
            delaySec: 0,
            durationSec: 0.22,
            peakGain: 0.013,
          },
        ],
      };
    }
  }
}

/**
 * Pure mute & rate-limit gate to avoid overlapping sound bursts during rapid scroll or hover.
 */
export function shouldTriggerSound(
  muted: boolean,
  lastPlayedAt: number,
  now: number,
  minIntervalMs: number
): boolean {
  if (muted) return false;
  if (lastPlayedAt <= 0) return true;
  return now - lastPlayedAt >= minIntervalMs;
}

export function getMinIntervalMs(event: UiSoundEvent): number {
  switch (event) {
    case 'hover-tick':
      return 45;
    case 'hover-button':
      return 38;
    case 'hover-swatch':
      return 40;
    case 'hover-film-slide':
      return 55;
    case 'hover-card':
      return 45;
    case 'action-error':
      return 90;
    case 'scroll-snap':
      return 135;
    case 'story-scene-snap':
      return 120;
    case 'scroll-boundary':
      return 220;
    case 'rewind-whoosh':
      return 180;
    case 'morph-noir-nor':
    case 'morph-trajectory':
    case 'morph-orbit':
    case 'morph-cassette':
    case 'morph-horizon':
    case 'morph-nor-gate':
    case 'morph-bloom':
      return 260;
    case 'boot-up':
      return 1000;
    default:
      return 45;
  }
}

export interface AudioContextLike {
  readonly currentTime: number;
  readonly state: AudioContextState;
  readonly destination: AudioNode;
  readonly sampleRate?: number;
  addEventListener?(type: 'statechange', listener: () => void): void;
  resume(): Promise<void>;
  close(): Promise<void>;
  createOscillator(): OscillatorNode;
  createGain(): GainNode;
  createBiquadFilter?(): BiquadFilterNode;
  createBuffer?(
    numberOfChannels: number,
    length: number,
    sampleRate: number
  ): AudioBuffer;
  createBufferSource?(): AudioBufferSourceNode;
}

export type AudioContextFactory = () => AudioContextLike | null;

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
 * Lazy Web Audio API synthesizer for Noir/Y2K MiniDV UI sound effects.
 * Combines oscillators, low-pass shaping, and cached noise buffers for tactile mechanical clicks and tape sweeps.
 */
export class UiSoundEngine {
  private ctx: AudioContextLike | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted: boolean;
  private volume: number;
  private bootPlayed = false;
  private pendingBoot = false;
  private snapCycle = 0;
  private lastPlayedByEvent = new Map<UiSoundEvent, number>();
  private readonly createContext: AudioContextFactory;
  private readonly nowFn: () => number;
  private readonly onAutoplayBlocked?: () => void;
  private readonly onUnlocked?: () => void;
  private readonly onBootPlayed?: () => void;

  constructor(options?: {
    initialMuted?: boolean;
    initialVolume?: number;
    createContext?: AudioContextFactory;
    now?: () => number;
    onAutoplayBlocked?: () => void;
    onUnlocked?: () => void;
    onBootPlayed?: () => void;
  }) {
    this.muted = options?.initialMuted ?? false;
    this.volume = clampSfxVolume(options?.initialVolume ?? DEFAULT_SFX_VOLUME);
    this.createContext = options?.createContext ?? createBrowserAudioContext;
    this.nowFn = options?.now ?? (() => performance.now());
    this.onAutoplayBlocked = options?.onAutoplayBlocked;
    this.onUnlocked = options?.onUnlocked;
    this.onBootPlayed = options?.onBootPlayed;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (nextMuted) {
      this.pendingBoot = false;
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(nextVolume: number): void {
    this.volume = clampSfxVolume(nextVolume);
  }

  public isUnlocked(): boolean {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  public hasPlayedBoot(): boolean {
    return this.bootPlayed;
  }

  public markBootConsumed(): void {
    this.bootPlayed = true;
    this.pendingBoot = false;
  }

  /**
   * Triggers the low-frequency Y2K boot-up thrum at most once per application mount.
   * If AudioContext is briefly suspended while initializing or awaiting a gesture,
   * marks the one-shot boot pending so it fires automatically as soon as audio runs.
   */
  public playBootOnce(fromUserGesture = false): boolean {
    if (!shouldTriggerBootSound(this.bootPlayed, this.muted)) {
      return false;
    }
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      this.pendingBoot = true;
      if (fromUserGesture || hasUserActivation()) {
        this.unlock();
      } else {
        this.onAutoplayBlocked?.();
      }
      return false;
    }

    const played = this.play('boot-up', { fromUserGesture });
    if (played) {
      this.bootPlayed = true;
      this.pendingBoot = false;
      this.onBootPlayed?.();
    } else if (!this.muted) {
      this.pendingBoot = true;
    }
    return played;
  }

  private ensureContext(): AudioContextLike | null {
    if (!this.ctx) {
      const created = this.createContext();
      this.ctx = created;
      if (created && typeof created.addEventListener === 'function') {
        created.addEventListener('statechange', () => {
          if (this.ctx?.state === 'running') {
            this.onUnlocked?.();
            if (this.pendingBoot && !this.bootPlayed && !this.muted) {
              this.playBootOnce(true);
            }
          }
        });
      }
    }
    return this.ctx;
  }

  /**
   * Attempts to initialize/resume the AudioContext without triggering autoplay warnings
   * when no user activation has occurred yet. Checks if the newly created context is
   * already running (e.g. Firefox or returning visitors with Chrome Media Engagement Index).
   */
  public tryAutoUnlock(fromGesture = false): boolean {
    if (this.muted) return false;
    if (this.isUnlocked()) return true;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'running') {
      this.onUnlocked?.();
      if (this.pendingBoot && !this.bootPlayed && !this.muted) {
        this.playBootOnce(true);
      }
      return true;
    }
    if (!fromGesture && !hasUserActivation()) {
      this.onAutoplayBlocked?.();
      return false;
    }
    this.unlock();
    return this.isUnlocked();
  }

  /**
   * Lazily initializes or resumes the AudioContext on a direct user gesture.
   */
  public unlock(): AudioContextLike | null {
    const ctx = this.ensureContext();
    if (ctx) {
      if (ctx.state === 'running') {
        this.onUnlocked?.();
        if (this.pendingBoot && !this.bootPlayed && !this.muted) {
          this.playBootOnce(true);
        }
      } else if (ctx.state === 'suspended') {
        void ctx
          .resume()
          .then(() => {
            if (this.ctx?.state === 'running') {
              this.onUnlocked?.();
              if (this.pendingBoot && !this.bootPlayed && !this.muted) {
                this.playBootOnce(true);
              }
            } else if (!this.muted) {
              this.onAutoplayBlocked?.();
            }
          })
          .catch(() => {
            if (!this.muted) {
              this.onAutoplayBlocked?.();
            }
          });
      }
    }
    return ctx;
  }

  private getOrCreateNoiseBuffer(ctx: AudioContextLike): AudioBuffer | null {
    if (this.noiseBuffer) return this.noiseBuffer;
    if (typeof ctx.createBuffer !== 'function') return null;
    const sampleRate = ctx.sampleRate || 44100;
    const length = Math.max(1024, Math.floor(sampleRate * 0.35));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    // Deterministic LCG noise so clicks/sweeps stay consistent without Math.random variance
    let seed = 1337;
    for (let i = 0; i < length; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 2147483647) * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Triggers a synthesized UI sound effect if unmuted and rate-limit allows.
   */
  public play(
    event: UiSoundEvent,
    options?: { direction?: 1 | -1; sceneIndex?: number; fromUserGesture?: boolean }
  ): boolean {
    const now = this.nowFn();
    const minIntervalMs = getMinIntervalMs(event);
    const lastPlayed = this.lastPlayedByEvent.get(event) ?? 0;

    if (!shouldTriggerSound(this.muted, lastPlayed, now, minIntervalMs)) {
      return false;
    }

    const fromGesture = options?.fromUserGesture ?? false;
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      if (!fromGesture && !hasUserActivation()) {
        // Browser autoplay policy suspended AudioContext until a user gesture;
        // do not queue stale oscillators onto a suspended clock.
        this.onAutoplayBlocked?.();
        return false;
      }
      void ctx
        .resume()
        .then(() => {
          if (this.ctx?.state === 'running') {
            this.onUnlocked?.();
          }
        })
        .catch(() => {
          // Ignore resume failure
        });
    } else if (ctx.state === 'running') {
      this.onUnlocked?.();
    }

    const gainScale = computeSfxGainScale(this.volume);
    if (gainScale <= 0.0001) {
      return false;
    }

    const recipe = getSoundRecipe(
      event,
      options?.direction ?? 1,
      options?.sceneIndex ?? 0
    );
    if (!recipe) {
      return false;
    }
    const baseTime = ctx.currentTime;

    // Stay strictly in F-major pentatonic across consecutive scroll snaps (F4->G4, G4->A4, F4->G4, C4->D4)
    const pitchRatio =
      event === 'scroll-snap'
        ? [1.0, 1.12246, 1.0, 0.74915][this.snapCycle++ % 4]
        : 1.0;

    for (const tone of recipe.tones) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const startAt = baseTime + tone.delaySec;
      // Soft click-free Rhodes attack for musical hover notes; snappy felt attack for mechanical UI taps
      const isSoftMusicalHover =
        event === 'hover-film-slide' ||
        event === 'hover-card' ||
        event === 'hover-swatch' ||
        event === 'hover-tick';
      const maxAttackSec = isSoftMusicalHover ? 0.014 : 0.006;
      const attackAt = startAt + Math.min(maxAttackSec, tone.durationSec * 0.2);
      const endAt = startAt + tone.durationSec;

      osc.type = tone.type;
      const startFreq = Math.max(20, tone.startFreq * pitchRatio);
      const endFreq = Math.max(20, tone.endFreq * pitchRatio);
      osc.frequency.setValueAtTime(startFreq, startAt);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, endAt);
      }

      const scaledToneGain = Math.min(MAX_VOICE_GAIN, Math.max(0.0002, tone.peakGain * gainScale));
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(scaledToneGain, attackAt);
      gain.gain.exponentialRampToValueAtTime(0.0001, endAt);

      if (typeof ctx.createBiquadFilter === 'function') {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(tone.lowpassHz ?? 1500, startAt);
        filter.Q.setValueAtTime(0.7, startAt);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }

      gain.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(endAt + 0.008);
    }

    if (
      recipe.noise.length > 0 &&
      typeof ctx.createBufferSource === 'function' &&
      typeof ctx.createBiquadFilter === 'function'
    ) {
      const buffer = this.getOrCreateNoiseBuffer(ctx);
      if (buffer) {
        for (const burst of recipe.noise) {
          const src = ctx.createBufferSource();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          const startAt = baseTime + burst.delaySec;
          const attackAt = startAt + Math.min(0.005, burst.durationSec * 0.22);
          const endAt = startAt + burst.durationSec;

          src.buffer = buffer;
          filter.type = burst.filterType;
          filter.Q.setValueAtTime(burst.q, startAt);
          filter.frequency.setValueAtTime(Math.max(40, burst.startFreq), startAt);
          if (burst.endFreq !== burst.startFreq) {
            filter.frequency.exponentialRampToValueAtTime(
              Math.max(40, burst.endFreq),
              endAt
            );
          }

          const scaledNoiseGain = Math.min(MAX_VOICE_GAIN, Math.max(0.0002, burst.peakGain * gainScale));
          gain.gain.setValueAtTime(0.0001, startAt);
          gain.gain.linearRampToValueAtTime(scaledNoiseGain, attackAt);
          gain.gain.exponentialRampToValueAtTime(0.0001, endAt);

          src.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);

          src.start(startAt);
          src.stop(endAt + 0.006);
        }
      }
    }

    this.lastPlayedByEvent.set(event, now);
    return true;
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close().catch(() => {
        // Ignore close errors
      });
      this.ctx = null;
    }
    this.noiseBuffer = null;
    this.lastPlayedByEvent.clear();
  }
}
