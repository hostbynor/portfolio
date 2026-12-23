import { useEffect, useState } from 'react';
import { PORTFOLIO_PROFILE, type Lang } from '../data/portfolioData';
import { XP_I18N } from './xpData';

const CLIPPY_STORAGE_KEY = 'xp-clippy-dismissed';

interface XpClippyProps {
  lang: Lang;
}

export function XpClippy({ lang }: XpClippyProps) {
  const t = XP_I18N[lang];
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(CLIPPY_STORAGE_KEY) === '1') return;
    } catch {
      // ignore
    }
    const timer = window.setTimeout(() => setVisible(true), 16000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const dismissForever = () => {
    try {
      window.localStorage.setItem(CLIPPY_STORAGE_KEY, '1');
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <div className="absolute bottom-11 right-4 z-[105] flex items-end gap-2 select-none">
      <div className="relative max-w-[230px] bg-gradient-to-b from-[#ffffe1] to-[#fef3c7] border border-black rounded p-3 shadow-lg text-black">
        <button
          type="button"
          aria-label={t.clippyClose}
          onClick={() => setVisible(false)}
          className="absolute top-1.5 right-1.5 w-4 h-4 rounded text-[10px] text-gray-500 hover:bg-[#ffa90c] hover:text-white flex items-center justify-center"
        >
          ✕
        </button>

        <p className="text-[12px] font-bold mb-1 pr-3">{t.clippyGreeting}</p>
        <p className="text-[11px] leading-snug mb-2.5">{t.clippyMessage}</p>

        <div className="flex flex-col gap-1.5">
          <a
            href={PORTFOLIO_PROFILE.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="xp-classic-btn text-[11px] text-center py-1 px-2 text-black no-underline"
          >
            {t.clippyStar}
          </a>
          <a
            href={PORTFOLIO_PROFILE.coffeeUrl}
            target="_blank"
            rel="noreferrer"
            className="xp-classic-btn text-[11px] text-center py-1 px-2 text-black no-underline"
          >
            {t.clippyCoffee}
          </a>
        </div>

        <button
          type="button"
          onClick={dismissForever}
          className="mt-2 text-[10px] text-gray-600 underline hover:text-black"
        >
          {t.clippyDontShow}
        </button>
      </div>

      <button
        type="button"
        aria-label={t.clippyClose}
        onClick={() => setVisible(false)}
        className="shrink-0 bg-transparent border-0 p-0"
      >
        <img
          src="/videos/clippy.gif"
          alt="Clippy"
          className="w-16 sm:w-20 h-auto drop-shadow-md"
        />
      </button>
    </div>
  );
}
