import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildContactMailtoUrl,
  canExplorerGoBack,
  canExplorerGoForward,
  closeWindowEntry,
  createEmptyMineBoard,
  createExplorerHistory,
  cycleMineFlag,
  evaluateTerminalCommand,
  formatDurationMs,
  getExplorerCurrent,
  getTopVisibleWindowId,
  goExplorerBack,
  goExplorerForward,
  openOrFocusWindow,
  placeMinesSafe,
  pushExplorerHistory,
  revealMineCell,
  toggleMinimizeWindow,
  validateContactEmail,
} from './xpLogic';

test('window manager opens, focuses, minimizes, and closes cleanly', () => {
  let state = openOrFocusWindow([], 'myProjects');
  assert.equal(state.length, 1);
  assert.equal(getTopVisibleWindowId(state), 'myProjects');

  state = openOrFocusWindow(state, 'myCV');
  assert.equal(getTopVisibleWindowId(state), 'myCV');

  state = toggleMinimizeWindow(state, 'myCV');
  assert.equal(getTopVisibleWindowId(state), 'myProjects');

  state = openOrFocusWindow(state, 'myCV');
  assert.equal(getTopVisibleWindowId(state), 'myCV');
  assert.equal(state.find((w) => w.id === 'myCV')?.minimized, false);

  state = closeWindowEntry(state, 'myCV');
  assert.equal(state.length, 1);
});

test('explorer history supports back, forward, duplicate suppression, and forward truncation', () => {
  let h = createExplorerHistory<string | null>(null);
  assert.equal(getExplorerCurrent(h), null);
  assert.equal(canExplorerGoBack(h), false);
  assert.equal(canExplorerGoForward(h), false);

  // Opening first item enables Back, Forward remains disabled
  h = pushExplorerHistory(h, 'hostbynor-platform');
  assert.equal(getExplorerCurrent(h), 'hostbynor-platform');
  assert.equal(canExplorerGoBack(h), true);
  assert.equal(canExplorerGoForward(h), false);

  // Pushing identical item is a no-op
  const same = pushExplorerHistory(h, 'hostbynor-platform');
  assert.equal(same, h);

  // Going Back returns to root and enables Forward
  h = goExplorerBack(h);
  assert.equal(getExplorerCurrent(h), null);
  assert.equal(canExplorerGoBack(h), false);
  assert.equal(canExplorerGoForward(h), true);

  // Going Forward returns to hostbynor-platform
  h = goExplorerForward(h);
  assert.equal(getExplorerCurrent(h), 'hostbynor-platform');
  assert.equal(canExplorerGoBack(h), true);
  assert.equal(canExplorerGoForward(h), false);

  // Going Back then navigating to a new item discards stale forward branch
  h = goExplorerBack(h);
  h = pushExplorerHistory(h, 'kaiwatube');
  assert.equal(getExplorerCurrent(h), 'kaiwatube');
  assert.equal(canExplorerGoBack(h), true);
  assert.equal(canExplorerGoForward(h), false);

  // Back then Forward steps cleanly between root and kaiwatube
  h = goExplorerBack(h);
  assert.equal(getExplorerCurrent(h), null);
  h = goExplorerForward(h);
  assert.equal(getExplorerCurrent(h), 'kaiwatube');
});

test('minesweeper safe placement avoids first-click cell and flood-fills empty region', () => {
  const empty = createEmptyMineBoard(5, 5);
  // Deterministic RNG placing mines at bottom-right corners
  const seq = [0.99, 0.95, 0.85];
  let idx = 0;
  const seeded = placeMinesSafe(empty, 0, 3, 5, 5, () => seq[idx++] ?? 0.5);
  assert.equal(seeded[0].mine, false);
  assert.equal(seeded.filter((c) => c.mine).length, 3);

  const res = revealMineCell(seeded, 0, 5, 5);
  assert.equal(res.status, 'playing');
  assert.equal(res.board[0].uncovered, true);
});

test('minesweeper flag cycles none -> flag -> question -> none', () => {
  let board = createEmptyMineBoard(3, 3);
  board = cycleMineFlag(board, 4);
  assert.equal(board[4].flagged, true);
  assert.equal(board[4].questioned, false);

  board = cycleMineFlag(board, 4);
  assert.equal(board[4].flagged, false);
  assert.equal(board[4].questioned, true);

  board = cycleMineFlag(board, 4);
  assert.equal(board[4].flagged, false);
  assert.equal(board[4].questioned, false);
});

test('terminal commands support EN and VI, HostByNor identity, and sudo rm -rf / trigger', () => {
  const helpEn = evaluateTerminalCommand('help', 'en');
  assert.match(helpEn.output, /Available commands/);
  const helpVi = evaluateTerminalCommand('help', 'vi');
  assert.match(helpVi.output, /Các lệnh hỗ trợ/);

  assert.match(evaluateTerminalCommand('dir', 'en').output, /\\Nor/);
  assert.match(evaluateTerminalCommand('ipconfig', 'en').output, /hostbynor\.local/);
  assert.match(evaluateTerminalCommand('systeminfo', 'en').output, /Arch Linux \/ K3s/);

  const meme = evaluateTerminalCommand('sudo rm -rf /', 'en');
  assert.equal(meme.triggerRestart, true);

  const clr = evaluateTerminalCommand('clear', 'en');
  assert.equal(clr.clear, true);

  assert.match(evaluateTerminalCommand('HELP', 'en').output, /Available commands/);
  assert.match(evaluateTerminalCommand('get-disk', 'en').output, /nvme0n1/);
  assert.match(evaluateTerminalCommand('GET-DISK', 'en').output, /nvme0n1/);
  assert.equal(evaluateTerminalCommand('SUDO RM -RF /', 'en').triggerRestart, true);
});

test('email validation, mailto builder, and duration formatting work cleanly', () => {
  assert.equal(validateContactEmail('noir.phuc@gmail.com'), true);
  assert.equal(validateContactEmail('invalid-email'), false);

  const mailto = buildContactMailtoUrl(
    'noir.phuc@gmail.com',
    'K3s Setup',
    'Hello Nor',
    'client@example.com',
  );
  assert.ok(mailto.startsWith('mailto:noir.phuc@gmail.com?'));
  assert.match(mailto, /subject=K3s%20Setup/);
  assert.match(mailto, /From%3A%20client%40example\.com/);

  assert.equal(formatDurationMs(127640), '2:07');
  assert.equal(formatDurationMs(62589), '1:02');
});
