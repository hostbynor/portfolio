import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Languages,
  Music,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getPortfolioContent } from '../data/portfolioData';
import type { ProjectItem } from '../data/portfolioData';
import type { Language } from '../utils/i18n';
import type { PlayUiSound } from '../utils/uiSound';
import { NorLogo } from './NorLogo';

export type MenuTabId = 'projects' | 'awards' | 'story' | 'brand' | 'contact';

interface NavigationMenuProps {
  open: boolean;
  lang: Language;
  onToggleLang?: () => void;
  initialTab?: MenuTabId;
  soundMuted?: boolean;
  sfxVolume?: number;
  onToggleSound?: () => void;
  onChangeSfxVolume?: (nextVolume: number) => void;
  bgmEnabled?: boolean;
  bgmVolume?: number;
  customTrackName?: string | null;
  onToggleBgm?: () => void;
  onChangeBgmVolume?: (nextVolume: number) => void;
  onSelectCustomTrack?: (file: File) => void;
  onClearCustomTrack?: () => void;
  onPlaySound?: PlayUiSound;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onJumpToScene: (sceneId: string, isFinalScene?: boolean) => void;
  onJumpToArchive: (sectionId?: string) => void;
  onOpenCv: () => void;
  onOpenCredentialsVault?: () => void;
}

const EASE_CURTAIN = [0.22, 1, 0.36, 1] as const;
const EASE_EXIT = [0.65, 0, 0.35, 1] as const;
const EASE_SETTLE = [0.16, 1, 0.3, 1] as const;

const menuBackdropVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.24, ease: EASE_SETTLE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.22, ease: EASE_EXIT },
  },
};

const menuCurtainVariants = {
  hidden: { y: '-100%' },
  visible: {
    y: '0%',
    transition: { duration: 0.34, ease: EASE_CURTAIN },
  },
  exit: {
    y: '-100%',
    transition: { duration: 0.28, ease: EASE_EXIT },
  },
};

const panelVariants = {
  enter: (custom: { direction: number; initialOpen: boolean }) => ({
    opacity: 0,
    scale: 0.97,
    x: custom.initialOpen ? 0 : custom.direction >= 0 ? 18 : -18,
    y: custom.initialOpen ? 10 : 0,
  }),
  center: (custom: { direction: number; initialOpen: boolean }) => ({
    opacity: 1,
    scale: 1,
    x: 0,
    y: 0,
    transition: {
      duration: 0.32,
      delay: custom.initialOpen ? 0.06 : 0,
      ease: EASE_SETTLE,
      staggerChildren: 0.045,
      delayChildren: custom.initialOpen ? 0.08 : 0.04,
    },
  }),
  exit: (custom: { direction: number; initialOpen: boolean }) => ({
    opacity: 0,
    scale: 0.97,
    x: custom.direction >= 0 ? -14 : 14,
    transition: {
      duration: 0.18,
      ease: [0.4, 0, 1, 1] as const,
    },
  }),
};

const staggerGroupVariants = {
  enter: { opacity: 1 },
  center: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.12 },
  },
};

const itemVariants = {
  enter: { opacity: 0, scale: 0.93, y: 14 },
  center: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.38, ease: EASE_SETTLE },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: { duration: 0.14 },
  },
};

