import { forwardRef, memo, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getPortfolioContent } from '../data/portfolioData';
import type { AwardItem } from '../data/portfolioData';
import type { Language } from '../utils/i18n';
import {
  AWARD_CURSOR_HEIGHT,
  AWARD_CURSOR_WIDTH,
  computeAwardCursorPosition,
  computeAwardCursorTilt,
} from '../utils/awardCursor';
import systemsContestImg from '../assets/images/award_systems_contest_1795874329435.jpg';
import hackathonFinalsImg from '../assets/images/award_hackathon_finals_1795874328345.jpg';
import scientificResearchImg from '../assets/images/award_scientific_research_1795874331830.jpg';
import iuClubWorkshopImg from '../assets/images/award_iu_club_workshop_1795874332277.jpg';
import ptitScholarshipImg from '../assets/images/award_ptit_scholarship_1795874331876.jpg';

export const AWARD_EVENT_IMAGES: Record<string, { src: string; alt: string }> = {
  'aw-1': {
    src: systemsContestImg,
    alt: 'Cuộc thi Thiết kế & Triển khai Hệ thống Thông tin Sinh viên tại PTIT',
  },
  'aw-2': {
    src: hackathonFinalsImg,
    alt: 'Hackathon Chuyển đổi số Sinh viên — 36 giờ triển khai thực tế',
  },
  'aw-3': {
    src: scientificResearchImg,
    alt: 'Nghiên cứu Khoa học Sinh viên cấp Học viện PTIT',
  },
  'aw-4': {
    src: iuClubWorkshopImg,
    alt: 'Chuỗi workshop kỹ thuật Câu lạc bộ IU tại PTIT',
  },
  'aw-5': {
    src: ptitScholarshipImg,
    alt: 'Học bổng Khuyến khích Học tập loại Giỏi tại PTIT',
  },
};

const AWARD_IMAGE_ENTRIES = Object.entries(AWARD_EVENT_IMAGES);

export interface AwardCursorPreviewHandle {
  moveTo: (clientX: number, clientY: number, snap?: boolean) => void;
}

interface AwardCursorPreviewProps {
  activeAward: AwardItem | null;
  calm: boolean;
  lang: Language;
}

/**
 * Hardware-accelerated floating Y2K MiniDV viewfinder photograph rendered via Portal.
 * Updates transform & opacity inside a self-pausing rAF loop with zero React re-renders
 * during pointer motion, and pre-decodes all milestone photos once to avoid hover jank.
 */
