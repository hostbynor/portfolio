import { memo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getPortfolioContent } from '../data/portfolioData';
import type { Language } from '../utils/i18n';

const EASE_SETTLE = [0.16, 1, 0.3, 1] as const;

interface BootLoaderProps {
  visible: boolean;
  progress: number;
  lang: Language;
  calm: boolean;
}

/**
 * Minimal Noir / Y2K MiniDV boot overlay shown while fonts and the WebGL stage
 * initialize, eliminating raw white-on-noir mount flashes.
 */
export const BootLoader = memo(function BootLoader({
  visible,
  progress,
  lang,
  calm,
}: BootLoaderProps) {
  const { owner, ui } = getPortfolioContent(lang);
  const copy = ui.loader;
  const pct = Math.min(100, Math.max(0, Math.round(progress * 100)));
  const clampedScale = Math.min(1, Math.max(0.04, progress));

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label={copy.statusAria}
          data-testid="boot-loader"
          data-progress={String(pct)}
          data-calm={calm ? 'true' : 'false'}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: calm ? 0.18 : 0.36, ease: EASE_SETTLE },
          }}
          className="fixed inset-0 z-[70] flex flex-col justify-between bg-[#0B0B0C] text-[#E9E7E0] select-none no-print"
        >
          {/* Subtle CRT horizontal scanline veil (disabled in calm / reduced motion) */}
          {!calm && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(233,231,224,0.45) 0 1px, transparent 1px 4px)',
              }}
            />
          )}

          {/* Top MiniDV OSD framing bar */}
          <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-[calc(env(safe-area-inset-top,0px)+14px)] font-osd-nor text-[18px] sm:text-[20px] leading-none tracking-[0.08em] text-[#A7ABA6]">
            <div className="inline-flex items-center gap-2 text-[#E9E7E0]">
              <span
                aria-hidden="true"
                className={`inline-block h-2 w-2 rounded-full bg-[#E5372B] ${
                  calm ? '' : 'nor-blink'
                }`}
              />
              <span>{copy.osdChannel}</span>
            </div>
            <span className="tabular-nums text-[#A7ABA6]/80">
              {String(pct).padStart(3, '0')}%
            </span>
          </div>

          {/* Center focal block: Y2K MiniDV reticle spinner + nor_ mark + Initializing... */}
          <div className="relative z-10 mx-auto flex w-full max-w-[340px] flex-col items-center px-6 text-center">
            <div className="mb-6 flex items-center gap-4">
              {/* Minimal Y2K camcorder reel / optical reticle spinner */}
              <svg
                viewBox="0 0 36 36"
                width="32"
                height="32"
                aria-hidden="true"
                className={`shrink-0 text-[#E9E7E0] ${calm ? '' : 'nor-spin-y2k'}`}
              >
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.22"
                  strokeWidth="1"
                />
                <path
                  d="M18 4 A14 14 0 0 1 32 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M18 32 A14 14 0 0 1 4 18"
                  fill="none"
                  stroke="#E5372B"
                  strokeWidth="1.5"
                />
                <line
                  x1="18"
                  y1="10"
                  x2="18"
                  y2="13"
                  stroke="currentColor"
                  strokeOpacity="0.6"
                  strokeWidth="1"
                />
                <line
                  x1="18"
                  y1="23"
                  x2="18"
                  y2="26"
                  stroke="currentColor"
                  strokeOpacity="0.6"
                  strokeWidth="1"
                />
                <circle cx="18" cy="18" r="2" fill="#E5372B" />
              </svg>

              <span
                className="font-serif-nor text-[34px] sm:text-[38px] font-light leading-none tracking-[-0.02em] text-[#E9E7E0]"
                aria-hidden="true"
              >
                nor
                <span
                  className={`text-[#E5372B] ${calm ? '' : 'nor-cursor-blink'}`}
                >
                  _
                </span>
              </span>
            </div>

            <p
              data-testid="boot-loader-text"
              className="font-osd-nor text-[22px] sm:text-[24px] leading-none tracking-[0.14em] text-[#E9E7E0]"
            >
              {copy.initializing}
            </p>

            {/* Hairline GPU-composited progress meter */}
            <div
              aria-hidden="true"
              className="mt-5 h-[1px] w-full max-w-[220px] bg-[#E9E7E0]/16 overflow-hidden"
            >
              <div
                className="h-full w-full origin-left bg-[#E5372B] transition-transform duration-150 ease-out will-change-transform"
                style={{ transform: `scaleX(${clampedScale.toFixed(4)})` }}
              />
            </div>

            <p className="mt-3.5 font-sans-nor text-[12px] tracking-[0.02em] text-[#A7ABA6]/75">
              {copy.subline}
            </p>
          </div>

          {/* Bottom MiniDV corner stamp */}
          <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pb-[calc(env(safe-area-inset-bottom,0px)+14px)] font-osd-nor text-[17px] sm:text-[18px] leading-none tracking-[0.08em] text-[#A7ABA6]/70">
            <span>{owner.domain.toUpperCase()}</span>
            <span>SP · 25FPS</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
