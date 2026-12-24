import type { Lang } from '../data/portfolioData';
import { XP_I18N, XP_WINDOWS, type XpWindowId } from './xpData';

interface XpStartMenuProps {
  lang: Lang;
  onOpenWindow: (id: XpWindowId) => void;
  onLogOff: () => void;
  onTurnOff: () => void;
}

export function XpStartMenu({
  lang,
  onOpenWindow,
  onLogOff,
  onTurnOff,
}: XpStartMenuProps) {
  const t = XP_I18N[lang];
  const leftApps = XP_WINDOWS.filter((w) => w.headerPosition === 'left');
  const rightApps = XP_WINDOWS.filter((w) => w.headerPosition === 'right');

  return (
    <aside
      role="menu"
      aria-label="Start Menu"
      className="xp-start-menu absolute left-0 bottom-[30px] w-[336px] sm:w-[412px] max-w-[94vw] max-h-[calc(100%-34px)] flex flex-col rounded-t-[6px] overflow-hidden shadow-2xl border border-[#0f48b5] z-[120] select-none"
    >
      {/* Glossy Blue Top User Header */}
      <div className="xp-start-header h-14 px-2.5 flex items-center gap-2.5 shrink-0">
        <div className="w-11 h-11 rounded-[4px] border-2 border-white/90 overflow-hidden shadow shrink-0 bg-[#1442A7]">
          <img
            src="/img/nor-avatar.webp"
            alt="Trần Nhật Phúc (Nor)"
            className="w-full h-full object-cover"
          />
        </div>
        <span className="text-white text-[17px] font-bold xp-text-shadow">Nor</span>
      </div>

      {/* Orange Accent Separator */}
      <div className="xp-orange-hr w-full shrink-0" />

      {/* Two-Column Body */}
      <div className="flex flex-1 min-h-0 overflow-y-auto sm:min-h-[385px] bg-white">
        {/* Left White Column (Primary Portfolio & System Apps) */}
        <div className="w-[53%] bg-white p-1.5 flex flex-col gap-1">
          {leftApps.map((app) => (
            <button
              key={app.id}
              type="button"
              role="menuitem"
              onClick={() => onOpenWindow(app.id)}
              className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-[3px] text-left hover:bg-[#316AC5] hover:text-white group transition-colors"
            >
              <img
                src={app.imgSrc}
                alt=""
                className="w-8 h-8 object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[12px] font-bold leading-tight text-black group-hover:text-white truncate">
                  {app.title[lang]}
                </div>
                {app.subtitle && (
                  <div className="text-[10px] leading-tight text-[#6b7280] group-hover:text-blue-100 truncate">
                    {app.subtitle[lang]}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Right Light-Blue Column (Personal Folders & Utilities) */}
        <div className="w-[47%] bg-[#D3E5FB] border-l border-[#95BDEE] p-1.5 flex flex-col gap-1">
          {rightApps.map((app) => (
            <button
              key={app.id}
              type="button"
              role="menuitem"
              onClick={() => onOpenWindow(app.id)}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-[3px] text-left text-[#0A246A] hover:bg-[#316AC5] hover:text-white transition-colors"
            >
              <img
                src={app.iconSrc}
                alt=""
                className="w-6 h-6 object-contain shrink-0"
              />
              <span className="text-[12px] font-semibold leading-tight truncate">
                {app.title[lang]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Glossy Blue Action Bar: Log Off & Turn Off Computer */}
      <div className="xp-start-footer h-11 px-3 flex items-center justify-end gap-4 shrink-0">
        <button
          type="button"
          onClick={onLogOff}
          className="inline-flex items-center gap-1.5 text-white text-[12px] font-medium px-2 py-1 rounded hover:bg-white/15 transition-colors"
        >
          <img
            src="/img/icons/key-log-icon.webp"
            alt=""
            className="w-6 h-6 shrink-0"
          />
          <span className="whitespace-nowrap">{t.logOff}</span>
        </button>

        <button
          type="button"
          onClick={onTurnOff}
          className="inline-flex items-center gap-1.5 text-white text-[12px] font-medium px-2 py-1 rounded hover:bg-white/15 transition-colors"
        >
          <img
            src="/img/icons/shutdown-icon.webp"
            alt=""
            className="w-6 h-6 shrink-0"
          />
          <span className="whitespace-nowrap">{t.turnOffComputer}</span>
        </button>
      </div>
    </aside>
  );
}
