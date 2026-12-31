import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Lang } from '../../data/portfolioData';
import { XP_I18N } from '../xpData';
import { evaluateTerminalCommand, TERMINAL_COMMANDS } from '../xpLogic';

interface TerminalAppProps {
  lang: Lang;
  onLogOff: () => void;
  onClose: () => void;
}

interface HistoryRow {
  command?: string;
  output: string;
  isWelcome?: boolean;
}

function createWelcomeRow(lang: Lang): HistoryRow {
  return {
    isWelcome: true,
    output: `${XP_I18N[lang].termWelcome}\n${XP_I18N[lang].termHint}`,
  };
}

export function TerminalApp({ lang, onLogOff, onClose }: TerminalAppProps) {
  const [rows, setRows] = useState<HistoryRow[]>(() => [createWelcomeRow(lang)]);
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setRows((prev) =>
      prev.map((row) => (row.isWelcome ? createWelcomeRow(lang) : row)),
    );
  }, [lang]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [rows]);

  const runCommand = () => {
    const raw = input.trim();
    if (!raw) return;
    setCmdHistory((prev) => [...prev, raw]);
    setHistIdx(-1);
    const res = evaluateTerminalCommand(raw, lang);
    setInput('');

    if (res.clear) {
      setRows([]);
      return;
    }
    if (res.triggerClose) {
      onClose();
      return;
    }
    setRows((prev) => [...prev, { command: raw, output: res.output }]);
    if (res.triggerRestart) {
      window.setTimeout(() => onLogOff(), 2000);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const trimmed = input.trim();
      if (!trimmed) return;
      const matches = TERMINAL_COMMANDS.filter((c) =>
        c.toLowerCase().startsWith(trimmed.toLowerCase()),
      );
      if (matches.length === 1) {
        setInput(matches[0]);
      } else if (matches.length > 1) {
        setRows((prev) => [
          ...prev,
          { command: trimmed, output: matches.join(', ') },
        ]);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = histIdx < 0 ? cmdHistory.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(nextIdx);
      setInput(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx < 0) return;
      const nextIdx = histIdx + 1;
      if (nextIdx >= cmdHistory.length) {
        setHistIdx(-1);
        setInput('');
      } else {
        setHistIdx(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    }
  };

  return (
    <div
      ref={scrollRef}
      onClick={() => inputRef.current?.focus()}
      className="flex-1 min-h-0 bg-black text-white font-mono text-[13px] leading-snug px-1.5 py-1.5 overflow-y-scroll cursor-text"
    >
      {rows.map((row, idx) => (
        <div key={idx}>
          {row.command !== undefined && (
            <div className="flex items-center">
              <span className="font-bold mr-1">C:\&gt;</span>
              <span>{row.command}</span>
            </div>
          )}
          {row.output && (
            <pre className="whitespace-pre-wrap font-mono text-[13px] text-white m-0">
              {row.output}
            </pre>
          )}
        </div>
      ))}

      <div className="flex items-center w-full">
        <span className="font-bold mr-1 shrink-0">C:\&gt;</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Terminal command input"
          autoFocus
          className="flex-1 bg-black text-white font-mono text-[13px] outline-none border-0"
        />
      </div>
    </div>
  );
}
