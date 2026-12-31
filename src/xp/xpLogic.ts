import type { Lang } from '../data/portfolioData';
import type { XpWindowId } from './xpData';

/* ---------------- Window Manager State Logic ---------------- */

export interface OpenWindowEntry {
  id: XpWindowId;
  minimized: boolean;
  maximized: boolean;
  zIndex: number;
}

export function openOrFocusWindow(
  windows: OpenWindowEntry[],
  id: XpWindowId,
): OpenWindowEntry[] {
  const maxZ = windows.reduce((m, w) => Math.max(m, w.zIndex), 10);
  const existing = windows.find((w) => w.id === id);
  if (existing) {
    return windows.map((w) =>
      w.id === id ? { ...w, minimized: false, zIndex: maxZ + 1 } : w,
    );
  }
  return [...windows, { id, minimized: false, maximized: false, zIndex: maxZ + 1 }];
}

export function toggleMinimizeWindow(
  windows: OpenWindowEntry[],
  id: XpWindowId,
): OpenWindowEntry[] {
  return windows.map((w) => (w.id === id ? { ...w, minimized: !w.minimized } : w));
}

export function toggleMaximizeWindow(
  windows: OpenWindowEntry[],
  id: XpWindowId,
): OpenWindowEntry[] {
  const maxZ = windows.reduce((m, w) => Math.max(m, w.zIndex), 10);
  return windows.map((w) =>
    w.id === id ? { ...w, maximized: !w.maximized, zIndex: maxZ + 1 } : w,
  );
}

export function closeWindowEntry(
  windows: OpenWindowEntry[],
  id: XpWindowId,
): OpenWindowEntry[] {
  return windows.filter((w) => w.id !== id);
}

export function getTopVisibleWindowId(windows: OpenWindowEntry[]): XpWindowId | null {
  let top: OpenWindowEntry | null = null;
  for (const w of windows) {
    if (w.minimized) continue;
    if (!top || w.zIndex > top.zIndex) top = w;
  }
  return top ? top.id : null;
}

/* ---------------- Explorer Navigation History ---------------- */

export interface ExplorerHistory<T> {
  entries: T[];
  index: number;
}

export function createExplorerHistory<T>(initial: T): ExplorerHistory<T> {
  return { entries: [initial], index: 0 };
}

export function getExplorerCurrent<T>(history: ExplorerHistory<T>): T {
  return history.entries[history.index];
}

export function canExplorerGoBack<T>(history: ExplorerHistory<T>): boolean {
  return history.index > 0;
}

export function canExplorerGoForward<T>(history: ExplorerHistory<T>): boolean {
  return history.index < history.entries.length - 1;
}

export function pushExplorerHistory<T>(
  history: ExplorerHistory<T>,
  next: T,
  isEqual: (a: T, b: T) => boolean = Object.is,
): ExplorerHistory<T> {
  const current = history.entries[history.index];
  if (isEqual(current, next)) return history;
  const trimmed = history.entries.slice(0, history.index + 1);
  return {
    entries: [...trimmed, next],
    index: trimmed.length,
  };
}

export function goExplorerBack<T>(history: ExplorerHistory<T>): ExplorerHistory<T> {
  if (history.index <= 0) return history;
  return { ...history, index: history.index - 1 };
}

export function goExplorerForward<T>(history: ExplorerHistory<T>): ExplorerHistory<T> {
  if (history.index >= history.entries.length - 1) return history;
  return { ...history, index: history.index + 1 };
}

/* ---------------- Minesweeper Pure Engine ---------------- */

export interface MineCell {
  mine: boolean;
  uncovered: boolean;
  flagged: boolean;
  questioned: boolean;
  neighborMines: number;
  isClickedMine: boolean;
}

export const MINE_ROWS = 9;
export const MINE_COLS = 9;
export const MINE_COUNT = 10;

export function createEmptyMineBoard(
  rows = MINE_ROWS,
  cols = MINE_COLS,
): MineCell[] {
  return Array.from({ length: rows * cols }, () => ({
    mine: false,
    uncovered: false,
    flagged: false,
    questioned: false,
    neighborMines: 0,
    isClickedMine: false,
  }));
}

export function getMineNeighbors(
  index: number,
  rows = MINE_ROWS,
  cols = MINE_COLS,
): number[] {
  const r = Math.floor(index / cols);
  const c = index % cols;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        out.push(nr * cols + nc);
      }
    }
  }
  return out;
}

export function placeMinesSafe(
  board: MineCell[],
  safeIndex: number,
  mineCount = MINE_COUNT,
  rows = MINE_ROWS,
  cols = MINE_COLS,
  rng: () => number = Math.random,
): MineCell[] {
  const next = board.map((c) => ({ ...c }));
  const total = rows * cols;
  let placed = 0;
  let guard = 0;
  while (placed < mineCount && guard < total * 20) {
    guard++;
    const idx = Math.floor(rng() * total);
    if (idx === safeIndex || next[idx].mine) continue;
    next[idx].mine = true;
    placed++;
  }
  for (let i = 0; i < total; i++) {
    if (next[i].mine) continue;
    next[i].neighborMines = getMineNeighbors(i, rows, cols).filter(
      (n) => next[n].mine,
    ).length;
  }
  return next;
}

