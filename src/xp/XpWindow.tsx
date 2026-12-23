import {
  memo,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import type { Lang } from '../data/portfolioData';
import { XP_I18N, XP_MENU_HEADERS, type XpWindowConfig } from './xpData';

export interface XpWindowRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface XpWindowProps {
  config: XpWindowConfig;
  lang: Lang;
  isActive: boolean;
  maximized: boolean;
  zIndex: number;
  canGoBack?: boolean;
  canGoForward?: boolean;
  canGoUp?: boolean;
  addressText?: string;
  onGoBack?: () => void;
  onGoForward?: () => void;
  onGoUp?: () => void;
  onFocus: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  onRectChange?: (rect: XpWindowRect) => void;
  children: ReactNode;
}

export const XpWindow = memo(function XpWindow({
  config,
  lang,
  isActive,
  maximized,
  zIndex,
  canGoBack = false,
  canGoForward = false,
  canGoUp,
  addressText,
  onGoBack,
  onGoForward,
  onGoUp,
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
  onRectChange,
  children,
}: XpWindowProps) {
  const t = XP_I18N[lang];
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false,
  );
  const [pos, setPos] = useState(() => {
    if (typeof window === 'undefined') {
      return { x: config.initPositionX, y: config.initPositionY };
    }
    const maxW = Math.max(320, window.innerWidth - 64);
    const maxH = Math.max(260, window.innerHeight - 104);
    const w = Math.min(config.initWidth, maxW);
    const h = Math.min(config.initHeight, maxH);
    return {
      x: Math.max(12, Math.min(config.initPositionX, Math.max(12, maxW - w))),
      y: Math.max(10, Math.min(config.initPositionY, Math.max(10, maxH - h))),
    };
  });
  const [size, setSize] = useState(() => {
    if (typeof window === 'undefined') {
      return { width: config.initWidth, height: config.initHeight };
    }
    return {
      width: Math.min(config.initWidth, Math.max(config.minWidth, window.innerWidth - 84)),
      height: Math.min(config.initHeight, Math.max(config.minHeight, window.innerHeight - 116)),
    };
  });

  const dragRef = useRef<{
    mode: 'drag' | 'right' | 'bottom' | 'corner';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const posRef = useRef(pos);
  posRef.current = pos;
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const moveRafRef = useRef(0);
  const pendingPointerRef = useRef<{ clientX: number; clientY: number } | null>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      cancelAnimationFrame(moveRafRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const isFull = maximized || isMobile;

  // Report live geometry so the zoomed-out 3D CRT monitor renders exact positions & sizes
  // (only synced on mount, maximize/mobile toggle, and drag/resize end — never per-pixel during drag)
  const onRectChangeRef = useRef(onRectChange);
  onRectChangeRef.current = onRectChange;
  const emitCurrentRect = (full: boolean) => {
    if (!onRectChangeRef.current) return;
    if (full && typeof window !== 'undefined') {
      onRectChangeRef.current({
        x: 0,
        y: 0,
        width: window.innerWidth,
        height: Math.max(200, window.innerHeight - 32),
      });
    } else {
      onRectChangeRef.current({
        x: posRef.current.x,
        y: posRef.current.y,
        width: sizeRef.current.width,
        height: sizeRef.current.height,
      });
    }
  };

  useEffect(() => {
    emitCurrentRect(isFull);
  }, [isFull]);

  const startPointer =
    (mode: 'drag' | 'right' | 'bottom' | 'corner') =>
    (e: ReactPointerEvent<HTMLElement>) => {
      if (maximized || isMobile) return;
      if (mode === 'drag' && (e.target as HTMLElement).closest('button')) return;
      onFocus();
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        mode,
        startX: e.clientX,
        startY: e.clientY,
        origX: posRef.current.x,
        origY: posRef.current.y,
        origW: sizeRef.current.width,
        origH: sizeRef.current.height,
      };
    };

  const applyPendingPointer = () => {
    moveRafRef.current = 0;
    const d = dragRef.current;
    const pt = pendingPointerRef.current;
    if (!d || !pt) return;
    const dx = pt.clientX - d.startX;
    const dy = pt.clientY - d.startY;
    if (d.mode === 'drag') {
      const maxX = Math.max(40, window.innerWidth - 180);
      const maxY = Math.max(40, window.innerHeight - 120);
      const nextPos = {
        x: Math.max(0, Math.min(maxX, d.origX + dx)),
        y: Math.max(0, Math.min(maxY, d.origY + dy)),
      };
      posRef.current = nextPos;
      setPos(nextPos);
    } else {
      const maxW = Math.max(config.minWidth, window.innerWidth - posRef.current.x - 40);
      const maxH = Math.max(config.minHeight, window.innerHeight - posRef.current.y - 76);
      const nextSize = {
        width:
          d.mode === 'right' || d.mode === 'corner'
            ? Math.max(config.minWidth, Math.min(maxW, d.origW + dx))
            : sizeRef.current.width,
        height:
          d.mode === 'bottom' || d.mode === 'corner'
            ? Math.max(config.minHeight, Math.min(maxH, d.origH + dy))
            : sizeRef.current.height,
      };
      sizeRef.current = nextSize;
      setSize(nextSize);
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (!dragRef.current) return;
    pendingPointerRef.current = { clientX: e.clientX, clientY: e.clientY };
    if (!moveRafRef.current) {
      moveRafRef.current = requestAnimationFrame(applyPendingPointer);
    }
  };

  const endPointer = () => {
    if (moveRafRef.current) {
      cancelAnimationFrame(moveRafRef.current);
      applyPendingPointer();
    }
    if (dragRef.current) {
      dragRef.current = null;
      pendingPointerRef.current = null;
      emitCurrentRect(isFull);
    }
  };

  const style: CSSProperties = isFull
    ? {
        position: 'absolute',
        inset: '0 0 32px 0',
        width: '100%',
        height: 'calc(100% - 32px)',
        zIndex,
      }
    : {
        position: 'absolute',
        left: 0,
        top: 0,
        width: `${size.width}px`,
        height: `${size.height}px`,
        transform: `translate(${pos.x}px, ${pos.y}px)`,
        zIndex,
      };

  const menuItems = XP_MENU_HEADERS[config.menuHeaderItemsId][lang];
  const windowTitle = config.title[lang];

  return (
    <section
      role="dialog"
      aria-label={windowTitle}
      style={style}
      onMouseDown={onFocus}
      className={`xp-window xp-window-shell flex flex-col overflow-hidden rounded-t-lg border-[3px] shadow-2xl ${
        isActive ? 'border-[#0831D9]' : 'border-[#6582F5]'
      }`}
    >
      {/* Classic XP Luna Title Bar matching Window.vue */}
      <div
        onPointerDown={startPointer('drag')}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onDoubleClick={() => {
          if (config.resizable && !isMobile) onToggleMaximize();
        }}
        className={`h-7 shrink-0 flex items-center justify-between px-1.5 select-none ${
          isActive ? 'xp-titlebar-active' : 'xp-titlebar-inactive'
        } ${!isFull ? 'cursor-grab active:cursor-grabbing' : ''}`}
      >
        <div className="flex items-center gap-1.5 min-w-0 pr-2">
          <img src={config.iconSrc} alt="" className="w-4 h-4 shrink-0" />
          <h3 className="xp-font-trebuchet text-white text-[13px] font-bold truncate xp-text-shadow leading-none">
            {windowTitle}
          </h3>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            aria-label={`Minimize ${windowTitle}`}
            onClick={(e) => {
              e.stopPropagation();
              onMinimize();
            }}
            className={`xp-win-btn-blue flex items-center justify-center hover:brightness-110 active:brightness-90 ${
              isActive ? 'opacity-100' : 'opacity-70'
            }`}
          >
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
              <rect x="1.5" y="7.5" width="7.5" height="2" rx="0.3" fill="#ffffff" />
            </svg>
          </button>

          {config.resizable && !isMobile && (
            <button
              type="button"
              aria-label={maximized ? `Restore ${windowTitle}` : `Maximize ${windowTitle}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleMaximize();
              }}
              className={`xp-win-btn-blue flex items-center justify-center hover:brightness-110 active:brightness-90 ${
                isActive ? 'opacity-100' : 'opacity-70'
              }`}
            >
              {maximized ? (
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
                  <rect x="3.5" y="1.5" width="6" height="5.5" stroke="#ffffff" strokeWidth="1.2" />
                  <rect x="1.5" y="4" width="6" height="5.5" fill="#1e63eb" stroke="#ffffff" strokeWidth="1.2" />
                </svg>
              ) : (
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
                  <rect x="1.5" y="2" width="8" height="7" stroke="#ffffff" strokeWidth="1.4" />
                  <rect x="1.5" y="2" width="8" height="2.2" fill="#ffffff" />
                </svg>
              )}
            </button>
          )}

          <button
            type="button"
            aria-label={`Close ${windowTitle}`}
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className={`xp-win-btn-close flex items-center justify-center hover:brightness-110 active:brightness-90 ${
              isActive ? 'opacity-100' : 'opacity-70'
            }`}
          >
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
              <path
                d="M2.2 2.2L8.8 8.8M8.8 2.2L2.2 8.8"
                stroke="#ffffff"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Optional Classic XP Menu Bar matching WindowHeaderDropdown.vue */}
      {menuItems.length > 0 && (
        <div className="xp-window-bar h-[22px] shrink-0 flex items-center justify-between pl-1 border-b border-black/15 text-[11px] text-black select-none">
          <div className="flex items-center gap-0.5 overflow-x-auto">
            {menuItems.map((item) => (
              <span
                key={item}
                className="px-1.5 py-0.5 hover:bg-[#1660E8] hover:text-white whitespace-nowrap leading-none"
              >
                {item}
              </span>
            ))}
          </div>
          {config.windowsHeaderLogo && (
            <div className="hidden sm:flex items-center justify-center h-full px-2 border-l border-black/10 bg-white">
              <img
                src="/img/icons/windows-header-window-icon.webp"
                alt=""
                className="w-4 h-4 object-contain"
              />
            </div>
          )}
        </div>
      )}

      {/* Explorer Toolbar + Address Bar matching WindowHeaderTools.vue & WindowHeaderSearch.vue */}
      {config.headerToolsId && (
        <>
          <div className="xp-window-bar h-[38px] shrink-0 flex items-center gap-0.5 px-1.5 border-b border-black/15 text-[11px] text-black select-none overflow-hidden">
            <button
              type="button"
              disabled={!canGoBack}
              onClick={onGoBack}
              title={t.back}
              className={`xp-header-tool-btn inline-flex items-center gap-1 px-1.5 h-[30px] rounded-[2px] border border-transparent ${
                canGoBack ? 'text-black' : 'opacity-45 grayscale cursor-default'
              }`}
            >
              <img
                src="/img/icons/windows-header-tools/back-arrow-green-icon.webp"
                alt=""
                className="w-[22px] h-[22px]"
              />
              <span className="whitespace-nowrap">{t.back}</span>
              <span className="xp-down-arrow ml-0.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              disabled={!canGoForward}
              onClick={onGoForward}
              aria-label={t.forward}
              title={t.forward}
              className={`xp-header-tool-btn inline-flex items-center gap-1 px-1 h-[30px] rounded-[2px] border border-transparent ${
                canGoForward ? 'text-black' : 'opacity-45 grayscale cursor-default'
              }`}
            >
              <img
                src="/img/icons/windows-header-tools/right-arrow-green-icon.webp"
                alt=""
                className="w-[22px] h-[22px]"
              />
              <span className="xp-down-arrow" aria-hidden="true" />
            </button>

            <button
              type="button"
              disabled={!(canGoUp ?? canGoBack)}
              onClick={onGoUp ?? onGoBack}
              aria-label="Up"
              title="Up"
              className={`xp-header-tool-btn inline-flex items-center justify-center px-1.5 h-[30px] rounded-[2px] border border-transparent ${
                canGoUp ?? canGoBack ? '' : 'opacity-80 cursor-default'
              }`}
            >
              <img
                src="/img/icons/windows-header-tools/folder-opening-icon.webp"
                alt=""
                className="w-[22px] h-[22px]"
              />
            </button>

            <div className="h-[24px] w-px bg-black/15 mx-1" />

            <div className="xp-header-tool-btn inline-flex items-center gap-1 px-1.5 h-[30px] rounded-[2px] border border-transparent text-black">
              <img
                src="/img/icons/windows-header-tools/magnifier-icon.webp"
                alt=""
                className="w-[22px] h-[22px]"
              />
              <span className="hidden sm:inline whitespace-nowrap">{t.search}</span>
            </div>

            <div className="xp-header-tool-btn inline-flex items-center gap-1 px-1.5 h-[30px] rounded-[2px] border border-transparent text-black">
              <img
                src="/img/icons/windows-header-tools/folder-open-icon.webp"
                alt=""
                className="w-[22px] h-[22px]"
              />
              <span className="hidden sm:inline whitespace-nowrap">{t.files}</span>
            </div>

            <div className="h-[24px] w-px bg-black/15 mx-1" />

            <div className="xp-header-tool-btn inline-flex items-center gap-1 px-1.5 h-[30px] rounded-[2px] border border-transparent text-black">
              <img
                src="/img/icons/windows-header-tools/projects.webp"
                alt=""
                className="w-[22px] h-[22px]"
              />
              <span className="xp-down-arrow" aria-hidden="true" />
            </div>
          </div>

          {config.isSearchVisible && (
            <div className="xp-window-search-bar h-[24px] shrink-0 flex items-center gap-1.5 px-2 text-[11px] text-black select-none">
              <span className="text-black/50 whitespace-nowrap">{t.address}</span>
              <div className="flex-1 h-[19px] bg-white border border-blue-400 pl-1 pr-0.5 flex items-center justify-between gap-1.5 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <img src={config.iconSrc} alt="" className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate text-[11px] text-black">
                    {addressText || windowTitle}
                  </span>
                </div>
                <img
                  src="/img/icons/windows-header-tools/down-icon.webp"
                  alt=""
                  className="w-4 h-4 shrink-0"
                />
              </div>
              <div className="hidden sm:flex items-center gap-1 text-[11px] text-black pl-0.5 pr-1">
                <img
                  src="/img/icons/windows-header-tools/right-green-arrow-icon.webp"
                  alt=""
                  className="w-4 h-4"
                />
                <span>{t.go}</span>
              </div>
            </div>
          )}
        </>
      )}

      {/* Window Body */}
      <div className="xp-window-content flex-1 min-h-0 flex flex-col bg-white text-black overflow-hidden relative">
        {children}
      </div>

      {/* Resize Handles */}
      {config.resizable && !isFull && (
        <>
          <div
            onPointerDown={startPointer('right')}
            onPointerMove={onPointerMove}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            className="absolute top-7 right-0 bottom-2 w-1.5 cursor-ew-resize"
          />
          <div
            onPointerDown={startPointer('bottom')}
            onPointerMove={onPointerMove}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            className="absolute left-0 right-2 bottom-0 h-1.5 cursor-ns-resize"
          />
          <div
            onPointerDown={startPointer('corner')}
            onPointerMove={onPointerMove}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            className="absolute right-0 bottom-0 w-3 h-3 cursor-nwse-resize"
          />
        </>
      )}
    </section>
  );
});