export const AwardCursorPreview = memo(
  forwardRef<AwardCursorPreviewHandle, AwardCursorPreviewProps>(function AwardCursorPreview(
    { activeAward, calm, lang },
    ref
  ) {
    const localizedAlts = getPortfolioContent(lang).ui.awardImagesAlt;

    // Keep the most recent award visible during the brief fade-out transition
    const [displayAward, setDisplayAward] = useState<AwardItem | null>(activeAward);
    if (activeAward && activeAward !== displayAward) {
      setDisplayAward(activeAward);
    }

    const cardRef = useRef<HTMLDivElement>(null);
    const activeRef = useRef(Boolean(activeAward));
    const calmRef = useRef(calm);
    calmRef.current = calm;

    const motionStateRef = useRef({
      targetX: -400,
      targetY: -400,
      curX: -400,
      curY: -400,
      targetTilt: 0,
      curTilt: 0,
      targetOpacity: 0,
      curOpacity: 0,
      targetScale: 0.86,
      curScale: 0.86,
      lastClientX: null as number | null,
      initialized: false,
      rafId: null as number | null,
      lastTime: 0,
      viewportW: typeof window !== 'undefined' ? window.innerWidth : 1440,
      viewportH: typeof window !== 'undefined' ? window.innerHeight : 900,
    });

    const applyTransform = () => {
      const el = cardRef.current;
      if (!el) return;
      const st = motionStateRef.current;
      const hidden = !activeRef.current && st.curOpacity < 0.004;
      if (hidden) {
        if (el.style.visibility !== 'hidden') {
          el.style.visibility = 'hidden';
          el.style.opacity = '0';
        }
        return;
      }
      if (el.style.visibility !== 'visible') {
        el.style.visibility = 'visible';
      }
      el.style.transform = `translate3d(${st.curX.toFixed(2)}px, ${st.curY.toFixed(2)}px, 0) rotate(${st.curTilt.toFixed(2)}deg) scale(${st.curScale.toFixed(4)})`;
      el.style.opacity = st.curOpacity.toFixed(4);
    };

    const startLoop = () => {
      const st = motionStateRef.current;
      if (st.rafId !== null) return;
      st.lastTime = performance.now();

      const step = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - st.lastTime) / 1000));
        st.lastTime = now;

        if (calmRef.current) {
          st.curX = st.targetX;
          st.curY = st.targetY;
          st.curTilt = 0;
          st.targetTilt = 0;
          const alphaFade = 1 - Math.exp(-32 * dt);
          st.curOpacity += (st.targetOpacity - st.curOpacity) * alphaFade;
          st.curScale += (st.targetScale - st.curScale) * alphaFade;
        } else {
          // Frame-rate independent exponential smoothing: ultra-responsive yet silky at 60/120/240Hz
          const posAlpha = 1 - Math.exp(-26 * dt);
          const tiltAlpha = 1 - Math.exp(-16 * dt);
          const tiltDecay = Math.exp(-12 * dt);
          const fadeRate = st.targetOpacity > st.curOpacity ? 22 : 26;
          const fadeAlpha = 1 - Math.exp(-fadeRate * dt);

          st.curX += (st.targetX - st.curX) * posAlpha;
          st.curY += (st.targetY - st.curY) * posAlpha;
          st.curTilt += (st.targetTilt - st.curTilt) * tiltAlpha;
          st.targetTilt *= tiltDecay;
          st.curOpacity += (st.targetOpacity - st.curOpacity) * fadeAlpha;
          st.curScale += (st.targetScale - st.curScale) * fadeAlpha;
        }

        const posSettled =
          Math.abs(st.targetX - st.curX) < 0.08 && Math.abs(st.targetY - st.curY) < 0.08;
        const tiltSettled =
          Math.abs(st.targetTilt) < 0.02 && Math.abs(st.curTilt) < 0.02;
        const fadeSettled =
          Math.abs(st.targetOpacity - st.curOpacity) < 0.003 &&
          Math.abs(st.targetScale - st.curScale) < 0.002;

        if (posSettled && tiltSettled && fadeSettled) {
          st.curX = st.targetX;
          st.curY = st.targetY;
          st.curTilt = 0;
          st.targetTilt = 0;
          st.curOpacity = st.targetOpacity;
          st.curScale = st.targetScale;
          applyTransform();
          st.rafId = null;
          return;
        }

        applyTransform();
        st.rafId = window.requestAnimationFrame(step);
      };

      st.rafId = window.requestAnimationFrame(step);
    };

    // Imperative zero-re-render pointer update called directly from pointermove/scroll handlers
    useImperativeHandle(
      ref,
      () => ({
        moveTo(clientX: number, clientY: number, snap = false) {
          const st = motionStateRef.current;
          const pos = computeAwardCursorPosition(
            clientX,
            clientY,
            AWARD_CURSOR_WIDTH,
            AWARD_CURSOR_HEIGHT,
            st.viewportW,
            st.viewportH
          );
          st.targetX = pos.x;
          st.targetY = pos.y;

          if (snap || !st.initialized || calmRef.current) {
            st.curX = pos.x;
            st.curY = pos.y;
            st.curTilt = 0;
            st.targetTilt = 0;
            st.initialized = true;
          } else if (st.lastClientX !== null) {
            const dx = clientX - st.lastClientX;
            if (Math.abs(dx) > 0.4) {
              st.targetTilt = computeAwardCursorTilt(dx);
            }
          }

          st.lastClientX = clientX;
          applyTransform();
          startLoop();
        },
      }),
      []
    );

    // Sync active visibility & scale transitions only when activeAward toggles between null / non-null
    useEffect(() => {
      const isActive = Boolean(activeAward);
      activeRef.current = isActive;
      const st = motionStateRef.current;

      if (isActive) {
        st.targetOpacity = 1;
        st.targetScale = 1;
        // Start from a crisp slight zoom-in if coming from fully hidden
        if (st.curOpacity < 0.05) {
          st.curScale = calmRef.current ? 0.96 : 0.86;
        }
      } else {
        st.targetOpacity = 0;
        st.targetScale = 0.88;
        st.targetTilt = 0;
        st.lastClientX = null;
        st.initialized = false;
      }

      applyTransform();
      startLoop();
    }, [activeAward]);

    // Keep cached viewport dimensions fresh without reading window.innerWidth on every pointer pixel
    useEffect(() => {
      const handleResize = () => {
        motionStateRef.current.viewportW = window.innerWidth;
        motionStateRef.current.viewportH = window.innerHeight;
      };
      window.addEventListener('resize', handleResize, { passive: true });
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Pre-decode all 5 milestone photos once on idle so the very first hover frame has zero decode stutter
    useEffect(() => {
      const preload = () => {
        for (const [, asset] of AWARD_IMAGE_ENTRIES) {
          const img = new Image();
          img.decoding = 'async';
          img.src = asset.src;
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {});
          }
        }
      };

      const idleId =
        typeof window.requestIdleCallback === 'function'
          ? window.requestIdleCallback(preload, { timeout: 1500 })
          : window.setTimeout(preload, 400);

      return () => {
        if (typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(idleId);
        } else {
          window.clearTimeout(idleId);
        }
      };
    }, []);

    // Cancel any active rAF on unmount
    useEffect(() => {
      return () => {
        if (motionStateRef.current.rafId !== null) {
          window.cancelAnimationFrame(motionStateRef.current.rafId);
          motionStateRef.current.rafId = null;
        }
      };
    }, []);

    if (typeof document === 'undefined') return null;

    const shownAward = activeAward ?? displayAward;
    const activeId = shownAward?.id ?? '';

    return createPortal(
      <div
        ref={cardRef}
        data-testid="award-cursor-preview"
        data-active={activeAward ? 'true' : 'false'}
        data-award-id={activeAward?.id ?? ''}
        aria-hidden="true"
        style={{
          width: AWARD_CURSOR_WIDTH,
          height: AWARD_CURSOR_HEIGHT,
          opacity: 0,
          visibility: 'hidden',
          transform: 'translate3d(-400px, -400px, 0) scale(0.86)',
          willChange: 'transform, opacity',
          contain: 'layout style paint',
        }}
        className="pointer-events-none fixed left-0 top-0 z-[55] select-none overflow-hidden border border-[#0B0B0C] bg-[#0B0B0C] shadow-[0_20px_48px_rgba(11,11,12,0.34)] no-print"
      >
        {/* Persistently mounted, pre-decoded event photos crossfade cleanly on the GPU */}
        {AWARD_IMAGE_ENTRIES.map(([id, asset]) => (
          <img
            key={id}
            src={asset.src}
            alt={localizedAlts[id] ?? asset.alt}
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-150 will-change-[opacity] ${
              activeId === id ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}

        {/* Subtle Y2K MiniDV viewfinder corners & bottom OSD label */}
        <div className="pointer-events-none absolute inset-0 border border-[#E9E7E0]/20" />
        {shownAward && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0B0C]/90 via-[#0B0B0C]/45 to-transparent px-2.5 pt-6 pb-2 flex items-center justify-between gap-2 font-osd-nor text-[15px] leading-none tracking-[0.06em] text-[#E9E7E0]">
            <span className="inline-flex items-center gap-1.5">
              <em className="inline-block h-1.5 w-1.5 rounded-full bg-[#E5372B]" />
              <span>{shownAward.year}</span>
            </span>
            <span className="truncate text-[#E9E7E0]/90">
              {shownAward.tier.toUpperCase()}
            </span>
          </div>
        )}
      </div>,
      document.body
    );
  })
);
