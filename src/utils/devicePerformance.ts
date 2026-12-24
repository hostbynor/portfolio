export type DevicePerformanceTier = 'software' | 'low' | 'standard';

export interface PerformanceSignals {
  glRendererName: string;
  devicePixelRatio: number;
  hardwareConcurrency?: number;
  deviceMemory?: number;
  isTouchCoarse?: boolean;
  viewportWidth?: number;
}

export interface DevicePerformanceProfile {
  tier: DevicePerformanceTier;
  isSoftwareGl: boolean;
  isLowEnd: boolean;
  pixelRatio: number;
  shadowMapSize: 1024 | 2048;
  maxAnisotropy: number;
  bootRedrawIntervalSec: number;
  tier1PreloadConcurrency: number;
  tier2PreloadConcurrency: number;
  tier2PreloadChunkSize: number;
}

const SOFTWARE_GL_RE = /SwiftShader|llvmpipe|Software|Microsoft Basic Render/i;
const LOW_END_GPU_RE =
  /Intel\(R\)\s+(HD|UHD|Iris)|Intel\s+(HD|UHD|Iris)|Mali-(4|T|G3|G51|G52|G57|G68)|Adreno\s*\(TM\)\s*(3|4|5|6[0-4]\d)|PowerVR|Apple\s+A(9|10|11|12|13)\b|Radeon\s+(Vega|Graphics)\b/i;

/**
 * Classifies the runtime GPU / CPU tier so weak devices run smoothly while
 * preserving every visual effect (shadows, cel-shading, outlines, film grain, animations).
 */
export function detectPerformanceProfile(signals: PerformanceSignals): DevicePerformanceProfile {
  const dpr = Math.max(1, signals.devicePixelRatio || 1);
  const isSoftwareGl = SOFTWARE_GL_RE.test(signals.glRendererName || '');

  if (isSoftwareGl) {
    return {
      tier: 'software',
      isSoftwareGl: true,
      isLowEnd: true,
      pixelRatio: 1,
      shadowMapSize: 1024,
      maxAnisotropy: 2,
      bootRedrawIntervalSec: 0.09,
      tier1PreloadConcurrency: 3,
      tier2PreloadConcurrency: 2,
      tier2PreloadChunkSize: 3,
    };
  }

  const lowCores =
    typeof signals.hardwareConcurrency === 'number' &&
    signals.hardwareConcurrency > 0 &&
    signals.hardwareConcurrency <= 4;
  const lowMemory =
    typeof signals.deviceMemory === 'number' &&
    signals.deviceMemory > 0 &&
    signals.deviceMemory <= 4;
  const weakGpu = LOW_END_GPU_RE.test(signals.glRendererName || '');
  const smallMobile =
    Boolean(signals.isTouchCoarse) &&
    typeof signals.viewportWidth === 'number' &&
    signals.viewportWidth <= 820;

  const isLowEnd = weakGpu || lowMemory || (lowCores && smallMobile) || (lowCores && dpr > 1.5);

  if (isLowEnd) {
    return {
      tier: 'low',
      isSoftwareGl: false,
      isLowEnd: true,
      // 1.5x DPR looks razor-sharp on weak/mobile screens while cutting fragment fill-rate by ~44% vs 2x
      pixelRatio: Math.min(dpr, 1.5),
      // With the tightly fitted ±2.35 shadow frustum, 1024 shadow map stays crisp at 4x lower shadow fill cost
      shadowMapSize: 1024,
      maxAnisotropy: 4,
      bootRedrawIntervalSec: 0.075,
      tier1PreloadConcurrency: 4,
      tier2PreloadConcurrency: 2,
      tier2PreloadChunkSize: 3,
    };
  }

  return {
    tier: 'standard',
    isSoftwareGl: false,
    isLowEnd: false,
    pixelRatio: Math.min(dpr, 2),
    shadowMapSize: 2048,
    maxAnisotropy: 8,
    bootRedrawIntervalSec: 0.05,
    tier1PreloadConcurrency: 6,
    tier2PreloadConcurrency: 4,
    tier2PreloadChunkSize: 6,
  };
}

/**
 * Classifies an already-created WebGL context without allocating or losing a temporary context.
 */
export function detectPerformanceProfileFromGl(
  gl: WebGLRenderingContext | WebGL2RenderingContext | null | undefined,
): DevicePerformanceProfile {
  if (typeof window === 'undefined') {
    return detectPerformanceProfile({ glRendererName: '', devicePixelRatio: 1 });
  }

  let glRendererName = '';
  if (gl) {
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        glRendererName = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      }
    } catch {
      // Fall back to hardware signals if extension read fails
    }
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  const isTouchCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  return detectPerformanceProfile({
    glRendererName,
    devicePixelRatio: window.devicePixelRatio || 1,
    hardwareConcurrency: nav.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
    isTouchCoarse,
    viewportWidth: window.innerWidth,
  });
}

/**
 * Probes the current browser environment for GPU/CPU signals and cleanly releases
 * the temporary probe WebGL context so it never consumes a context slot.
 */
export function probeBrowserPerformanceProfile(): DevicePerformanceProfile {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return detectPerformanceProfile({ glRendererName: '', devicePixelRatio: 1 });
  }

  let glRendererName = '';
  try {
    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (probeGl) {
      const dbg = probeGl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        glRendererName = String(probeGl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      }
      probeGl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    // Fall back to hardware signals if probe fails
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  const isTouchCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  return detectPerformanceProfile({
    glRendererName,
    devicePixelRatio: window.devicePixelRatio || 1,
    hardwareConcurrency: nav.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
    isTouchCoarse,
    viewportWidth: window.innerWidth,
  });
}
