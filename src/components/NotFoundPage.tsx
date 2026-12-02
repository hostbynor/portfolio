import { memo, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { getPortfolioContent } from '../data/portfolioData';
import type { Language } from '../utils/i18n';
import { formatMissingPath } from '../utils/routing';
import type { PlayUiSound } from '../utils/uiSound';

const EASE_SETTLE = [0.16, 1, 0.3, 1] as const;

interface SignalParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  isAccent: boolean;
}

interface NotFoundPageProps {
  lang: Language;
  calm: boolean;
  requestedPath: string;
  onToggleCalm: () => void;
  onReturnHome: (sectionId?: string) => void;
  onPlaySound?: PlayUiSound;
}

/**
 * Minimalist Noir 404 page with a subtle, dark-themed "lost in transmission"
 * carrier-wave dissolution animation on a lightweight GPU-friendly 2D canvas.
 */
export const NotFoundPage = memo(function NotFoundPage({
  lang,
  calm,
  requestedPath,
  onToggleCalm,
  onReturnHome,
  onPlaySound,
}: NotFoundPageProps) {
  const { owner, ui } = getPortfolioContent(lang);
  const hud = ui.hud;
  const copy = ui.notFound;
  const formattedPath = formatMissingPath(requestedPath, 44);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const calmRef = useRef(calm);
  calmRef.current = calm;

  // Lightweight 60fps "lost in transmission" analog carrier-wave & drifting static animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let disposed = false;

    const pointer = { x: 0.5, y: 0.5, active: false };
    const particleCount = 132;
    const particles: SignalParticle[] = [];

    const seedParticles = () => {
      particles.length = 0;
      for (let i = 0; i < particleCount; i += 1) {
        // Concentrate particles from mid-span fracture point rightward into dark static drift
        const spread = Math.pow(Math.random(), 0.72);
        const x = 0.42 + spread * 0.58;
        const ySpread = (Math.random() - 0.5) * (0.14 + spread * 0.72);
        particles.push({
          x,
          y: 0.5 + ySpread,
          vx: 0.008 + Math.random() * 0.022,
          vy: (Math.random() - 0.5) * 0.014,
          size: Math.random() < 0.78 ? 1.15 : 1.9,
          alpha: 0.14 + Math.random() * 0.52,
          phase: Math.random() * Math.PI * 2,
          isAccent: i < 7,
        });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (tSec: number, dt: number, isStatic: boolean) => {
      ctx.clearRect(0, 0, width, height);

      const midY = height * 0.5;
      const breakX = width * 0.48;

      // 1. Hairline horizon baseline across the transmission band
      ctx.strokeStyle = 'rgba(233, 231, 224, 0.10)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();

      // 2. Subtle analog scanline drift (purely ambient, < 4% luminance)
      if (!isStatic) {
        const scanY = ((tSec * 22) % (height + 40)) - 20;
        const grad = ctx.createLinearGradient(0, scanY - 18, 0, scanY + 18);
        grad.addColorStop(0, 'rgba(233, 231, 224, 0)');
        grad.addColorStop(0.5, 'rgba(233, 231, 224, 0.035)');
        grad.addColorStop(1, 'rgba(233, 231, 224, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, scanY - 18, width, 36);
      }

      // 3. Occasional subtle horizontal signal dropout pulse (every ~4.2s)
      const cycle = tSec % 4.2;
      const glitchStrength =
        !isStatic && cycle > 3.92
          ? Math.sin(((cycle - 3.92) / 0.28) * Math.PI)
          : 0;

      // 4. Incoming carrier wave from left -> weakens & fractures around breakX
      const segments = Math.max(72, Math.round(width / 8));
      const baseAmp = Math.min(26, height * 0.22);

      // Faint secondary echo trace
      ctx.strokeStyle = 'rgba(167, 171, 166, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      let startedEcho = false;
      for (let i = 0; i <= segments; i += 1) {
        const u = i / segments;
        const x = u * width;
        if (x > breakX + width * 0.12) break;
        const fade = Math.max(0, 1 - Math.max(0, (x - breakX * 0.72) / (width * 0.26)));
        const y =
          midY +
          Math.sin(u * 26 - tSec * 2.1 + 0.55) * baseAmp * 0.55 * fade +
          Math.sin(u * 61 + tSec * 3.4) * 3.5 * fade;
        if (!startedEcho) {
          ctx.moveTo(x, y);
          startedEcho = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Primary ivory carrier wave with smooth dropout gaps near fracture point
      ctx.strokeStyle = 'rgba(233, 231, 224, 0.86)';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      let penDown = false;
      for (let i = 0; i <= segments; i += 1) {
        const u = i / segments;
        const x = u * width;
        if (x > breakX + width * 0.06) break;

        // Deterministic micro-dropouts as signal approaches fracture
        const nearBreak = Math.max(0, (x - breakX * 0.78) / (breakX * 0.26));
        const dropHash = Math.sin(i * 19.3 + Math.floor(tSec * 7) * 2.7);
        const dropped = nearBreak > 0.28 && dropHash > 0.72 - nearBreak * 0.52;

        if (dropped) {
          penDown = false;
          continue;
        }

        const pointerDist = pointer.active ? Math.abs(u - pointer.x) : 1;
        const pointerInfluence =
          !isStatic && pointer.active ? Math.exp(-pointerDist * 9) * 8 : 0;

        const env =
          Math.sin(Math.min(1, u / 0.16) * (Math.PI / 2)) *
          Math.max(0.08, 1 - nearBreak * 0.78);

        const jitter =
          glitchStrength > 0
            ? Math.sin(u * 95 + tSec * 40) * glitchStrength * 5.5
            : 0;

        const y =
          midY +
          (Math.sin(u * 22 - tSec * 2.7) * baseAmp +
            Math.sin(u * 47 - tSec * 4.2) * (baseAmp * 0.24) +
            pointerInfluence * Math.sin(u * 54 + tSec * 6)) *
            env +
          jitter;

        if (!penDown) {
          ctx.moveTo(x, y);
          penDown = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // 5. REC Red carrier-loss marker right at the fracture point
      const markerPulse = isStatic ? 0.88 : 0.55 + 0.45 * Math.sin(tSec * 3.1);
      const markerY = midY + (isStatic ? 0 : Math.sin(tSec * 2.7) * 2.5);

      ctx.strokeStyle = `rgba(229, 55, 43, ${(0.22 * markerPulse).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(breakX, midY - 22);
      ctx.lineTo(breakX, midY + 22);
      ctx.stroke();

      ctx.fillStyle = `rgba(229, 55, 43, ${(0.95 * markerPulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(breakX, markerY, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // 6. Dissolved signal particles drifting rightward into the dark void
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (!isStatic) {
          p.x += p.vx * dt;
          p.y += (p.vy + Math.sin(tSec * 1.4 + p.phase) * 0.006) * dt;
          if (p.x > 1.03 || p.y < 0.04 || p.y > 0.96) {
            p.x = 0.45 + Math.random() * 0.09;
            p.y = 0.5 + (Math.random() - 0.5) * 0.24;
          }
        }

        const px = p.x * width;
        const py =
          p.y * height +
          (glitchStrength > 0 ? Math.sin(p.phase + tSec * 30) * glitchStrength * 3 : 0);

        // Fade smoothly in from breakX and dissolve toward right edge
        const entryFade = Math.min(1, Math.max(0, (p.x - 0.42) / 0.1));
        const exitFade = Math.min(1, Math.max(0, (1.0 - p.x) / 0.28));
        const flicker = isStatic ? 1 : 0.72 + 0.28 * Math.sin(tSec * 3.6 + p.phase);
        const alpha = p.alpha * entryFade * exitFade * flicker;

        if (alpha <= 0.02) continue;
        ctx.fillStyle = p.isAccent
          ? `rgba(229, 55, 43, ${(alpha * 0.85).toFixed(3)})`
          : `rgba(233, 231, 224, ${alpha.toFixed(3)})`;
        ctx.fillRect(px, py, p.size, p.size);
      }

      // 7. Brief horizontal micro-static ticks during dropout pulse
      if (glitchStrength > 0.25) {
        ctx.fillStyle = `rgba(233, 231, 224, ${(0.18 * glitchStrength).toFixed(3)})`;
        const barY = midY + Math.sin(tSec * 53) * (height * 0.24);
        ctx.fillRect(breakX + 12, barY, Math.min(110, width * 0.12), 1);
      }
    };

    resize();
    seedParticles();

    const shouldAnimate = () => !calmRef.current && !reducedMotion && !document.hidden;

    let lastNow = performance.now();
    const startNow = lastNow;

    const tick = (now: number) => {
      rafId = null;
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const elapsed = (now - startNow) / 1000;

      if (!shouldAnimate()) {
        drawFrame(elapsed, 0, true);
        return;
      }

      drawFrame(elapsed, dt, false);
      rafId = window.requestAnimationFrame(tick);
    };

    const startOrRenderStatic = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (shouldAnimate()) {
        lastNow = performance.now();
        rafId = window.requestAnimationFrame(tick);
      } else {
        drawFrame(0.8, 0, true);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      pointer.y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleResize = () => {
      resize();
      if (!shouldAnimate()) {
        drawFrame(0.8, 0, true);
      }
    };

    startOrRenderStatic();
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    document.addEventListener('visibilitychange', startOrRenderStatic);

    return () => {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', startOrRenderStatic);
    };
  }, [calm]);

  return (
    <main
      id="not-found"
      data-testid="not-found-page"
      data-calm={calm ? 'true' : 'false'}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0B0B0C] text-[#E9E7E0] px-5 sm:px-8 pt-20 pb-14"
    >
      {/* Top-left & Bottom OSD frame — mirrors StoryStage MiniDV camcorder grammar */}
      <div className="pointer-events-none fixed inset-0 z-20 font-osd-nor text-[20px] leading-none tracking-[0.06em] text-[#E9E7E0] no-print">
        <span className="absolute top-[18px] left-[20px] inline-flex items-center">
          <em
            aria-hidden="true"
            className={`inline-block w-[0.55em] h-[0.55em] rounded-full bg-[#E5372B] mr-[0.42em] ${
              calm ? '' : 'nor-blink'
            }`}
          />
          <span>{copy.osdStatus}</span>
        </span>

        <span className="hidden md:inline-block absolute top-[18px] left-[146px] text-[20px] tabular-nums text-[#A7ABA6]">
          {copy.osdChannel}
        </span>

        <span className="hidden sm:inline-flex items-center gap-2 absolute bottom-[18px] left-[20px] text-[#A7ABA6] max-w-[60vw] truncate">
          <span>{owner.domain.toUpperCase()}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#E9E7E0] truncate">{formattedPath}</span>
        </span>

        <motion.button
          id="calm"
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.16, ease: EASE_SETTLE }}
          onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
          onClick={onToggleCalm}
          aria-pressed={calm}
          className="pointer-events-auto absolute right-[20px] bottom-[12px] border border-current bg-[#0B0B0C] px-3 py-1.5 font-osd-nor text-[20px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:bg-[#E5372B] hover:border-[#E5372B] transition-colors duration-200 cursor-pointer whitespace-nowrap"
        >
          {hud.noiseLabel}: {calm ? hud.noiseOff : hud.noiseOn}
        </motion.button>
      </div>

      {/* Main Centered Editorial Transmission Composition */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-[1040px] flex-col gap-6 sm:gap-8 py-6">
        {/* Top half: Eyebrow + Monumental Editorial 404 */}
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_SETTLE }}
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-4"
        >
          <div className="space-y-2">
            <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#A7ABA6]">
              {copy.eyebrow}
            </p>
            <h1
              data-testid="not-found-code"
              className="font-serif-nor text-[clamp(84px,13vw,164px)] font-light leading-[0.88] tracking-[-0.03em] text-[#E9E7E0] tabular-nums select-none"
            >
              404
              <span
                aria-hidden="true"
                className={`ml-1 inline-block text-[#E5372B] ${calm ? '' : 'nor-cursor-blink'}`}
              >
                _
              </span>
            </h1>
          </div>

          <p className="font-osd-nor text-[19px] tracking-[0.05em] text-[#A7ABA6] md:text-right max-w-[42ch] truncate">
            {formattedPath}
          </p>
        </motion.header>

        {/* Center Horizon: Subtle "Lost in Transmission" Signal Dissolution Canvas */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EASE_SETTLE }}
          className="relative w-full h-[128px] sm:h-[164px] border-y border-[#E9E7E0]/14"
        >
          <canvas
            ref={canvasRef}
            data-testid="lost-transmission-canvas"
            role="img"
            aria-label={copy.canvasAria}
            className="block h-full w-full"
          />
        </motion.div>

        {/* Bottom half: Grounded explanation & clear recovery actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.14, ease: EASE_SETTLE }}
          className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start pt-1"
        >
          <div className="md:col-span-7 space-y-3">
            <h2 className="font-serif-nor text-[clamp(28px,3.6vw,44px)] font-light text-[#E9E7E0]">
              {copy.title}
            </h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-[#A7ABA6] max-w-[54ch]">
              {copy.bodyBefore}
              <span className="font-osd-nor text-[20px] tracking-[0.04em] text-[#E9E7E0]">
                {formattedPath}
              </span>
              {copy.bodyAfter}
            </p>
          </div>

          <div className="md:col-span-5 flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-4 pt-1">
            <motion.button
              type="button"
              data-testid="not-found-home-btn"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.16, ease: EASE_SETTLE }}
              onMouseEnter={() =>
                onPlaySound?.('hover-button', { sceneIndex: 0, fromUserGesture: false })
              }
              onClick={() => onReturnHome()}
              className="inline-flex items-center gap-2 bg-[#E9E7E0] px-6 py-3 font-osd-nor text-[20px] leading-none tracking-[0.08em] text-[#0B0B0C] hover:bg-[#E5372B] hover:text-[#E9E7E0] transition-colors duration-200 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{copy.ctaHome}</span>
            </motion.button>

            <div className="flex flex-wrap items-center gap-5 pt-1">
              <button
                type="button"
                data-testid="not-found-projects-btn"
                onMouseEnter={() =>
                  onPlaySound?.('hover-button', { sceneIndex: 1, fromUserGesture: false })
                }
                onClick={() => onReturnHome('projects')}
                className="inline-flex items-center gap-1 border-b border-[#A7ABA6]/55 pb-0.5 font-osd-nor text-[19px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{copy.ctaProjects}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                data-testid="not-found-contact-btn"
                onMouseEnter={() =>
                  onPlaySound?.('hover-button', { sceneIndex: 2, fromUserGesture: false })
                }
                onClick={() => onReturnHome('contact')}
                className="inline-flex items-center gap-1 border-b border-[#A7ABA6]/55 pb-0.5 font-osd-nor text-[19px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{copy.ctaContact}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
});
