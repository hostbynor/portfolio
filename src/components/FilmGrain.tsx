import { memo, useEffect, useState } from 'react';

let cachedGrainUrl: string | null = null;
let grainUrlPromise: Promise<string> | null = null;

function getGrainTextureUrl(): Promise<string> {
  if (cachedGrainUrl) return Promise.resolve(cachedGrainUrl);
  if (grainUrlPromise) return grainUrlPromise;
  if (typeof document === 'undefined') return Promise.resolve('');

  grainUrlPromise = new Promise<string>((resolve) => {
    const size = 192;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      resolve('');
      return;
    }

    const img = ctx.createImageData(size, size);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const light = Math.random() > 0.5;
      if (light) {
        d[i] = 255;
        d[i + 1] = 255;
        d[i + 2] = 255;
        d[i + 3] = Math.floor(Math.random() * 145);
      } else {
        d[i] = 3;
        d[i + 1] = 35;
        d[i + 2] = 108;
        d[i + 3] = Math.floor(Math.random() * 165);
      }
    }
    ctx.putImageData(img, 0, 0);

    if (typeof canvas.toBlob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      canvas.toBlob((blob) => {
        if (blob) {
          cachedGrainUrl = URL.createObjectURL(blob);
          resolve(cachedGrainUrl);
        } else {
          cachedGrainUrl = canvas.toDataURL('image/png');
          resolve(cachedGrainUrl);
        }
      }, 'image/png');
    } else {
      cachedGrainUrl = canvas.toDataURL('image/png');
      resolve(cachedGrainUrl);
    }
  });

  return grainUrlPromise;
}

interface FilmGrainProps {
  className?: string;
  opacity?: number;
  paused?: boolean;
}

export const FilmGrain = memo(function FilmGrain({
  className = '',
  opacity,
  paused = false,
}: FilmGrainProps) {
  const [grainUrl, setGrainUrl] = useState<string>(() => cachedGrainUrl ?? '');
  const [tileSize, setTileSize] = useState<number>(256);

  useEffect(() => {
    let cancelled = false;
    void getGrainTextureUrl().then((url) => {
      if (!cancelled && url) setGrainUrl(url);
    });
    let rafId = 0;
    const onResize = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const scale = Math.max(1, Math.min(1.6, window.innerWidth / 1280));
        setTileSize(Math.round(256 * scale));
      });
    };
    const scale = Math.max(1, Math.min(1.6, window.innerWidth / 1280));
    setTileSize(Math.round(256 * scale));
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  if (!grainUrl) return null;

  return (
    <div
      className={`ws-grain ${className}`}
      aria-hidden="true"
      style={{
        backgroundImage: `url(${grainUrl})`,
        backgroundSize: `${tileSize}px ${tileSize}px`,
        opacity,
        animationPlayState: paused ? 'paused' : 'running',
      }}
    />
  );
});
