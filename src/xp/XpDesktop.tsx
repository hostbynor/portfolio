import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { Lang } from '../data/portfolioData';
import type { XpMonitorSnapshot } from '../three/retroDesktopCanvas';
import {
  XP_I18N,
  XP_PICTURES,
  XP_WINDOWS,
  type XpProjectItem,
  type XpServiceItem,
  type XpWindowConfig,
  type XpWindowId,
} from './xpData';
import {
  canExplorerGoBack,
  canExplorerGoForward,
  closeWindowEntry,
  createExplorerHistory,
  getExplorerCurrent,
  getTopVisibleWindowId,
  goExplorerBack,
  goExplorerForward,
  openOrFocusWindow,
  pushExplorerHistory,
  toggleMaximizeWindow,
  toggleMinimizeWindow,
  type ExplorerHistory,
  type OpenWindowEntry,
} from './xpLogic';
import { XpClippy } from './XpClippy';
import { XpPowerDialog, type XpPowerDialogMode } from './XpPowerDialog';
import { XpStartMenu } from './XpStartMenu';
import { XpTaskbar } from './XpTaskbar';
import { XpWindow, type XpWindowRect } from './XpWindow';
import { ContactMeApp } from './apps/ContactMeApp';
import { DocumentsApp, type DocId } from './apps/DocumentsApp';
import { MyCvApp } from './apps/MyCvApp';
import { MyProjectsApp } from './apps/MyProjectsApp';
import { NotepadApp } from './apps/NotepadApp';
import { ServicesApp } from './apps/ServicesApp';
import { TerminalApp } from './apps/TerminalApp';

const CalendarApp = lazy(() =>
  import('./apps/CalendarApp').then((m) => ({ default: m.CalendarApp })),
);
const DoomApp = lazy(() =>
  import('./apps/DoomApp').then((m) => ({ default: m.DoomApp })),
);
const MinesweeperApp = lazy(() =>
  import('./apps/MinesweeperApp').then((m) => ({ default: m.MinesweeperApp })),
);
const MusicApp = lazy(() =>
  import('./apps/MusicApp').then((m) => ({ default: m.MusicApp })),
);
const PicturesApp = lazy(() =>
  import('./apps/PicturesApp').then((m) => ({ default: m.PicturesApp })),
);

const DESKTOP_APPS = XP_WINDOWS.filter((w) => w.onDesktop);
const WINDOW_CONFIG_BY_ID = new Map<XpWindowId, XpWindowConfig>(
  XP_WINDOWS.map((w) => [w.id, w]),
);

interface XpDesktopProps {
  active: boolean;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  volume: number;
  onChangeVolume: (v: number) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onSwitchUser: () => void;
  onLogOff: () => void;
  onTurnOff: () => void;
  onRestart: () => void;
  onZoomOutToDesk: () => void;
  onSnapshotChange?: (snapshot: XpMonitorSnapshot) => void;
}

