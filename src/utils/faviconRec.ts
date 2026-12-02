export interface FaviconRecFrame {
  dotColor: string;
  dotOpacity: number;
  ringOpacity: number;
}

export const IDLE_FAVICON_FRAME: FaviconRecFrame = {
  dotColor: '#E5372B',
  dotOpacity: 1,
  ringOpacity: 0,
};

/**
 * 4-step MiniDV REC LED pulse cycle for the 'n_' favicon circle during active audio playback.
 * Alternates opacity and crimson luminance to mimic an authentic camcorder recording indicator.
 */
export const REC_FAVICON_FRAMES: readonly FaviconRecFrame[] = [
  { dotColor: '#FF4336', dotOpacity: 1.0, ringOpacity: 0.42 },
  { dotColor: '#E5372B', dotOpacity: 0.72, ringOpacity: 0.16 },
  { dotColor: '#8F211A', dotOpacity: 0.24, ringOpacity: 0 },
  { dotColor: '#E5372B', dotOpacity: 0.72, ringOpacity: 0.16 },
];

export const REC_FAVICON_CALM_FRAME: FaviconRecFrame = {
  dotColor: '#FF4336',
  dotOpacity: 1,
  ringOpacity: 0.35,
};

export const REC_FAVICON_INTERVAL_MS = 520;

export function buildFaviconSvg(frame: FaviconRecFrame): string {
  const dotOp = Math.max(0, Math.min(1, frame.dotOpacity)).toFixed(2);
  const ringOp = Math.max(0, Math.min(1, frame.ringOpacity)).toFixed(2);
  const ringMarkup =
    frame.ringOpacity > 0.01
      ? `<circle cx="50" cy="21" r="8" fill="none" stroke="${frame.dotColor}" stroke-width="1.6" stroke-opacity="${ringOp}"/>`
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#0B0B0C"/><text x="11" y="44" fill="#E9E7E0" font-family="Georgia,serif" font-size="34" font-weight="300">n_</text>${ringMarkup}<circle cx="50" cy="21" r="4.5" fill="${frame.dotColor}" fill-opacity="${dotOp}"/></svg>`;
}

export function buildFaviconDataUri(frame: FaviconRecFrame): string {
  return `data:image/svg+xml,${encodeURIComponent(buildFaviconSvg(frame))}`;
}

export function getNextFaviconFrameIndex(currentIndex: number, frameCount = REC_FAVICON_FRAMES.length): number {
  if (frameCount <= 0) return 0;
  return (currentIndex + 1) % frameCount;
}

export function isAudioPlaybackActive(state: {
  bgmPlaying: boolean;
  customTrackPlaying: boolean;
}): boolean {
  return Boolean(state.bgmPlaying || state.customTrackPlaying);
}

export interface FaviconRecAnimatorOptions {
  intervalMs?: number;
  reducedMotion?: boolean;
  onFrameApplied?: (href: string, frameIndex: number, active: boolean) => void;
  setIntervalFn?: (cb: () => void, ms: number) => number;
  clearIntervalFn?: (id: number) => void;
}

export interface FaviconRecAnimator {
  start: () => void;
  stop: () => void;
  setRecording: (active: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  isAnimating: () => boolean;
  getFrameIndex: () => number;
  dispose: () => void;
}

function getOrCreateFaviconLink(): HTMLLinkElement | null {
  if (typeof document === 'undefined' || !document.head) return null;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel~="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/svg+xml';
    document.head.appendChild(link);
  }
  return link;
}

/**
 * Animates the site's 'n_' SVG favicon circle to mimic a MiniDV REC indicator
 * while audio playback is active, and cleanly restores the static favicon on stop.
 */
export function animateRecordingFavicon(
  options: FaviconRecAnimatorOptions = {}
): FaviconRecAnimator {
  const intervalMs = options.intervalMs ?? REC_FAVICON_INTERVAL_MS;
  let reducedMotion = Boolean(options.reducedMotion);
  let recording = false;
  let timerId: number | null = null;
  let frameIndex = 0;

  const setIntervalImpl =
    options.setIntervalFn ??
    ((cb, ms) => window.setInterval(cb, ms));
  const clearIntervalImpl =
    options.clearIntervalFn ??
    ((id) => window.clearInterval(id));

  const applyFrame = (frame: FaviconRecFrame, idx: number, active: boolean) => {
    const href = buildFaviconDataUri(frame);
    const link = getOrCreateFaviconLink();
    if (link) {
      link.type = 'image/svg+xml';
      link.href = href;
    }
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.dataset.faviconRec = active ? 'recording' : 'idle';
      document.documentElement.dataset.faviconFrame = active ? String(idx) : 'idle';
    }
    options.onFrameApplied?.(href, idx, active);
  };

  const clearTimer = () => {
    if (timerId !== null) {
      clearIntervalImpl(timerId);
      timerId = null;
    }
  };

  const start = () => {
    recording = true;
    clearTimer();
    frameIndex = 0;

    if (reducedMotion) {
      applyFrame(REC_FAVICON_CALM_FRAME, 0, true);
      return;
    }

    applyFrame(REC_FAVICON_FRAMES[0], 0, true);
    timerId = setIntervalImpl(() => {
      frameIndex = getNextFaviconFrameIndex(frameIndex, REC_FAVICON_FRAMES.length);
      applyFrame(REC_FAVICON_FRAMES[frameIndex], frameIndex, true);
    }, intervalMs);
  };

  const stop = () => {
    recording = false;
    clearTimer();
    frameIndex = 0;
    applyFrame(IDLE_FAVICON_FRAME, -1, false);
  };

  const setRecording = (active: boolean) => {
    if (active) {
      if (!recording || (timerId === null && !reducedMotion)) {
        start();
      }
    } else if (recording || timerId !== null) {
      stop();
    } else {
      // Ensure dataset reflects idle state on initial sync
      applyFrame(IDLE_FAVICON_FRAME, -1, false);
    }
  };

  const setReducedMotion = (reduced: boolean) => {
    if (reducedMotion === reduced) return;
    reducedMotion = reduced;
    if (recording) {
      start();
    }
  };

  return {
    start,
    stop,
    setRecording,
    setReducedMotion,
    isAnimating: () => recording && timerId !== null,
    getFrameIndex: () => frameIndex,
    dispose: () => {
      clearTimer();
      recording = false;
    },
  };
}
