import { useCallback, useEffect, useRef, useState } from 'react';
import {
  detectActiveSnapIndex,
  detectBoundaryHit,
  shouldEmitTactileImpulse,
} from '../utils/scrollTactile';
import type {
  ScrollDirection,
  TactileEventKind,
  TactileImpulse,
  TactileZone,
} from '../utils/scrollTactile';

interface UseScrollTactileOptions {
  enabled: boolean;
  snapSelector: string;
  snapCooldownMs?: number;
  boundaryCooldownMs?: number;
  snapHysteresisPx?: number;
}

/**
 * Computes an element's untransformed vertical offset relative to the viewport top
 * by walking `offsetTop` up to the document root and subtracting `window.scrollY`.
 * Immune to CSS transform animations (such as settling impulses) on parent containers.
 */
function getStaticViewportTop(node: HTMLElement): number {
  let offsetY = 0;
  let cur: HTMLElement | null = node;
  while (cur) {
    offsetY += cur.offsetTop;
    cur = cur.offsetParent as HTMLElement | null;
  }
  return offsetY - window.scrollY;
}

/**
 * Listens passively to native browser scroll and wheel resistance at page end-stops
 * and emits subtle tactile settling impulses when crossing snap points or hitting page edges.
 */
export function useScrollTactile({
  enabled,
  snapSelector,
  snapCooldownMs = 340,
  boundaryCooldownMs = 440,
  snapHysteresisPx = 44,
}: UseScrollTactileOptions) {
  const [impulse, setImpulse] = useState<TactileImpulse | null>(null);

  const counterRef = useRef(0);
  const lastSnapTimeRef = useRef(0);
  const lastBoundaryTimeRef = useRef(0);
  const lastScrollYRef = useRef(0);
  const lastSnapIndexRef = useRef<number | null>(null);
  const wasAtTopRef = useRef(true);
  const wasAtBottomRef = useRef(false);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const emitImpulse = useCallback(
    (
      kind: TactileEventKind,
      direction: ScrollDirection,
      intensity = 1,
      zone?: TactileZone
    ) => {
      if (!enabledRef.current) return;
      const now = performance.now();

      if (kind === 'snap') {
        if (!shouldEmitTactileImpulse(lastSnapTimeRef.current, now, snapCooldownMs)) {
          return;
        }
        lastSnapTimeRef.current = now;
      } else {
        if (
          !shouldEmitTactileImpulse(
            lastBoundaryTimeRef.current,
            now,
            boundaryCooldownMs
          )
        ) {
          return;
        }
        lastBoundaryTimeRef.current = now;
      }

      counterRef.current += 1;
      setImpulse({
        id: counterRef.current,
        kind,
        direction,
        intensity,
        timestamp: now,
        zone,
      });
    },
    [boundaryCooldownMs, snapCooldownMs]
  );

  useEffect(() => {
    if (!enabled) return;

    let cachedMaxScroll = 0;
    let cachedOffsets: number[] = [];
    let cachedZones: TactileZone[] = [];
    let scrollRafId: number | null = null;

    const refreshMetrics = () => {
      cachedMaxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const nodes = document.querySelectorAll<HTMLElement>(snapSelector);
      const offsets: number[] = [];
      const zones: TactileZone[] = [];
      nodes.forEach((node) => {
        // Compute document-relative static offset once (independent of current scrollY)
        offsets.push(getStaticViewportTop(node) + window.scrollY);
        zones.push(node.closest('#story') ? 'story' : 'archive');
      });
      cachedOffsets = offsets;
      cachedZones = zones;
    };

    const getViewportTops = (scrollY: number): number[] => {
      const tops = new Array<number>(cachedOffsets.length);
      for (let i = 0; i < cachedOffsets.length; i += 1) {
        tops[i] = cachedOffsets[i] - scrollY;
      }
      return tops;
    };

    // Initialize baseline without firing on mount
    refreshMetrics();
    const initY = window.scrollY;
    lastScrollYRef.current = initY;
    wasAtTopRef.current = initY <= 2;
    wasAtBottomRef.current = cachedMaxScroll > 16 && initY >= cachedMaxScroll - 2;
    lastSnapIndexRef.current = detectActiveSnapIndex(
      getViewportTops(initY),
      window.innerHeight * 0.32
    );

    const processScroll = () => {
      scrollRafId = null;
      if (!enabledRef.current) return;
      const scrollY = window.scrollY;
      const deltaY = scrollY - lastScrollYRef.current;
      const maxScroll = cachedMaxScroll;
      const direction: ScrollDirection = deltaY >= 0 ? 1 : -1;

      const boundary = detectBoundaryHit({
        scrollY,
        maxScroll,
        deltaY,
        wasAtTop: wasAtTopRef.current,
        wasAtBottom: wasAtBottomRef.current,
      });

      const tops = getViewportTops(scrollY);
      const currentSnapIndex = detectActiveSnapIndex(
        tops,
        window.innerHeight * 0.32,
        lastSnapIndexRef.current,
        snapHysteresisPx
      );

      if (boundary) {
        const speedBoost = Math.min(1.25, 0.85 + Math.abs(deltaY) / 140);
        emitImpulse(
          boundary,
          boundary === 'boundary-bottom' ? 1 : -1,
          speedBoost,
          boundary === 'boundary-bottom' ? 'archive' : 'story'
        );
      } else if (
        lastSnapIndexRef.current !== null &&
        currentSnapIndex !== -1 &&
        currentSnapIndex !== lastSnapIndexRef.current &&
        Math.abs(deltaY) > 2
      ) {
        const speedScale = Math.min(1.15, 0.85 + Math.abs(deltaY) / 220);
        emitImpulse('snap', direction, speedScale, cachedZones[currentSnapIndex]);
      }

      lastSnapIndexRef.current = currentSnapIndex;
      lastScrollYRef.current = scrollY;
      wasAtTopRef.current = scrollY <= 2;
      wasAtBottomRef.current = maxScroll > 16 && scrollY >= maxScroll - 2;
    };

    const handleScroll = () => {
      if (scrollRafId === null) {
        scrollRafId = window.requestAnimationFrame(processScroll);
      }
    };

    // Passive wheel listener catches physical resistance when user pushes against the top or bottom stop
    const handleWheel = (e: WheelEvent) => {
      if (!enabledRef.current) return;
      if (Math.abs(e.deltaY) < 12) return;
      const scrollY = window.scrollY;
      const boundary = detectBoundaryHit({
        scrollY,
        maxScroll: cachedMaxScroll,
        deltaY: e.deltaY,
        wasAtTop: wasAtTopRef.current,
        wasAtBottom: wasAtBottomRef.current,
      });

      if (boundary) {
        const pushStrength = Math.min(1.3, 0.8 + Math.abs(e.deltaY) / 180);
        emitImpulse(
          boundary,
          boundary === 'boundary-bottom' ? 1 : -1,
          pushStrength,
          boundary === 'boundary-bottom' ? 'archive' : 'story'
        );
      }
    };

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        refreshMetrics();
      });
      resizeObserver.observe(document.documentElement);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('resize', refreshMetrics, { passive: true });

    return () => {
      if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId);
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', refreshMetrics);
    };
  }, [enabled, emitImpulse, snapSelector, snapHysteresisPx]);

  return { impulse };
}