export function XpDesktop({
  active,
  lang,
  onChangeLang,
  volume,
  onChangeVolume,
  isFullscreen,
  onToggleFullscreen,
  onSwitchUser,
  onLogOff,
  onTurnOff,
  onRestart,
  onZoomOutToDesk,
  onSnapshotChange,
}: XpDesktopProps) {
  const t = XP_I18N[lang];
  const desktopRootRef = useRef<HTMLDivElement | null>(null);
  const [openWindows, setOpenWindows] = useState<OpenWindowEntry[]>([]);
  const [windowRects, setWindowRects] = useState<Partial<Record<XpWindowId, XpWindowRect>>>({});
  const [startOpen, setStartOpen] = useState(false);
  const [powerDialog, setPowerDialog] = useState<XpPowerDialogMode | null>(null);
  const [selectedIcon, setSelectedIcon] = useState<XpWindowId | null>(null);
  const [notepadText, setNotepadText] = useState('');

  // Per-Explorer window navigation history stacks (wired to Back, Forward, Up & Address bar)
  const [projectHistory, setProjectHistory] = useState<ExplorerHistory<XpProjectItem | null>>(() =>
    createExplorerHistory<XpProjectItem | null>(null),
  );
  const [serviceHistory, setServiceHistory] = useState<ExplorerHistory<XpServiceItem | null>>(() =>
    createExplorerHistory<XpServiceItem | null>(null),
  );
  const [docHistory, setDocHistory] = useState<ExplorerHistory<DocId>>(() =>
    createExplorerHistory<DocId>(null),
  );
  const [pictureHistory, setPictureHistory] = useState<ExplorerHistory<number>>(() =>
    createExplorerHistory<number>(0),
  );

  const selectedProject = getExplorerCurrent(projectHistory);
  const selectedService = getExplorerCurrent(serviceHistory);
  const activeDoc = getExplorerCurrent(docHistory);
  const activePictureIndex = getExplorerCurrent(pictureHistory);

  const handleSelectProject = useCallback((project: XpProjectItem | null) => {
    setProjectHistory((prev) =>
      pushExplorerHistory(prev, project, (a, b) => (a?.id ?? null) === (b?.id ?? null)),
    );
  }, []);

  const handleSelectService = useCallback((service: XpServiceItem | null) => {
    setServiceHistory((prev) =>
      pushExplorerHistory(prev, service, (a, b) => (a?.id ?? null) === (b?.id ?? null)),
    );
  }, []);

  const handleSelectDoc = useCallback((doc: DocId) => {
    setDocHistory((prev) => {
      if (doc === null && prev.index > 0 && prev.entries[prev.index - 1] === null) {
        return goExplorerBack(prev);
      }
      return pushExplorerHistory(prev, doc);
    });
  }, []);

  const handleSelectPictureIndex = useCallback((nextIndex: number) => {
    setPictureHistory((prev) => pushExplorerHistory(prev, nextIndex));
  }, []);

  const activeWindowId = getTopVisibleWindowId(openWindows);
  const desktopApps = DESKTOP_APPS;
  const lastNotepadSentRef = useRef(notepadText);

  // Sync live desktop & open window state up to the 3D CRT monitor canvas texture
  // (debounce rapid Notepad keystrokes while active, flush immediately on structural changes or exit)
  useEffect(() => {
    if (!onSnapshotChange) return;
    const emit = () => {
      lastNotepadSentRef.current = notepadText;
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
      onSnapshotChange({
        powerState: 'desktop',
        loggedIn: true,
        lang,
        viewportWidth: vw,
        viewportHeight: vh,
        startOpen,
        activeWindowId,
        openWindows: openWindows.map((win) => {
          const cfg = WINDOW_CONFIG_BY_ID.get(win.id);
          const rect = windowRects[win.id] ?? {
            x: cfg?.initPositionX ?? 120,
            y: cfg?.initPositionY ?? 60,
            width: cfg?.initWidth ?? 560,
            height: cfg?.initHeight ?? 400,
          };
          return {
            id: win.id,
            minimized: win.minimized,
            maximized: win.maximized,
            zIndex: win.zIndex,
            rect,
          };
        }),
        notepadText,
        selectedProjectId: selectedProject?.id ?? null,
        selectedServiceId: selectedService?.id ?? null,
        activeDoc,
      });
    };

    const onlyNotepadChanged = active && notepadText !== lastNotepadSentRef.current;
    if (onlyNotepadChanged) {
      const timer = window.setTimeout(emit, 180);
      return () => window.clearTimeout(timer);
    }
    emit();
  }, [
    active,
    onSnapshotChange,
    lang,
    startOpen,
    activeWindowId,
    openWindows,
    windowRects,
    notepadText,
    selectedProject,
    selectedService,
    activeDoc,
  ]);

  const handleRectChange = useCallback((id: XpWindowId, rect: XpWindowRect) => {
    setWindowRects((prev) => {
      const existing = prev[id];
      if (
        existing &&
        existing.x === rect.x &&
        existing.y === rect.y &&
        existing.width === rect.width &&
        existing.height === rect.height
      ) {
        return prev;
      }
      return { ...prev, [id]: rect };
    });
  }, []);

  const handleOpenWindow = useCallback((id: XpWindowId) => {
    setStartOpen(false);
    setSelectedIcon(null);
    setOpenWindows((prev) => openOrFocusWindow(prev, id));
  }, []);

  const handleCloseWindow = useCallback((id: XpWindowId) => {
    setOpenWindows((prev) => closeWindowEntry(prev, id));
    if (id === 'myProjects') setProjectHistory(createExplorerHistory<XpProjectItem | null>(null));
    if (id === 'services') setServiceHistory(createExplorerHistory<XpServiceItem | null>(null));
    if (id === 'documents') setDocHistory(createExplorerHistory<DocId>(null));
    if (id === 'pictures') setPictureHistory(createExplorerHistory<number>(0));
  }, []);

  const handleMinimizeWindow = useCallback((id: XpWindowId) => {
    setOpenWindows((prev) => toggleMinimizeWindow(prev, id));
  }, []);

  const handleToggleMaximize = useCallback((id: XpWindowId) => {
    setOpenWindows((prev) => toggleMaximizeWindow(prev, id));
  }, []);

  const handleClickWindowTab = useCallback((id: XpWindowId) => {
    setStartOpen(false);
    setOpenWindows((prev) => {
      const target = prev.find((w) => w.id === id);
      if (!target) return prev;
      const currentTop = getTopVisibleWindowId(prev);
      if (!target.minimized && currentTop === id) {
        return toggleMinimizeWindow(prev, id);
      }
      return openOrFocusWindow(prev, id);
    });
  }, []);

  // Escape closes power dialog / Start Menu first, otherwise silently zooms back out to 3D desk
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (powerDialog) {
        setPowerDialog(null);
        return;
      }
      if (startOpen) {
        setStartOpen(false);
        return;
      }
      onZoomOutToDesk();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, powerDialog, startOpen, onZoomOutToDesk]);

  // Native non-passive scroll-up listener on empty desktop background silently zooms out to 3D desk
  useEffect(() => {
    const el = desktopRootRef.current;
    if (!el || !active) return;
    const onWheel = (e: WheelEvent) => {
      if (powerDialog) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[role="dialog"], aside, footer')) return;
      if (e.deltaY < -25) {
        e.preventDefault();
        onZoomOutToDesk();
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [active, powerDialog, onZoomOutToDesk]);

  const getWindowExplorerProps = (cfg: XpWindowConfig) => {
    const base = cfg.title[lang];
    if (cfg.id === 'myProjects') {
      return {
        canGoBack: canExplorerGoBack(projectHistory),
        canGoForward: canExplorerGoForward(projectHistory),
        canGoUp: Boolean(selectedProject),
        onGoBack: () => setProjectHistory((prev) => goExplorerBack(prev)),
        onGoForward: () => setProjectHistory((prev) => goExplorerForward(prev)),
        onGoUp: () => handleSelectProject(null),
        addressText: selectedProject ? `${base}/${selectedProject.slug}` : base,
      };
    }
    if (cfg.id === 'services') {
      return {
        canGoBack: canExplorerGoBack(serviceHistory),
        canGoForward: canExplorerGoForward(serviceHistory),
        canGoUp: Boolean(selectedService),
        onGoBack: () => setServiceHistory((prev) => goExplorerBack(prev)),
        onGoForward: () => setServiceHistory((prev) => goExplorerForward(prev)),
        onGoUp: () => handleSelectService(null),
        addressText: selectedService ? `${base}/${selectedService.name[lang]}` : base,
      };
    }
    if (cfg.id === 'documents') {
      return {
        canGoBack: canExplorerGoBack(docHistory),
        canGoForward: canExplorerGoForward(docHistory),
        canGoUp: Boolean(activeDoc),
        onGoBack: () => setDocHistory((prev) => goExplorerBack(prev)),
        onGoForward: () => setDocHistory((prev) => goExplorerForward(prev)),
        onGoUp: () => handleSelectDoc(null),
        addressText: activeDoc
          ? `${base}/${activeDoc === 'about' ? t.docAboutTitle : t.docLegalTitle}`
          : base,
      };
    }
    if (cfg.id === 'pictures') {
      const pic = XP_PICTURES[activePictureIndex] ?? XP_PICTURES[0];
      return {
        canGoBack: canExplorerGoBack(pictureHistory),
        canGoForward: canExplorerGoForward(pictureHistory),
        canGoUp: false,
        onGoBack: () => setPictureHistory((prev) => goExplorerBack(prev)),
        onGoForward: () => setPictureHistory((prev) => goExplorerForward(prev)),
        onGoUp: undefined,
        addressText: pic ? `${base}/${pic.title}` : base,
      };
    }
    return {
      canGoBack: false,
      canGoForward: false,
      canGoUp: false,
      onGoBack: undefined,
      onGoForward: undefined,
      onGoUp: undefined,
      addressText: base,
    };
  };

  const renderAppContent = (id: XpWindowId) => {
    switch (id) {
      case 'myProjects':
        return (
          <MyProjectsApp
            lang={lang}
            selectedProject={selectedProject}
            onSelectProject={handleSelectProject}
            onOpenWindow={handleOpenWindow}
          />
        );
      case 'myCV':
        return <MyCvApp lang={lang} />;
      case 'contact':
        return <ContactMeApp lang={lang} />;
      case 'services':
        return (
          <ServicesApp
            lang={lang}
            selectedService={selectedService}
            onSelectService={handleSelectService}
            onOpenWindow={handleOpenWindow}
          />
        );
      case 'documents':
        return (
          <DocumentsApp
            lang={lang}
            activeDoc={activeDoc}
            onSelectDoc={handleSelectDoc}
            onOpenWindow={handleOpenWindow}
          />
        );
      case 'pictures':
        return (
          <Suspense fallback={null}>
            <PicturesApp
              lang={lang}
              activeIndex={activePictureIndex}
              onSelectIndex={handleSelectPictureIndex}
              onOpenWindow={handleOpenWindow}
            />
          </Suspense>
        );
      case 'music':
        return (
          <Suspense fallback={null}>
            <MusicApp lang={lang} volume={volume} />
          </Suspense>
        );
      case 'calendar':
        return (
          <Suspense fallback={null}>
            <CalendarApp lang={lang} />
          </Suspense>
        );
      case 'minesweeper':
        return (
          <Suspense fallback={null}>
            <MinesweeperApp lang={lang} />
          </Suspense>
        );
      case 'notepad':
        return <NotepadApp value={notepadText} onChange={setNotepadText} />;
      case 'terminal':
        return (
          <TerminalApp
            lang={lang}
            onLogOff={onLogOff}
            onClose={() => handleCloseWindow('terminal')}
          />
        );
      case 'doom':
        return (
          <Suspense fallback={null}>
            <DoomApp lang={lang} />
          </Suspense>
        );
    }
  };

  return (
    <div
      ref={desktopRootRef}
      className="xp-desktop-root relative w-full h-full overflow-hidden select-none bg-[#235ddb]"
    >
      <div
        className={`relative w-full h-full bg-cover bg-center ${
          powerDialog ? 'pointer-events-none' : ''
        }`}
        style={{ backgroundImage: 'url("/img/office-picture.webp")' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setSelectedIcon(null);
            setStartOpen(false);
          }
        }}
      >
      {/* Classic Windows XP Desktop Shortcuts (exact 2-column x 4-row grid matching DesktopAppsLayout.vue) */}
      <nav
        aria-label={lang === 'vi' ? 'Biểu tượng màn hình chính' : 'Desktop shortcuts'}
        className="absolute top-0 left-0 pt-6 pl-6 grid grid-cols-2 gap-x-5 gap-y-4 content-start items-start z-[5] pointer-events-none"
      >
        {desktopApps.map((app) => {
          const isSelected = selectedIcon === app.id;
          return (
            <button
              key={app.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setStartOpen(false);
                setSelectedIcon(app.id);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                handleOpenWindow(app.id);
              }}
              onPointerUp={(e) => {
                if (e.pointerType === 'touch') {
                  e.stopPropagation();
                  handleOpenWindow(app.id);
                }
              }}
              aria-pressed={isSelected}
              className={`pointer-events-auto w-[78px] flex flex-col items-center gap-1.5 bg-transparent border-0 p-0 text-center focus:outline-none ${
                isSelected ? 'xp-icon-active' : ''
              }`}
            >
              <img
                src={app.imgSrc}
                alt=""
                draggable={false}
                className={`w-11 h-11 object-contain select-none ${
                  isSelected ? 'xp-desktop-icon-selected' : ''
                }`}
              />
              <span
                className={`text-xs font-normal leading-[1.2] text-white py-px px-1 max-w-full break-words ${
                  isSelected ? 'bg-[#0B61FF]' : 'bg-transparent xp-desktop-label-shadow'
                }`}
                style={isSelected ? { textShadow: 'none' } : undefined}
              >
                {app.title[lang]}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Open Windows (minimized windows remain mounted & hidden so Music/Minesweeper/Doom state persists) */}
      {openWindows.map((win) => {
        const cfg = XP_WINDOWS.find((w) => w.id === win.id);
        if (!cfg) return null;
        const explorerProps = getWindowExplorerProps(cfg);
        return (
          <div key={win.id} className={win.minimized ? 'hidden' : 'contents'}>
            <XpWindow
              config={cfg}
              lang={lang}
              isActive={activeWindowId === win.id}
              maximized={win.maximized}
              zIndex={win.zIndex}
              canGoBack={explorerProps.canGoBack}
              canGoForward={explorerProps.canGoForward}
              canGoUp={explorerProps.canGoUp}
              addressText={explorerProps.addressText}
              onGoBack={explorerProps.onGoBack}
              onGoForward={explorerProps.onGoForward}
              onGoUp={explorerProps.onGoUp}
              onFocus={() => {
                setStartOpen(false);
                setOpenWindows((prev) => openOrFocusWindow(prev, win.id));
              }}
              onMinimize={() => handleMinimizeWindow(win.id)}
              onToggleMaximize={() => handleToggleMaximize(win.id)}
              onClose={() => handleCloseWindow(win.id)}
              onRectChange={(rect) => handleRectChange(win.id, rect)}
            >
              {renderAppContent(win.id)}
            </XpWindow>
          </div>
        );
      })}

      {/* Clippy Assistant */}
      <XpClippy lang={lang} />

      {/* Classic XP Start Menu */}
      {startOpen && (
        <XpStartMenu
          lang={lang}
          onOpenWindow={handleOpenWindow}
          onLogOff={() => {
            setStartOpen(false);
            setSelectedIcon(null);
            setPowerDialog('logoff');
          }}
          onTurnOff={() => {
            setStartOpen(false);
            setSelectedIcon(null);
            setPowerDialog('shutdown');
          }}
        />
      )}

      {/* Classic XP Bottom Taskbar */}
      <XpTaskbar
        lang={lang}
        onChangeLang={onChangeLang}
        openWindows={openWindows}
        activeWindowId={activeWindowId}
        startOpen={startOpen}
        volume={volume}
        onChangeVolume={onChangeVolume}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
        onToggleStart={() => {
          setSelectedIcon(null);
          setStartOpen((v) => !v);
        }}
        onClickWindowTab={handleClickWindowTab}
      />
      </div>

      {/* Iconic Windows XP 3.6s grayscale desaturation veil over the desktop & taskbar */}
      {powerDialog && (
        <div
          className="xp-desktop-grayscale-veil absolute inset-0 z-[150] pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Vibrant Windows XP Log Off / Turn Off Computer Dialog (stays full color while background turns grayscale) */}
      {powerDialog && (
        <XpPowerDialog
          mode={powerDialog}
          lang={lang}
          onCancel={() => setPowerDialog(null)}
          onSwitchUser={() => {
            setPowerDialog(null);
            onSwitchUser();
          }}
          onLogOff={() => {
            setPowerDialog(null);
            onLogOff();
          }}
          onTurnOff={() => {
            setPowerDialog(null);
            onTurnOff();
          }}
          onRestart={() => {
            setPowerDialog(null);
            onRestart();
          }}
        />
      )}
    </div>
  );
}
