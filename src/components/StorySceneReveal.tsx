import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { CSSProperties, MouseEventHandler, ReactNode, Ref } from 'react';
import {
  computeStoryViewportVisibility,
  resolveStoryRevealMotion,
} from '../utils/storyReveal';
import type {
  StoryRevealDirection,
  StoryRevealRole,
} from '../utils/storyReveal';

interface StoryRevealContextValue {
  visible: boolean;
  calm: boolean;
  direction: StoryRevealDirection;
}

const StoryRevealContext = createContext<StoryRevealContextValue>({
  visible: true,
  calm: false,
  direction: 'up',
});

interface StorySceneRevealGroupProps {
  children: ReactNode;
  calm: boolean;
  ready?: boolean;
  mountDelayMs?: number;
  direction?: StoryRevealDirection;
  className?: string;
  id?: string;
  style?: CSSProperties;
  containerRef?: Ref<HTMLDivElement>;
  'data-testid'?: string;
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (!ref) return;
  if (typeof ref === 'function') {
    ref(value);
  } else {
    (ref as { current: T | null }).current = value;
  }
}

/**
 * Observes a stationary dark-scene copy block against the active viewport reading zone
 * (with scroll + resize + IntersectionObserver wakeup) and choreographs prominent,
 * GPU-composited editorial entrances for all child StoryRevealItem elements.
 */
export function StorySceneRevealGroup({
  children,
  calm,
  ready = true,
  mountDelayMs = 0,
  direction = 'up',
  className,
  id,
  style,
  containerRef,
  'data-testid': dataTestId,
}: StorySceneRevealGroupProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [delayPassed, setDelayPassed] = useState(() => mountDelayMs <= 0);

  // Optional beat delay (used on Scene 00 so hero typography sweeps in visibly after BootLoader lifts)
  useEffect(() => {
    if (calm) {
      setDelayPassed(true);
      return;
    }
    if (!ready) {
      setDelayPassed(false);
      return;
    }
    if (mountDelayMs <= 0) {
      setDelayPassed(true);
      return;
    }

    setDelayPassed(false);
    const timer = window.setTimeout(() => {
      setDelayPassed(true);
    }, mountDelayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [ready, calm, mountDelayMs]);

  useEffect(() => {
    if (calm) {
      setInView(true);
      return;
    }

    const node = sentinelRef.current;
    if (!node || typeof window === 'undefined') return;

    let rafId: number | null = null;

    const evaluate = () => {
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      setInView((prev) =>
        computeStoryViewportVisibility(prev, rect.top, rect.bottom, vh)
      );
    };

    const scheduleEvaluate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        evaluate();
      });
    };

    evaluate();
    window.addEventListener('scroll', scheduleEvaluate, { passive: true });
    window.addEventListener('resize', scheduleEvaluate, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(scheduleEvaluate, {
        threshold: [0, 0.2, 0.5, 0.8],
      });
      observer.observe(node);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleEvaluate);
      window.removeEventListener('resize', scheduleEvaluate);
      observer?.disconnect();
    };
  }, [calm]);

  const visible = calm ? true : ready && delayPassed && inView;

  return (
    <div
      id={id}
      ref={(node) => {
        sentinelRef.current = node;
        assignRef(containerRef, node);
      }}
      style={style}
      data-testid={dataTestId}
      data-story-revealed={visible ? 'true' : 'false'}
      data-story-direction={direction}
      className={className}
    >
      <StoryRevealContext.Provider value={{ visible, calm, direction }}>
        {children}
      </StoryRevealContext.Provider>
    </div>
  );
}

interface StoryRevealItemProps {
  children: ReactNode;
  role?: StoryRevealRole;
  order?: number;
  as?: 'div' | 'li';
  className?: string;
  showLeadingTick?: boolean;
  drawTopRule?: boolean;
  onMouseEnter?: MouseEventHandler<HTMLElement>;
}

/**
 * Individual staggered text/list layer inside a StorySceneRevealGroup.
 * Supports darkroom masked headline rises, optical rack-focus blur, directional drift,
 * REC-red leading chapter ticks, and left-to-right hairline rule draws on list rows.
 */
export function StoryRevealItem({
  children,
  role = 'body',
  order = 0,
  as = 'div',
  className,
  showLeadingTick = false,
  drawTopRule = false,
  onMouseEnter,
}: StoryRevealItemProps) {
  const { visible, calm, direction } = useContext(StoryRevealContext);
  const spec = resolveStoryRevealMotion(role, order, calm, direction);

  const hiddenTransform =
    spec.scale === 1
      ? `translate3d(${spec.offsetX}px, ${spec.offsetY}px, 0)`
      : `translate3d(${spec.offsetX}px, ${spec.offsetY}px, 0) scale(${spec.scale})`;

  const propsList: string[] = ['opacity', 'transform'];
  if (spec.blurPx > 0) propsList.push('filter');
  if (spec.clipMask) propsList.push('clip-path');

  const motionStyle: CSSProperties = calm
    ? {}
    : {
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        filter:
          spec.blurPx > 0
            ? visible
              ? 'blur(0px)'
              : `blur(${spec.blurPx}px)`
            : undefined,
        clipPath: spec.clipMask
          ? visible
            ? 'inset(-12% -6% -18% -6%)'
            : 'inset(0% 0% 100% 0%)'
          : undefined,
        transitionProperty: propsList.join(', '),
        transitionDuration: visible ? `${spec.durationSec}s` : '0.26s',
        transitionDelay: visible && spec.delaySec > 0 ? `${spec.delaySec}s` : '0s',
        transitionTimingFunction: visible
          ? 'cubic-bezier(0.16, 1, 0.3, 1)'
          : 'ease-out',
        willChange: propsList.join(', '),
      };

  const ruleStyle: CSSProperties = calm
    ? { transform: 'scaleX(1)' }
    : {
        transform: visible ? 'scaleX(1)' : 'scaleX(0)',
        transitionProperty: 'transform, opacity',
        transitionDuration: visible ? `${Math.max(0.55, spec.durationSec)}s` : '0.22s',
        transitionDelay: visible ? `${Math.max(0, spec.delaySec - 0.04)}s` : '0s',
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        opacity: visible ? 1 : 0,
      };

  const content = (
    <>
      {drawTopRule && (
        <span
          aria-hidden="true"
          style={ruleStyle}
          className="pointer-events-none absolute top-0 left-0 right-0 h-px origin-left bg-[#E9E7E0]/24 group-hover/row:bg-[#E5372B]/80 transition-colors duration-200"
        />
      )}
      {showLeadingTick ? (
        <span className="inline-flex items-center gap-2.5">
          <span
            aria-hidden="true"
            style={ruleStyle}
            className="inline-block h-[1.5px] w-5 origin-left bg-[#E5372B]"
          />
          <span>{children}</span>
        </span>
      ) : (
        children
      )}
    </>
  );

  if (as === 'li') {
    return (
      <li
        className={`${drawTopRule ? 'group/row relative ' : ''}${className ?? ''}`}
        style={motionStyle}
        onMouseEnter={onMouseEnter}
      >
        {content}
      </li>
    );
  }

  return (
    <div
      className={`${drawTopRule ? 'group/row relative ' : ''}${className ?? ''}`}
      style={motionStyle}
      onMouseEnter={onMouseEnter}
    >
      {content}
    </div>
  );
}
