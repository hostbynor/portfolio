import { useState } from 'react';
import type { Lang } from '../data/portfolioData';
import { XP_I18N } from './xpData';
import { XpFlagIcon } from './XpFlagIcon';

interface XpLoginScreenProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onLogin: () => void;
  onExitToDesk: () => void;
}

export function XpLoginScreen({
  lang,
  onChangeLang,
  onLogin,
  onExitToDesk,
}: XpLoginScreenProps) {
  const t = XP_I18N[lang];
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const otherLang: Lang = lang === 'en' ? 'vi' : 'en';

  return (
    <section
      className="xp-login-root relative w-full h-full flex flex-col justify-between overflow-hidden select-none"
      aria-label="Windows XP Login"
      onClick={(e) => {
        if (e.target === e.currentTarget) setLangMenuOpen(false);
      }}
    >
      {/* Top dark royal blue bar */}
      <div className="xp-login-topbar w-full h-[10.5%] min-h-[44px] sm:min-h-[54px] max-h-[96px] shrink-0" />

      {/* Center periwinkle-blue stage with exact 50/50 Windows XP Welcome split extending to right edge */}
      <div className="flex-1 min-h-0 flex items-center justify-center">
        <div className="w-full h-full flex flex-col md:flex-row items-center justify-center gap-6 md:gap-0">
          {/* Left branding column */}
          <div className="w-full md:w-1/2 flex flex-col items-center md:items-end text-center md:text-right px-6 md:pl-10 md:pr-10">
            <img
              src="/img/nor-logo-white.webp"
              alt="Portfolio XP"
              className="w-48 sm:w-56 md:w-64 h-auto mb-4 drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
            />
            <p className="text-white text-[15px] sm:text-[17px] md:text-[19px] font-medium leading-snug max-w-[360px]">
              {t.loginToBegin}
            </p>
          </div>

          {/* Center thin vertical white fade-out divider */}
          <div
            className="hidden md:block w-px h-[76%] xp-login-divider shrink-0"
            aria-hidden="true"
          />

          {/* Right user account column — flush to right screen edge so hover banner extends to edge */}
          <div className="w-full md:w-1/2 flex justify-center md:justify-start pl-6 pr-6 md:pl-8 md:pr-0">
            <button
              type="button"
              onClick={onLogin}
              className="xp-login-card group w-full min-h-[84px] pl-3.5 pr-8 py-3 flex items-start gap-4 text-left text-white focus:outline-none"
            >
              <div className="w-[58px] h-[58px] rounded-[5px] overflow-hidden border-2 border-[#dce8ff] group-hover:border-[#f6c72a] group-focus-visible:border-[#f6c72a] shadow-[0_2px_6px_rgba(0,0,0,0.38)] shrink-0 bg-[#1442A7] transition-colors">
                <img
                  src="/img/nor-avatar.webp"
                  alt="Trần Nhật Phúc (Nor)"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 pt-0.5">
                <div className="text-[20px] sm:text-[22px] font-normal leading-tight text-white">
                  Nor
                </div>
                <div className="text-[12px] sm:text-[13px] text-[#dbeafe]/90 mt-0.5 leading-snug">
                  {t.loginSubtitle}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom dark royal blue bar with Turn off computer + explainer + EN/VI switcher */}
      <div className="xp-login-botbar w-full h-[12%] min-h-[58px] sm:min-h-[72px] max-h-[106px] shrink-0 px-4 sm:px-10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 sm:gap-6">
          {/* Turn off computer -> real shutdown & exit to 3D desk */}
          <button
            type="button"
            onClick={onExitToDesk}
            className="group inline-flex items-center gap-2.5 text-white text-[15px] sm:text-[17px] font-normal transition-opacity"
          >
            <img
              src="/img/icons/shutdown-icon.webp"
              alt=""
              className="w-7 h-7 shrink-0 group-hover:brightness-115 transition"
            />
            <span className="whitespace-nowrap group-hover:brightness-115 transition">
              {t.turnOffComputer}
            </span>
          </button>

          {/* Subtle EN / VI Language Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((v) => !v)}
              aria-expanded={langMenuOpen}
              className="inline-flex items-center gap-1.5 text-white/90 hover:text-white transition-colors text-[12px] sm:text-[13px] font-medium px-2 py-1 rounded border border-white/25 bg-white/10"
            >
              <XpFlagIcon lang={lang} className="w-5 h-3.5" />
              <span className="whitespace-nowrap">{t.localeName}</span>
              <span className="text-[10px] opacity-80">▾</span>
            </button>

            {langMenuOpen && (
              <div
                role="menu"
                className="absolute bottom-full left-0 mb-2 min-w-[144px] rounded border border-white/40 bg-[#0b3ba8] shadow-xl overflow-hidden z-20"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onChangeLang(otherLang);
                    setLangMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 flex items-center gap-2.5 text-left text-[13px] text-white hover:bg-[#1c59d4] transition-colors"
                >
                  <XpFlagIcon lang={otherLang} className="w-5 h-3.5" />
                  <span>{t.otherLocaleName}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="hidden sm:block text-white/90 text-[12px] md:text-[13px] font-normal leading-snug max-w-[360px] text-left">
          {t.loginExplainer}
        </p>
      </div>
    </section>
  );
}