export function revealMineCell(
  board: MineCell[],
  index: number,
  rows = MINE_ROWS,
  cols = MINE_COLS,
): { board: MineCell[]; status: 'playing' | 'won' | 'lost' } {
  const next = board.map((c) => ({ ...c }));
  const target = next[index];
  if (!target || target.uncovered || target.flagged || target.questioned) {
    return { board: next, status: 'playing' };
  }

  if (target.mine) {
    target.isClickedMine = true;
    for (const c of next) {
      if (c.mine) c.uncovered = true;
    }
    return { board: next, status: 'lost' };
  }

  const queue: number[] = [index];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const cell = next[cur];
    if (cell.uncovered || cell.flagged) continue;
    cell.uncovered = true;
    cell.questioned = false;
    if (cell.neighborMines === 0) {
      for (const n of getMineNeighbors(cur, rows, cols)) {
        if (!next[n].uncovered && !next[n].mine && !next[n].flagged) {
          queue.push(n);
        }
      }
    }
  }

  const allSafeCleared = next.every((c) => c.mine || c.uncovered);
  return { board: next, status: allSafeCleared ? 'won' : 'playing' };
}

export function cycleMineFlag(board: MineCell[], index: number): MineCell[] {
  const next = board.map((c) => ({ ...c }));
  const cell = next[index];
  if (!cell || cell.uncovered) return next;
  if (!cell.flagged && !cell.questioned) {
    cell.flagged = true;
  } else if (cell.flagged) {
    cell.flagged = false;
    cell.questioned = true;
  } else {
    cell.questioned = false;
  }
  return next;
}

/* ---------------- Terminal Command Evaluator ---------------- */

export const TERMINAL_COMMANDS = [
  'help',
  'clear',
  'dir',
  'ipconfig',
  'systeminfo',
  'Get-Disk',
  'sudo',
  'rm',
  'exit',
] as const;

export interface TerminalExecResult {
  output: string;
  clear?: boolean;
  triggerRestart?: boolean;
  triggerClose?: boolean;
}

export function evaluateTerminalCommand(
  rawCommand: string,
  lang: Lang,
): TerminalExecResult {
  const trimmed = rawCommand.trim();
  if (!trimmed) return { output: '' };
  const cmd = trimmed.toLowerCase();

  switch (cmd) {
    case 'help':
      return {
        output:
          lang === 'vi'
            ? `Các lệnh hỗ trợ:\n  ${TERMINAL_COMMANDS.join('   ')}`
            : `Available commands:\n  ${TERMINAL_COMMANDS.join('   ')}`,
      };
    case 'clear':
      return { output: '', clear: true };
    case 'exit':
      return { output: '', triggerClose: true };
    case 'dir':
      return {
        output:
          ' Volume in drive C is HOSTBYNOR_XP\n Directory of C:\\Documents and Settings\\Nor\n\nDesktop      Downloads    Music        Pictures     Projects     K3s-GitOps',
      };
    case 'systeminfo':
      return {
        output:
          'OS: Windows XP CRT Emulation (Arch Linux / K3s Host Bridge)\nHost: hostbynor-k3s-node01 (hostbynor.id.vn)\nEdge: Cloudflare Zero Trust Tunnel + Traefik Ingress\nGitOps: ArgoCD App-of-Apps + Kustomize + SealedSecrets\nIdentity: Authentik OIDC SSO (auth.hostbynor.id.vn)',
      };
    case 'get-disk':
      return {
        output:
          'NAME        MAJ:MIN  RM  SIZE    RO  TYPE  MOUNTPOINTS\nnvme0n1     259:0    0   512.0G  0   disk\n├─nvme0n1p1 259:1    0   512M    0   part  /boot/efi\n├─nvme0n1p2 259:2    0   180.0G  0   part  /\n└─nvme0n1p3 259:3    0   331.5G  0   part  /var/lib/rancher/k3s',
      };
    case 'ipconfig':
      return {
        output:
          'Windows IP Configuration\n\nEthernet adapter Local Area Connection:\n   Connection-specific DNS Suffix  . : hostbynor.local\n   IP Address. . . . . . . . . . . . : 10.42.0.15\n   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . . . . : 10.42.0.1',
      };
    case 'sudo':
    case 'rm':
      return {
        output:
          lang === 'vi'
            ? 'Lệnh này cần kết hợp thêm tham số.\nVí dụ: sudo rm -rf /'
            : 'This command needs to be combined with arguments.\nExample: sudo rm -rf /',
      };
    case 'sudo rm -rf /':
      return {
        output:
          lang === 'vi'
            ? 'NICE JOB HACKER MAN...\nĐang đăng xuất khỏi Windows XP trong 2 giây...'
            : 'NICE JOB HACKER MAN...\nLogging off Windows XP in 2 seconds...',
        triggerRestart: true,
      };
    default:
      return {
        output:
          lang === 'vi'
            ? `'${trimmed}': Không tìm thấy lệnh. Gõ "help" để xem danh sách.`
            : `'${trimmed}' is not recognized as an internal or external command. Type "help".`,
      };
  }
}

export function validateContactEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function buildContactMailtoUrl(
  to: string,
  subject: string,
  body: string,
  fromEmail?: string,
): string {
  const cleanFrom = fromEmail?.trim();
  const fullBody = cleanFrom
    ? `From: ${cleanFrom}\n\n${body.trim()}`
    : body.trim();
  const params = new URLSearchParams({
    subject: subject.trim(),
    body: fullBody,
  });
  return `mailto:${to.trim()}?${params.toString().replace(/\+/g, '%20')}`;
}

export function formatDurationMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