export function NavigationMenu({
  open,
  lang,
  onToggleLang,
  initialTab = 'projects',
  soundMuted = false,
  sfxVolume = 0.78,
  onToggleSound,
  onChangeSfxVolume,
  bgmEnabled = true,
  bgmVolume = 0.48,
  customTrackName = null,
  onToggleBgm,
  onChangeBgmVolume,
  onSelectCustomTrack,
  onClearCustomTrack,
  onPlaySound,
  onClose,
  onSelectProject,
  onJumpToScene,
  onJumpToArchive,
  onOpenCv,
  onOpenCredentialsVault,
}: NavigationMenuProps) {
  const { owner, projects, awards, storyScenes, brandSwatches, ui } =
    getPortfolioContent(lang);
  const copy = ui.menu;
  const hud = ui.hud;
  const menuTabs = copy.tabs;

  const dialogRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [activeTab, setActiveTab] = useState<MenuTabId>(initialTab);
  const [direction, setDirection] = useState<number>(1);
  const [hasSwitchedTab, setHasSwitchedTab] = useState<boolean>(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
    if (open) {
      setHasSwitchedTab(false);
    }
  }, [initialTab, open]);

  useEffect(() => {
    if (!open) return;

    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.focus({ preventScroll: true });
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const selectTab = (nextId: MenuTabId) => {
    const prevIdx = menuTabs.findIndex((t) => t.id === activeTab);
    const nextIdx = menuTabs.findIndex((t) => t.id === nextId);
    const nextDir: 1 | -1 = nextIdx >= prevIdx ? 1 : -1;
    if (nextId !== activeTab) {
      onPlaySound?.('menu-tab', { direction: nextDir });
    }
    setDirection(nextDir);
    setHasSwitchedTab(true);
    setActiveTab(nextId);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (delta !== 0) {
      e.preventDefault();
      const nextIdx = (idx + delta + menuTabs.length) % menuTabs.length;
      onPlaySound?.('menu-tab', { direction: delta > 0 ? 1 : -1 });
      setDirection(delta);
      setHasSwitchedTab(true);
      setActiveTab(menuTabs[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const handleCopyEmail = async () => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(owner.email);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      onPlaySound?.('action-error');
      return;
    }
    onPlaySound?.('copy-success');
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="nor-menu-overlay"
          variants={menuBackdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-[60] overflow-hidden bg-[#0B0B0C]/65"
        >
          <motion.div
            ref={dialogRef}
            id="menu"
            role="dialog"
            aria-modal="true"
            aria-label={copy.dialogAria}
            tabIndex={-1}
            data-native-scroll="true"
            variants={menuCurtainVariants}
            className="nor-no-scrollbar h-[100svh] w-full overflow-y-auto border-b border-[#E9E7E0]/15 bg-[#0B0B0C] text-[#E9E7E0] shadow-[0_24px_80px_rgba(0,0,0,0.65)] outline-none will-change-transform"
          >
            <div className="mx-auto grid max-w-[900px] gap-8 px-5 pt-6 pb-14 sm:px-8 sm:pt-8">
              {/* Top bar inside menu — moves rigidly with the curtain */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <NorLogo className="text-[40px] text-[#E9E7E0]" />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {onToggleLang && (
                    <motion.button
                      type="button"
                      onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                      onClick={onToggleLang}
                      aria-label={hud.langSwitchAria}
                      whileHover={{ scale: 1.04, transition: { duration: 0.16, ease: EASE_SETTLE } }}
                      whileTap={{ scale: 0.94, transition: { duration: 0.1 } }}
                      className="inline-flex items-center gap-1.5 border border-[#A7ABA6] bg-[#0B0B0C] px-3 py-2 font-osd-nor text-[20px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Languages className="w-4 h-4 text-[#E5372B]" aria-hidden="true" />
                      <span className={lang === 'vi' ? 'text-[#E9E7E0]' : 'text-[#A7ABA6]/70'}>VI</span>
                      <span className="text-[#A7ABA6]/45" aria-hidden="true">/</span>
                      <span className={lang === 'en' ? 'text-[#E9E7E0]' : 'text-[#A7ABA6]/70'}>EN</span>
                    </motion.button>
                  )}
                  {onToggleBgm && (
                    <motion.button
                      type="button"
                      onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                      onClick={onToggleBgm}
                      aria-pressed={bgmEnabled}
                      aria-label={bgmEnabled ? hud.bgmAriaPause : hud.bgmAriaEnable}
                      whileHover={{ scale: 1.04, transition: { duration: 0.16, ease: EASE_SETTLE } }}
                      whileTap={{ scale: 0.94, transition: { duration: 0.1 } }}
                      className="inline-flex items-center gap-1.5 border border-[#A7ABA6] bg-[#0B0B0C] px-3 py-2 font-osd-nor text-[20px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Music
                        className={`w-4 h-4 ${
                          bgmEnabled ? 'text-[#E5372B]' : 'text-[#A7ABA6] opacity-60'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="hidden sm:inline">
                        {bgmEnabled ? hud.bgmOn : hud.bgmOff}
                      </span>
                    </motion.button>
                  )}
                  {onToggleSound && (
                    <motion.button
                      type="button"
                      onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                      onClick={onToggleSound}
                      aria-pressed={!soundMuted}
                      aria-label={soundMuted ? hud.sfxAriaUnmute : hud.sfxAriaMute}
                      whileHover={{ scale: 1.04, transition: { duration: 0.16, ease: EASE_SETTLE } }}
                      whileTap={{ scale: 0.94, transition: { duration: 0.1 } }}
                      className="inline-flex items-center gap-1.5 border border-[#A7ABA6] bg-[#0B0B0C] px-3 py-2 font-osd-nor text-[20px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {soundMuted ? (
                        <VolumeX className="w-4 h-4 text-[#A7ABA6]" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-[#E5372B]" aria-hidden="true" />
                      )}
                      <span className="hidden sm:inline">
                        {soundMuted ? hud.sfxMute : hud.sfxOn}
                      </span>
                    </motion.button>
                  )}
                  <motion.button
                    id="closemenu"
                    type="button"
                    onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                    onClick={onClose}
                    whileHover={{ scale: 1.04, transition: { duration: 0.16, ease: EASE_SETTLE } }}
                    whileTap={{ scale: 0.94, transition: { duration: 0.1 } }}
                    className="border border-[#A7ABA6] bg-[#0B0B0C] px-3.5 py-2 font-osd-nor text-[20px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copy.closeBtn}
                  </motion.button>
                </div>
              </div>

              {/* Minimal Y2K Camcorder Tape Audio / BGM deck */}
              {onToggleBgm && (
                <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E9E7E0]/15 bg-[#1B1B1E]/60 px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                        bgmEnabled ? 'bg-[#E5372B] nor-blink' : 'bg-[#A7ABA6]/40'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="font-osd-nor text-[18px] leading-none tracking-[0.06em] text-[#A7ABA6]">
                        {copy.bgmDeckTitle} · {bgmEnabled ? copy.bgmPlaying : copy.bgmPaused}
                      </p>
                      <p className="text-[13px] text-[#E9E7E0] truncate mt-1">
                        {customTrackName ?? copy.bgmDefaultTrack}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
                    {onChangeSfxVolume && (
                      <label className="inline-flex items-center gap-2 font-osd-nor text-[18px] tracking-[0.06em] text-[#A7ABA6]">
                        <span>{copy.sfxVolLabel}</span>
                        <input
                          type="range"
                          data-testid="menu-sfx-volume"
                          min={0}
                          max={100}
                          value={Math.round(sfxVolume * 100)}
                          aria-label={copy.sfxVolAria}
                          onChange={(e) =>
                            onChangeSfxVolume(Number(e.target.value) / 100)
                          }
                          className="w-24 accent-[#E5372B] cursor-pointer"
                        />
                        <span className="w-9 text-right tabular-nums text-[#E9E7E0]">
                          {Math.round(sfxVolume * 100)}%
                        </span>
                      </label>
                    )}

                    {onChangeBgmVolume && (
                      <label className="inline-flex items-center gap-2 font-osd-nor text-[18px] tracking-[0.06em] text-[#A7ABA6]">
                        <span>{copy.bgmVolLabel}</span>
                        <input
                          type="range"
                          data-testid="menu-bgm-volume"
                          min={0}
                          max={100}
                          value={Math.round(bgmVolume * 100)}
                          aria-label={copy.bgmVolAria}
                          onChange={(e) =>
                            onChangeBgmVolume(Number(e.target.value) / 100)
                          }
                          className="w-24 accent-[#E5372B] cursor-pointer"
                        />
                        <span className="w-9 text-right tabular-nums text-[#E9E7E0]">
                          {Math.round(bgmVolume * 100)}%
                        </span>
                      </label>
                    )}

                    {onSelectCustomTrack && (
                      <>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              onSelectCustomTrack(file);
                            }
                            e.target.value = '';
                          }}
                        />
                        <button
                          type="button"
                          onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 border border-[#A7ABA6]/60 bg-[#0B0B0C] px-2.5 py-1.5 font-osd-nor text-[17px] leading-none tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{copy.bgmChooseFile}</span>
                        </button>
                      </>
                    )}

                    {customTrackName && onClearCustomTrack && (
                      <button
                        type="button"
                        onMouseEnter={() => onPlaySound?.('hover-button', { fromUserGesture: false })}
                        onClick={onClearCustomTrack}
                        title={copy.bgmDefaultTitle}
                        className="inline-flex items-center gap-1 border border-[#E9E7E0]/25 bg-[#0B0B0C] px-2.5 py-1.5 font-osd-nor text-[17px] leading-none tracking-[0.06em] text-[#A7ABA6] hover:border-[#E5372B] hover:text-[#E9E7E0] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{copy.bgmDefaultBtn}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* WAI-ARIA Tablist */}
              <div className="relative">
                <div
                  role="tablist"
                  aria-label={copy.tabsAria}
                  className="flex flex-wrap gap-x-7 gap-y-2"
                >
                  {menuTabs.map((tab, idx) => {
                    const selected = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        ref={(el) => {
                          tabRefs.current[idx] = el;
                        }}
                        role="tab"
                        id={`menu-tab-${tab.id}`}
                        aria-controls={`menu-panel-${tab.id}`}
                        aria-selected={selected}
                        tabIndex={selected ? 0 : -1}
                        onMouseEnter={() => {
                          if (!selected) {
                            onPlaySound?.('hover-tick', { fromUserGesture: false });
                          }
                        }}
                        onClick={() => selectTab(tab.id)}
                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                        className={`relative bg-transparent py-2.5 font-serif-nor text-[clamp(22px,3.2vw,30px)] font-light leading-tight transition-colors duration-200 cursor-pointer whitespace-nowrap origin-left ${
                          selected
                            ? 'text-[#E9E7E0]'
                            : 'text-[#A7ABA6] hover:text-[#E9E7E0]'
                        }`}
                      >
                        <span>{tab.label}</span>
                        {selected && (
                          <motion.span
                            layoutId="nor-menu-tab-underline"
                            transition={{ duration: 0.26, ease: EASE_SETTLE }}
                            aria-hidden="true"
                            className="absolute right-0 bottom-0 left-0 z-10 h-[2px] bg-[#E5372B]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <div
                  aria-hidden="true"
                  className="h-px w-full bg-[#E9E7E0]/20"
                />
              </div>

              {/* Animated Tab Panels wrapper */}
              <div>
                <AnimatePresence mode="wait" custom={{ direction, initialOpen: !hasSwitchedTab }}>
                  {activeTab === 'projects' && (
                    <motion.div
                      key="panel-projects"
                      custom={{ direction, initialOpen: !hasSwitchedTab }}
                      variants={panelVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      role="tabpanel"
                      id="menu-panel-projects"
                      aria-labelledby="menu-tab-projects"
                      className="origin-top"
                    >
                      <motion.ol variants={staggerGroupVariants} className="m-0 list-none p-0">
                        {projects.map((project, idx) => (
                          <motion.li
                            key={project.id}
                            variants={itemVariants}
                            className="border-b border-[#E9E7E0]/15 py-4 origin-left"
                          >
                            <motion.button
                              type="button"
                              whileHover={{ x: 6 }}
                              whileTap={{ scale: 0.99 }}
                              transition={{ duration: 0.2, ease: EASE_SETTLE }}
                              onMouseEnter={() =>
                                onPlaySound?.('hover-card', {
                                  sceneIndex: idx,
                                  fromUserGesture: false,
                                })
                              }
                              onClick={() => {
                                onClose();
                                onSelectProject(project);
                              }}
                              className="group flex w-full flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-left cursor-pointer"
                            >
                              <span className="font-serif-nor text-2xl font-light text-[#E9E7E0] group-hover:text-[#E5372B] transition-colors duration-200">
                                {project.title}
                              </span>
                              <span className="inline-flex items-center gap-1.5 font-osd-nor text-[19px] tracking-[0.06em] text-[#A7ABA6] group-hover:text-[#E9E7E0] transition-colors duration-200">
                                <span>{project.subdomain}</span>
                                <ArrowUpRight
                                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                  aria-hidden="true"
                                />
                              </span>
                            </motion.button>
                            <p className="mt-1 text-sm text-[#A7ABA6]">
                              {project.tapeCode} · {project.roles.join(' / ')} · {project.year}
                            </p>
                          </motion.li>
                        ))}
                      </motion.ol>
                      <motion.div
                        variants={itemVariants}
                        className="mt-6 flex flex-wrap items-center justify-between gap-4 origin-left"
                      >
                        <p className="text-sm text-[#A7ABA6]">{copy.projectsNote}</p>
                        <motion.button
                          type="button"
                          whileHover={{ x: 3 }}
                          whileTap={{ scale: 0.97 }}
                          onMouseEnter={() =>
                            onPlaySound?.('hover-button', {
                              sceneIndex: 1,
                              fromUserGesture: false,
                            })
                          }
                          onClick={() => {
                            onClose();
                            onJumpToArchive('projects');
                          }}
                          className="border-b border-[#E9E7E0] pb-0.5 font-osd-nor text-[19px] tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {copy.projectsAction}
                        </motion.button>
                      </motion.div>
                    </motion.div>
                  )}

                  {activeTab === 'awards' && (
                    <motion.div
                      key="panel-awards"
                      custom={{ direction, initialOpen: !hasSwitchedTab }}
                      variants={panelVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      role="tabpanel"
                      id="menu-panel-awards"
                      aria-labelledby="menu-tab-awards"
                      className="origin-top"
                    >
                      <motion.ol variants={staggerGroupVariants} className="m-0 list-none p-0">
                        {awards.map((award, idx) => (
                          <motion.li
                            key={award.id}
                            variants={itemVariants}
                            onMouseEnter={() =>
                              onPlaySound?.('hover-film-slide', {
                                sceneIndex: idx,
                                fromUserGesture: false,
                              })
                            }
                            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[#E9E7E0]/15 py-4 origin-left hover:bg-[#E9E7E0]/[0.03] transition-colors"
                          >
                            <span className="font-serif-nor text-xl sm:text-2xl font-light text-[#E9E7E0]">
                              {award.title}
                            </span>
                            <small className="font-osd-nor text-[19px] tracking-[0.05em] text-[#A7ABA6] tabular-nums">
                              {award.year} · {award.organizer}
                            </small>
                          </motion.li>
                        ))}
                      </motion.ol>
                      <motion.div
                        variants={itemVariants}
                        className="mt-6 flex flex-wrap items-center justify-between gap-4 origin-left"
                      >
                        <p className="text-sm text-[#A7ABA6]">
                          {owner.education} ({owner.gpa}) · {owner.leadership}
                        </p>
                        <div className="flex flex-wrap items-center gap-5">
                          {onOpenCredentialsVault && (
                            <motion.button
                              type="button"
                              whileHover={{ x: 3 }}
                              whileTap={{ scale: 0.97 }}
                              onMouseEnter={() =>
                                onPlaySound?.('hover-button', {
                                  sceneIndex: 0,
                                  fromUserGesture: false,
                                })
                              }
                              onClick={() => {
                                onClose();
                                onOpenCredentialsVault();
                              }}
                              className="border-b border-[#E5372B] pb-0.5 font-osd-nor text-[19px] tracking-[0.06em] text-[#E5372B] hover:border-[#E9E7E0] hover:text-[#E9E7E0] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {lang === 'vi'
                                ? 'MỞ KHO CHỨNG CHỈ ↗'
                                : 'OPEN CREDENTIALS VAULT ↗'}
                            </motion.button>
                          )}
                          <motion.button
                            type="button"
                            whileHover={{ x: 3 }}
                            whileTap={{ scale: 0.97 }}
                            onMouseEnter={() =>
                              onPlaySound?.('hover-button', {
                                sceneIndex: 1,
                                fromUserGesture: false,
                              })
                            }
                            onClick={() => {
                              onClose();
                              onJumpToArchive('awards');
                            }}
                            className="border-b border-[#E9E7E0] pb-0.5 font-osd-nor text-[19px] tracking-[0.06em] text-[#E9E7E0] hover:border-[#E5372B] hover:text-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {copy.awardsAction}
                          </motion.button>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}

                  {activeTab === 'story' && (
                    <motion.div
                      key="panel-story"
                      custom={{ direction, initialOpen: !hasSwitchedTab }}
                      variants={panelVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      role="tabpanel"
                      id="menu-panel-story"
                      aria-labelledby="menu-tab-story"
                      className="origin-top"
                    >
                      <motion.ol variants={staggerGroupVariants} className="m-0 list-none p-0">
                        {storyScenes.map((scene) => (
                          <motion.li
                            key={scene.id}
                            variants={itemVariants}
                            className="border-b border-[#E9E7E0]/15 py-3.5 origin-left"
                          >
                            <motion.button
                              type="button"
                              whileHover={{ x: 6 }}
                              whileTap={{ scale: 0.99 }}
                              transition={{ duration: 0.2, ease: EASE_SETTLE }}
                              onMouseEnter={() =>
                                onPlaySound?.('hover-card', {
                                  sceneIndex: scene.index,
                                  fromUserGesture: false,
                                })
                              }
                              onClick={() => {
                                onClose();
                                onJumpToScene(scene.id, scene.index === storyScenes.length - 1);
                              }}
                              className="group flex w-full flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-left cursor-pointer"
                            >
                              <span className="font-serif-nor text-2xl font-light text-[#E9E7E0] group-hover:text-[#E5372B] transition-colors duration-200">
                                {scene.code} · {scene.name}
                              </span>
                              <small className="font-osd-nor text-[18px] tracking-[0.05em] text-[#A7ABA6] group-hover:text-[#E9E7E0] transition-colors">
                                {scene.shapeLabel}
                              </small>
                            </motion.button>
                          </motion.li>
                        ))}
                        <motion.li
                          variants={itemVariants}
                          className="border-b border-[#E9E7E0]/15 py-3.5 origin-left"
                        >
                          <motion.button
                            type="button"
                            whileHover={{ x: 6 }}
                            whileTap={{ scale: 0.99 }}
                            transition={{ duration: 0.2, ease: EASE_SETTLE }}
                            onMouseEnter={() =>
                              onPlaySound?.('hover-button', {
                                sceneIndex: 2,
                                fromUserGesture: false,
                              })
                            }
                            onClick={() => {
                              onClose();
                              onJumpToArchive('projects');
                            }}
                            className="group flex w-full flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-left cursor-pointer"
                          >
                            <span className="font-serif-nor text-2xl font-light text-[#E9E7E0] group-hover:text-[#E5372B] transition-colors duration-200">
                              {copy.storyArchiveTitle}
                            </span>
                            <small className="font-osd-nor text-[18px] tracking-[0.05em] text-[#A7ABA6] group-hover:text-[#E9E7E0] transition-colors">
                              {copy.storyArchiveSub}
                            </small>
                          </motion.button>
                        </motion.li>
                      </motion.ol>
                    </motion.div>
                  )}

                  {activeTab === 'brand' && (
                    <motion.div
                      key="panel-brand"
                      custom={{ direction, initialOpen: !hasSwitchedTab }}
                      variants={panelVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      role="tabpanel"
                      id="menu-panel-brand"
                      aria-labelledby="menu-tab-brand"
                      className="space-y-6 origin-top"
                    >
                      <motion.p
                        variants={itemVariants}
                        className="text-base text-[#A7ABA6] max-w-[60ch] origin-left"
                      >
                        {copy.brandDescBefore}
                        {owner.conceptMotto}
                        {copy.brandDescAfter}
                      </motion.p>
                      <motion.div variants={staggerGroupVariants} className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {brandSwatches.map((sw, idx) => (
                          <motion.div
                            key={sw.hex}
                            variants={itemVariants}
                            whileHover={{ y: -3, scale: 1.02 }}
                            transition={{ duration: 0.2, ease: EASE_SETTLE }}
                            onMouseEnter={() =>
                              onPlaySound?.('hover-swatch', {
                                sceneIndex: idx,
                                fromUserGesture: false,
                              })
                            }
                            className="border border-[#E9E7E0]/20 p-3.5 flex flex-col justify-between min-h-[86px]"
                            style={{ backgroundColor: sw.hex, color: sw.textColor }}
                          >
                            <span className="font-osd-nor text-lg tracking-[0.06em]">{sw.name}</span>
                            <span className="font-osd-nor text-base opacity-85">{sw.hex}</span>
                          </motion.div>
                        ))}
                      </motion.div>
                      <motion.div
                        variants={itemVariants}
                        className="flex flex-wrap items-center gap-4 pt-2 origin-left"
                      >
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          onMouseEnter={() =>
                            onPlaySound?.('hover-button', {
                              sceneIndex: 2,
                              fromUserGesture: false,
                            })
                          }
                          onClick={() => {
                            onClose();
                            onJumpToArchive('brand-system');
                          }}
                          className="border border-[#E9E7E0] px-5 py-2.5 font-osd-nor text-[20px] tracking-[0.06em] text-[#E9E7E0] hover:bg-[#E9E7E0] hover:text-[#0B0B0C] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {copy.brandAction}
                        </motion.button>
                      </motion.div>
                    </motion.div>
                  )}

                  {activeTab === 'contact' && (
                    <motion.div
                      key="panel-contact"
                      custom={{ direction, initialOpen: !hasSwitchedTab }}
                      variants={panelVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      role="tabpanel"
                      id="menu-panel-contact"
                      aria-labelledby="menu-tab-contact"
                      className="origin-top"
                    >
                      <motion.ol variants={staggerGroupVariants} className="m-0 list-none p-0">
                        <motion.li
                          variants={itemVariants}
                          className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E9E7E0]/15 py-4 origin-left"
                        >
                          <span className="font-serif-nor text-2xl font-light text-[#E9E7E0]">
                            {copy.contactEmail}
                          </span>
                          <div className="flex flex-wrap items-center gap-3">
                            <a
                              href={`mailto:${owner.email}`}
                              onMouseEnter={() =>
                                onPlaySound?.('hover-button', {
                                  sceneIndex: 0,
                                  fromUserGesture: false,
                                })
                              }
                              className="font-osd-nor text-[20px] text-[#A7ABA6] hover:text-[#E9E7E0] transition-colors break-all"
                            >
                              {owner.email}
                            </a>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.94 }}
                              onMouseEnter={() =>
                                onPlaySound?.('hover-button', {
                                  sceneIndex: 1,
                                  fromUserGesture: false,
                                })
                              }
                              onClick={handleCopyEmail}
                              className="inline-flex items-center gap-1 border border-[#A7ABA6]/60 px-2.5 py-1 font-osd-nor text-base text-[#E9E7E0] hover:border-[#E5372B] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {copiedEmail ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#E5372B]" aria-hidden="true" />
                                  <span>{copy.copied}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{copy.copy}</span>
                                </>
                              )}
                            </motion.button>
                          </div>
                        </motion.li>
                        <motion.li
                          variants={itemVariants}
                          className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E9E7E0]/15 py-4 origin-left"
                        >
                          <span className="font-serif-nor text-2xl font-light text-[#E9E7E0]">
                            {copy.contactPhone}
                          </span>
                          <a
                            href={owner.phoneHref}
                            onMouseEnter={() =>
                              onPlaySound?.('hover-button', {
                                sceneIndex: 1,
                                fromUserGesture: false,
                              })
                            }
                            className="font-osd-nor text-[20px] text-[#A7ABA6] hover:text-[#E9E7E0] transition-colors tabular-nums"
                          >
                            {owner.phone}
                          </a>
                        </motion.li>
                        <motion.li
                          variants={itemVariants}
                          className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E9E7E0]/15 py-4 origin-left"
                        >
                          <span className="font-serif-nor text-2xl font-light text-[#E9E7E0]">
                            {copy.contactGithub}
                          </span>
                          <a
                            href={owner.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onMouseEnter={() =>
                              onPlaySound?.('hover-button', {
                                sceneIndex: 2,
                                fromUserGesture: false,
                              })
                            }
                            className="font-osd-nor text-[20px] text-[#A7ABA6] hover:text-[#E9E7E0] transition-colors"
                          >
                            {owner.githubHandle} ↗
                          </a>
                        </motion.li>
                        <motion.li
                          variants={itemVariants}
                          className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E9E7E0]/15 py-4 origin-left"
                        >
                          <span className="font-serif-nor text-2xl font-light text-[#E9E7E0]">
                            {copy.contactCv}
                          </span>
                          <motion.button
                            type="button"
                            whileHover={{ x: 3 }}
                            whileTap={{ scale: 0.97 }}
                            onMouseEnter={() =>
                              onPlaySound?.('hover-button', {
                                sceneIndex: 2,
                                fromUserGesture: false,
                              })
                            }
                            onClick={() => {
                              onClose();
                              onOpenCv();
                            }}
                            className="font-osd-nor text-[20px] text-[#E9E7E0] border-b border-[#E9E7E0] hover:text-[#E5372B] hover:border-[#E5372B] transition-colors cursor-pointer"
                          >
                            {copy.contactCvAction}
                          </motion.button>
                        </motion.li>
                      </motion.ol>
                      <motion.div variants={itemVariants} className="mt-6 origin-left">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          onMouseEnter={() =>
                            onPlaySound?.('hover-button', {
                              sceneIndex: 3,
                              fromUserGesture: false,
                            })
                          }
                          onClick={() => {
                            onClose();
                            onJumpToArchive('contact');
                          }}
                          className="border border-[#E9E7E0] px-5 py-2.5 font-osd-nor text-[20px] tracking-[0.06em] text-[#E9E7E0] hover:bg-[#E5372B] hover:border-[#E5372B] transition-colors cursor-pointer"
                        >
                          {copy.contactMessageAction}
                        </motion.button>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
