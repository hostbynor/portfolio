import { useRef } from 'react';
import type { Lang } from '../../data/portfolioData';

interface DoomAppProps {
  lang?: Lang;
}

export function DoomApp({ lang = 'en' }: DoomAppProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  return (
    <div
      className="flex-1 min-h-0 flex bg-black overflow-hidden"
      onPointerDown={() => {
        iframeRef.current?.contentWindow?.focus();
      }}
    >
      <iframe
        ref={iframeRef}
        title="Doom"
        src={`/doom-player.html?lang=${lang}`}
        className="w-full h-full border-0 bg-black block"
        allow="autoplay"
      />
    </div>
  );
}
