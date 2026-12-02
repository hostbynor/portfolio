import { clamp } from './storyMath';

export interface DampedStepOptions {
  /** Exponential damping factor (higher = snappier, lower = more glide/inertia) */
  damping: number;
  /** Optional max change per second to limit scroll/morph velocity */
  maxSpeedPerSecond?: number;
  /** Snap threshold when close enough to target */
  epsilon?: number;
}

export interface SpringStepOptions {
  /** Spring tension / pull toward target */
  stiffness: number;
  /** Friction resisting velocity (critically damped ~ 2 * sqrt(stiffness * mass)) */
  damping: number;
  /** Inertial weight of the scroll mass (higher = heavier, longer organic drift) */
  mass?: number;
  /** Optional soft velocity limit (units/sec) applied smoothly via tanh */
  maxSpeedPerSecond?: number;
  /** Position settle threshold */
  restDelta?: number;
  /** Velocity settle threshold */
  restSpeed?: number;
}

export interface SpringState {
  value: number;
  velocity: number;
  done: boolean;
}

/**
 * Clamps a single wheel event delta so fast mouse wheel flicks cannot jump multiple scenes at once.
 */
export function clampWheelDelta(deltaY: number, maxStepPx = 110): number {
  return clamp(deltaY, -maxStepPx, maxStepPx);
}

/**
 * Smoothly soft-caps velocity with a hyperbolic tangent curve so speed never hits a harsh brick wall.
 */
export function softLimitVelocity(velocity: number, maxSpeed: number): number {
  if (maxSpeed <= 0) return velocity;
  return maxSpeed * Math.tanh(velocity / maxSpeed);
}

/**
 * Advances a scalar value smoothly toward a target using frame-rate-independent exponential damping
 * with an optional velocity cap.
 */
export function stepDampedValue(
  current: number,
  target: number,
  dtSeconds: number,
  options: DampedStepOptions
): number {
  const epsilon = options.epsilon ?? 0.0005;
  const diff = target - current;
  if (Math.abs(diff) <= epsilon) {
    return target;
  }

  const safeDt = clamp(dtSeconds, 0.001, 0.05);
  const factor = 1 - Math.exp(-options.damping * safeDt);
  let delta = diff * factor;

  if (options.maxSpeedPerSecond !== undefined && options.maxSpeedPerSecond > 0) {
    const maxDelta = options.maxSpeedPerSecond * safeDt;
    delta = clamp(delta, -maxDelta, maxDelta);
  }

  const next = current + delta;
  if (Math.abs(target - next) <= epsilon) {
    return target;
  }
  return next;
}

/**
 * Integrates a weighted second-order spring (Hooke's law + viscous damping) using fixed substeps
 * for an organic, weighted drift deceleration without hard stops or frame-rate instability.
 */
export function stepSpringValue(
  current: number,
  velocity: number,
  target: number,
  dtSeconds: number,
  options: SpringStepOptions
): SpringState {
  const mass = options.mass ?? 1;
  const restDelta = options.restDelta ?? 0.35;
  const restSpeed = options.restSpeed ?? 1.5;

  const totalDt = clamp(dtSeconds, 0.001, 0.05);
  const substeps = Math.max(1, Math.ceil(totalDt / 0.008));
  const h = totalDt / substeps;

  let x = current;
  let v = velocity;

  for (let s = 0; s < substeps; s++) {
    const force = options.stiffness * (target - x) - options.damping * v;
    const accel = force / mass;
    v += accel * h;

    if (options.maxSpeedPerSecond !== undefined && options.maxSpeedPerSecond > 0) {
      v = softLimitVelocity(v, options.maxSpeedPerSecond);
    }

    x += v * h;
  }

  if (Math.abs(target - x) <= restDelta && Math.abs(v) <= restSpeed) {
    return { value: target, velocity: 0, done: true };
  }

  return { value: x, velocity: v, done: false };
}

export interface LuxurySmoothScrollerOptions {
  /** Whether any modal/overlay is currently open (pauses hijacking so modal scrolls natively) */
  isPaused: () => boolean;
  /** Whether reduced motion / calm instant scroll is preferred */
  isDisabled: () => boolean;
  /** Spring stiffness inside StoryStage (default 40 for weighted cinematic drift) */
  storyStiffness?: number;
  /** Spring damping inside StoryStage (default 16.0 -> near-critically damped, zero overshoot) */
  storyDamping?: number;
  /** Spring inertial mass (default 1.52 for lush weighted coasting) */
  mass?: number;
  /** Max wheel impulse per wheel event in px (default 92) */
  maxWheelStepPx?: number;
  /** Soft scroll velocity cap in px/s inside StoryStage (default 1450) */
  storyMaxSpeedPx?: number;
  /** Soft scroll velocity cap in px/s in the regular archive (default 3400) */
  archiveMaxSpeedPx?: number;
}

/**
 * Luxury spring-physics inertia wheel scroller with soft velocity saturation.
 * Produces an organic, weighted drift before coming to a complete stop while preserving
 * native scrollbar dragging, keyboard navigation, touch gestures, and modal scrolling.
 */
export class LuxurySmoothScroller {
  private currentY = 0;
  private velocityY = 0;
  private targetY = 0;
  private lastWrittenY = 0;
  private rafId: number | null = null;
  private lastTime: number | null = null;
  private isAnimating = false;
  private disposed = false;
  private readonly opts: LuxurySmoothScrollerOptions;

  constructor(opts: LuxurySmoothScrollerOptions) {
    this.opts = opts;
    this.currentY = window.scrollY;
    this.targetY = window.scrollY;
    this.lastWrittenY = window.scrollY;
  }

