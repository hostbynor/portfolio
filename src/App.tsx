/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUp, ChevronDown, Languages, Music, Volume2, VolumeX } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { getPortfolioContent } from './data/portfolioData';
import type { ProjectItem } from './data/portfolioData';
import { computeBackToTopDockGeometry } from './utils/storyMath';
import type { BackToTopMode } from './utils/storyMath';
import { computeScrollLockCompensation } from './utils/scrollLock';
import { useScrollInertia } from './hooks/useScrollInertia';
import { useScrollTactile } from './hooks/useScrollTactile';
import {
  AmbientBgmEngine,
  BGM_DEFAULT_VOLUME,
  clampBgmVolume,
  resolveBgmToggleAction,
} from './utils/ambientBgm';
import {
  LANGUAGE_STORAGE_KEY,
  getDocumentTitle,
  resolveInitialLanguage,
  toggleLanguage,
} from './utils/i18n';
import type { Language } from './utils/i18n';
import {
  DEFAULT_SFX_VOLUME,
  UiSoundEngine,
  clampSfxVolume,
  resolveSoundToggleAction,
} from './utils/uiSound';
import type { PlayUiSound } from './utils/uiSound';
import { resolveAppRoute } from './utils/routing';
import type { AppRoute } from './utils/routing';
import {
  computeBootProgress,
  resolveBootLoaderOptions,
} from './utils/bootLoader';
import {
  animateRecordingFavicon,
  isAudioPlaybackActive,
} from './utils/faviconRec';
import type { FaviconRecAnimator } from './utils/faviconRec';
import type { CredentialKindFilter } from './utils/credentials';
import { ArchiveSection } from './components/ArchiveSection';
import { BootLoader } from './components/BootLoader';
import { CredentialsVaultModal } from './components/CredentialsVaultModal';
import { CvPreviewModal } from './components/CvPreviewModal';
import { NavigationMenu } from './components/NavigationMenu';
import type { MenuTabId } from './components/NavigationMenu';
import { NotFoundPage } from './components/NotFoundPage';
import { ProjectModal } from './components/ProjectModal';
import { ScrollTactileIndicator } from './components/ScrollTactileIndicator';
import { StoryStage } from './components/StoryStage';

const SOUND_STORAGE_KEY = 'nor-ui-sfx-muted';
const SFX_VOLUME_STORAGE_KEY = 'nor-sfx-volume';
const BGM_ENABLED_STORAGE_KEY = 'nor-bgm-enabled';
const BGM_VOLUME_STORAGE_KEY = 'nor-bgm-volume';

function getInitialCalmMode(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('calm') === '1') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getInitialSoundMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SOUND_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function getInitialSfxVolume(): number {
  if (typeof window === 'undefined') return DEFAULT_SFX_VOLUME;
  try {
    const raw = window.localStorage.getItem(SFX_VOLUME_STORAGE_KEY);
    return raw === null ? DEFAULT_SFX_VOLUME : clampSfxVolume(Number(raw));
  } catch {
    return DEFAULT_SFX_VOLUME;
  }
}

function getInitialBgmEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const stored = window.localStorage.getItem(BGM_ENABLED_STORAGE_KEY);
    return stored === null ? true : stored === '1';
  } catch {
    return true;
  }
}

function getInitialBgmVolume(): number {
  if (typeof window === 'undefined') return BGM_DEFAULT_VOLUME;
  try {
    const raw = window.localStorage.getItem(BGM_VOLUME_STORAGE_KEY);
    return raw === null ? BGM_DEFAULT_VOLUME : clampBgmVolume(Number(raw));
  } catch {
    return BGM_DEFAULT_VOLUME;
  }
}

function getInitialLang(): Language {
  if (typeof window === 'undefined') return 'vi';
  const params = new URLSearchParams(window.location.search);
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  } catch {
    stored = null;
  }
  return resolveInitialLanguage(stored, params.get('lang'));
}

function getInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return { kind: 'home' };
  return resolveAppRoute(window.location.pathname, window.location.search);
}

type PendingScrollTarget =
  | { type: 'top' }
  | { type: 'archive'; sectionId: string }
  | { type: 'scene'; sceneId: string; isFinalScene: boolean };

const EASE_SETTLE = [0.16, 1, 0.3, 1] as const;

