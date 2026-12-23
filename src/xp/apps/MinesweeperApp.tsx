import { useEffect, useState, type MouseEvent } from 'react';
import type { Lang } from '../../data/portfolioData';
import { XP_I18N } from '../xpData';
import {
  createEmptyMineBoard,
  cycleMineFlag,
  MINE_COLS,
  MINE_COUNT,
  MINE_ROWS,
  placeMinesSafe,
  revealMineCell,
  type MineCell,
} from '../xpLogic';

interface MinesweeperAppProps {
  lang: Lang;
}

function formatLed(n: number): string {
  const clamped = Math.max(0, Math.min(999, Math.floor(n)));
  return String(clamped).padStart(3, '0');
}

export function MinesweeperApp({ lang }: MinesweeperAppProps) {
  const t = XP_I18N[lang];
  const [board, setBoard] = useState<MineCell[]>(() => createEmptyMineBoard());
  const [status, setStatus] = useState<'ready' | 'playing' | 'won' | 'lost'>('ready');
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (status !== 'playing') return;
    const id = window.setInterval(() => {
      setSeconds((s) => Math.min(999, s + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  const resetGame = () => {
    setBoard(createEmptyMineBoard());
    setStatus('ready');
    setSeconds(0);
  };

  const handleCellClick = (idx: number) => {
    if (status === 'won' || status === 'lost') return;
    let working = board;
    if (status === 'ready') {
      working = placeMinesSafe(board, idx, MINE_COUNT, MINE_ROWS, MINE_COLS);
    }
    const result = revealMineCell(working, idx, MINE_ROWS, MINE_COLS);
    setBoard(result.board);
    setStatus(result.status);
  };

  const handleRightClick = (e: MouseEvent, idx: number) => {
    e.preventDefault();
    if (status === 'won' || status === 'lost') return;
    setBoard((prev) => cycleMineFlag(prev, idx));
  };

  const flagsPlaced = board.filter((c) => c.flagged).length;
  const minesRemaining = Math.max(0, MINE_COUNT - flagsPlaced);
  const faceImg =
    status === 'won'
      ? '/img/icons/minesweeper/win.webp'
      : status === 'lost'
        ? '/img/icons/minesweeper/dead.webp'
        : '/img/icons/minesweeper/smile.webp';

  return (
    <div className="flex-1 min-h-0 bg-[#c0c0c0] p-2 flex flex-col items-center justify-between select-none">
      {/* Top Classic 3D Recessed HUD */}
      <div className="w-full bg-[#c0c0c0] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white px-2 py-1.5 flex items-center justify-between">
        <div
          aria-label={t.minesLeft}
          className="bg-black text-[#ff1e1e] font-mono font-bold text-[18px] leading-none px-1.5 py-1 tracking-widest tabular-nums"
        >
          {formatLed(minesRemaining)}
        </div>

        <button
          type="button"
          onClick={resetGame}
          aria-label="Restart Minesweeper"
          className="w-7 h-7 bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] active:border-t-[#808080] active:border-l-[#808080] flex items-center justify-center p-0.5"
        >
          <img src={faceImg} alt="" className="w-full h-full object-contain" />
        </button>

        <div
          aria-label={t.minesTime}
          className="bg-black text-[#ff1e1e] font-mono font-bold text-[18px] leading-none px-1.5 py-1 tracking-widest tabular-nums"
        >
          {formatLed(seconds)}
        </div>
      </div>

      {/* 9x9 Minefield */}
      <div className="w-full max-w-[198px] aspect-square bg-[#c0c0c0] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white grid grid-cols-9 grid-rows-9 my-1.5">
        {board.map((cell, idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`Cell ${idx + 1}`}
            onClick={() => handleCellClick(idx)}
            onContextMenu={(e) => handleRightClick(e, idx)}
            className={`relative w-full h-full p-0 flex items-center justify-center ${
              cell.uncovered
                ? 'border-t border-l border-[#808080] bg-[#c0c0c0]'
                : 'border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] bg-[#c0c0c0] active:border-[#808080]'
            }`}
          >
            {cell.uncovered && !cell.mine && (
              <img
                src={`/img/icons/minesweeper/open${cell.neighborMines}.webp`}
                alt=""
                className="w-full h-full object-contain"
              />
            )}
            {cell.uncovered && cell.mine && (
              <img
                src={
                  cell.isClickedMine
                    ? '/img/icons/minesweeper/mine-death.webp'
                    : '/img/icons/minesweeper/mine-ceil.webp'
                }
                alt="mine"
                className={`w-full h-full object-contain ${
                  cell.isClickedMine ? 'bg-red-600' : ''
                }`}
              />
            )}
            {!cell.uncovered && cell.flagged && (
              <img
                src="/img/icons/minesweeper/flag.webp"
                alt="flag"
                className="w-full h-full object-contain p-[1px]"
              />
            )}
            {!cell.uncovered && cell.questioned && (
              <img
                src="/img/icons/minesweeper/question.webp"
                alt="?"
                className="w-full h-full object-contain p-[1px]"
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
