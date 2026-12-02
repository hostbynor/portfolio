import { AnimatePresence, motion } from 'motion/react';
import type { TactileImpulse } from '../utils/scrollTactile';

interface ScrollTactileIndicatorProps {
  impulse: TactileImpulse | null;
}

/**
 * Minimalist edge-resistance hairline that pulses softly at the top or bottom
 * viewport stop when the user pushes against a page boundary.
 */
export function ScrollTactileIndicator({ impulse }: ScrollTactileIndicatorProps) {
  const isTopBoundary = impulse?.kind === 'boundary-top';
  const isBottomBoundary = impulse?.kind === 'boundary-bottom';

  return (
    <div
      data-testid="scroll-tactile-feedback"
      data-last-kind={impulse?.kind ?? 'none'}
      data-impulse-count={impulse?.id ?? 0}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden no-print"
    >
      {/* Top physical end-stop resistance pulse */}
      <AnimatePresence>
        {isTopBoundary && impulse && (
          <motion.div
            key={`top-stop-${impulse.id}`}
            initial={{ opacity: 0, scaleX: 0.2 }}
            animate={{
              opacity: [0, 0.85, 0],
              scaleX: [0.2, 1, 0.72],
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 0.42,
              times: [0, 0.25, 1],
              ease: [0.16, 1, 0.3, 1],
            }}
            className="absolute top-0 left-0 right-0 h-[2px] origin-center bg-[#E5372B]"
          />
        )}
      </AnimatePresence>

      {/* Bottom physical end-stop resistance pulse */}
      <AnimatePresence>
        {isBottomBoundary && impulse && (
          <motion.div
            key={`bottom-stop-${impulse.id}`}
            initial={{ opacity: 0, scaleX: 0.2 }}
            animate={{
              opacity: [0, 0.9, 0],
              scaleX: [0.2, 1, 0.78],
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 0.44,
              times: [0, 0.24, 1],
              ease: [0.16, 1, 0.3, 1],
            }}
            className="absolute bottom-0 left-0 right-0 h-[3px] origin-center bg-[#E5372B]"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