export default function App() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const [lang, setLang] = useState<Language>(getInitialLang);
  const [calm, setCalm] = useState<boolean>(getInitialCalmMode);
  const [soundMuted, setSoundMuted] = useState<boolean>(getInitialSoundMuted);
  const [sfxVolume, setSfxVolume] = useState<number>(getInitialSfxVolume);
  const [mixerOpen, setMixerOpen] = useState(false);
  const [audioNeedsGesture, setAudioNeedsGesture] = useState(false);
  const [bgmEnabled, setBgmEnabled] = useState<boolean>(getInitialBgmEnabled);
  const [bgmNeedsGesture, setBgmNeedsGesture] = useState(false);
  const [bgmPlaying, setBgmPlaying] = useState(false);
  const [customTrackPlaying, setCustomTrackPlaying] = useState(false);
  const [bgmVolume, setBgmVolume] = useState<number>(getInitialBgmVolume);
  const [customTrackName, setCustomTrackName] = useState<string | null>(null);
  const [bootSfxStatus, setBootSfxStatus] = useState<
    'idle' | 'played' | 'deferred' | 'skipped'
  >('idle');
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuTab, setMenuTab] = useState<MenuTabId>('projects');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [cvOpen, setCvOpen] = useState(false);
  const [vaultState, setVaultState] = useState<{
    open: boolean;
    itemId: string | null;
    kind: CredentialKindFilter;
  }>({ open: false, itemId: null, kind: 'all' });
  const [storyIsLit, setStoryIsLit] = useState(false);
  const [backToTopMode, setBackToTopMode] = useState<BackToTopMode>('hidden');
  const storyIsLitRef = useRef(false);
  const backToTopPosRef = useRef<HTMLDivElement>(null);
  const backToTopBtnRef = useRef<HTMLButtonElement>(null);
  const backToTopDarkCoatRef = useRef<HTMLSpanElement>(null);
  const anyOverlayOpenRef = useRef(false);
  const bootVisibleRef = useRef(false);

  const bootOptionsRef = useRef(
    typeof window === 'undefined'
      ? resolveBootLoaderOptions('', false)
      : resolveBootLoaderOptions(window.location.search, getInitialCalmMode())
  );
  const [bootVisible, setBootVisible] = useState<boolean>(
    () => !bootOptionsRef.current.skip
  );
  const [bootProgress, setBootProgress] = useState<number>(() =>
    bootOptionsRef.current.skip ? 1 : 0.14
  );
  const stageReadyRef = useRef<boolean>(
    bootOptionsRef.current.skip || route.kind === 'not-found'
  );
  const handleStageReady = useCallback(() => {
    stageReadyRef.current = true;
  }, []);

  const mixerContainerRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef(route);
  routeRef.current = route;
  const pendingScrollTargetRef = useRef<PendingScrollTarget | null>(null);

  const content = getPortfolioContent(lang);
  const hud = content.ui.hud;
  const selectedProject =
    selectedProjectId
      ? content.projects.find((p) => p.id === selectedProjectId) ?? null
      : null;

  const audioNeedsGestureRef = useRef(audioNeedsGesture);
  audioNeedsGestureRef.current = audioNeedsGesture;
  const bgmEnabledRef = useRef(bgmEnabled);
  bgmEnabledRef.current = bgmEnabled;
  const bgmNeedsGestureRef = useRef(bgmNeedsGesture);
  bgmNeedsGestureRef.current = bgmNeedsGesture;
  const bgmVolumeRef = useRef(bgmVolume);
  bgmVolumeRef.current = bgmVolume;
  const bootTriggeredRef = useRef(false);

  const customAudioRef = useRef<HTMLAudioElement | null>(null);
  const customTrackUrlRef = useRef<string | null>(null);
  const faviconAnimatorRef = useRef<FaviconRecAnimator | null>(null);

  const soundEngineRef = useRef<UiSoundEngine | null>(null);
  if (!soundEngineRef.current) {
    soundEngineRef.current = new UiSoundEngine({
      initialMuted: soundMuted,
      initialVolume: sfxVolume,
      onAutoplayBlocked: () => {
        setAudioNeedsGesture(true);
      },
      onUnlocked: () => {
        setAudioNeedsGesture(false);
      },
      onBootPlayed: () => {
        setBootSfxStatus('played');
      },
    });
  }

  const bgmEngineRef = useRef<AmbientBgmEngine | null>(null);
  if (!bgmEngineRef.current) {
    bgmEngineRef.current = new AmbientBgmEngine({
      initialEnabled: bgmEnabled,
      initialVolume: bgmVolume,
      onAutoplayBlocked: () => {
        setBgmNeedsGesture(true);
        setBgmPlaying(false);
      },
      onStarted: () => {
        setBgmNeedsGesture(false);
        setBgmPlaying(true);
      },
      onStopped: () => {
        setBgmNeedsGesture(false);
        setBgmPlaying(false);
      },
    });
  }

  const anyOverlayOpen =
    menuOpen || Boolean(selectedProject) || cvOpen || vaultState.open;
  anyOverlayOpenRef.current = anyOverlayOpen;
  bootVisibleRef.current = bootVisible;

  const scrollEnhancementsEnabled =
    !calm && !anyOverlayOpen && !bootVisible && route.kind === 'home';

  useScrollInertia({
    enabled: scrollEnhancementsEnabled,
  });

  const { impulse: tactileImpulse } = useScrollTactile({
    enabled: scrollEnhancementsEnabled,
    snapSelector: '#story section[data-name], #archive section[id]',
  });

  // Drive smooth Y2K boot overlay progress until fonts/WebGL stage settle (or safety timeout)
  useEffect(() => {
    if (!bootVisible) return;
    const opts = bootOptionsRef.current;

    if (opts.holdPreview) {
      setBootProgress(0.64);
      return;
    }

    const startTime = performance.now();
    let rafId: number | null = null;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      const elapsed = performance.now() - startTime;
      const snapshot = computeBootProgress(
        elapsed,
        stageReadyRef.current,
        opts.minDisplayMs,
        opts.maxDisplayMs
      );
      setBootProgress(snapshot.progress);
      if (snapshot.canDismiss) {
        setBootVisible(false);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [bootVisible]);

  // Animate the Noir 'n_' favicon REC indicator during active audio playback
  useEffect(() => {
    const animator = animateRecordingFavicon({
      reducedMotion: calmRef.current,
    });
    faviconAnimatorRef.current = animator;
    return () => {
      animator.stop();
      animator.dispose();
      faviconAnimatorRef.current = null;
    };
  }, []);

  useEffect(() => {
    const animator = faviconAnimatorRef.current;
    if (!animator) return;
    animator.setReducedMotion(calm);
    animator.setRecording(
      isAudioPlaybackActive({ bgmPlaying, customTrackPlaying })
    );
  }, [bgmPlaying, customTrackPlaying, calm]);

  // Sync browser Back/Forward navigation with client-side route state
  useEffect(() => {
    const handlePopState = () => {
      setRoute(resolveAppRoute(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Scroll smoothly once home mounts after returning from the 404 route
  useEffect(() => {
    if (route.kind !== 'home') return;
    const target = pendingScrollTargetRef.current;
    if (!target) return;
    pendingScrollTargetRef.current = null;

    const rafId = window.requestAnimationFrame(() => {
      if (target.type === 'top') {
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      if (target.type === 'archive') {
        const el = document.getElementById(target.sectionId);
        if (!el) return;
        const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 64);
        window.scrollTo({ top: y, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(target.sceneId);
      if (!el) return;
      const y =
        el.getBoundingClientRect().top +
        window.scrollY +
        (target.isFinalScene ? Math.max(0, el.offsetHeight - window.innerHeight) : 0);
      window.scrollTo({ top: y, behavior: 'smooth' });
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [route.kind]);

  // Sync document lang, title, and localStorage whenever active language or route changes
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      route.kind === 'not-found'
        ? getPortfolioContent(lang).ui.notFound.documentTitle
        : getDocumentTitle(lang);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [lang, route.kind]);

  // Sync mute state & SFX master volume into the Web Audio engine and persist preferences
  useEffect(() => {
    soundEngineRef.current?.setMuted(soundMuted);
    if (soundMuted) {
      setAudioNeedsGesture(false);
    }
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, soundMuted ? '1' : '0');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [soundMuted]);

  useEffect(() => {
    soundEngineRef.current?.setVolume(sfxVolume);
    try {
      window.localStorage.setItem(SFX_VOLUME_STORAGE_KEY, sfxVolume.toFixed(2));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [sfxVolume]);

  // Close quick HUD audio mixer on outside click, Escape, or whenever an overlay opens
  useEffect(() => {
    if (anyOverlayOpen && mixerOpen) {
      setMixerOpen(false);
    }
  }, [anyOverlayOpen, mixerOpen]);

  useEffect(() => {
    if (!mixerOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        mixerContainerRef.current &&
        !mixerContainerRef.current.contains(e.target as Node)
      ) {
        setMixerOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMixerOpen(false);
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mixerOpen]);

  // Persist BGM preferences and keep active audio volume in sync
  useEffect(() => {
    try {
      window.localStorage.setItem(BGM_ENABLED_STORAGE_KEY, bgmEnabled ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
    if (!bgmEnabled) {
      setBgmNeedsGesture(false);
    }
  }, [bgmEnabled]);

  useEffect(() => {
    bgmEngineRef.current?.setVolume(bgmVolume);
    if (customAudioRef.current) {
      customAudioRef.current.volume = clampBgmVolume(bgmVolume);
    }
    try {
      window.localStorage.setItem(BGM_VOLUME_STORAGE_KEY, bgmVolume.toFixed(2));
    } catch {
      // Ignore storage errors
    }
  }, [bgmVolume]);

  // Eagerly unlock SFX & BGM AudioContexts whenever browser allows it, and keep capture-phase
  // gesture listeners active until both enabled audio engines are genuinely running.
  useEffect(() => {
    if (soundMuted && !bgmEnabled) return;
    const sfxEngine = soundEngineRef.current;
    const bgmEngine = bgmEngineRef.current;
    if (!sfxEngine || !bgmEngine) return;

    const isAllReady = () => {
      const sfxReady = soundMuted || sfxEngine.isUnlocked();
      const bgmReady =
        !bgmEnabled ||
        (customAudioRef.current
          ? !customAudioRef.current.paused
          : bgmEngine.isPlaying());
      return sfxReady && bgmReady;
    };

    const startBgmIfNeeded = (fromGesture: boolean) => {
      if (!bgmEnabledRef.current) return;
      if (customAudioRef.current) {
        if (customAudioRef.current.paused) {
          void customAudioRef.current
            .play()
            .then(() => {
              setBgmNeedsGesture(false);
            })
            .catch(() => {
              setBgmNeedsGesture(true);
            });
        }
        return;
      }
      if (!bgmEngine.isPlaying()) {
        bgmEngine.start(fromGesture);
      }
    };

    const cleanup = () => {
      document.removeEventListener('pointerdown', handleGestureUnlock, true);
      document.removeEventListener('pointerup', handleGestureUnlock, true);
      document.removeEventListener('mousedown', handleGestureUnlock, true);
      document.removeEventListener('mouseup', handleGestureUnlock, true);
      document.removeEventListener('touchstart', handleGestureUnlock, true);
      document.removeEventListener('touchend', handleGestureUnlock, true);
      document.removeEventListener('keydown', handleGestureUnlock, true);
      document.removeEventListener('click', handleGestureUnlock, true);
      window.removeEventListener('wheel', handlePassiveUnlock);
      window.removeEventListener('pageshow', handlePassiveUnlock);
      document.removeEventListener('visibilitychange', handlePassiveUnlock);
    };

    const scheduleReadyCheck = () => {
      if (isAllReady()) {
        cleanup();
        return;
      }
      window.setTimeout(() => {
        if (isAllReady()) {
          cleanup();
        }
      }, 160);
    };

    const handleGestureUnlock = (e: Event) => {
      // Let #sound-toggle and #bgm-toggle handle their own clicks cleanly
      if (
        e.target instanceof Element &&
        (e.target.closest('#sound-toggle') || e.target.closest('#bgm-toggle'))
      ) {
        return;
      }
      if (!soundMuted) {
        sfxEngine.unlock();
        if (!sfxEngine.hasPlayedBoot()) {
          if (sfxEngine.playBootOnce(true)) {
            setBootSfxStatus('played');
          }
        }
        if (sfxEngine.isUnlocked()) {
          setAudioNeedsGesture(false);
        }
      }
      startBgmIfNeeded(true);
      scheduleReadyCheck();
    };

    const handlePassiveUnlock = () => {
      if (document.visibilityState === 'hidden') return;
      if (!soundMuted && sfxEngine.tryAutoUnlock(false)) {
        setAudioNeedsGesture(false);
      }
      startBgmIfNeeded(false);
      if (isAllReady()) {
        cleanup();
      }
    };

    if (!soundMuted && sfxEngine.tryAutoUnlock(false)) {
      setAudioNeedsGesture(false);
    }
    startBgmIfNeeded(false);
    if (isAllReady()) {
      return;
    }

    document.addEventListener('pointerdown', handleGestureUnlock, { passive: true, capture: true });
    document.addEventListener('pointerup', handleGestureUnlock, { passive: true, capture: true });
    document.addEventListener('mousedown', handleGestureUnlock, { passive: true, capture: true });
    document.addEventListener('mouseup', handleGestureUnlock, { passive: true, capture: true });
    document.addEventListener('touchstart', handleGestureUnlock, { passive: true, capture: true });
    document.addEventListener('touchend', handleGestureUnlock, { passive: true, capture: true });
    document.addEventListener('keydown', handleGestureUnlock, { passive: true, capture: true });
    document.addEventListener('click', handleGestureUnlock, { passive: true, capture: true });
    window.addEventListener('wheel', handlePassiveUnlock, { passive: true });
    window.addEventListener('pageshow', handlePassiveUnlock, { passive: true });
    document.addEventListener('visibilitychange', handlePassiveUnlock, { passive: true });

    return cleanup;
  }, [soundMuted, bgmEnabled]);

  // Trigger brief low-frequency Y2K boot sound exactly once after initial mount finishes
  useEffect(() => {
    if (bootTriggeredRef.current) return;
    const engine = soundEngineRef.current;
    if (!engine) return;

    const rafId = window.requestAnimationFrame(() => {
      if (bootTriggeredRef.current) return;
      bootTriggeredRef.current = true;

      if (soundMutedRef.current) {
        engine.markBootConsumed();
        setBootSfxStatus('skipped');
        return;
      }

      if (engine.playBootOnce(false)) {
        setBootSfxStatus('played');
      } else {
        setBootSfxStatus('deferred');
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Clean up AudioContexts and any custom audio URL on unmount
  useEffect(() => {
    return () => {
      soundEngineRef.current?.dispose();
      bgmEngineRef.current?.dispose();
      if (customAudioRef.current) {
        customAudioRef.current.pause();
        customAudioRef.current.src = '';
        customAudioRef.current = null;
      }
      if (customTrackUrlRef.current) {
        URL.revokeObjectURL(customTrackUrlRef.current);
        customTrackUrlRef.current = null;
      }
    };
  }, []);

  // Trigger subtle synthesized scroll SFX for archive snaps & page boundaries
  // (StoryStage plays its own 7 bespoke 3D shape morph SFX so they never clash)
  useEffect(() => {
    if (!tactileImpulse || soundMuted) return;
    if (tactileImpulse.kind === 'snap' && tactileImpulse.zone === 'story') {
      return;
    }
    const event =
      tactileImpulse.kind === 'snap' ? 'scroll-snap' : 'scroll-boundary';
    soundEngineRef.current?.play(event, {
      direction: tactileImpulse.direction,
      fromUserGesture: false,
    });
  }, [tactileImpulse, soundMuted]);

  // Centralized zero-shift scroll lock: preserves scrollbar gutter and applies exact fallback padding if a browser collapses it
  useLayoutEffect(() => {
    if (!anyOverlayOpen) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    const prevPaddingRight = root.style.paddingRight;
    const prevComp = root.style.getPropertyValue('--nor-scrollbar-comp');

    const beforeClientWidth = root.clientWidth;
    const innerWidth = window.innerWidth;
    root.style.overflow = 'hidden';
    const afterClientWidth = root.clientWidth;

    const { needsCompensation, compensationPx } = computeScrollLockCompensation(
      beforeClientWidth,
      afterClientWidth,
      innerWidth
    );

    if (needsCompensation) {
      root.style.paddingRight = `${compensationPx}px`;
      root.style.setProperty('--nor-scrollbar-comp', `${compensationPx}px`);
    } else {
      root.style.setProperty('--nor-scrollbar-comp', '0px');
    }

    return () => {
      root.style.overflow = prevOverflow;
      root.style.paddingRight = prevPaddingRight;
      if (prevComp) {
        root.style.setProperty('--nor-scrollbar-comp', prevComp);
      } else {
        root.style.removeProperty('--nor-scrollbar-comp');
      }
    };
  }, [anyOverlayOpen]);

  const syncBackToTop = useCallback(() => {
    const posEl = backToTopPosRef.current;
    const btnEl = backToTopBtnRef.current;
    const darkCoatEl = backToTopDarkCoatRef.current;
    const footerSlotEl = document.getElementById(
      'footer-back-to-top-slot'
    ) as HTMLButtonElement | null;
    const archiveEl =
      document.getElementById('projects') ?? document.querySelector('main');

    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight = window.innerHeight;
    const edgeInset = viewportWidth >= 640 ? 20 : 12;
    const bottomInset = 16;

    const gliderWidth = btnEl ? btnEl.offsetWidth : 140;
    const gliderHeight = btnEl ? btnEl.offsetHeight : 36;
    const archiveTop = archiveEl
      ? archiveEl.getBoundingClientRect().top
      : Number.POSITIVE_INFINITY;
    const rawRect = footerSlotEl ? footerSlotEl.getBoundingClientRect() : null;
    const footerSlotRect = rawRect
      ? {
          left: rawRect.left,
          top: rawRect.top,
          width: rawRect.width,
          height: rawRect.height,
        }
      : null;

    const geo = computeBackToTopDockGeometry({
      isHomeRoute: routeRef.current.kind === 'home',
      storyIsLit: storyIsLitRef.current,
      archiveTop,
      footerSlotRect,
      viewportWidth,
      viewportHeight,
      gliderWidth,
      gliderHeight,
      edgeInset,
      bottomInset,
      dockRange: 180,
    });

    const suppressed = anyOverlayOpenRef.current || bootVisibleRef.current;
    const isGliderActive =
      (geo.mode === 'floating' || geo.mode === 'docking') && !suppressed;
    const isDocked = geo.mode === 'docked';

    if (posEl) {
      const tx = Math.round((geo.centerX - gliderWidth / 2) * 2) / 2;
      const ty = Math.round((geo.centerY - gliderHeight / 2) * 2) / 2;
      posEl.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      posEl.style.visibility = isDocked ? 'hidden' : 'visible';
      posEl.style.pointerEvents = isGliderActive ? 'auto' : 'none';
      posEl.dataset.dockProgress = geo.dockProgress.toFixed(3);
    }

    if (btnEl) {
      const coatStrength = 1 - geo.dockProgress;
      btnEl.style.borderColor = `rgba(11, 11, 12, ${coatStrength.toFixed(3)})`;
      btnEl.style.boxShadow =
        coatStrength > 0.01
          ? `0 8px 24px rgba(11, 11, 12, ${(0.2 * coatStrength).toFixed(3)})`
          : 'none';
      btnEl.style.backgroundColor = `rgba(233, 231, 224, ${coatStrength.toFixed(3)})`;
    }

    if (darkCoatEl) {
      const clipBottomPct = (geo.dockProgress * 100).toFixed(2);
      darkCoatEl.style.clipPath = `inset(0% 0% ${clipBottomPct}% 0%)`;
    }

    if (footerSlotEl) {
      footerSlotEl.style.visibility = isDocked ? 'visible' : 'hidden';
      footerSlotEl.style.pointerEvents = isDocked ? 'auto' : 'none';
      footerSlotEl.tabIndex = isDocked ? 0 : -1;
      footerSlotEl.setAttribute('aria-hidden', isDocked ? 'false' : 'true');
      footerSlotEl.dataset.docked = isDocked ? 'true' : 'false';
    }

    setBackToTopMode((prev) => (prev === geo.mode ? prev : geo.mode));
  }, []);

  const handleStoryIvoryLitChange = useCallback(
    (lit: boolean) => {
      storyIsLitRef.current = lit;
      setStoryIsLit((prev) => (prev === lit ? prev : lit));
      syncBackToTop();
    },
    [syncBackToTop]
  );

  // Sync scroll-coupled back-to-top glider synchronously with scroll for zero lag or handoff flicker
  useLayoutEffect(() => {
    if (route.kind !== 'home') {
      storyIsLitRef.current = false;
      setStoryIsLit(false);
      setBackToTopMode('hidden');
      if (backToTopPosRef.current) {
        backToTopPosRef.current.style.visibility = 'hidden';
        backToTopPosRef.current.style.pointerEvents = 'none';
      }
      return;
    }

    syncBackToTop();
    const rafId = window.requestAnimationFrame(syncBackToTop);
    window.addEventListener('scroll', syncBackToTop, { passive: true });
    window.addEventListener('resize', syncBackToTop, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', syncBackToTop);
      window.removeEventListener('resize', syncBackToTop);
    };
  }, [route.kind, storyIsLit, anyOverlayOpen, bootVisible, lang, syncBackToTop]);

  // Support ?autostart=1 to jump directly to the Ivory Archive when requested
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const target = document.getElementById('projects');
      if (target) {
        target.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
      }
    }
  }, []);

  const soundMutedRef = useRef(soundMuted);
  soundMutedRef.current = soundMuted;
  const menuOpenRef = useRef(menuOpen);
  menuOpenRef.current = menuOpen;

  // Keyboard shortcut: press "m" when not typing in an input to toggle menu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key.toLowerCase() === 'm' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (!selectedProject && !cvOpen) {
          const nextOpen = !menuOpenRef.current;
          setMenuOpen(nextOpen);
          soundEngineRef.current?.play(nextOpen ? 'menu-open' : 'menu-close', {
            fromUserGesture: true,
          });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject, cvOpen]);

  const playSound: PlayUiSound = useCallback((event, options) => {
    soundEngineRef.current?.play(event, {
      fromUserGesture: true,
      ...options,
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    const engine = soundEngineRef.current;
    const action = resolveSoundToggleAction(
      soundMutedRef.current,
      audioNeedsGestureRef.current
    );

    if (action === 'unlock') {
      setAudioNeedsGesture(false);
      if (engine) {
        engine.setMuted(false);
        engine.unlock();
        engine.markBootConsumed();
        setBootSfxStatus((prev) => (prev === 'deferred' ? 'skipped' : prev));
        engine.play('sound-on', { fromUserGesture: true });
      }
      return;
    }

    if (action === 'unmute') {
      setSoundMuted(false);
      setAudioNeedsGesture(false);
      if (engine) {
        engine.setMuted(false);
        engine.unlock();
        engine.markBootConsumed();
        engine.play('sound-on', { fromUserGesture: true });
      }
      return;
    }

    setSoundMuted(true);
    setAudioNeedsGesture(false);
    engine?.markBootConsumed();
    engine?.setMuted(true);
  }, []);

  const handleToggleBgm = useCallback(() => {
    const bgmEngine = bgmEngineRef.current;
    const action = resolveBgmToggleAction(
      bgmEnabledRef.current,
      bgmNeedsGestureRef.current
    );

    if (action === 'play' || action === 'unlock') {
      setBgmEnabled(true);
      setBgmNeedsGesture(false);
      if (customAudioRef.current) {
        customAudioRef.current.volume = clampBgmVolume(bgmVolumeRef.current);
        void customAudioRef.current.play().catch(() => {
          setBgmNeedsGesture(true);
        });
      } else {
        bgmEngine?.start(true);
      }
      playSound('toggle-switch', { direction: 1, fromUserGesture: true });
      return;
    }

    setBgmEnabled(false);
    setBgmNeedsGesture(false);
    setBgmPlaying(false);
    setCustomTrackPlaying(false);
    bgmEngine?.pause();
    if (customAudioRef.current) {
      customAudioRef.current.pause();
    }
    playSound('toggle-switch', { direction: -1, fromUserGesture: true });
  }, [playSound]);

  const handleChangeBgmVolume = useCallback((nextVolume: number) => {
    setBgmVolume(clampBgmVolume(nextVolume));
  }, []);

  const handleChangeSfxVolume = useCallback((nextVolume: number) => {
    const clamped = clampSfxVolume(nextVolume);
    setSfxVolume(clamped);
    const engine = soundEngineRef.current;
    if (!engine) return;
    engine.setVolume(clamped);
    if (clamped > 0 && soundMutedRef.current) {
      setSoundMuted(false);
      setAudioNeedsGesture(false);
      engine.setMuted(false);
    }
    if (clamped > 0) {
      engine.unlock();
      engine.play('hover-button', {
        sceneIndex: Math.min(3, Math.floor(clamped * 3.99)),
        fromUserGesture: true,
      });
    }
  }, []);

  const handleUnlockAllAudio = useCallback(() => {
    const sfxEngine = soundEngineRef.current;
    const bgmEngine = bgmEngineRef.current;
    if (sfxEngine && !soundMutedRef.current) {
      sfxEngine.unlock();
      if (!sfxEngine.hasPlayedBoot()) {
        if (sfxEngine.playBootOnce(true)) {
          setBootSfxStatus('played');
        }
      } else {
        sfxEngine.play('sound-on', { fromUserGesture: true });
      }
      setAudioNeedsGesture(false);
    }
    if (bgmEnabledRef.current) {
      setBgmNeedsGesture(false);
      if (customAudioRef.current) {
        customAudioRef.current.volume = clampBgmVolume(bgmVolumeRef.current);
        void customAudioRef.current.play().catch(() => {
          setBgmNeedsGesture(true);
        });
      } else {
        bgmEngine?.start(true);
      }
    }
  }, []);

  const handleToggleMixer = useCallback(() => {
    if (
      (!soundMutedRef.current && audioNeedsGestureRef.current) ||
      (bgmEnabledRef.current && bgmNeedsGestureRef.current)
    ) {
      handleUnlockAllAudio();
    }
    setMixerOpen((prev) => {
      const next = !prev;
      playSound('toggle-switch', { direction: next ? 1 : -1, fromUserGesture: true });
      return next;
    });
  }, [handleUnlockAllAudio, playSound]);

  const handleSelectCustomTrack = useCallback(
    (file: File) => {
      // Stop procedural synth while custom file plays
      bgmEngineRef.current?.pause();
      setBgmPlaying(false);
      if (customAudioRef.current) {
        customAudioRef.current.pause();
        customAudioRef.current.src = '';
      }
      if (customTrackUrlRef.current) {
        URL.revokeObjectURL(customTrackUrlRef.current);
      }

      const objectUrl = URL.createObjectURL(file);
      customTrackUrlRef.current = objectUrl;
      const audio = new Audio(objectUrl);
      audio.loop = true;
      audio.volume = clampBgmVolume(bgmVolumeRef.current);
      audio.addEventListener('play', () => setCustomTrackPlaying(true));
      audio.addEventListener('pause', () => setCustomTrackPlaying(false));
      audio.addEventListener('ended', () => setCustomTrackPlaying(false));
      customAudioRef.current = audio;

      setCustomTrackName(file.name.replace(/\.[^/.]+$/, ''));
      setBgmEnabled(true);
      setBgmNeedsGesture(false);
      void audio.play().catch(() => {
        setBgmNeedsGesture(true);
        setCustomTrackPlaying(false);
      });
      playSound('download-chime', { fromUserGesture: true });
    },
    [playSound]
  );

  const handleClearCustomTrack = useCallback(() => {
    if (customAudioRef.current) {
      customAudioRef.current.pause();
      customAudioRef.current.src = '';
      customAudioRef.current = null;
    }
    if (customTrackUrlRef.current) {
      URL.revokeObjectURL(customTrackUrlRef.current);
      customTrackUrlRef.current = null;
    }
    setCustomTrackPlaying(false);
    setCustomTrackName(null);
    if (bgmEnabledRef.current) {
      bgmEngineRef.current?.start(true);
    }
    playSound('toggle-switch', { direction: 1, fromUserGesture: true });
  }, [playSound]);

  const handleOpenMenu = useCallback(() => {
    setMenuTab('projects');
    setMenuOpen(true);
    playSound('menu-open');
  }, [playSound]);

  const handleCloseMenu = useCallback(() => {
    setMenuOpen(false);
    playSound('menu-close');
  }, [playSound]);

  const handleCloseProject = useCallback(() => {
    setSelectedProjectId(null);
    playSound('modal-close');
  }, [playSound]);

  const handleCloseCv = useCallback(() => {
    setCvOpen(false);
    playSound('modal-close');
  }, [playSound]);

  const handleSelectProject = useCallback(
    (project: ProjectItem) => {
      setSelectedProjectId(project.id);
      playSound('modal-open');
    },
    [playSound]
  );

  const handleOpenCv = useCallback(() => {
    setCvOpen(true);
    playSound('modal-open');
  }, [playSound]);

  const handleOpenCredentialsVault = useCallback(
    (options?: { itemId?: string | null; kind?: CredentialKindFilter }) => {
      setVaultState({
        open: true,
        itemId: options?.itemId ?? null,
        kind: options?.kind ?? 'all',
      });
      playSound('modal-open');
    },
    [playSound]
  );

  const handleCloseCredentialsVault = useCallback(() => {
    setVaultState((prev) => ({ ...prev, open: false }));
    playSound('modal-close');
  }, [playSound]);

  const langRef = useRef(lang);
  langRef.current = lang;

  const handleToggleLang = useCallback(() => {
    const nextLang = toggleLanguage(langRef.current);
    setLang(nextLang);
    playSound('toggle-switch', { direction: nextLang === 'en' ? 1 : -1 });
  }, [playSound]);

  const calmRef = useRef(calm);
  calmRef.current = calm;

  const handleToggleCalm = useCallback(() => {
    const nextCalm = !calmRef.current;
    setCalm(nextCalm);
    playSound('toggle-switch', { direction: nextCalm ? -1 : 1 });
  }, [playSound]);

  const handleReturnHome = useCallback(
    (sectionId?: string) => {
      const nextUrl = sectionId ? `/#${sectionId}` : '/';
      try {
        window.history.pushState({}, '', nextUrl);
      } catch {
        // Ignore history errors in restricted contexts
      }
      playSound('rewind-whoosh', { direction: sectionId ? 1 : -1 });
      pendingScrollTargetRef.current = sectionId
        ? { type: 'archive', sectionId }
        : { type: 'top' };
      setRoute({ kind: 'home' });
    },
    [playSound]
  );

  const handleJumpToScene = useCallback(
    (sceneId: string, isFinalScene = false) => {
      if (routeRef.current.kind !== 'home') {
        try {
          window.history.pushState({}, '', '/');
        } catch {
          // Ignore history errors in restricted contexts
        }
        playSound('rewind-whoosh', { direction: 1 });
        pendingScrollTargetRef.current = { type: 'scene', sceneId, isFinalScene };
        setRoute({ kind: 'home' });
        return;
      }
      const el = document.getElementById(sceneId);
      if (!el) return;
      const y =
        el.getBoundingClientRect().top +
        window.scrollY +
        (isFinalScene ? Math.max(0, el.offsetHeight - window.innerHeight) : 0);
      playSound('rewind-whoosh', { direction: y >= window.scrollY ? 1 : -1 });
      window.scrollTo({ top: y, behavior: 'smooth' });
    },
    [playSound]
  );

  const handleJumpToArchive = useCallback(
    (sectionId = 'projects') => {
      if (routeRef.current.kind !== 'home') {
        handleReturnHome(sectionId);
        return;
      }
      const el = document.getElementById(sectionId);
      if (!el) return;
      const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 64);
      playSound('rewind-whoosh', { direction: y >= window.scrollY ? 1 : -1 });
      window.scrollTo({ top: y, behavior: 'smooth' });
    },
    [handleReturnHome, playSound]
  );

  const handleJumpToTop = useCallback(() => {
    playSound('rewind-whoosh', { direction: -1 });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [playSound]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-boot-sfx={bootSfxStatus}
        data-lang={lang}
        data-route={route.kind}
        data-cv-open={cvOpen ? 'true' : 'false'}
        className="min-h-screen bg-[#0B0B0C] text-[#E9E7E0]"
      >
        {/* Fixed centered camcorder Menu trigger — always reachable for recruiters */}
        <motion.button
          id="openmenu"
          type="button"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-hidden={anyOverlayOpen}
          tabIndex={anyOverlayOpen ? -1 : 0}
          initial={false}
          animate={{
            opacity: anyOverlayOpen ? 0 : 1,
            y: anyOverlayOpen ? -10 : 0,
            transition: {
              duration: anyOverlayOpen ? 0.16 : 0.26,
              delay: anyOverlayOpen ? 0 : 0.24,
              ease: EASE_SETTLE,
            },
          }}
          whileHover={anyOverlayOpen ? undefined : { scale: 1.03, transition: { duration: 0.16 } }}
          whileTap={anyOverlayOpen ? undefined : { scale: 0.96, transition: { duration: 0.1 } }}
          onMouseEnter={() => {
            if (!anyOverlayOpen) playSound('hover-button', { fromUserGesture: false });
          }}
          onClick={handleOpenMenu}
          className={`fixed left-[calc(50%-var(--nor-scrollbar-comp,0px)/2)] top-[calc(env(safe-area-inset-top,0px)+10px)] z-40 -translate-x-1/2 border border-[#A7ABA6] bg-[#0B0B0C] px-2.5 sm:px-3.5 py-2 font-osd-nor text-[18px] sm:text-[20px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap no-print ${
            anyOverlayOpen ? 'pointer-events-none' : ''
          }`}
        >
          {hud.menu}
        </motion.button>

        {/* Fixed top-right Y2K camcorder controls: Language + Unified Sound Control */}
        <div
          ref={mixerContainerRef}
          className={`fixed right-[calc(12px+var(--nor-scrollbar-comp,0px))] sm:right-[calc(20px+var(--nor-scrollbar-comp,0px))] top-[calc(env(safe-area-inset-top,0px)+10px)] z-40 flex flex-col items-end no-print ${
            anyOverlayOpen ? 'pointer-events-none' : ''
          }`}
        >
          <div className="flex items-center gap-1.5">
            <motion.button
              id="lang-toggle"
              type="button"
              data-testid="lang-toggle"
              data-lang={lang}
              aria-label={hud.langSwitchAria}
              title={hud.langSwitchTitle}
              aria-hidden={anyOverlayOpen}
              tabIndex={anyOverlayOpen ? -1 : 0}
              initial={false}
              animate={{
                opacity: anyOverlayOpen ? 0 : 1,
                y: anyOverlayOpen ? -10 : 0,
                transition: {
                  duration: anyOverlayOpen ? 0.16 : 0.26,
                  delay: anyOverlayOpen ? 0 : 0.24,
                  ease: EASE_SETTLE,
                },
              }}
              whileHover={anyOverlayOpen ? undefined : { scale: 1.03, transition: { duration: 0.16 } }}
              whileTap={anyOverlayOpen ? undefined : { scale: 0.96, transition: { duration: 0.1 } }}
              onMouseEnter={() => {
                if (!anyOverlayOpen) playSound('hover-button', { sceneIndex: 0, fromUserGesture: false });
              }}
              onClick={handleToggleLang}
              className="inline-flex items-center gap-1 sm:gap-1.5 border border-[#A7ABA6] bg-[#0B0B0C] px-2 sm:px-3 py-2 font-osd-nor text-[18px] sm:text-[20px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Languages className="hidden sm:block w-4 h-4 text-[#E5372B]" aria-hidden="true" />
              <span className={lang === 'vi' ? 'text-[#E9E7E0]' : 'text-[#A7ABA6]/70'}>VI</span>
              <span className="text-[#A7ABA6]/45" aria-hidden="true">/</span>
              <span className={lang === 'en' ? 'text-[#E9E7E0]' : 'text-[#A7ABA6]/70'}>EN</span>
            </motion.button>

            <motion.button
              id="audio-toggle"
              type="button"
              data-testid="mixer-toggle"
              data-all-muted={soundMuted && !bgmEnabled ? 'true' : 'false'}
              data-bgm-enabled={bgmEnabled ? 'true' : 'false'}
              data-sfx-muted={soundMuted ? 'true' : 'false'}
              aria-expanded={mixerOpen}
              aria-controls="hud-audio-mixer"
              aria-label={hud.mixerAria}
              title={hud.mixerTitle}
              aria-hidden={anyOverlayOpen}
              tabIndex={anyOverlayOpen ? -1 : 0}
              initial={false}
              animate={{
                opacity: anyOverlayOpen ? 0 : 1,
                y: anyOverlayOpen ? -10 : 0,
                transition: {
                  duration: anyOverlayOpen ? 0.16 : 0.26,
                  delay: anyOverlayOpen ? 0 : 0.24,
                  ease: EASE_SETTLE,
                },
              }}
              whileHover={anyOverlayOpen ? undefined : { scale: 1.03, transition: { duration: 0.16 } }}
              whileTap={anyOverlayOpen ? undefined : { scale: 0.96, transition: { duration: 0.1 } }}
              onMouseEnter={() => {
                if (!anyOverlayOpen) playSound('hover-button', { sceneIndex: 1, fromUserGesture: false });
              }}
              onClick={handleToggleMixer}
              className={`inline-flex items-center gap-1 sm:gap-1.5 border bg-[#0B0B0C] px-2 sm:px-3 py-2 font-osd-nor text-[18px] sm:text-[20px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap ${
                mixerOpen || (bgmEnabled && bgmNeedsGesture) || (!soundMuted && audioNeedsGesture)
                  ? 'border-[#E5372B]'
                  : 'border-[#A7ABA6]'
              }`}
            >
              {soundMuted && !bgmEnabled ? (
                <VolumeX className="w-4 h-4 text-[#A7ABA6]" aria-hidden="true" />
              ) : (
                <Volume2
                  className={`w-4 h-4 text-[#E5372B] ${
                    (bgmEnabled && bgmNeedsGesture) || (!soundMuted && audioNeedsGesture)
                      ? 'nor-blink'
                      : ''
                  }`}
                  aria-hidden="true"
                />
              )}
              <span className="hidden sm:inline">
                {soundMuted && !bgmEnabled ? hud.sfxMute : 'SOUND'}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#A7ABA6] transition-transform duration-200 ${
                  mixerOpen ? 'rotate-180 text-[#E5372B]' : ''
                }`}
                aria-hidden="true"
              />
            </motion.button>
          </div>

          <AnimatePresence>
            {((!soundMuted && audioNeedsGesture) || (bgmEnabled && bgmNeedsGesture)) &&
              !bootVisible &&
              !anyOverlayOpen &&
              !mixerOpen && (
                <motion.button
                  key="audio-unlock-prompt"
                  type="button"
                  data-testid="audio-unlock-prompt"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: EASE_SETTLE }}
                  onClick={handleUnlockAllAudio}
                  className="mt-1.5 inline-flex items-center gap-1.5 border border-[#E5372B]/80 bg-[#0B0B0C]/92 px-2.5 py-1 font-osd-nor text-[16px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full bg-[#E5372B] nor-blink"
                    aria-hidden="true"
                  />
                  <span>{hud.audioUnlockPrompt}</span>
                </motion.button>
              )}
          </AnimatePresence>

          <AnimatePresence>
            {mixerOpen && !anyOverlayOpen && (
              <motion.div
                id="hud-audio-mixer"
                data-testid="audio-mixer-popover"
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.18, ease: EASE_SETTLE }}
                className="mt-2 w-[292px] border border-[#A7ABA6] bg-[#0B0B0C]/95 p-3.5 text-[#E9E7E0] shadow-[0_14px_40px_rgba(0,0,0,0.65)] backdrop-blur-sm space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[#E9E7E0]/15 pb-2">
                  <span className="font-osd-nor text-[18px] leading-none tracking-[0.08em] text-[#A7ABA6]">
                    {hud.mixerHeading}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-osd-nor text-[15px] leading-none text-[#E5372B]">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#E5372B]" aria-hidden="true" />
                    <span>SP</span>
                  </span>
                </div>

                {/* SFX toggle + volume slider */}
                <div className="flex items-center gap-2.5">
                  <button
                    id="sound-toggle"
                    type="button"
                    data-testid="sound-toggle"
                    data-muted={soundMuted ? 'true' : 'false'}
                    data-needs-gesture={audioNeedsGesture ? 'true' : 'false'}
                    aria-pressed={!soundMuted}
                    aria-label={
                      soundMuted
                        ? hud.sfxAriaUnmute
                        : audioNeedsGesture
                          ? hud.sfxAriaEnable
                          : hud.sfxAriaMute
                    }
                    title={
                      soundMuted
                        ? hud.sfxTitleUnmute
                        : audioNeedsGesture
                          ? hud.sfxTitleEnable
                          : hud.sfxTitleMute
                    }
                    onMouseEnter={() =>
                      playSound('hover-button', { sceneIndex: 0, fromUserGesture: false })
                    }
                    onClick={handleToggleSound}
                    className={`inline-flex w-[76px] shrink-0 items-center justify-center gap-1.5 border px-2 py-1.5 font-osd-nor text-[18px] leading-none tracking-[0.06em] transition-colors cursor-pointer ${
                      soundMuted
                        ? 'border-[#A7ABA6]/45 text-[#A7ABA6] hover:border-[#E5372B] hover:text-[#E9E7E0]'
                        : 'border-[#E5372B] text-[#E9E7E0] hover:bg-[#E5372B]/15'
                    }`}
                  >
                    {soundMuted ? (
                      <VolumeX className="w-3.5 h-3.5 text-[#A7ABA6]" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-[#E5372B]" aria-hidden="true" />
                    )}
                    <span>{hud.sfxOn}</span>
                  </button>
                  <input
                    type="range"
                    data-testid="hud-sfx-volume"
                    min={0}
                    max={100}
                    value={Math.round(sfxVolume * 100)}
                    aria-label={hud.sfxVolAria}
                    onChange={(e) => handleChangeSfxVolume(Number(e.target.value) / 100)}
                    className="flex-1 min-w-0 accent-[#E5372B] cursor-pointer"
                  />
                  <span className="w-10 shrink-0 text-right font-osd-nor text-[18px] leading-none tabular-nums text-[#E9E7E0]">
                    {soundMuted ? 'OFF' : `${Math.round(sfxVolume * 100)}%`}
                  </span>
                </div>

                {/* BGM toggle + volume slider */}
                <div className="flex items-center gap-2.5">
                  <button
                    id="bgm-toggle"
                    type="button"
                    data-testid="bgm-toggle"
                    data-playing={bgmEnabled && !bgmNeedsGesture ? 'true' : 'false'}
                    data-enabled={bgmEnabled ? 'true' : 'false'}
                    data-needs-gesture={bgmNeedsGesture ? 'true' : 'false'}
                    aria-pressed={bgmEnabled}
                    aria-label={
                      !bgmEnabled
                        ? hud.bgmAriaEnable
                        : bgmNeedsGesture
                          ? hud.bgmAriaStart
                          : hud.bgmAriaPause
                    }
                    title={
                      !bgmEnabled
                        ? hud.bgmTitleEnable
                        : bgmNeedsGesture
                          ? hud.bgmTitleStart
                          : customTrackName
                            ? `${hud.bgmPlayingPrefix}: ${customTrackName} (${hud.bgmClickToPause})`
                            : hud.bgmTitlePause
                    }
                    onMouseEnter={() =>
                      playSound('hover-button', { sceneIndex: 1, fromUserGesture: false })
                    }
                    onClick={handleToggleBgm}
                    className={`inline-flex w-[76px] shrink-0 items-center justify-center gap-1.5 border px-2 py-1.5 font-osd-nor text-[18px] leading-none tracking-[0.06em] transition-colors cursor-pointer ${
                      bgmEnabled
                        ? 'border-[#E5372B] text-[#E9E7E0] hover:bg-[#E5372B]/15'
                        : 'border-[#A7ABA6]/45 text-[#A7ABA6] hover:border-[#E5372B] hover:text-[#E9E7E0]'
                    }`}
                  >
                    <Music
                      className={`w-3.5 h-3.5 ${
                        bgmEnabled ? 'text-[#E5372B]' : 'text-[#A7ABA6] opacity-60'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{hud.bgmOn}</span>
                  </button>
                  <input
                    type="range"
                    data-testid="hud-bgm-volume"
                    min={0}
                    max={100}
                    value={Math.round(bgmVolume * 100)}
                    aria-label={content.ui.menu.bgmVolAria}
                    onChange={(e) => handleChangeBgmVolume(Number(e.target.value) / 100)}
                    className="flex-1 min-w-0 accent-[#E5372B] cursor-pointer"
                  />
                  <span className="w-10 shrink-0 text-right font-osd-nor text-[18px] leading-none tabular-nums text-[#E9E7E0]">
                    {!bgmEnabled ? 'OFF' : `${Math.round(bgmVolume * 100)}%`}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {route.kind === 'not-found' ? (
          <NotFoundPage
            lang={lang}
            calm={calm}
            requestedPath={route.requestedPath}
            onToggleCalm={handleToggleCalm}
            onReturnHome={handleReturnHome}
            onPlaySound={playSound}
          />
        ) : (
          <>
            {/* Subtle edge-resistance pulse for physical top/bottom page stops */}
            <ScrollTactileIndicator impulse={tactileImpulse} />

            {/* Scroll-driven 3D WebGL Storytelling Stage (Scenes 00 -> 07) */}
            <StoryStage
              lang={lang}
              calm={calm}
              bootDone={!bootVisible}
              tactileImpulse={tactileImpulse}
              onToggleCalm={handleToggleCalm}
              onJumpToArchive={handleJumpToArchive}
              onOpenCv={handleOpenCv}
              onPlaySound={playSound}
              onReady={handleStageReady}
              onIvoryLitChange={handleStoryIvoryLitChange}
            />

            {/* Ivory Portfolio Archive (Projects, 3-Role Loop, Experience/PTIT/IU Awards, Brand System, Contact) */}
            <ArchiveSection
              lang={lang}
              calm={calm}
              tactileImpulse={tactileImpulse}
              onSelectProject={handleSelectProject}
              onOpenCv={handleOpenCv}
              onOpenCredentialsVault={handleOpenCredentialsVault}
              onJumpToTop={handleJumpToTop}
              onPlaySound={playSound}
            />

            {/* Scroll-coupled Noir-to-Ivory Back-to-Top glider: floats on white/ivory screens & seats smoothly into the footer */}
            <div
              ref={backToTopPosRef}
              data-testid="ivory-back-to-top-glider"
              data-mode={backToTopMode}
              className="fixed left-0 top-0 z-40 will-change-transform no-print"
              style={{ visibility: 'hidden', pointerEvents: 'none' }}
            >
              <button
                ref={backToTopBtnRef}
                type="button"
                data-testid="ivory-back-to-top"
                data-mode={backToTopMode}
                aria-label={content.ui.archive.rewindTop}
                title={content.ui.archive.rewindTop}
                aria-hidden={
                  backToTopMode === 'hidden' ||
                  backToTopMode === 'docked' ||
                  anyOverlayOpen ||
                  bootVisible
                }
                tabIndex={
                  (backToTopMode === 'floating' || backToTopMode === 'docking') &&
                  !anyOverlayOpen &&
                  !bootVisible
                    ? 0
                    : -1
                }
                onMouseEnter={() => {
                  if (
                    (backToTopMode === 'floating' || backToTopMode === 'docking') &&
                    !anyOverlayOpen &&
                    !bootVisible
                  ) {
                    playSound('hover-button', { sceneIndex: 2, fromUserGesture: false });
                  }
                }}
                onClick={handleJumpToTop}
                className={`group relative inline-flex items-center justify-center px-3.5 py-2 font-osd-nor text-[19px] leading-none tracking-[0.06em] whitespace-nowrap cursor-pointer transition-[opacity,transform] duration-300 ease-out active:scale-[0.97] ${
                  backToTopMode !== 'hidden' && !anyOverlayOpen && !bootVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-2.5'
                }`}
                style={{
                  backgroundColor: 'rgba(233, 231, 224, 1)',
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: 'rgba(11, 11, 12, 1)',
                  boxShadow: '0 8px 24px rgba(11, 11, 12, 0.2)',
                }}
              >
                {/* Base ivory/black layer — matches the classic editorial footer link pixel-for-pixel */}
                <span className="inline-flex items-center gap-1.5 text-[#0B0B0C] group-hover:text-[#E5372B] transition-colors">
                  <span>{content.ui.archive.rewindTop}</span>
                  <ArrowUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                </span>

                {/* Top Noir floating layer — peels cleanly upward via clip-path as it glides into the footer */}
                <span
                  ref={backToTopDarkCoatRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0B0B0C] text-[#E9E7E0] group-hover:bg-[#E5372B] transition-colors"
                  style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <span>{content.ui.archive.rewindTop}</span>
                    <ArrowUp className="w-4 h-4 shrink-0" />
                  </span>
                </span>
              </button>
            </div>
          </>
        )}

        {/* Minimal Y2K MiniDV Initializing Overlay while fonts & WebGL stage prepare */}
        <BootLoader
          visible={bootVisible}
          progress={bootProgress}
          lang={lang}
          calm={calm}
        />

        {/* Full-Screen Tabbed Menu Dialog */}
        <NavigationMenu
          open={menuOpen}
          lang={lang}
          onToggleLang={handleToggleLang}
          initialTab={menuTab}
          soundMuted={soundMuted}
          sfxVolume={sfxVolume}
          onToggleSound={handleToggleSound}
          onChangeSfxVolume={handleChangeSfxVolume}
          bgmEnabled={bgmEnabled}
          bgmVolume={bgmVolume}
          customTrackName={customTrackName}
          onToggleBgm={handleToggleBgm}
          onChangeBgmVolume={handleChangeBgmVolume}
          onSelectCustomTrack={handleSelectCustomTrack}
          onClearCustomTrack={handleClearCustomTrack}
          onPlaySound={playSound}
          onClose={handleCloseMenu}
          onSelectProject={handleSelectProject}
          onJumpToScene={handleJumpToScene}
          onJumpToArchive={handleJumpToArchive}
          onOpenCv={handleOpenCv}
          onOpenCredentialsVault={handleOpenCredentialsVault}
        />

        {/* Project Case Study & Subdomain Preview Dialog */}
        <ProjectModal
          project={selectedProject}
          lang={lang}
          onClose={handleCloseProject}
          onPlaySound={playSound}
        />

        {/* Clean Ivory Printable CV Dialog */}
        <CvPreviewModal
          open={cvOpen}
          lang={lang}
          onToggleLang={handleToggleLang}
          onClose={handleCloseCv}
          onPlaySound={playSound}
        />

        {/* Full Credentials, Coursera Certificates & Awards Vault Dialog */}
        <CredentialsVaultModal
          open={vaultState.open}
          lang={lang}
          initialItemId={vaultState.itemId}
          initialKind={vaultState.kind}
          onToggleLang={handleToggleLang}
          onClose={handleCloseCredentialsVault}
          onPlaySound={playSound}
        />
      </div>
    </MotionConfig>
  );
}
