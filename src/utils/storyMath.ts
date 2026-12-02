import type { ProjectItem, RoleCategory } from '../data/portfolioData';

export interface ScrollTimelineState {
  /** Continuous position across 8 scenes: 0..7 */
  pos: number;
  /** Lower scene index (0..6) for morphing */
  fromIndex: number;
  /** Upper scene index (1..7) for morphing */
  toIndex: number;
  /** Eased morph factor 0..1 between fromIndex and toIndex */
  morph: number;
  /** Active chapter index (0..7) for HUD label */
  chapterIndex: number;
  /** Ivory bloom expansion 0..1 near end of Scene 06 -> Scene 07 */
  bloom: number;
  /** Film / VHS noise intensity 0..1 (fades toward 0 in Scene 05 -> 07) */
  noise: number;
  /** Whether the stage has crossed into light/ivory mode */
  isLit: boolean;
  /** Opacity of Scene 06 copy as bloom starts */
  gateCopyOpacity: number;
  /** Opacity of Scene 07 finale copy as bloom completes */
  endCopyOpacity: number;
  /** Red particle accent strength (active around Scene 01 where i splits) */
  redAccent: number;
  /** Normalized scroll depth through StoryStage: 0..1 */
  storyProgress: number;
}

export interface ContactFormValues {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormValues, string>>;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function smoothstep(value: number): number {
  const x = clamp(value, 0, 1);
  return x * x * (3 - 2 * x);
}

/**
 * Quintic C2-continuous easing (zero 1st and 2nd derivatives at endpoints) to prevent settle kinks.
 */
export function smootherstep(value: number): number {
  const x = clamp(value, 0, 1);
  return clamp(x * x * x * (x * (x * 6 - 15) + 10), 0, 1);
}

export type SceneLayoutVariant =
  | 'center-bottom'
  | 'split-left'
  | 'split-right'
  | 'center-triptych'
  | 'horizon-split'
  | 'center-finale';

export interface SceneLayoutConfig {
  variant: SceneLayoutVariant;
  /** WebGL NDC offset [x, y] for desktop viewports */
  desktopOffset: readonly [number, number];
  /** Horizontal scale multiplier on desktop */
  desktopFactor: number;
  /** Maximum NDC scale cap (keeps tall/centered visuals cleanly clear of copy) */
  maxScale: number;
}

export const SCENE_WIDTHS = [2.0, 2.2, 2.5, 1.8, 2.55, 2.6, 2.45, 2.45] as const;
export const SCENE_ROTATIONS = [0, 0, 0.16, 0.42, -0.14, 0, 0, 0] as const;

export const SCENE_LAYOUTS: readonly SceneLayoutConfig[] = [
  // 00 NOIR: Iconic centered wordmark above lower editorial intro
  { variant: 'center-bottom', desktopOffset: [0, 0.22], desktopFactor: 1.42, maxScale: 0.95 },
  // 01 BỎ CHỮ I: Copy left, "nor_" + REC dot right
  { variant: 'split-left', desktopOffset: [0.38, 0.02], desktopFactor: 0.98, maxScale: 0.95 },
  // 02 BẢN THÂN: Flag of Vietnam left, personal milestones right
  { variant: 'split-right', desktopOffset: [-0.4, 0.02], desktopFactor: 0.94, maxScale: 0.95 },
  // 03 BA VAI: 3 orbital rings upper-center, 3-column triptych below
  { variant: 'center-triptych', desktopOffset: [0, 0.3], desktopFactor: 0.56, maxScale: 0.48 },
  // 04 ĐỜI THƯỜNG: Personal interests left, 5-motif 3D constellation right
  { variant: 'split-left', desktopOffset: [0.39, 0.01], desktopFactor: 0.96, maxScale: 0.95 },
  // 05 YÊN LẶNG: Full-span tranquil wave dead-center, headline above & quote below
  { variant: 'horizon-split', desktopOffset: [0, 0], desktopFactor: 1.55, maxScale: 0.95 },
  // 06 NOR GATE: Logic gate left pointing right toward NOR(0, 0) = 1
  { variant: 'split-right', desktopOffset: [-0.4, 0.02], desktopFactor: 0.92, maxScale: 0.95 },
  // 07 SÁNG: Dead-center singularity bloom into ivory finale
  { variant: 'center-finale', desktopOffset: [0, 0], desktopFactor: 1.05, maxScale: 0.95 },
] as const;

export interface SceneTransform {
  fromIndex: number;
  toIndex: number;
  morph: number;
  /** 0..1 collapse progress of the NOR gate into a single center point before ivory bloom */
  collapse: number;
  sc: number;
  ox: number;
  oy: number;
  ry: number;
  rx: number;
}

/**
 * Computes C2-continuous 3D stage transform (scale, offset, rotation) across all 8 scenes.
 * Smoothly choreographs varied left, right, upper-center, and horizon visual placements without boundary kinks,
 * and draws the Scene 06 NOR gate into a single dead-center point before Scene 07's ivory bloom.
 */
export function computeSceneTransform(
  pos: number,
  elapsed: number,
  asp: number,
  mobile: boolean,
  still: boolean,
  pointerX: number,
  pointerY: number,
  sceneCount = 8
): SceneTransform {
  const maxSegment = Math.max(1, sceneCount - 1);
  const safePos = clamp(pos, 0, maxSegment);
  const fromIndex = Math.min(Math.floor(safePos), maxSegment - 1);
  const toIndex = Math.min(fromIndex + 1, maxSegment);
  const frac = safePos - fromIndex;

  // Phase 1 of finale (pos 6.08 -> 6.50): NOR gate collapses cleanly into a single center point
  const collapse = smootherstep((safePos - 6.08) / 0.42);
  const morph = fromIndex === maxSegment - 1 ? collapse : smootherstep((frac - 0.1) / 0.8);

  const layoutA = SCENE_LAYOUTS[fromIndex] ?? SCENE_LAYOUTS[0];
  const layoutB = SCENE_LAYOUTS[toIndex] ?? SCENE_LAYOUTS[SCENE_LAYOUTS.length - 1];

  const place = (idx: number, layout: SceneLayoutConfig): readonly [number, number] => {
    if (idx === maxSegment) return [0, 0];
    return mobile ? [0, 0.34] : layout.desktopOffset;
  };
  const pa = place(fromIndex, layoutA);
  const pb = place(toIndex, layoutB);

  const wd = SCENE_WIDTHS[fromIndex] + (SCENE_WIDTHS[toIndex] - SCENE_WIDTHS[fromIndex]) * morph;
  const desktopFactor =
    layoutA.desktopFactor + (layoutB.desktopFactor - layoutA.desktopFactor) * morph;
  const maxScale = mobile
    ? 0.95
    : layoutA.maxScale + (layoutB.maxScale - layoutA.maxScale) * morph;
  const sc = Math.min(maxScale, (asp * (mobile ? 1.8 : desktopFactor)) / wd);
  const ox = pa[0] + (pb[0] - pa[0]) * morph;
  const oy = pa[1] + (pb[1] - pa[1]) * morph;

  const baseRy =
    SCENE_ROTATIONS[fromIndex] + (SCENE_ROTATIONS[toIndex] - SCENE_ROTATIONS[fromIndex]) * morph;
  // Smooth bell curve centered at Scene 03 (pos = 3.0) fading cleanly to 0 before Scene 02 or Scene 04
  const scene3SwayWeight = smootherstep(1 - Math.abs(safePos - 3) / 0.72);
  const sway = still ? 0 : scene3SwayWeight * Math.sin(elapsed * 0.4) * 0.26;
  const pointerFade = 1 - collapse;
  const ry = baseRy + (still ? 0 : pointerX * 0.25 * pointerFade) + sway;
  const rx = still ? 0 : pointerY * 0.15 * pointerFade;

  return { fromIndex, toIndex, morph, collapse, sc, ox, oy, ry, rx };
}

/**
 * Normalizes continuous scene position (0..sceneCount-1) into a 0..1 progress value.
 */
export function computeStoryProgress(pos: number, sceneCount: number): number {
  const maxSegment = Math.max(1, sceneCount - 1);
  return clamp(pos / maxSegment, 0, 1);
}

/**
 * Computes continuous scroll position (0..7) from scene top offsets relative to viewport.
 */
export function computeScrollTimeline(
  sceneTops: number[],
  stillMode: boolean
): ScrollTimelineState {
  const maxSegment = Math.max(1, sceneTops.length - 1);
  let pos = 0;

  for (let i = 0; i < maxSegment; i++) {
    const nextTop = sceneTops[i + 1];
    if (nextTop <= 0) {
      pos = i + 1;
    } else {
      const span = nextTop - sceneTops[i];
      const frac = span > 0 ? clamp(-sceneTops[i] / span, 0, 1) : 0;
      pos = i + frac;
      break;
    }
  }

  const fromIndex = Math.min(Math.floor(pos), maxSegment - 1);
  const toIndex = Math.min(fromIndex + 1, maxSegment);
  const frac = pos - fromIndex;
  const morph = smoothstep((frac - 0.2) / 0.7);
  const chapterIndex = clamp(Math.round(pos + 0.1), 0, maxSegment);

  // Phase 1 (6.08 -> 6.50): NOR gate collapses to a single center point
  // Phase 2 (6.46 -> 6.96): Ivory light radiates outward from that exact converged point
  const bloom = smootherstep((pos - 6.46) / 0.5);
  const gateCopyOpacity = 1 - smoothstep((pos - 6.06) / 0.22);
  const endCopyOpacity = smoothstep((bloom - 0.58) / 0.38);
  const isLit = bloom > 0.78;

  const baseNoise = clamp(1 - pos / 6.5, 0, 1) * 0.85 + (pos < 6.46 ? 0.1 : 0);
  const noise = stillMode ? 0 : baseNoise * (1 - bloom);

  const redAccent =
    pos < 1
      ? smoothstep((pos - 0.28) / 0.52)
      : pos < 1.45
        ? 1
        : 1 - smoothstep((pos - 1.45) / 0.42);

  const storyProgress = computeStoryProgress(pos, sceneTops.length);

  return {
    pos,
    fromIndex,
    toIndex,
    morph,
    chapterIndex,
    bloom,
    noise,
    isLit,
    gateCopyOpacity,
    endCopyOpacity,
    redAccent,
    storyProgress,
  };
}

/**
 * Formats PAL 25fps MiniDV camcorder timecode from continuous story position.
 */
export function formatTimecode(pos: number, compact = false): string {
  const totalFrames = Math.max(0, Math.round(pos * 100));
  const seconds = Math.floor(totalFrames / 25);
  const frames = totalFrames % 25;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${compact ? '' : 'SP '}00:${pad(seconds)}:${pad(frames)}`;
}

/**
 * Filters portfolio projects by discipline role.
 */
export function filterProjectsByRole(
  projects: ProjectItem[],
  role: RoleCategory
): ProjectItem[] {
  if (role === 'All') {
    return projects;
  }
  return projects.filter((project) => project.roles.includes(role));
}

/**
 * Validates the contact inquiry form without silently bypassing missing/invalid inputs.
 */
export function validateContactForm(
  values: ContactFormValues,
  lang: 'vi' | 'en' = 'vi'
): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormValues, string>> = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (name.length < 2) {
    errors.name =
      lang === 'en'
        ? 'Please enter your name (at least 2 characters).'
        : 'Vui lòng nhập tên của bạn (ít nhất 2 ký tự).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(email)) {
    errors.email =
      lang === 'en'
        ? 'Please enter a valid email address.'
        : 'Vui lòng nhập địa chỉ email hợp lệ.';
  }

  if (message.length < 10) {
    errors.message =
      lang === 'en'
        ? 'Please write a short message (at least 10 characters).'
        : 'Vui lòng chia sẻ ngắn gọn nội dung (ít nhất 10 ký tự).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export type BackToTopMode = 'hidden' | 'floating' | 'docking' | 'docked';

export interface BackToTopRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface BackToTopDockGeometry {
  mode: BackToTopMode;
  /** 0 = resting in floating bottom-right corner, 1 = seated pixel-exact in footer slot */
  dockProgress: number;
  /** Target center X in viewport CSS px */
  centerX: number;
  /** Target center Y in viewport CSS px */
  centerY: number;
}

/**
 * Computes continuous, scroll-coupled geometry for the Ivory back-to-top control so it
 * stays hidden during dark scenes, floats cleanly on the ivory surface, glides smoothly
 * into horizontal alignment with the footer slot, and hands off at 0px delta with zero flicker.
 */
export function computeBackToTopDockGeometry(params: {
  isHomeRoute: boolean;
  storyIsLit: boolean;
  archiveTop: number;
  footerSlotRect: BackToTopRect | null;
  viewportWidth: number;
  viewportHeight: number;
  gliderWidth: number;
  gliderHeight: number;
  edgeInset: number;
  bottomInset: number;
  dockRange?: number;
}): BackToTopDockGeometry {
  const floatCenterX =
    params.viewportWidth - params.edgeInset - params.gliderWidth / 2;
  const floatCenterY =
    params.viewportHeight - params.bottomInset - params.gliderHeight / 2;

  if (!params.isHomeRoute) {
    return {
      mode: 'hidden',
      dockProgress: 0,
      centerX: floatCenterX,
      centerY: floatCenterY,
    };
  }

  const inIvory =
    params.storyIsLit || params.archiveTop <= params.viewportHeight * 0.78;
  if (!inIvory) {
    return {
      mode: 'hidden',
      dockProgress: 0,
      centerX: floatCenterX,
      centerY: floatCenterY,
    };
  }

  const slot = params.footerSlotRect;
  if (!slot || slot.width <= 0 || slot.height <= 0) {
    return {
      mode: 'floating',
      dockProgress: 0,
      centerX: floatCenterX,
      centerY: floatCenterY,
    };
  }

  const slotCenterX = slot.left + slot.width / 2;
  const slotCenterY = slot.top + slot.height / 2;
  const distanceBelow = slotCenterY - floatCenterY;
  const dockRange = Math.max(1, params.dockRange ?? 180);

  if (distanceBelow <= 0) {
    return {
      mode: 'docked',
      dockProgress: 1,
      centerX: slotCenterX,
      centerY: slotCenterY,
    };
  }

  if (distanceBelow >= dockRange) {
    return {
      mode: 'floating',
      dockProgress: 0,
      centerX: floatCenterX,
      centerY: floatCenterY,
    };
  }

  const rawT = clamp(1 - distanceBelow / dockRange, 0, 1);
  const dockProgress = smootherstep(rawT);
  const centerX = floatCenterX + (slotCenterX - floatCenterX) * dockProgress;

  return {
    mode: 'docking',
    dockProgress,
    centerX,
    centerY: floatCenterY,
  };
}
