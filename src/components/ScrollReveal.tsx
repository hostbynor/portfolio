import { useEffect, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { computeNextRevealVisibility } from '../utils/scrollRevealLogic';

/**
 * Observes a stationary DOM element with enter/exit hysteresis so repeatable scroll-reveal
 * animations never flicker or oscillate when the user pauses near a viewport boundary.
 */
export function useStableInView(
  ref: RefObject<Element | null>,
  options?: { enterRatio?: number; enterPixels?: number }
): boolean {
  const enterRatio = options?.enterRatio ?? 0.08;
  const enterPixels = options?.enterPixels ?? 28;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        const visiblePx = entry.intersectionRect?.height ?? 0;
        setVisible((prev) =>
          computeNextRevealVisibility(
            prev,
            entry.isIntersecting,
            entry.intersectionRatio,
            visiblePx,
            enterRatio,
            enterPixels
          )
        );
      },
      {
        threshold: [0, 0.04, 0.08, 0.16],
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, enterRatio, enterPixels]);

  return visible;
}

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  y?: number;
  scale?: number;
  duration?: number;
  delay?: number;
  enterRatio?: number;
  enterPixels?: number;
  'data-testid'?: string;
}

/**
 * Repeatable GPU-composited scroll-reveal container that decouples IntersectionObserver
 * measurement (on an untransformed outer sentinel) from visual motion (on the inner layer)
 * using compositor-only CSS opacity + translate3d transitions (zero JS rAF overhead).
 */
export function ScrollReveal({
  children,
  className,
  innerClassName,
  y = 20,
  scale = 1,
  duration = 0.46,
  delay = 0,
  enterRatio = 0.08,
  enterPixels = 28,
  'data-testid': dataTestId,
}: ScrollRevealProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const visible = useStableInView(sentinelRef, { enterRatio, enterPixels });

  const hiddenTransform =
    scale === 1
      ? `translate3d(0, ${y}px, 0)`
      : `translate3d(0, ${y}px, 0) scale(${scale})`;

  return (
    <div ref={sentinelRef} data-testid={dataTestId} className={className}>
      <div
        className={innerClassName}
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
          transitionProperty: 'opacity, transform',
          transitionDuration: visible ? `${duration}s` : '0.2s',
          transitionDelay: visible && delay > 0 ? `${delay}s` : '0s',
          transitionTimingFunction: visible
            ? 'cubic-bezier(0.16, 1, 0.3, 1)'
            : 'ease-out',
          willChange: 'opacity, transform',
        }}
      >
        {children}
      </div>
    </div>
  );
}
