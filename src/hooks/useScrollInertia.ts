import { useEffect } from 'react';
import {
  DEFAULT_INERTIA_DAMPING,
  DEFAULT_SETTLE_THRESHOLD_PX,
  DEFAULT_WHEEL_MULTIPLIER,
  canContainerScrollInDirection,
  computeNextInertiaTarget,
  normalizeWheelDelta,
  stepScrollInertia,
} from '../utils/scrollInertia';

interface UseScrollInertiaOptions {
  enabled: boolean;
  damping?: number;
  wheelMultiplier?: number;
}

function shouldDeferToNativeScroll(target: EventTarget | null, deltaY: number): boolean {
  if (!(target instanceof Element)) return false;

  // Never hijack scroll inside modals, drawers, or explicitly opted-out regions
  if (target.closest('[data-native-scroll="true"]')) {
    return true;
  }

  // Respect native scrollable form elements or inner overflow containers
  let cur: Element | null = target;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    const tag = cur.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT') {
      return true;
    }

    const style = window.getComputedStyle(cur);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
      canContainerScrollInDirection(
        cur.scrollTop,
        cur.scrollHeight,
        cur.clientHeight,
        deltaY
      )
    ) {
      return true;
    }

    cur = cur.parentElement;
  }

  return false;
}

/**
 * Adds subtle, frame-rate-independent flywheel inertia to mouse wheel scrolling
 * while yielding immediately to programmatic scrollTo, keyboard navigation,
 * scrollbar dragging, touch scrolling, and nested scrollable modals.
 */
export function useScrollInertia({
  enabled,
  damping = DEFAULT_INERTIA_DAMPING,
  wheelMultiplier = DEFAULT_WHEEL_MULTIPLIER,
}: UseScrollInertiaOptions) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    let rafId: number | null = null;
    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let lastTime = 0;
    let lastWrittenY: number | null = null;

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastWrittenY = null;
    };

    const syncFromNative = () => {
      stopLoop();
      currentY = window.scrollY;
      targetY = window.scrollY;
    };

    const tick = (now: number) => {
      if (lastWrittenY !== null && Math.abs(window.scrollY - lastWrittenY) > 2.5) {
        syncFromNative();
        return;
      }

      const dtSec = lastTime > 0 ? (now - lastTime) / 1000 : 1 / 60;
      lastTime = now;

      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (targetY > maxScroll) {
        targetY = maxScroll;
      }

      const step = stepScrollInertia(
        currentY,
        targetY,
        dtSec,
        damping,
        DEFAULT_SETTLE_THRESHOLD_PX
      );
      currentY = step.nextY;
      window.scrollTo(0, currentY);
      lastWrittenY = window.scrollY;

      if (step.settled) {
        rafId = null;
        lastWrittenY = null;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== null) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const handleWheel = (e: WheelEvent) => {
      // Never intercept browser pinch-zoom or predominantly horizontal trackpad scrolls
      if (e.ctrlKey || e.metaKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (e.deltaY === 0) return;

      if (shouldDeferToNativeScroll(e.target, e.deltaY)) {
        return;
      }

      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (maxScroll <= 0) return;

      // Sync baseline from actual scrollY if the loop is currently idle
      if (rafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }

      const deltaPx = normalizeWheelDelta(
        e.deltaY,
        e.deltaMode,
        window.innerHeight,
        wheelMultiplier
      );
      if (deltaPx === 0) return;

      const { nextTargetY, atBoundary } = computeNextInertiaTarget(
        targetY,
        deltaPx,
        maxScroll
      );

      // At hard page edges, do not preventDefault so browser overscroll / tactile boundary stay natural
      if (atBoundary && Math.abs(currentY - nextTargetY) <= 0.5) {
        return;
      }

      e.preventDefault();
      targetY = nextTargetY;
      startLoop();
    };

    // If anything else scrolls the window (programmatic smooth scrollTo, scrollbar drag, keyboard),
    // immediately yield control so inertia never fights user or app navigation.
    const handleNativeScroll = () => {
      if (rafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
        return;
      }
      if (lastWrittenY !== null && Math.abs(window.scrollY - lastWrittenY) > 2.5) {
        syncFromNative();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === 'Home' ||
        e.key === 'End' ||
        e.key === ' '
      ) {
        syncFromNative();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('scroll', handleNativeScroll, { passive: true });
    window.addEventListener('touchstart', syncFromNative, { passive: true });
    window.addEventListener('mousedown', syncFromNative, { passive: true });
    window.addEventListener('keydown', handleKeyDown, { passive: true });
    window.addEventListener('resize', syncFromNative, { passive: true });

    return () => {
      stopLoop();
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('scroll', handleNativeScroll);
      window.removeEventListener('touchstart', syncFromNative);
      window.removeEventListener('mousedown', syncFromNative);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', syncFromNative);
    };
  }, [enabled, damping, wheelMultiplier]);
}
