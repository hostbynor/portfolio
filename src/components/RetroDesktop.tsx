import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Lang } from '../data/portfolioData';
import {
  createInitialMonitorSnapshot,
  type XpMonitorSnapshot,
} from '../three/retroDesktopCanvas';
import {
  ensureWelcomeFontReady,
  playPreloadedXpAudio,
  preloadCriticalXpAssets,
} from '../utils/assetPreloader';
import { XpBootScreen, type XpPowerState } from '../xp/XpBootScreen';
import { XpLoginScreen } from '../xp/XpLoginScreen';
import { FilmGrain } from './FilmGrain';

const XpDesktop = lazy(() =>
  import('../xp/XpDesktop').then((m) => ({ default: m.XpDesktop })),
);

export function preloadXpDesktopChunk(): void {
  void import('../xp/XpDesktop');
}

export interface DesktopEntryRect {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
}

interface RetroDesktopProps {
  active: boolean;
  sceneReady: boolean;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onExitToDesk: () => void;
  onSnapshotChange?: (snapshot: XpMonitorSnapshot) => void;
  entryRect: DesktopEntryRect | null;
}

const WELCOME_MIN_MS = 1350;
const WELCOME_MAX_WAIT_MS = 2400;

export function RetroDesktop({
  active,
  sceneReady,
  lang,
  onChangeLang,
  onExitToDesk,
  onSnapshotChange,
  entryRect,
}: RetroDesktopProps) {
  const [volume, setVolume] = useState(0.5);
  const [powerState, setPowerState] = useState<XpPowerState>('boot-2');
  const [sessionId, setSessionId] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const exitingRef = useRef(false);
  const bootTimersRef = useRef<number[]>([]);
  const shutdownTimersRef = useRef<number[]>([]);
  const welcomeTimerRef = useRef<number>(0);
  const loginTokenRef = useRef<number>(0);
  const initialBootStartedRef = useRef(false);

  const clearBootTimers = useCallback(() => {
    bootTimersRef.current.forEach((id) => window.clearTimeout(id));
    bootTimersRef.current = [];
  }, []);

  const clearShutdownTimers = useCallback(() => {
    shutdownTimersRef.current.forEach((id) => window.clearTimeout(id));
    shutdownTimersRef.current = [];
  }, []);

  const clearWelcomeTimer = useCallback(() => {
    loginTokenRef.current += 1;
    if (welcomeTimerRef.current) {
      window.clearTimeout(welcomeTimerRef.current);
      welcomeTimerRef.current = 0;
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      clearBootTimers();
      clearShutdownTimers();
      clearWelcomeTimer();
    };
  }, [clearBootTimers, clearShutdownTimers, clearWelcomeTimer]);

  const handleToggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => setIsFullscreen(false));
      return;
    }
    if (isFullscreen) {
      setIsFullscreen(false);
      return;
    }
    if (document.documentElement.requestFullscreen) {
      document.documentElement
        .requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => setIsFullscreen(true));
    } else {
      setIsFullscreen(true);
    }
  }, [isFullscreen]);

  const startBootSequence = useCallback(
    (skipBlackIntro = false) => {
      clearBootTimers();
      clearWelcomeTimer();
      if (skipBlackIntro) {
        setPowerState('boot-2');
        const t1 = window.setTimeout(() => {
          setPowerState('boot-3');
        }, 5200);
        const t2 = window.setTimeout(() => {
          setPowerState('login');
        }, 6600);
        bootTimersRef.current = [t1, t2];
        return;
      }

      setPowerState('boot-1');
      const t1 = window.setTimeout(() => {
        setPowerState('boot-2');
      }, 900);
      const t2 = window.setTimeout(() => {
        setPowerState('boot-3');
      }, 4500);
      const t3 = window.setTimeout(() => {
        setPowerState('login');
      }, 6100);
      bootTimersRef.current = [t1, t2, t3];
    },
    [clearBootTimers, clearWelcomeTimer],
  );

  // Start initial Windows XP loading boot sequence as soon as the 3D scene becomes ready
  useEffect(() => {
    if (!sceneReady || initialBootStartedRef.current) return;
    initialBootStartedRef.current = true;
    startBootSequence(true);
  }, [sceneReady, startBootSequence]);

  const prevActiveRef = useRef(active);

  // Reset exit lock on monitor entry; if the computer was powered off, boot it with the authentic 3-step Loader.vue sequence
  useEffect(() => {
    const justEntered = active && !prevActiveRef.current;
    prevActiveRef.current = active;
    if (!justEntered) return;
    exitingRef.current = false;

    if (powerState === 'off') {
      startBootSequence(false);
    }
  }, [active, powerState, startBootSequence]);

  // Mirror non-desktop power states (off, shutting-down, boot-1/2/3, login, welcome) onto the 3D CRT monitor
  useEffect(() => {
    if (powerState === 'desktop' || !onSnapshotChange) return;
    onSnapshotChange(createInitialMonitorSnapshot(lang, powerState));
  }, [powerState, lang, onSnapshotChange]);

  // Silent zoom-out back to 3D desk (scroll up or Esc) — NEVER plays Windows XP shutdown audio and keeps PC running!
  const handleZoomOutToDesk = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    onExitToDesk();
  }, [onExitToDesk]);

  const handleLogin = useCallback(() => {
    if (powerState === 'welcome' || powerState === 'desktop') return;
    clearWelcomeTimer();
    const token = loginTokenRef.current;

    playPreloadedXpAudio('/sounds/start-windows.mp3', volume);

    void ensureWelcomeFontReady().then(() => {
      if (loginTokenRef.current !== token) return;
      setPowerState('welcome');

      const minBeat = new Promise<void>((resolve) => {
        welcomeTimerRef.current = window.setTimeout(() => {
          welcomeTimerRef.current = 0;
          resolve();
        }, WELCOME_MIN_MS);
      });

      const assetsReady = Promise.race([
        preloadCriticalXpAssets(),
        new Promise<void>((resolve) => window.setTimeout(resolve, WELCOME_MAX_WAIT_MS)),
      ]);

      Promise.all([minBeat, assetsReady]).then(() => {
        if (loginTokenRef.current !== token) return;
        setPowerState('desktop');
      });
    });
  }, [powerState, volume, clearWelcomeTimer]);

  // Switch User -> returns to Login screen while preserving open windows
  const handleSwitchUser = useCallback(() => {
    clearWelcomeTimer();
    setPowerState('login');
  }, [clearWelcomeTimer]);

  // Log Off -> plays Windows XP shutdown audio once, resets session, and returns to Login screen
  const handleLogOff = useCallback(() => {
    clearWelcomeTimer();
    playPreloadedXpAudio('/sounds/shutdown-windows.mp3', volume * 0.75);
    setSessionId((s) => s + 1);
    setPowerState('login');
  }, [volume, clearWelcomeTimer]);

  // Restart -> plays shutdown sound once, shows "Windows is shutting down...", turns black, then runs full XP Boot Sequence
  const handleRestart = useCallback(() => {
    if (powerState === 'shutting-down' || powerState === 'off') return;
    clearBootTimers();
    clearShutdownTimers();
    clearWelcomeTimer();
    playPreloadedXpAudio('/sounds/shutdown-windows.mp3', volume * 0.8);
    setSessionId((s) => s + 1);
    setPowerState('shutting-down');

    const t1 = window.setTimeout(() => {
      startBootSequence(false);
    }, 1700);
    shutdownTimersRef.current = [t1];
  }, [volume, powerState, clearBootTimers, clearShutdownTimers, clearWelcomeTimer, startBootSequence]);

  // Turn Off Computer -> plays shutdown sound, shows "Windows is shutting down...", turns CRT black, powers off, then exits to 3D desk
  const handlePowerOff = useCallback(() => {
    if (exitingRef.current || powerState === 'shutting-down' || powerState === 'off') return;
    exitingRef.current = true;
    clearBootTimers();
    clearShutdownTimers();
    clearWelcomeTimer();
    playPreloadedXpAudio('/sounds/shutdown-windows.mp3', volume * 0.8);
    setSessionId((s) => s + 1);
    setPowerState('shutting-down');

    const tBlack = window.setTimeout(() => {
      setPowerState('off');
    }, 1900);
    const tExit = window.setTimeout(() => {
      shutdownTimersRef.current = [];
      onExitToDesk();
    }, 2400);
    shutdownTimersRef.current = [tBlack, tExit];
  }, [volume, powerState, clearBootTimers, clearShutdownTimers, clearWelcomeTimer, onExitToDesk]);

  // Escape silently zooms back out to 3D desk from Login or Boot screens
  useEffect(() => {
    if (
      !active ||
      powerState === 'desktop' ||
      powerState === 'shutting-down' ||
      powerState === 'welcome'
    ) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleZoomOutToDesk();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, powerState, handleZoomOutToDesk]);

  // Native non-passive wheel listener on Login / Boot screens for clean, glitch-free scroll-up exit
  useEffect(() => {
    const el = wrapperRef.current;
    if (
      !el ||
      !active ||
      powerState === 'desktop' ||
      powerState === 'shutting-down' ||
      powerState === 'welcome'
    ) {
      return;
    }
    const onWheel = (e: WheelEvent) => {
      if (exitingRef.current) return;
      if (e.deltaY < -25) {
        e.preventDefault();
        handleZoomOutToDesk();
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [active, powerState, handleZoomOutToDesk]);

  const wrapperStyle = {
    '--desktop-entry-x': `${entryRect?.x ?? 0}px`,
    '--desktop-entry-y': `${entryRect?.y ?? 0}px`,
    '--desktop-entry-scale-x': `${entryRect?.scaleX ?? 0.94}`,
    '--desktop-entry-scale-y': `${entryRect?.scaleY ?? 0.94}`,
  } as CSSProperties;

  return (
    <div
      ref={wrapperRef}
      className={`retro-desktop-wrapper ${active ? 'retro-desktop-active' : ''}`}
      style={wrapperStyle}
      aria-hidden={!active}
    >
      <div className="retro-desktop-area">
        {/* Safe inner CRT glass viewport (flattens edge-to-edge without CRT effects in fullscreen mode) */}
        <div className={`xp-crt-viewport ${isFullscreen ? 'xp-crt-viewport-flat' : ''}`}>
          {powerState === 'desktop' ? (
            <Suspense fallback={null}>
              <XpDesktop
                key={sessionId}
                active={active}
                lang={lang}
                onChangeLang={onChangeLang}
                volume={volume}
                onChangeVolume={setVolume}
                isFullscreen={isFullscreen}
                onToggleFullscreen={handleToggleFullscreen}
                onSwitchUser={handleSwitchUser}
                onLogOff={handleLogOff}
                onTurnOff={handlePowerOff}
                onRestart={handleRestart}
                onZoomOutToDesk={handleZoomOutToDesk}
                onSnapshotChange={onSnapshotChange}
              />
            </Suspense>
          ) : powerState === 'login' ? (
            <XpLoginScreen
              lang={lang}
              onChangeLang={onChangeLang}
              onLogin={handleLogin}
              onExitToDesk={handlePowerOff}
            />
          ) : (
            <XpBootScreen phase={powerState} lang={lang} />
          )}

          {/* Subtle CRT Scanlines + Phosphor Glass Vignette + Film Grain (removed in fullscreen) */}
          {!isFullscreen && (
            <>
              <div className="crt-scanlines" aria-hidden="true" />
              <div className="crt-vignette" aria-hidden="true" />
              <FilmGrain opacity={0.05} paused={!active} />
            </>
          )}
        </div>

        {/* Curved Black CRT Bezel SVG Frames (removed in fullscreen) */}
        {!isFullscreen && (
          <>
            <svg
              className="retro-crt-frame"
              viewBox="0 0 1440 900"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="crtTopWarmGlow" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#a9d8f4" stopOpacity="0.18" />
                  <stop offset="50%" stopColor="#ebc4a1" stopOpacity="0.30" />
                  <stop offset="100%" stopColor="#a9d8f4" stopOpacity="0.18" />
                </linearGradient>
              </defs>
              <path
                fillRule="evenodd"
                fill="#050508"
                d="M0 0 H1440 V900 H0 Z M30 12 Q720 4 1410 12 Q1426 13 1426 30 Q1432 450 1426 870 Q1426 887 1410 888 Q720 896 30 888 Q14 887 14 870 Q8 450 14 30 Q14 13 30 12 Z"
              />
              <path
                d="M42 13 Q720 6 1398 13"
                stroke="url(#crtTopWarmGlow)"
                strokeWidth="2.5"
                fill="none"
              />
              <path
                d="M30 12 Q720 4 1410 12 Q1426 13 1426 30 Q1432 450 1426 870 Q1426 887 1410 888 Q720 896 30 888 Q14 887 14 870 Q8 450 14 30 Q14 13 30 12 Z"
                stroke="#16213e"
                strokeWidth="2"
                fill="none"
              />
            </svg>

            <svg
              className="retro-crt-mobile-frame"
              viewBox="0 0 390 844"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                fill="#050508"
                d="M0 0 H390 V844 H0 Z M20 8 Q195 0 370 8 Q384 10 384 26 Q388 422 384 818 Q384 834 370 836 Q195 844 20 836 Q6 834 6 818 Q2 422 6 26 Q6 10 20 8 Z"
              />
            </svg>
          </>
        )}
      </div>
    </div>
  );
}
