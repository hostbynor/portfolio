import { useEffect, useRef, useState } from 'react';
import type { Lang } from '../../data/portfolioData';
import { XP_I18N, XP_PLAYLIST } from '../xpData';
import { formatDurationMs } from '../xpLogic';

interface MusicAppProps {
  lang: Lang;
  volume: number;
}

export function MusicApp({ lang, volume }: MusicAppProps) {
  const t = XP_I18N[lang];
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [durationSec, setDurationSec] = useState(0);

  const track = XP_PLAYLIST[trackIndex] ?? XP_PLAYLIST[0];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = track.audioUrl;
    audio.load();
    setCurrentTimeSec(0);
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    }
  }, [trackIndex]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const selectTrack = (idx: number) => {
    setTrackIndex(idx);
    setIsPlaying(true);
    window.setTimeout(() => {
      audioRef.current?.play().catch(() => {});
    }, 20);
  };

  const handleNext = () => {
    setTrackIndex((i) => (i + 1) % XP_PLAYLIST.length);
  };

  const handlePrev = () => {
    setTrackIndex((i) => (i - 1 + XP_PLAYLIST.length) % XP_PLAYLIST.length);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-white text-black">
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTimeSec(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDurationSec(e.currentTarget.duration || 0)}
        onEnded={handleNext}
      />

      {/* Top Classic XP Media Player Deck */}
      <div className="xp-player-deck shrink-0 p-3 border-b border-[#8fa6cb] flex flex-col sm:flex-row items-center gap-3">
        <img
          src={track.coverUrl}
          alt={track.album}
          className="w-16 h-16 rounded shadow border border-white/80 object-cover shrink-0"
        />

        <div className="flex-1 min-w-0 w-full">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-[#0A246A] truncate">
                {track.name}
              </div>
              <div className="text-[11px] text-[#334155] truncate">
                {track.artist} · {track.album}
              </div>
            </div>
            <span className="text-[10.5px] font-semibold text-[#0831D9] shrink-0">
              {isPlaying ? t.musicNowPlaying : t.musicPaused}
            </span>
          </div>

          {/* Scrubber */}
          <div className="mt-2 flex items-center gap-2">
            <span className="text-[10px] tabular-nums text-[#334155] w-8">
              {formatDurationMs(currentTimeSec * 1000)}
            </span>
            <input
              type="range"
              min={0}
              max={Math.max(1, durationSec || track.durationMs / 1000)}
              step={0.5}
              value={currentTimeSec}
              aria-label="Seek track"
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setCurrentTimeSec(v);
                if (audioRef.current) audioRef.current.currentTime = v;
              }}
              className="flex-1 h-1.5 accent-[#0831D9]"
            />
            <span className="text-[10px] tabular-nums text-[#334155] w-8 text-right">
              {formatDurationMs((durationSec || track.durationMs / 1000) * 1000)}
            </span>
          </div>

          {/* Transport buttons */}
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous track"
              className="xp-classic-btn px-2.5 py-0.5 text-[11px] text-black"
            >
              ⏮
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="xp-classic-btn px-4 py-0.5 text-[11px] font-bold text-black"
            >
              {isPlaying ? '⏸' : '▶'}
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next track"
              className="xp-classic-btn px-2.5 py-0.5 text-[11px] text-black"
            >
              ⏭
            </button>
            <a
              href={track.spotifyUrl}
              target="_blank"
              rel="noreferrer"
              className="ml-auto text-[11px] text-[#0831D9] underline"
            >
              Spotify ↗
            </a>
          </div>
        </div>
      </div>

      {/* Playlist Description */}
      <div className="px-3 py-1.5 bg-[#f8fafc] border-b border-gray-200 text-[11px] text-gray-600">
        {t.musicDesc}
      </div>

      {/* Tracklist Table */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <table className="w-full text-left border-collapse text-[11.5px]">
          <thead className="sticky top-0 bg-[#ECE9D8] border-b border-gray-300 text-[11px] text-[#333]">
            <tr>
              <th className="py-1.5 pl-3 pr-2 w-7">#</th>
              <th className="py-1.5 px-2">{t.musicTitle}</th>
              <th className="py-1.5 px-2 hidden sm:table-cell">{t.musicAlbum}</th>
              <th className="py-1.5 pl-2 pr-3 text-right">{t.musicDuration}</th>
            </tr>
          </thead>
          <tbody>
            {XP_PLAYLIST.map((item, idx) => {
              const active = idx === trackIndex;
              return (
                <tr
                  key={item.id}
                  onClick={() => selectTrack(idx)}
                  className={`border-b border-gray-100 cursor-pointer ${
                    active
                      ? 'bg-[#316AC5] text-white'
                      : 'hover:bg-[#eef4ff] text-black'
                  }`}
                >
                  <td className="py-1.5 pl-3 pr-2 tabular-nums font-semibold">
                    {active && isPlaying ? '▶' : idx + 1}
                  </td>
                  <td className="py-1.5 px-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={item.coverUrl}
                        alt=""
                        className="w-7 h-7 rounded-[2px] object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{item.name}</div>
                        <div
                          className={`text-[10.5px] truncate ${
                            active ? 'text-blue-100' : 'text-gray-500'
                          }`}
                        >
                          {item.artist}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td
                    className={`py-1.5 px-2 hidden sm:table-cell truncate max-w-[160px] ${
                      active ? 'text-blue-100' : 'text-gray-600'
                    }`}
                  >
                    {item.album}
                  </td>
                  <td className="py-1.5 pl-2 pr-3 text-right tabular-nums">
                    {formatDurationMs(item.durationMs)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
