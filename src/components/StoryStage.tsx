import { memo, useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { motion, useAnimate } from 'motion/react';
import { getPortfolioContent } from '../data/portfolioData';
import type { Language } from '../utils/i18n';
import { buildVibrationKeyframes } from '../utils/scrollTactile';
import type { TactileImpulse } from '../utils/scrollTactile';
import { computeScrollTimeline, formatTimecode } from '../utils/storyMath';
import { detectStorySceneSnap } from '../utils/uiSound';
import type { PlayUiSound } from '../utils/uiSound';
import { NorStageEngine } from '../webgl/NorStageEngine';
import { StoryRevealItem, StorySceneRevealGroup } from './StorySceneReveal';

const EASE_SETTLE = [0.16, 1, 0.3, 1] as const;

interface StoryStageProps {
  lang: Language;
  calm: boolean;
  bootDone?: boolean;
  tactileImpulse: TactileImpulse | null;
  onToggleCalm: () => void;
  onJumpToArchive: (sectionId?: string) => void;
  onOpenCv: () => void;
  onPlaySound?: PlayUiSound;
  onReady?: () => void;
  onIvoryLitChange?: (lit: boolean) => void;
}

export const StoryStage = memo(function StoryStage({
  lang,
  calm,
  bootDone = true,
  tactileImpulse,
  onToggleCalm,
  onJumpToArchive,
  onOpenCv,
  onPlaySound,
  onReady,
  onIvoryLitChange,
}: StoryStageProps) {
  const content = getPortfolioContent(lang);
  const { storyScenes, ui } = content;
  const hud = ui.hud;
  const copy = ui.story;

  const storyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);
  const chapRef = useRef<HTMLSpanElement>(null);
  const gateCopyRef = useRef<HTMLDivElement>(null);
  const endCopyRef = useRef<HTMLDivElement>(null);
  const progressTrackRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const sceneRefs = useRef<(HTMLElement | null)[]>([]);
  const calmRef = useRef(calm);
  const langRef = useRef<Language>(lang);
  const onPlaySoundRef = useRef(onPlaySound);
  const onReadyRef = useRef(onReady);
  const onIvoryLitChangeRef = useRef(onIvoryLitChange);
  const lastSceneSnapRef = useRef<number | null>(null);

  const [stageImpulseScope, animateStageImpulse] = useAnimate();
  const [noGl, setNoGl] = useState(false);

  useEffect(() => {
    calmRef.current = calm;
  }, [calm]);

  useEffect(() => {
    langRef.current = lang;
    if (chapRef.current) {
      const idx = Number(stageRef.current?.dataset.scene ?? '0');
      const localized = getPortfolioContent(lang);
      const meta = localized.storyScenes[idx] ?? localized.storyScenes[0];
      chapRef.current.textContent = `${localized.ui.hud.scenePrefix} ${meta.code} · ${meta.name}`;
    }
  }, [lang]);

  useEffect(() => {
    onPlaySoundRef.current = onPlaySound;
  }, [onPlaySound]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    onIvoryLitChangeRef.current = onIvoryLitChange;
  }, [onIvoryLitChange]);

  // Subtle physical detent / boundary settling vibration inside the sticky stage (never transforms sticky ancestors)
  useEffect(() => {
    if (!tactileImpulse || calm || !stageImpulseScope.current || !storyRef.current) return;
    const storyRect = storyRef.current.getBoundingClientRect();
    if (storyRect.bottom <= 0) return;

    const kf = buildVibrationKeyframes(
      tactileImpulse.kind,
      tactileImpulse.direction,
      tactileImpulse.intensity
    );

    const originY =
      kf.originY === 'top' ? '0%' : kf.originY === 'bottom' ? '100%' : '50%';
    stageImpulseScope.current.style.transformOrigin = `50% ${originY}`;

    animateStageImpulse(
      stageImpulseScope.current,
      { y: kf.y, x: kf.x, scaleY: kf.scaleY },
      { duration: kf.duration, times: kf.times, ease: 'easeOut' }
    );
  }, [tactileImpulse, calm, stageImpulseScope, animateStageImpulse]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stageEl = stageRef.current;
    const storyEl = storyRef.current;
    if (!canvas || !stageEl || !storyEl) return;

    let engine: NorStageEngine | null = null;
    let cancelled = false;
    let fallbackScrollAttached = false;
    let lastTc = '';
    let lastPct = -1;
    let lastScaleStr = '';
    let lastInStory: boolean | null = null;
    let lastLit: boolean | null = null;
    let lastSceneStr = '';
    let lastCalmStr = '';
    let lastGateOp = '';
    let lastEndOp = '';
    let lastEndPe = '';

    const syncProgressBar = (progress: number, isLit: boolean) => {
      const pct = Math.round(progress * 100);
      const scaleStr = progress.toFixed(4);
      const storyRect = storyEl.getBoundingClientRect();
      const inStory = storyRect.bottom > 0;

      if (progressFillRef.current && scaleStr !== lastScaleStr) {
        lastScaleStr = scaleStr;
        progressFillRef.current.style.transform = `scaleX(${scaleStr})`;
      }
      if (progressTrackRef.current) {
        if (pct !== lastPct) {
          lastPct = pct;
          progressTrackRef.current.setAttribute('aria-valuenow', String(pct));
          progressTrackRef.current.dataset.progress = String(pct);
        }
        if (isLit !== lastLit) {
          lastLit = isLit;
          stageEl.dataset.lit = isLit ? 'true' : 'false';
          progressTrackRef.current.dataset.lit = isLit ? 'true' : 'false';
          onIvoryLitChangeRef.current?.(isLit);
        }
        if (inStory !== lastInStory) {
          lastInStory = inStory;
          progressTrackRef.current.style.opacity = inStory ? '1' : '0';
        }
      }
    };

    const checkAndPlaySceneSnapSfx = (nextSceneIndex: number) => {
      const prevScene = lastSceneSnapRef.current;
      lastSceneSnapRef.current = nextSceneIndex;
      const snap = detectStorySceneSnap(prevScene, nextSceneIndex);
      if (snap) {
        stageEl.dataset.lastSceneSnap = `${snap.sceneIndex}:${snap.direction > 0 ? 'up' : 'down'}:${Math.round(snap.freqHz)}`;
        onPlaySoundRef.current?.('story-scene-snap', {
          direction: snap.direction,
          sceneIndex: snap.sceneIndex,
          fromUserGesture: false,
        });
      }
    };

    let scrollRaf: number | null = null;
    const handleScrollSync = () => {
      if (scrollRaf !== null) return;
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = null;
        const sceneEls = sceneRefs.current.filter(
          (el): el is HTMLElement => el !== null
        );
        if (sceneEls.length < 2) return;
        const tops = sceneEls.map((el) => el.getBoundingClientRect().top);
        const state = computeScrollTimeline(tops, calmRef.current);
        syncProgressBar(state.storyProgress, state.isLit);
        if (!engine) {
          checkAndPlaySceneSnapSfx(state.chapterIndex);
        }
      });
    };

    const attachFallbackScroll = () => {
      if (fallbackScrollAttached) return;
      fallbackScrollAttached = true;
      window.addEventListener('scroll', handleScrollSync, { passive: true });
      handleScrollSync();
    };

    // Keep progress bar opacity synced if WebGL pauses offscreen while scrolling further down
    const handleProgressVisibility = () => {
      const inStory = storyEl.getBoundingClientRect().bottom > 0;
      if (progressTrackRef.current && inStory !== lastInStory) {
        lastInStory = inStory;
        progressTrackRef.current.style.opacity = inStory ? '1' : '0';
      }
    };
    window.addEventListener('scroll', handleProgressVisibility, { passive: true });

    let readySignaled = false;
    const notifyReady = () => {
      if (readySignaled || cancelled) return;
      readySignaled = true;
      onReadyRef.current?.();
    };

    const startEngine = () => {
      if (cancelled || engine) return;
      engine = new NorStageEngine({
        canvas,
        stageEl,
        storyEl,
        getSceneElements: () =>
          sceneRefs.current.filter((el): el is HTMLElement => el !== null),
        isStill: () => calmRef.current,
        onFrame: (state, chapterChanged) => {
          notifyReady();
          const compact = window.innerWidth < 760;
          if (tcRef.current) {
            const nextTc = formatTimecode(state.pos, compact);
            if (nextTc !== lastTc) {
              lastTc = nextTc;
              tcRef.current.textContent = nextTc;
            }
          }
          if (chapterChanged && chapRef.current) {
            const localized = getPortfolioContent(langRef.current);
            const meta =
              localized.storyScenes[state.chapterIndex] ??
              localized.storyScenes[0];
            chapRef.current.textContent = `${localized.ui.hud.scenePrefix} ${meta.code} · ${meta.name}`;
            if (!calmRef.current) {
              chapRef.current.classList.remove('nor-hud-tick');
              void chapRef.current.offsetWidth;
              chapRef.current.classList.add('nor-hud-tick');
            }
          }
          if (gateCopyRef.current) {
            const nextGateOp = state.gateCopyOpacity.toFixed(3);
            if (nextGateOp !== lastGateOp) {
              lastGateOp = nextGateOp;
              gateCopyRef.current.style.opacity = nextGateOp;
            }
          }
          if (endCopyRef.current) {
            const nextEndOp = state.endCopyOpacity.toFixed(3);
            if (nextEndOp !== lastEndOp) {
              lastEndOp = nextEndOp;
              endCopyRef.current.style.opacity = nextEndOp;
            }
            const nextEndPe = state.endCopyOpacity > 0.35 ? 'auto' : 'none';
            if (nextEndPe !== lastEndPe) {
              lastEndPe = nextEndPe;
              endCopyRef.current.style.pointerEvents = nextEndPe;
            }
          }
          if (state.isLit !== lastLit) {
            lastLit = state.isLit;
            stageEl.dataset.lit = state.isLit ? 'true' : 'false';
            if (progressTrackRef.current) {
              progressTrackRef.current.dataset.lit = state.isLit ? 'true' : 'false';
            }
            onIvoryLitChangeRef.current?.(state.isLit);
          }
          const nextSceneStr = String(state.chapterIndex);
          if (nextSceneStr !== lastSceneStr) {
            lastSceneStr = nextSceneStr;
            stageEl.dataset.scene = nextSceneStr;
          }
          const nextCalmStr = calmRef.current ? 'true' : 'false';
          if (nextCalmStr !== lastCalmStr) {
            lastCalmStr = nextCalmStr;
            stageEl.dataset.calm = nextCalmStr;
          }
          syncProgressBar(state.storyProgress, state.isLit);
          lastLit = state.isLit;
          checkAndPlaySceneSnapSfx(state.chapterIndex);
        },
        onFallback: () => {
          setNoGl(true);
          attachFallbackScroll();
          notifyReady();
        },
      });
      if (!engine.init()) {
        attachFallbackScroll();
        notifyReady();
      }
    };

    const fontLoad =
      document.fonts && typeof document.fonts.load === 'function'
        ? document.fonts.load('300 400px Newsreader', 'noir')
        : Promise.resolve();

    const fallbackTimer = window.setTimeout(startEngine, 1800);
    fontLoad.then(startEngine, startEngine);

    return () => {
      cancelled = true;
      if (scrollRaf !== null) window.cancelAnimationFrame(scrollRaf);
      if (fallbackScrollAttached) {
        window.removeEventListener('scroll', handleScrollSync);
      }
      window.removeEventListener('scroll', handleProgressVisibility);
      window.clearTimeout(fallbackTimer);
      engine?.dispose();
    };
  }, []);

  return (
    <div id="story" ref={storyRef} className="relative bg-[#0B0B0C]">
      {/* Thin minimalist REC-red StoryStage scroll progress bar at top of viewport */}
      <div
        ref={progressTrackRef}
        role="progressbar"
        aria-label={hud.progressAria}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        data-testid="story-progress-bar"
        data-progress="0"
        data-lit="false"
        className="pointer-events-none fixed top-0 left-0 right-[var(--nor-scrollbar-comp,0px)] z-50 h-[2px] bg-[#E9E7E0]/12 data-[lit=true]:bg-[#0B0B0C]/12 transition-opacity duration-300 no-print"
      >
        <div
          ref={progressFillRef}
          data-testid="story-progress-fill"
          className="h-full w-full origin-left bg-[#E5372B] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Sticky full-viewport WebGL stage */}
      <div
        id="stage"
        ref={stageRef}
        data-scene="0"
        data-lit="false"
        data-calm={calm ? 'true' : 'false'}
        className="group sticky top-0 h-[100svh] overflow-hidden -mb-[100svh] bg-[#0B0B0C] data-[lit=true]:bg-[#E9E7E0]"
      >
        <div
          ref={stageImpulseScope}
          data-testid="stage-tactile-layer"
          className="relative w-full h-full will-change-transform"
        >
          {!noGl && (
            <canvas
              id="gl"
              ref={canvasRef}
              data-testid="nor-webgl-canvas"
              role="img"
              aria-label={hud.canvasAria}
              className="block w-full h-full"
            />
          )}

          {/* MiniDV / Y2K Camcorder HUD — flips ink automatically when bloom turns ivory */}
          <div className="pointer-events-none absolute inset-0 font-osd-nor text-[20px] leading-none tracking-[0.06em] text-[#E9E7E0] group-data-[lit=true]:text-[#0B0B0C] transition-colors duration-500">
            <span className="absolute top-[18px] left-[20px] inline-flex items-center">
              <em
                aria-hidden="true"
                className={`inline-block w-[0.55em] h-[0.55em] rounded-full bg-[#E5372B] mr-[0.42em] ${
                  calm ? '' : 'nor-blink'
                }`}
              />
              <span>REC</span>
            </span>

            <span
              ref={tcRef}
              id="tc"
              className="hidden md:inline-block absolute top-[18px] left-[92px] text-[20px] tabular-nums opacity-85"
            >
              SP 00:00:00
            </span>

            <span
              ref={chapRef}
              id="chap"
              className="hidden sm:inline absolute bottom-[18px] left-[20px]"
            >
              {hud.scenePrefix} {storyScenes[0].code} · {storyScenes[0].name}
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
              className="pointer-events-auto absolute right-[20px] bottom-[12px] border border-current bg-transparent px-3 py-1.5 font-osd-nor text-[20px] leading-none tracking-[0.06em] text-current hover:bg-[#E5372B] hover:border-[#E5372B] hover:text-[#E9E7E0] group-data-[lit=true]:opacity-0 group-data-[lit=true]:pointer-events-none transition-[color,background-color,border-color,opacity] duration-200 cursor-pointer whitespace-nowrap"
            >
              {hud.noiseLabel}: {calm ? hud.noiseOff : hud.noiseOn}
            </motion.button>
          </div>
        </div>
      </div>

      {/* SCENE 00: NOIR — Centered wordmark above lower editorial intro */}
      <section
        id="s0"
        ref={(el) => {
          sceneRefs.current[0] = el;
        }}
        data-name={storyScenes[0].name}
        data-layout="center-bottom"
        className="nor-scene items-end"
      >
        <div className="nor-scene-wrap">
          <StorySceneRevealGroup
            calm={calm}
            ready={bootDone}
            mountDelayMs={160}
            direction="up"
            data-testid="story-copy-s0"
            className="pointer-events-auto mx-auto mb-[8svh] sm:mb-[9svh] flex max-w-[560px] flex-col items-center gap-3.5 text-center"
          >
            {noGl && (
              <StoryRevealItem role="eyebrow" order={0}>
                <div className="font-serif-nor text-[26vw] font-light leading-none text-[#E9E7E0]">
                  noir
                </div>
              </StoryRevealItem>
            )}
            <StoryRevealItem role="heading" order={0}>
              <h1 className="font-serif-nor text-[clamp(26px,3.2vw,42px)] font-light text-[#E9E7E0]">
                {copy.s0Title}
              </h1>
            </StoryRevealItem>
            <StoryRevealItem role="body" order={0}>
              <p className="text-sm sm:text-[15px] text-[#A7ABA6]">
                {copy.s0Sub}
              </p>
            </StoryRevealItem>
            <StoryRevealItem role="cta" order={0}>
              <div className="flex flex-wrap items-center justify-center gap-5 pt-1">
                <span className="font-osd-nor text-[20px] tracking-[0.08em] text-[#A7ABA6]">
                  {copy.s0ScrollPrompt}
                </span>
                <motion.button
                  type="button"
                  whileHover={{ y: 2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.16, ease: EASE_SETTLE }}
                  onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                  onClick={() => onJumpToArchive('projects')}
                  className="inline-flex items-center gap-1.5 border-b border-[#A7ABA6]/60 pb-0.5 font-osd-nor text-[20px] tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{copy.s0JumpProjects}</span>
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                </motion.button>
              </div>
            </StoryRevealItem>
          </StorySceneRevealGroup>
        </div>
      </section>

      {/* SCENE 01: DROP THE I — Copy Left / Visual Right */}
      <section
        id="s1"
        ref={(el) => {
          sceneRefs.current[1] = el;
        }}
        data-name={storyScenes[1].name}
        data-layout="split-left"
        className="nor-scene nor-scene-tall"
      >
        <div className="nor-scene-wrap">
          <StorySceneRevealGroup
            calm={calm}
            direction="left"
            data-testid="story-copy-s1"
            className="pointer-events-auto ml-0 md:ml-[4vw] mb-[72px] md:mb-0 grid max-w-[440px] md:max-w-[38vw] lg:max-w-[430px] gap-4 bg-[#0B0B0C]/85 md:bg-transparent p-4 md:p-0"
          >
            <StoryRevealItem role="eyebrow" order={0} showLeadingTick>
              <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#A7ABA6]">
                {copy.s1Eyebrow}
              </p>
            </StoryRevealItem>
            <StoryRevealItem role="heading" order={0}>
              <h2 className="font-serif-nor text-[clamp(34px,4.5vw,58px)] font-light text-[#E9E7E0]">
                {copy.s1Title}
              </h2>
            </StoryRevealItem>
            <StoryRevealItem role="body" order={0}>
              <p className="text-[15px] sm:text-base text-[#E9E7E0]/90 max-w-[54ch]">
                {copy.s1BodyBefore}
                <em className="font-serif-nor italic">i</em>
                {copy.s1BodyAfter}
              </p>
            </StoryRevealItem>
            <StoryRevealItem role="body" order={1}>
              <p className="text-[15px] sm:text-base text-[#A7ABA6]">{copy.s1Sub}</p>
            </StoryRevealItem>
          </StorySceneRevealGroup>
        </div>
      </section>

      {/* SCENE 02: PRESENT — Visual Left / Copy Right */}
      <section
        id="s2"
        ref={(el) => {
          sceneRefs.current[2] = el;
        }}
        data-name={storyScenes[2].name}
        data-layout="split-right"
        className="nor-scene nor-scene-tall"
      >
        <div className="nor-scene-wrap">
          <StorySceneRevealGroup
            calm={calm}
            direction="right"
            data-testid="story-copy-s2"
            className="pointer-events-auto md:ml-auto md:mr-[4vw] mb-[72px] md:mb-0 grid max-w-[440px] md:max-w-[38vw] lg:max-w-[440px] gap-4 bg-[#0B0B0C]/85 md:bg-transparent p-4 md:p-0"
          >
            <StoryRevealItem role="eyebrow" order={0} showLeadingTick>
              <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#A7ABA6]">
                {copy.s2Eyebrow}
              </p>
            </StoryRevealItem>
            <StoryRevealItem role="heading" order={0}>
              <h2 className="font-serif-nor text-[clamp(34px,4.5vw,58px)] font-light text-[#E9E7E0]">
                {copy.s2Title}
              </h2>
            </StoryRevealItem>
            <ul className="m-0 grid list-none gap-3 p-0 text-[15px]">
              {copy.s2Milestones.map((milestone, idx) => (
                <StoryRevealItem
                  key={milestone.title}
                  as="li"
                  role="item"
                  order={idx}
                  drawTopRule
                  onMouseEnter={() =>
                    onPlaySound?.('hover-card', {
                      sceneIndex: idx,
                      fromUserGesture: false,
                    })
                  }
                  className="pt-3"
                >
                  <span className="font-medium text-[#E9E7E0]">
                    {milestone.title}
                  </span>
                  <p className="mt-0.5 text-[#A7ABA6]">{milestone.detail}</p>
                </StoryRevealItem>
              ))}
            </ul>
          </StorySceneRevealGroup>
        </div>
      </section>

      {/* SCENE 03: THREE ROLES — Visual Upper-Center / Wide 3-Column Triptych Below */}
      <section
        id="s3"
        ref={(el) => {
          sceneRefs.current[3] = el;
        }}
        data-name={storyScenes[3].name}
        data-layout="center-triptych"
        className="nor-scene nor-scene-tall"
      >
        <div className="nor-scene-wrap">
          <StorySceneRevealGroup
            calm={calm}
            direction="up"
            data-testid="story-copy-s3"
            className="pointer-events-auto mx-auto mb-[72px] md:mb-[8svh] grid w-full max-w-[960px] gap-5 md:gap-7 bg-[#0B0B0C]/85 md:bg-transparent p-4 md:p-0"
          >
            <div className="grid gap-2 md:text-center md:justify-items-center">
              <StoryRevealItem role="eyebrow" order={0} showLeadingTick>
                <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#A7ABA6]">
                  {copy.s3Eyebrow}
                </p>
              </StoryRevealItem>
              <StoryRevealItem role="heading" order={0}>
                <h2 className="font-serif-nor text-[clamp(34px,4.2vw,54px)] font-light text-[#E9E7E0]">
                  {copy.s3Title}
                </h2>
              </StoryRevealItem>
            </div>
            <ul className="m-0 grid list-none grid-cols-1 md:grid-cols-3 gap-3.5 md:gap-8 p-0 text-[15px]">
              {copy.s3Pillars.map((pillar, idx) => (
                <StoryRevealItem
                  key={pillar.index}
                  as="li"
                  role="item"
                  order={idx}
                  drawTopRule
                  onMouseEnter={() =>
                    onPlaySound?.('hover-card', {
                      sceneIndex: idx,
                      fromUserGesture: false,
                    })
                  }
                  className="pt-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-medium text-[#E9E7E0]">{pillar.title}</span>
                    <span className="font-osd-nor text-[18px] tracking-[0.08em] text-[#A7ABA6]">
                      {pillar.index}
                    </span>
                  </div>
                  <p className="mt-1 text-[#A7ABA6]">{pillar.detail}</p>
                </StoryRevealItem>
              ))}
            </ul>
          </StorySceneRevealGroup>
        </div>
      </section>

      {/* SCENE 04: BEYOND THE SCREEN — Copy Left / Visual Right */}
      <section
        id="s4"
        ref={(el) => {
          sceneRefs.current[4] = el;
        }}
        data-name={storyScenes[4].name}
        data-layout="split-left"
        className="nor-scene nor-scene-tall"
      >
        <div className="nor-scene-wrap">
          <StorySceneRevealGroup
            calm={calm}
            direction="left"
            data-testid="story-copy-s4"
            className="pointer-events-auto ml-0 md:ml-[4vw] mb-[72px] md:mb-0 grid max-w-[460px] md:max-w-[38vw] lg:max-w-[440px] gap-4 bg-[#0B0B0C]/85 md:bg-transparent p-4 md:p-0"
          >
            <StoryRevealItem role="eyebrow" order={0} showLeadingTick>
              <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#A7ABA6]">
                {copy.s4Eyebrow}
              </p>
            </StoryRevealItem>
            <StoryRevealItem role="heading" order={0}>
              <h2 className="font-serif-nor text-[clamp(34px,4.5vw,58px)] font-light text-[#E9E7E0]">
                {copy.s4Title}
              </h2>
            </StoryRevealItem>
            <ul className="m-0 grid list-none gap-3 p-0 text-[15px]">
              {copy.s4Notes.map((note, idx) => (
                <StoryRevealItem
                  key={note.tag}
                  as="li"
                  role="item"
                  order={idx}
                  drawTopRule
                  onMouseEnter={() =>
                    onPlaySound?.('hover-card', {
                      sceneIndex: idx,
                      fromUserGesture: false,
                    })
                  }
                  className="pt-3"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-medium text-[#E9E7E0]">{note.title}</span>
                    <span className="font-osd-nor text-[16px] tracking-[0.06em] text-[#A7ABA6] shrink-0">
                      {note.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-[#A7ABA6]">{note.detail}</p>
                </StoryRevealItem>
              ))}
            </ul>
            <StoryRevealItem role="body" order={3}>
              <p className="text-sm text-[#A7ABA6]">{copy.s4Hint}</p>
            </StoryRevealItem>
          </StorySceneRevealGroup>
        </div>
      </section>

      {/* SCENE 05: WORKING STYLE — Full-Width Centered Horizon Wave with Top Header & Bottom Note */}
      <section
        id="s5"
        ref={(el) => {
          sceneRefs.current[5] = el;
        }}
        data-name={storyScenes[5].name}
        data-layout="horizon-split"
        className="nor-scene nor-scene-tall"
      >
        <div className="nor-scene-wrap">
          <StorySceneRevealGroup
            calm={calm}
            direction="up"
            data-testid="story-copy-s5"
            className="pointer-events-auto mx-auto mb-[72px] md:mb-0 flex w-full max-w-[680px] flex-col gap-4 md:h-[68svh] md:max-h-[580px] md:items-center md:justify-between md:text-center bg-[#0B0B0C]/85 md:bg-transparent p-4 md:p-0"
          >
            <div className="grid gap-2.5 md:justify-items-center">
              <StoryRevealItem role="eyebrow" order={0} showLeadingTick>
                <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#A7ABA6]">
                  {copy.s5Eyebrow}
                </p>
              </StoryRevealItem>
              <StoryRevealItem role="heading" order={0}>
                <h2 className="font-serif-nor text-[clamp(36px,5vw,66px)] font-light text-[#E9E7E0]">
                  {copy.s5Title}
                </h2>
              </StoryRevealItem>
            </div>
            <div className="grid gap-3 md:max-w-[540px] md:justify-items-center">
              <StoryRevealItem role="body" order={1}>
                <p className="text-[15px] sm:text-base text-[#E9E7E0]/90">
                  {copy.s5Body}
                </p>
              </StoryRevealItem>
              <StoryRevealItem role="cta" order={1}>
                <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#A7ABA6]">
                  {copy.s5NoiseFading}
                </p>
              </StoryRevealItem>
            </div>
          </StorySceneRevealGroup>
        </div>
      </section>

      {/* SCENE 06: NOR GATE — Visual Left / Copy Right (output points directly toward NOR(0,0)=1) */}
      <section
        id="s6"
        ref={(el) => {
          sceneRefs.current[6] = el;
        }}
        data-name={storyScenes[6].name}
        data-layout="split-right"
        className="nor-scene nor-scene-tall"
      >
        <div className="nor-scene-wrap">
          <StorySceneRevealGroup
            calm={calm}
            direction="right"
            containerRef={gateCopyRef}
            data-testid="story-copy-s6"
            className="pointer-events-auto md:ml-auto md:mr-[4vw] mb-[72px] md:mb-0 grid max-w-[440px] md:max-w-[38vw] lg:max-w-[430px] gap-4 bg-[#0B0B0C]/85 md:bg-transparent p-4 md:p-0 transition-opacity duration-150"
          >
            <StoryRevealItem role="eyebrow" order={0} showLeadingTick>
              <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#A7ABA6]">
                {copy.s6Eyebrow}
              </p>
            </StoryRevealItem>
            <StoryRevealItem role="heading" order={0}>
              <h2 className="font-serif-nor text-[clamp(34px,4.5vw,58px)] font-light text-[#E9E7E0]">
                {copy.s6Title}
              </h2>
            </StoryRevealItem>
            <StoryRevealItem role="body" order={0}>
              <p className="text-[15px] sm:text-base text-[#E9E7E0]/90">{copy.s6Body}</p>
            </StoryRevealItem>
            <StoryRevealItem role="body" order={1}>
              <p className="text-[15px] sm:text-base text-[#A7ABA6]">{copy.s6Sub}</p>
            </StoryRevealItem>
          </StorySceneRevealGroup>
        </div>
      </section>

      {/* SCENE 07: LIT — Bloom finale into Ivory */}
      <section
        id="s7"
        ref={(el) => {
          sceneRefs.current[7] = el;
        }}
        data-name={storyScenes[7].name}
        data-layout="center-finale"
        className={`nor-scene nor-scene-tall justify-center text-[#0B0B0C] ${
          noGl ? 'bg-[#E9E7E0]' : ''
        }`}
      >
        <div className="nor-scene-wrap flex items-center justify-center">
          <StorySceneRevealGroup
            calm={calm}
            direction="up"
            containerRef={endCopyRef}
            id="endcopy"
            data-testid="story-copy-s7"
            style={{ opacity: noGl ? 1 : 0 }}
            className="pointer-events-auto mx-auto grid w-full max-w-[640px] justify-items-center gap-5 text-center"
          >
            <StoryRevealItem role="eyebrow" order={0} showLeadingTick>
              <p className="font-osd-nor text-[20px] tracking-[0.08em] text-[#55575A]">
                {copy.s7Eyebrow}
              </p>
            </StoryRevealItem>
            <StoryRevealItem role="heading" order={0}>
              <h2 className="font-serif-nor text-[clamp(36px,5vw,64px)] font-light text-[#0B0B0C]">
                {copy.s7Title}
              </h2>
            </StoryRevealItem>
            <StoryRevealItem role="body" order={0}>
              <p className="text-base text-[#55575A] max-w-[50ch]">{copy.s7Sub}</p>
            </StoryRevealItem>
            <StoryRevealItem role="cta" order={0}>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <motion.button
                  type="button"
                  data-testid="s7-cta-projects"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.16, ease: EASE_SETTLE }}
                  onMouseEnter={() =>
                    onPlaySound?.('hover-button', {
                      sceneIndex: 0,
                      fromUserGesture: false,
                    })
                  }
                  onClick={() => onJumpToArchive('projects')}
                  className="bg-[#0B0B0C] px-6 py-3 font-osd-nor text-[20px] tracking-[0.08em] text-[#E9E7E0] hover:bg-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copy.s7CtaProjects}
                </motion.button>
                <motion.button
                  type="button"
                  data-testid="s7-cta-cv"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.16, ease: EASE_SETTLE }}
                  onMouseEnter={() =>
                    onPlaySound?.('hover-button', {
                      sceneIndex: 1,
                      fromUserGesture: false,
                    })
                  }
                  onClick={onOpenCv}
                  className="border border-[#0B0B0C] px-6 py-3 font-osd-nor text-[20px] tracking-[0.08em] text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#E9E7E0] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copy.s7CtaCv}
                </motion.button>
                <motion.button
                  type="button"
                  data-testid="s7-cta-contact"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.16, ease: EASE_SETTLE }}
                  onMouseEnter={() =>
                    onPlaySound?.('hover-button', {
                      sceneIndex: 2,
                      fromUserGesture: false,
                    })
                  }
                  onClick={() => onJumpToArchive('contact')}
                  className="border-b border-[#0B0B0C] px-2 py-2 font-osd-nor text-[20px] tracking-[0.08em] text-[#0B0B0C] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copy.s7CtaContact}
                </motion.button>
              </div>
            </StoryRevealItem>
          </StorySceneRevealGroup>
        </div>
      </section>
    </div>
  );
});
