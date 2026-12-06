export type StoryRevealRole = 'eyebrow' | 'heading' | 'body' | 'item' | 'cta';
export type StoryRevealDirection = 'up' | 'left' | 'right';

export interface StoryRevealMotionSpec {
  offsetX: number;
  offsetY: number;
  scale: number;
  durationSec: number;
  delaySec: number;
  blurPx: number;
  clipMask: boolean;
  drawRule: boolean;
}

const ROLE_PRESETS: Record<
  StoryRevealRole,
  {
    offsetY: number;
    offsetXMag: number;
    scale: number;
    durationSec: number;
    baseDelaySec: number;
    blurPx: number;
    clipMask: boolean;
    drawRule: boolean;
  }
> = {
  eyebrow: {
    offsetY: 20,
    offsetXMag: 14,
    scale: 1,
    durationSec: 0.58,
    baseDelaySec: 0,
    blurPx: 0,
    clipMask: false,
    drawRule: true,
  },
  heading: {
    offsetY: 38,
    offsetXMag: 18,
    scale: 0.975,
    durationSec: 0.84,
    baseDelaySec: 0.08,
    blurPx: 6,
    clipMask: true,
    drawRule: false,
  },
  body: {
    offsetY: 28,
    offsetXMag: 14,
    scale: 1,
    durationSec: 0.72,
    baseDelaySec: 0.22,
    blurPx: 2.5,
    clipMask: false,
    drawRule: false,
  },
  item: {
    offsetY: 28,
    offsetXMag: 16,
    scale: 0.99,
    durationSec: 0.68,
    baseDelaySec: 0.22,
    blurPx: 2,
    clipMask: false,
    drawRule: true,
  },
  cta: {
    offsetY: 24,
    offsetXMag: 10,
    scale: 0.985,
    durationSec: 0.64,
    baseDelaySec: 0.34,
    blurPx: 0,
    clipMask: false,
    drawRule: false,
  },
};

export const STORY_REVEAL_STAGGER_STEP_SEC = 0.115;
export const STORY_REVEAL_MAX_DELAY_SEC = 0.74;

/**
 * Resolves deterministic, prominent dark-room editorial motion parameters for dark-scene text blocks.
 */
export function resolveStoryRevealMotion(
  role: StoryRevealRole,
  order = 0,
  calm = false,
  direction: StoryRevealDirection = 'up'
): StoryRevealMotionSpec {
  if (calm) {
    return {
      offsetX: 0,
      offsetY: 0,
      scale: 1,
      durationSec: 0,
      delaySec: 0,
      blurPx: 0,
      clipMask: false,
      drawRule: false,
    };
  }

  const preset = ROLE_PRESETS[role];
  const safeOrder = Math.max(0, Math.floor(order));
  const rawDelay = preset.baseDelaySec + safeOrder * STORY_REVEAL_STAGGER_STEP_SEC;
  const delaySec = Math.min(STORY_REVEAL_MAX_DELAY_SEC, Math.round(rawDelay * 1000) / 1000);
  const offsetX =
    direction === 'left'
      ? -preset.offsetXMag
      : direction === 'right'
        ? preset.offsetXMag
        : 0;

  return {
    offsetX,
    offsetY: preset.offsetY,
    scale: preset.scale,
    durationSec: preset.durationSec,
    delaySec,
    blurPx: preset.blurPx,
    clipMask: preset.clipMask,
    drawRule: preset.drawRule,
  };
}

/**
 * Hysteresis visibility check for dark-scene copy blocks.
 *
 * Waits to trigger entrance until the copy block has meaningfully entered the active
 * viewport reading zone (rather than firing off-edge while barely peeking in), and
 * only resets back to hidden once the block completely exits the viewport so pausing
 * mid-scroll never flickers.
 */
export function computeStoryViewportVisibility(
  prevVisible: boolean,
  rectTop: number,
  rectBottom: number,
  viewportHeight: number
): boolean {
  if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) {
    return true;
  }

  const exitMargin = 16;
  const completelyOut =
    rectBottom <= exitMargin || rectTop >= viewportHeight - exitMargin;

  if (completelyOut) {
    return false;
  }

  if (prevVisible) {
    return true;
  }

  const enterTopLimit = viewportHeight * 0.8;
  const enterBottomLimit = viewportHeight * 0.16;
  return rectTop <= enterTopLimit && rectBottom >= enterBottomLimit;
}