  public start(): void {
    window.addEventListener('wheel', this.handleWheel, { passive: false });
    window.addEventListener('scroll', this.handleNativeScroll, { passive: true });
    window.addEventListener('resize', this.handleResize, { passive: true });
  }

  /**
   * Programmatically glides the viewport to a specific Y coordinate using spring physics.
   */
  public scrollToY(y: number, instant = false): void {
    const maxScroll = this.getMaxScroll();
    const clamped = clamp(y, 0, maxScroll);
    if (instant || this.opts.isDisabled()) {
      this.stopLoop();
      this.currentY = clamped;
      this.targetY = clamped;
      this.velocityY = 0;
      this.writeScroll(clamped);
      return;
    }
    this.currentY = window.scrollY;
    this.targetY = clamped;
    this.ensureLoop();
  }

  private getMaxScroll(): number {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  private isInsideStory(): boolean {
    const story = document.getElementById('story');
    if (!story) return false;
    return story.getBoundingClientRect().bottom > window.innerHeight * 0.25;
  }

  private writeScroll(y: number): void {
    this.lastWrittenY = y;
    window.scrollTo(0, y);
  }

  private readonly handleWheel = (e: WheelEvent): void => {
    if (this.opts.isPaused() || this.opts.isDisabled() || e.ctrlKey) {
      return;
    }

    // Do not intercept if wheel occurs inside an independently scrollable nested container
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('[data-native-scroll="true"]')) {
      return;
    }

    e.preventDefault();

    const lineMultiplier =
      e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight * 0.85 : 1;
    const rawDelta = e.deltaY * lineMultiplier;
    const inStory = this.isInsideStory();
    const maxStep = this.opts.maxWheelStepPx ?? (inStory ? 92 : 135);
    const dampedDelta = clampWheelDelta(rawDelta * (inStory ? 0.78 : 0.94), maxStep);

    if (!this.isAnimating) {
      this.currentY = window.scrollY;
      this.targetY = window.scrollY;
      this.velocityY = 0;
    }

    const maxScroll = this.getMaxScroll();
    // Bound target lead so rapid wheel spins produce a controlled, weighted drift
    const maxLead = inStory ? window.innerHeight * 0.92 : window.innerHeight * 1.45;
    const proposed = this.targetY + dampedDelta;
    this.targetY = clamp(
      proposed,
      Math.max(0, this.currentY - maxLead),
      Math.min(maxScroll, this.currentY + maxLead)
    );

    // Gentle momentum impulse gives wheel flicks an organic weighted push before spring deceleration
    const maxSpeed = inStory
      ? (this.opts.storyMaxSpeedPx ?? 1450)
      : (this.opts.archiveMaxSpeedPx ?? 3400);
    this.velocityY = softLimitVelocity(this.velocityY + dampedDelta * 1.15, maxSpeed);

    this.ensureLoop();
  };

  private readonly handleNativeScroll = (): void => {
    // Only treat as external user scrollbar/keyboard scroll if it deviates meaningfully from lastWrittenY
    if (!this.isAnimating) {
      this.currentY = window.scrollY;
      this.targetY = window.scrollY;
      this.lastWrittenY = window.scrollY;
      this.velocityY = 0;
    } else if (Math.abs(window.scrollY - this.lastWrittenY) > 54) {
      this.stopLoop();
      this.currentY = window.scrollY;
      this.targetY = window.scrollY;
      this.lastWrittenY = window.scrollY;
      this.velocityY = 0;
    }
  };

  private readonly handleResize = (): void => {
    const maxScroll = this.getMaxScroll();
    this.targetY = clamp(this.targetY, 0, maxScroll);
    this.currentY = clamp(this.currentY, 0, maxScroll);
  };

  private ensureLoop(): void {
    if (this.isAnimating || this.disposed) return;
    this.isAnimating = true;
    this.lastTime = null;
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  private stopLoop(): void {
    this.isAnimating = false;
    this.lastTime = null;
    this.velocityY = 0;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private readonly tick = (now: number): void => {
    if (this.disposed || !this.isAnimating) return;

    if (this.opts.isPaused()) {
      this.stopLoop();
      return;
    }

    const dt = this.lastTime === null ? 1 / 60 : (now - this.lastTime) / 1000;
    this.lastTime = now;

    const inStory = this.isInsideStory();
    const mass = this.opts.mass ?? 1.52;
    const stiffness = inStory ? (this.opts.storyStiffness ?? 40) : 78;
    const damping = inStory ? (this.opts.storyDamping ?? 16.0) : 21.8;
    const maxSpeed = inStory
      ? (this.opts.storyMaxSpeedPx ?? 1450)
      : (this.opts.archiveMaxSpeedPx ?? 3400);

    const next = stepSpringValue(this.currentY, this.velocityY, this.targetY, dt, {
      stiffness,
      damping,
      mass,
      maxSpeedPerSecond: maxSpeed,
      restDelta: 0.2,
      restSpeed: 0.9,
    });

    const maxScroll = this.getMaxScroll();
    this.currentY = clamp(next.value, 0, maxScroll);
    this.velocityY = next.velocity;
    this.writeScroll(this.currentY);

    if (next.done || (this.currentY === 0 && this.targetY === 0 && Math.abs(this.velocityY) < 4) || (this.currentY === maxScroll && this.targetY === maxScroll && Math.abs(this.velocityY) < 4)) {
      this.currentY = clamp(this.targetY, 0, maxScroll);
      this.writeScroll(this.currentY);
      this.stopLoop();
      return;
    }

    this.rafId = window.requestAnimationFrame(this.tick);
  };

  public dispose(): void {
    this.disposed = true;
    this.stopLoop();
    window.removeEventListener('wheel', this.handleWheel);
    window.removeEventListener('scroll', this.handleNativeScroll);
    window.removeEventListener('resize', this.handleResize);
  }
}
