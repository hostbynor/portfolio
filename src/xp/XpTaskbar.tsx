import { useEffect, useState } from 'react';
import type { Lang } from '../data/portfolioData';
import { XP_I18N, XP_WINDOWS, type XpWindowId } from './xpData';
import type { OpenWindowEntry } from './xpLogic';
import { XpFlagIcon } from './XpFlagIcon';

interface XpTaskbarProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  openWindows: OpenWindowEntry[];
  activeWindowId: XpWindowId | null;
  startOpen: boolean;
  volume: number;
  onChangeVolume: (v: number) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onToggleStart: () => void;
  onClickWindowTab: (id: XpWindowId) => void;
}

function formatXpTime(): string {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function XpTaskbar({
  lang,
  onChangeLang,
  openWindows,
  activeWindowId,
  startOpen,
  volume,
  onChangeVolume,
  isFullscreen,
  onToggleFullscreen,
  onToggleStart,
  onClickWindowTab,
}: XpTaskbarProps) {
  const t = XP_I18N[lang];
  const [clock, setClock] = useState(formatXpTime);
  const [showLangPop, setShowLangPop] = useState(false);
  const [showVolPop, setShowVolPop] = useState(false);
  const [showFullscreenTip, setShowFullscreenTip] = useState(false);

  useEffect(() => {
    setClock(formatXpTime());
    const id = window.setInterval(() => setClock(formatXpTime()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const showId = window.setTimeout(() => setShowFullscreenTip(true), 3200);
    const hideId = window.setTimeout(() => setShowFullscreenTip(false), 9200);
    return () => {
      window.clearTimeout(showId);
      window.clearTimeout(hideId);
    };
  }, []);

  const toggleFullscreen = () => {
    setShowFullscreenTip(false);
    onToggleFullscreen();
  };

  const otherLang: Lang = lang === 'en' ? 'vi' : 'en';

  return (
    <footer className="xp-taskbar absolute inset-x-0 bottom-0 h-[30px] flex items-center justify-between z-[110] select-none">
      {/* Left: Start Button + Open Window Pellets */}
      <div className="flex items-center h-full min-w-0 flex-1 overflow-hidden">
        <button
          type="button"
          onClick={() => {
            setShowLangPop(false);
            setShowVolPop(false);
            onToggleStart();
          }}
          aria-expanded={startOpen}
          className="xp-start-btn h-full max-h-full min-w-[98px] pl-[8px] pr-[18px] py-0 m-0 border-0 box-border flex items-center gap-[5px] text-white shrink-0 leading-none overflow-hidden"
        >
          <img
            src="/img/icons/windows-icon.webp"
            alt=""
            className="h-[22px] w-auto object-contain shrink-0 self-center translate-y-[2px] drop-shadow-[1px_1px_1px_rgba(0,0,0,0.45)]"
          />
          <span className="leading-none whitespace-nowrap -mt-[1px]">{t.startBtn}</span>
        </button>

        {/* Open Window Tabs */}
        <div className="flex items-center gap-1 px-2 h-full min-w-0 overflow-x-auto">
          {openWindows.map((win) => {
            const cfg = XP_WINDOWS.find((w) => w.id === win.id);
            if (!cfg) return null;
            const isCurrent = activeWindowId === win.id && !win.minimized;
            return (
              <button
                key={win.id}
                type="button"
                onClick={() => onClickWindowTab(win.id)}
                className={`h-[24px] max-w-[156px] min-w-[96px] px-2 rounded-[3px] flex items-center gap-1.5 text-white text-[11px] truncate transition-colors ${
                  isCurrent ? 'xp-pellet-active' : 'xp-pellet-inactive hover:brightness-110'
                }`}
              >
                <img src={cfg.iconSrc} alt="" className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate leading-none">{cfg.title[lang]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right System Tray */}
      <div className="xp-systray relative h-full pl-2.5 pr-3.5 flex items-center gap-2 text-white shrink-0">
        {/* Language Flag Switcher */}
        <button
          type="button"
          aria-label={t.language}
          title={t.localeName}
          onClick={() => {
            setShowVolPop(false);
            setShowLangPop((v) => !v);
          }}
          className="flex items-center gap-1 px-1 py-0.5 rounded hover:bg-white/15"
        >
          <XpFlagIcon lang={lang} className="w-4 h-3" />
          <span className="text-[10px] font-bold uppercase leading-none">
            {lang.toUpperCase()}
          </span>
        </button>

        {/* Fullscreen Button */}
        <button
          type="button"
          aria-label={isFullscreen ? t.exitFullscreen : t.fullscreen}
          title={isFullscreen ? t.exitFullscreen : t.fullscreen}
          onClick={toggleFullscreen}
          className="p-0.5 rounded hover:bg-white/15"
        >
          <img
            src="/img/icons/full-screen-icon-sm.webp"
            alt=""
            className="w-4 h-4 object-contain"
          />
        </button>

        {/* Volume Button */}
        <button
          type="button"
          aria-label={t.volume}
          title={t.volume}
          onClick={() => {
            setShowLangPop(false);
            setShowVolPop((v) => !v);
          }}
          className="p-0.5 rounded hover:bg-white/15"
        >
          <img
            src={
              volume === 0
                ? '/img/icons/mute-icon-sm.webp'
                : '/img/icons/volume-icon-sm.webp'
            }
            alt=""
            className="w-4 h-4 object-contain"
          />
        </button>

        {/* Live Clock */}
        <time className="text-[11px] font-medium tabular-nums pl-0.5">{clock}</time>

        {/* Language Popup */}
        {showLangPop && (
          <div className="absolute bottom-9 right-10 w-36 rounded-t-md overflow-hidden bg-[#6582F5] p-[2px] shadow-xl z-[140]">
            <div className="xp-titlebar-active h-6 px-2 flex items-center gap-1.5 text-white text-[11px] font-bold">
              <XpFlagIcon lang={lang} className="w-3.5 h-2.5" />
              <span className="truncate">{t.language}</span>
            </div>
            <div className="bg-[#ffffe1] p-1.5 flex flex-col gap-1">
              {(['en', 'vi'] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    onChangeLang(code);
                    setShowLangPop(false);
                  }}
                  className={`w-full px-2 py-1 rounded-[2px] flex items-center gap-2 text-left text-[11px] ${
                    lang === code
                      ? 'bg-[#316AC5] text-white font-bold'
                      : 'text-black hover:bg-[#e7e4c5]'
                  }`}
                >
                  <XpFlagIcon lang={code} className="w-4 h-3" />
                  <span>{code === 'en' ? 'English' : 'Tiếng Việt'}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  onChangeLang(otherLang);
                  setShowLangPop(false);
                }}
                className="sr-only"
              >
                Toggle language
              </button>
            </div>
          </div>
        )}

        {/* Classic Windows XP Vertical Volume Control Popup (exact UnMugViolet/portfolio style) */}
        {showVolPop && (
          <div className="absolute bottom-[30px] right-2 w-[98px] rounded-t-[6px] overflow-hidden bg-[#0831D9] p-[2px] shadow-[2px_3px_10px_rgba(0,0,0,0.45)] z-[140]">
            <div className="xp-titlebar-active h-[22px] px-1.5 flex items-center gap-1.5 text-white text-[11px] font-bold">
              <img
                src="/img/icons/volume-icon-sm.webp"
                alt=""
                className="w-3.5 h-3.5 shrink-0 object-contain"
              />
              <span className="truncate leading-none">{t.volumeControl}</span>
            </div>
            <div className="bg-[#f4f1df] h-[166px] px-2 py-3 flex items-center justify-between text-black border border-white/80">
              <span className="text-[11px] font-normal leading-tight select-none text-black">
                {t.volume}
              </span>
              <div className="relative h-[132px] w-[26px] flex items-center justify-center">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={volume}
                  aria-label={t.volume}
                  onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                  className="xp-vol-slider"
                />
              </div>
            </div>
          </div>
        )}

        {/* Classic XP Yellow Notification Balloon */}
        {showFullscreenTip && (
          <div className="hidden md:block absolute bottom-10 right-10 bg-[#ffffe1] border border-black rounded-lg px-3 py-2 pr-7 text-[11px] text-black shadow-lg whitespace-nowrap z-[130]">
            <button
              type="button"
              aria-label={t.clippyClose}
              onClick={() => setShowFullscreenTip(false)}
              className="absolute top-1.5 right-1.5 w-4 h-4 rounded text-[10px] leading-none text-gray-500 hover:bg-[#ffa90c] hover:text-white flex items-center justify-center"
            >
              ✕
            </button>
            <div className="flex items-center gap-1.5 font-bold mb-0.5">
              <img src="/img/icons/info-icon.webp" alt="" className="w-3.5 h-3.5" />
              <span>{t.fullscreenTitle}</span>
            </div>
            <p className="leading-snug">{t.fullscreenLine1}</p>
            <p className="leading-snug">{t.fullscreenLine2}</p>
          </div>
        )}
      </div>
    </footer>
  );
}
