import type { Lang } from '../data/portfolioData';

export type XpPowerDialogMode = 'logoff' | 'shutdown';

interface XpPowerDialogProps {
  mode: XpPowerDialogMode;
  lang: Lang;
  onCancel: () => void;
  onSwitchUser: () => void;
  onLogOff: () => void;
  onTurnOff: () => void;
  onRestart: () => void;
}

export function XpPowerDialog({
  mode,
  lang,
  onCancel,
  onSwitchUser,
  onLogOff,
  onTurnOff,
  onRestart,
}: XpPowerDialogProps) {
  const isVi = lang === 'vi';
  const title =
    mode === 'logoff'
      ? isVi
        ? 'Đăng xuất Windows'
        : 'Log Off Windows'
      : isVi
        ? 'Tắt máy tính'
        : 'Turn off computer';

  const cancelLabel = isVi ? 'Hủy' : 'Cancel';

  return (
    <div
      className="absolute inset-0 z-[155] flex items-center justify-center bg-black/15 select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="xp-power-dialog-title"
        className="xp-power-dialog w-[326px] max-w-[92vw] overflow-hidden border border-[#00237a] shadow-[0_14px_38px_rgba(0,0,0,0.58)]"
      >
        {/* Top Royal Blue Header Bar */}
        <div className="xp-power-header h-[44px] px-4 flex items-center justify-between">
          <h2
            id="xp-power-dialog-title"
            className="text-white text-[16px] font-semibold tracking-tight leading-none"
          >
            {title}
          </h2>
          <img
            src="/img/icons/windows-icon.webp"
            alt=""
            className="w-7 h-7 object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
          />
        </div>

        {/* Crisp Horizontal White-Blue Divider */}
        <div className="xp-power-divider h-[2px] w-full" />

        {/* Center Radial Blue Gradient Body with Glossy XP Action Icons */}
        <div className="xp-power-body h-[132px] px-5 flex items-center justify-center gap-8">
          {mode === 'shutdown' ? (
            <>
              {/* Stand By (brightens & glows on hover identically to Turn Off & Restart) */}
              <button
                type="button"
                onClick={onSwitchUser}
                className="group flex flex-col items-center gap-2 focus:outline-none"
              >
                <span className="xp-power-icon-btn xp-power-icon-standby w-[34px] h-[34px] rounded-[4px] flex items-center justify-center group-hover:brightness-125 group-hover:shadow-[0_0_10px_rgba(255,255,255,0.55)] group-active:brightness-90 transition">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 4v6"
                      stroke="#fff"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M7.5 6.8a7 7 0 1 0 9 0"
                      stroke="#fff"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="text-white text-[12px] font-bold leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)] group-hover:text-white transition">
                  {isVi ? 'Chế độ ngủ' : 'Stand By'}
                </span>
              </button>

              {/* Turn Off (Red Power Button) */}
              <button
                type="button"
                onClick={onTurnOff}
                className="group flex flex-col items-center gap-2 focus:outline-none"
              >
                <span className="xp-power-icon-btn xp-power-icon-turnoff w-[34px] h-[34px] rounded-[4px] flex items-center justify-center group-hover:brightness-125 group-hover:shadow-[0_0_10px_rgba(255,255,255,0.55)] group-active:brightness-90 transition">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 4v6"
                      stroke="#fff"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M7.5 6.8a7 7 0 1 0 9 0"
                      stroke="#fff"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="text-white text-[12px] font-bold leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
                  {isVi ? 'Tắt nguồn' : 'Turn Off'}
                </span>
              </button>

              {/* Restart (Green Spinner Button) */}
              <button
                type="button"
                onClick={onRestart}
                className="group flex flex-col items-center gap-2 focus:outline-none"
              >
                <span className="xp-power-icon-btn xp-power-icon-restart w-[34px] h-[34px] rounded-[4px] flex items-center justify-center group-hover:brightness-125 group-hover:shadow-[0_0_10px_rgba(255,255,255,0.55)] group-active:brightness-90 transition">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 4.5v3.2M12 16.3v3.2M4.5 12h3.2M16.3 12h3.2M6.7 6.7l2.3 2.3M15 15l2.3 2.3M17.3 6.7L15 9M9 15l-2.3 2.3"
                      stroke="#fff"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="text-white text-[12px] font-bold leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
                  {isVi ? 'Khởi động lại' : 'Restart'}
                </span>
              </button>
            </>
          ) : (
            <>
              {/* Switch User */}
              <button
                type="button"
                onClick={onSwitchUser}
                className="group flex flex-col items-center gap-2 focus:outline-none"
              >
                <span className="xp-power-icon-btn xp-power-icon-switch w-[34px] h-[34px] rounded-[4px] flex items-center justify-center group-hover:brightness-125 group-hover:shadow-[0_0_10px_rgba(255,255,255,0.55)] group-active:brightness-90 transition">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="9.5" cy="8.5" r="3.2" fill="#fff" />
                    <path
                      d="M4.5 18.2c0-2.8 2.2-4.7 5-4.7s5 1.9 5 4.7"
                      stroke="#fff"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                    />
                    <path
                      d="M15.5 8.5h4.2m0 0-1.9-1.9m1.9 1.9-1.9 1.9"
                      stroke="#fff"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="text-white text-[12px] font-bold leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
                  {isVi ? 'Đổi người dùng' : 'Switch User'}
                </span>
              </button>

              {/* Log Off */}
              <button
                type="button"
                onClick={onLogOff}
                className="group flex flex-col items-center gap-2 focus:outline-none"
              >
                <span className="xp-power-icon-btn xp-power-icon-logoff w-[34px] h-[34px] rounded-[4px] flex items-center justify-center group-hover:brightness-125 group-hover:shadow-[0_0_10px_rgba(255,255,255,0.55)] group-active:brightness-90 transition">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle
                      cx="15"
                      cy="9"
                      r="4.2"
                      stroke="#fff"
                      strokeWidth="2.3"
                    />
                    <circle cx="15.8" cy="8.2" r="1" fill="#fff" />
                    <path
                      d="M11.8 12.2 5.4 18.6M8.2 15.8l2 2M6.2 17.8l2 2"
                      stroke="#fff"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="text-white text-[12px] font-bold leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
                  {isVi ? 'Đăng xuất' : 'Log Off'}
                </span>
              </button>
            </>
          )}
        </div>

        {/* Bottom Royal Blue Footer Bar with Cancel Button */}
        <div className="xp-power-footer h-[42px] px-4 flex items-center justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="xp-classic-btn min-w-[74px] h-[23px] px-3 text-[11px] font-normal text-black leading-none flex items-center justify-center"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
