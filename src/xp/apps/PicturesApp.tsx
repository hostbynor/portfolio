import { useEffect, useState } from 'react';
import type { Lang } from '../../data/portfolioData';
import { XP_I18N, XP_PICTURES, type XpWindowId } from '../xpData';
import { XpExplorerSidebar } from '../XpExplorerSidebar';

interface PicturesAppProps {
  lang: Lang;
  activeIndex?: number;
  onSelectIndex?: (index: number) => void;
  onOpenWindow: (id: XpWindowId) => void;
}

export function PicturesApp({
  lang,
  activeIndex,
  onSelectIndex,
  onOpenWindow,
}: PicturesAppProps) {
  const t = XP_I18N[lang];
  const [localIndex, setLocalIndex] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [slideshow, setSlideshow] = useState(false);

  const index = activeIndex ?? localIndex;
  const selectIndex = (nextIdx: number) => {
    const wrapped = (nextIdx + XP_PICTURES.length) % XP_PICTURES.length;
    setRotation(0);
    if (onSelectIndex) {
      onSelectIndex(wrapped);
    } else {
      setLocalIndex(wrapped);
    }
  };

  const current = XP_PICTURES[index] ?? XP_PICTURES[0];

  useEffect(() => {
    if (!slideshow) return;
    const id = window.setInterval(() => {
      selectIndex(index + 1);
    }, 3200);
    return () => window.clearInterval(id);
  }, [slideshow, index]);

  const goPrev = () => {
    selectIndex(index - 1);
  };

  const goNext = () => {
    selectIndex(index + 1);
  };

  return (
    <div className="flex flex-1 min-h-0 w-full">
      <XpExplorerSidebar
        lang={lang}
        leftMenuType="pictures"
        onOpenWindow={onOpenWindow}
      />

      <div className="flex-1 min-w-0 flex flex-col bg-[#eef2fb] text-black">
        {/* Main Photo Stage */}
        <div className="flex-1 min-h-0 flex items-center justify-center p-4 overflow-hidden">
          <img
            src={current.url}
            alt={current.title}
            style={{ transform: `rotate(${rotation}deg)` }}
            className="max-h-full max-w-full object-contain rounded shadow border border-[#cbd5e1] bg-white p-1 transition-transform duration-200"
          />
        </div>

        {/* Viewer Controls */}
        <div className="shrink-0 flex items-center justify-center gap-2 py-2 px-3 border-t border-[#d1dcf0] bg-[#e6ecf8]">
          <button
            type="button"
            title={t.picPrev}
            aria-label={t.picPrev}
            onClick={goPrev}
            className="xp-classic-btn px-2.5 py-1 text-[11px] text-black"
          >
            ◀
          </button>
          <button
            type="button"
            title={t.picNext}
            aria-label={t.picNext}
            onClick={goNext}
            className="xp-classic-btn px-2.5 py-1 text-[11px] text-black"
          >
            ▶
          </button>
          <button
            type="button"
            title={t.picRotLeft}
            aria-label={t.picRotLeft}
            onClick={() => setRotation((r) => r - 90)}
            className="xp-classic-btn px-2.5 py-1 text-[11px] text-black"
          >
            ↺
          </button>
          <button
            type="button"
            title={t.picRotRight}
            aria-label={t.picRotRight}
            onClick={() => setRotation((r) => r + 90)}
            className="xp-classic-btn px-2.5 py-1 text-[11px] text-black"
          >
            ↻
          </button>
          <button
            type="button"
            onClick={() => setSlideshow((s) => !s)}
            className="xp-classic-btn px-2.5 py-1 text-[11px] text-black"
          >
            {slideshow ? t.picStopSlideshow : t.picSlideshow}
          </button>
          <span className="text-[11px] font-semibold text-[#0C327D] ml-1 tabular-nums">
            {current.title}
          </span>
        </div>

        {/* Thumbnail Filmstrip */}
        <div className="shrink-0 bg-white border-t border-[#cbd5e1] p-2 flex items-center gap-2 overflow-x-auto">
          {XP_PICTURES.map((pic, i) => (
            <button
              key={pic.id}
              type="button"
              onClick={() => {
                selectIndex(i);
              }}
              className={`shrink-0 flex flex-col items-center p-1 rounded border ${
                i === index
                  ? 'border-[#0831D9] bg-[#dbeafe]'
                  : 'border-transparent hover:bg-gray-100'
              }`}
            >
              <img
                src={pic.url}
                alt={pic.title}
                className="w-12 h-9 object-cover rounded-[2px]"
              />
              <span className="text-[10px] mt-0.5 max-w-[60px] truncate">
                {pic.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
