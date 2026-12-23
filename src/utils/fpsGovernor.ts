export interface AdaptiveDprConfig {
  initialPixelRatio: number;
  minPixelRatio?: number;
  /** Number of rendered frames per evaluation window. */
  windowFrames?: number;
  /** Average frame time (ms) above which pixelRatio steps down. */
  slowFrameThresholdMs?: number;
  /** Minimum cooldown (ms) between consecutive DPR step-downs. */
  cooldownMs?: number;
}

export interface AdaptiveDprGovernor {
  readonly pixelRatio: number;
  /**
   * Feed the latest rendered frame delta (ms) and timestamp (ms).
   * Returns the new pixelRatio if a step-down is recommended, or null if unchanged.
   */
  sampleFrame(rawDtMs: number, nowMs: number): number | null;
  /** Reset rolling window (e.g. after visibility resume or resize). */
  reset(): void;
}

const DPR_LADDER = [2, 1.5, 1.25, 1, 0.85] as const;

/**
 * Pure rolling-window FPS governor that smoothly steps down WebGL internal pixelRatio
 * ONLY when a device sustains low FPS (< ~43 FPS), keeping visual effects 100% intact
 * while unlocking smooth frame rates on weak/integrated GPUs.
 */
export function createAdaptiveDprGovernor(config: AdaptiveDprConfig): AdaptiveDprGovernor {
  const minDpr = config.minPixelRatio ?? 0.85;
  const windowFrames = Math.max(8, config.windowFrames ?? 24);
  const slowThreshold = config.slowFrameThresholdMs ?? 23;
  const cooldownMs = config.cooldownMs ?? 1200;

  let currentDpr = Math.max(minDpr, config.initialPixelRatio);
  let frameCount = 0;
  let totalDtMs = 0;
  let lastAdjustMs = -Infinity;

  const pickNextLowerDpr = (dpr: number): number | null => {
    for (const step of DPR_LADDER) {
      if (step < dpr - 0.04 && step >= minDpr) {
        return step;
      }
    }
    if (dpr > minDpr + 0.04) return minDpr;
    return null;
  };

  return {
    get pixelRatio() {
      return currentDpr;
    },
    sampleFrame(rawDtMs: number, nowMs: number): number | null {
      // Ignore synthetic pause spikes (tab switch, breakpoint, first frame)
      if (!Number.isFinite(rawDtMs) || rawDtMs <= 0 || rawDtMs > 250) {
        return null;
      }
      if (nowMs - lastAdjustMs < cooldownMs) {
        return null;
      }

      frameCount += 1;
      totalDtMs += rawDtMs;

      if (frameCount < windowFrames) {
        return null;
      }

      const avgMs = totalDtMs / frameCount;
      frameCount = 0;
      totalDtMs = 0;

      if (avgMs > slowThreshold) {
        const next = pickNextLowerDpr(currentDpr);
        if (next !== null) {
          currentDpr = next;
          lastAdjustMs = nowMs;
          return currentDpr;
        }
      }
      return null;
    },
    reset() {
      frameCount = 0;
      totalDtMs = 0;
    },
  };
}
