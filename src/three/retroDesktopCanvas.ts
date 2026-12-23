import type { Lang } from '../data/portfolioData';
import type { XpPowerState } from '../xp/XpBootScreen';
import {
  XP_CV,
  XP_I18N,
  XP_MENU_HEADERS,
  XP_PLAYLIST,
  XP_PROJECTS,
  XP_SERVICES,
  XP_WINDOWS,
  type XpWindowConfig,
  type XpWindowId,
} from '../xp/xpData';

export interface XpMonitorWindowState {
  id: XpWindowId;
  minimized: boolean;
  maximized: boolean;
  zIndex: number;
  rect: { x: number; y: number; width: number; height: number };
}

export interface XpMonitorSnapshot {
  powerState: XpPowerState;
  loggedIn: boolean;
  lang: Lang;
  viewportWidth: number;
  viewportHeight: number;
  startOpen: boolean;
  activeWindowId: XpWindowId | null;
  openWindows: XpMonitorWindowState[];
  notepadText: string;
  selectedProjectId: string | null;
  selectedServiceId: string | null;
  activeDoc: 'about' | 'legal' | null;
}

export function createInitialMonitorSnapshot(
  lang: Lang,
  powerState: XpPowerState = 'boot-2',
): XpMonitorSnapshot {
  return {
    powerState,
    loggedIn: powerState === 'desktop',
    lang,
    viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1440,
    viewportHeight: typeof window !== 'undefined' ? window.innerHeight : 900,
    startOpen: false,
    activeWindowId: null,
    openWindows: [],
    notepadText: '',
    selectedProjectId: null,
    selectedServiceId: null,
    activeDoc: null,
  };
}

// Shared image cache so real XP assets (wallpaper, icons, Doom cover, avatar, CV photo) render crisply onto the 3D CRT texture
const imageCache = new Map<string, HTMLImageElement | 'loading' | 'error'>();
const imageListeners = new Set<() => void>();

function getLoadedImage(src: string, onReady?: () => void): HTMLImageElement | null {
  if (onReady) imageListeners.add(onReady);
  const cached = imageCache.get(src);
  if (cached && cached !== 'loading' && cached !== 'error') {
    return cached;
  }
  if (cached === 'loading' || cached === 'error') {
    return null;
  }
  if (typeof Image === 'undefined') return null;
  imageCache.set(src, 'loading');
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    imageCache.set(src, img);
    imageListeners.forEach((cb) => cb());
  };
  img.onerror = () => {
    imageCache.set(src, 'error');
  };
  img.src = src;
  return null;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number | [number, number, number, number],
): void {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, radius);
  } else {
    ctx.rect(x, y, w, h);
  }
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
): void {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(dw / iw, dh / ih);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = (iw - sw) / 2;
  const sy = (ih - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawImageContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
): void {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.min(dw / iw, dh / ih);
  const rw = iw * scale;
  const rh = ih * scale;
  ctx.drawImage(img, dx + (dw - rw) / 2, dy + (dh - rh) / 2, rw, rh);
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string {
  if (ctx.measureText(text).width <= maxW) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}...`).width > maxW) {
    out = out.slice(0, -1);
  }
  return `${out}...`;
}

/**
 * Renders the live current state of the Windows XP computer (Powered Off, Boot Sequence, Login, or Live Desktop + Open Windows)
 * directly onto the 3D CRT monitor CanvasTexture using real XP assets.
 */
export function drawRetroDesktopCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  snapshot: XpMonitorSnapshot,
  onImageLoaded?: () => void,
): void {
  ctx.save();
  ctx.clearRect(0, 0, width, height);

  const ps = snapshot.powerState;
  if (ps === 'welcome') {
    drawXpWelcome(ctx, width, height, snapshot.lang);
  } else if (ps === 'shutting-down') {
    drawXpShuttingDown(ctx, width, height, snapshot.lang, onImageLoaded);
  } else if (ps === 'off' || ps === 'boot-1') {
    drawCrtPoweredOff(ctx, width, height);
  } else if (ps === 'boot-2') {
    drawXpBootStep2(ctx, width, height, snapshot.lang, onImageLoaded);
  } else if (ps === 'boot-3') {
    drawXpBootStep3(ctx, width, height, onImageLoaded);
  } else if (ps === 'login' || !snapshot.loggedIn) {
    drawXpLoginLive(ctx, width, height, snapshot.lang, onImageLoaded);
  } else {
    drawXpDesktopLive(ctx, width, height, snapshot, onImageLoaded);
  }

  // Composite pre-rendered static CRT phosphor scanlines + curved inner bezel mask in 1 draw call
  const overlay = getCrtOverlayCanvas(width, height);
  if (overlay) {
    ctx.drawImage(overlay, 0, 0);
  }
  ctx.restore();
}

const crtOverlayCache = new Map<string, HTMLCanvasElement>();

function getCrtOverlayCanvas(width: number, height: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${width}x${height}`;
  const cached = crtOverlayCache.get(key);
  if (cached) return cached;

  const overlay = document.createElement('canvas');
  overlay.width = width;
  overlay.height = height;
  const octx = overlay.getContext('2d');
  if (!octx) return null;

  // Subtle CRT phosphor scanlines
  octx.fillStyle = 'rgba(0, 0, 0, 0.065)';
  for (let y = 0; y < height; y += 4) {
    octx.fillRect(0, y, width, 1);
  }

  // Tight curved CRT inner bezel corner mask matched to the 3D #141821 monitor recess
  const inset = 4;
  const corner = 24;
  const bow = 5;
  const rEdge = width - inset;
  const bEdge = height - inset;
  const cx = width / 2;
  const cy = height / 2;
  octx.beginPath();
  octx.rect(0, 0, width, height);
  octx.moveTo(inset + corner, inset);
  octx.quadraticCurveTo(cx, inset - bow, rEdge - corner, inset);
  octx.quadraticCurveTo(rEdge, inset, rEdge, inset + corner);
  octx.quadraticCurveTo(rEdge + bow, cy, rEdge, bEdge - corner);
  octx.quadraticCurveTo(rEdge, bEdge, rEdge - corner, bEdge);
  octx.quadraticCurveTo(cx, bEdge + bow, inset + corner, bEdge);
  octx.quadraticCurveTo(inset, bEdge, inset, bEdge - corner);
  octx.quadraticCurveTo(inset - bow, cy, inset, inset + corner);
  octx.quadraticCurveTo(inset, inset, inset + corner, inset);
  octx.closePath();
  octx.fillStyle = '#141821';
  octx.fill('evenodd');

  crtOverlayCache.set(key, overlay);
  return overlay;
}

function drawXpBlueShell(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.fillStyle = '#5a7edc';
  ctx.fillRect(0, 0, width, height);
  const glowGrad = ctx.createRadialGradient(
    width * 0.14,
    height * 0.18,
    10,
    width * 0.14,
    height * 0.18,
    width * 0.44,
  );
  glowGrad.addColorStop(0, 'rgba(176, 206, 255, 0.72)');
  glowGrad.addColorStop(0.45, 'rgba(128, 164, 242, 0.32)');
  glowGrad.addColorStop(1, 'rgba(90, 126, 220, 0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, width, height);

  const topH = Math.round(height * 0.11);
  ctx.fillStyle = '#00309c';
  ctx.fillRect(0, 0, width, topH);
  const topLine = ctx.createLinearGradient(0, 0, width, 0);
  topLine.addColorStop(0, 'rgba(255,255,255,0.05)');
  topLine.addColorStop(0.45, 'rgba(255,255,255,0.92)');
  topLine.addColorStop(1, 'rgba(255,255,255,0.05)');
  ctx.fillStyle = topLine;
  ctx.fillRect(0, topH - 2, width, 2);

  const botH = Math.round(height * 0.13);
  const botY = height - botH;
  ctx.fillStyle = '#00309c';
  ctx.fillRect(0, botY, width, botH);
  const botLine = ctx.createLinearGradient(0, 0, width, 0);
  botLine.addColorStop(0, 'rgba(255,153,51,0.06)');
  botLine.addColorStop(0.45, '#f97316');
  botLine.addColorStop(1, 'rgba(255,153,51,0.06)');
  ctx.fillStyle = botLine;
  ctx.fillRect(0, botY, width, 2);
}

function drawXpWelcome(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lang: Lang,
): void {
  drawXpBlueShell(ctx, width, height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic bold 42px "Trebuchet MS", "Tahoma", sans-serif';
  const label = lang === 'vi' ? 'Chào mừng' : 'Welcome';
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillText(label, width / 2 + 2, height / 2 + 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, width / 2, height / 2);
}

function drawXpShuttingDown(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lang: Lang,
  onImageLoaded?: () => void,
): void {
  drawXpBlueShell(ctx, width, height);

  const logoImg = getLoadedImage('/img/logo-portfolio-white.webp', onImageLoaded);
  if (logoImg) {
    drawImageContain(ctx, logoImg, width * 0.31, Math.round(height * 0.31), width * 0.38, 126);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#ffffff';
  ctx.font = '500 18px "Tahoma", sans-serif';
  ctx.fillText(
    lang === 'vi' ? 'Windows đang tắt máy...' : 'Windows is shutting down...',
    width / 2,
    Math.round(height * 0.54),
  );
}

function drawCrtPoweredOff(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  const offGrad = ctx.createRadialGradient(
    width * 0.34,
    height * 0.28,
    24,
    width * 0.5,
    height * 0.5,
    width * 0.72,
  );
  offGrad.addColorStop(0, '#182132');
  offGrad.addColorStop(0.55, '#0b0f18');
  offGrad.addColorStop(1, '#04060a');
  ctx.fillStyle = offGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle curved studio glass reflection across powered-off dark CRT
  ctx.save();
  ctx.fillStyle = 'rgba(180, 210, 255, 0.045)';
  ctx.beginPath();
  ctx.ellipse(width * 0.34, height * 0.25, width * 0.28, height * 0.14, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawXpBootStep2(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lang: Lang,
  onImageLoaded?: () => void,
): void {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  const logo = getLoadedImage('/img/logo-portfolio-white.webp', onImageLoaded);
  if (logo) {
    drawImageContain(ctx, logo, width * 0.28, height * 0.24, width * 0.44, height * 0.26);
  }

  // Animated Windows XP 3-block loading bar
  const barW = 240;
  const barH = 22;
  const barX = (width - barW) / 2;
  const barY = Math.round(height * 0.58);
  ctx.strokeStyle = '#b2b2b2';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, barX, barY, barW, barH, 5);
  ctx.stroke();

  const nowMs = typeof performance !== 'undefined' ? performance.now() : 0;
  const cycle = (nowMs % 1500) / 1500;
  const blockW = 14;
  const blockGap = 4;
  const trainW = blockW * 3 + blockGap * 2;
  const startX = barX - trainW + cycle * (barW + trainW);

  ctx.save();
  drawRoundedRect(ctx, barX + 3, barY + 3, barW - 6, barH - 6, 3);
  ctx.clip();
  const blockGrad = ctx.createLinearGradient(0, barY + 4, 0, barY + barH - 4);
  blockGrad.addColorStop(0, '#96b9ff');
  blockGrad.addColorStop(0.45, '#4873ee');
  blockGrad.addColorStop(1, '#244ed1');
  ctx.fillStyle = blockGrad;
  for (let i = 0; i < 3; i++) {
    drawRoundedRect(ctx, startX + i * (blockW + blockGap), barY + 4, blockW, barH - 8, 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  ctx.font = '500 15px "Tahoma", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText(
    lang === 'vi' ? 'Chào mừng đến với máy tính của tôi.' : 'Welcome to my computer.',
    44,
    height - 44,
  );
  ctx.font = 'bold 18px "Tahoma", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('UnMugViolet', width - 44, height - 44);
}

function drawXpBootStep3(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  onImageLoaded?: () => void,
): void {
  const grad = ctx.createRadialGradient(
    width * 0.25,
    height * 0.3,
    30,
    width * 0.5,
    height * 0.5,
    width * 0.85,
  );
  grad.addColorStop(0, '#8ba9ef');
  grad.addColorStop(0.35, '#5a7edc');
  grad.addColorStop(1, '#3d61c7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const topH = Math.round(height * 0.14);
  ctx.fillStyle = '#00309c';
  ctx.fillRect(0, 0, width, topH);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillRect(0, topH - 2, width, 2);

  const botH = Math.round(height * 0.18);
  ctx.fillStyle = '#00309c';
  ctx.fillRect(0, height - botH, width, botH);
  ctx.fillStyle = '#76b852';
  ctx.fillRect(0, height - botH, width, 2);

  const logo = getLoadedImage('/img/logo-portfolio-black.webp', onImageLoaded);
  if (logo) {
    drawImageContain(ctx, logo, width * 0.28, height * 0.32, width * 0.44, height * 0.28);
  }
}

function drawXpLoginLive(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lang: Lang,
  onImageLoaded?: () => void,
): void {
  const t = XP_I18N[lang] || XP_I18N.en;

  // Authentic original Windows XP Welcome blue center with soft top-left glow
  ctx.fillStyle = '#5a7edc';
  ctx.fillRect(0, 0, width, height);
  const glowGrad = ctx.createRadialGradient(
    width * 0.14,
    height * 0.18,
    10,
    width * 0.14,
    height * 0.18,
    width * 0.44,
  );
  glowGrad.addColorStop(0, 'rgba(176, 206, 255, 0.72)');
  glowGrad.addColorStop(0.45, 'rgba(128, 164, 242, 0.32)');
  glowGrad.addColorStop(1, 'rgba(90, 126, 220, 0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, width, height);

  // Top dark royal blue bar + highlight line
  const topH = Math.round(height * 0.11);
  ctx.fillStyle = '#00309c';
  ctx.fillRect(0, 0, width, topH);
  const topLine = ctx.createLinearGradient(0, 0, width, 0);
  topLine.addColorStop(0, 'rgba(255,255,255,0.05)');
  topLine.addColorStop(0.45, 'rgba(255,255,255,0.92)');
  topLine.addColorStop(1, 'rgba(255,255,255,0.05)');
  ctx.fillStyle = topLine;
  ctx.fillRect(0, topH - 2, width, 2);

  // Bottom dark royal blue bar + warm orange line
  const botH = Math.round(height * 0.13);
  const botY = height - botH;
  ctx.fillStyle = '#00309c';
  ctx.fillRect(0, botY, width, botH);
  const botLine = ctx.createLinearGradient(0, 0, width, 0);
  botLine.addColorStop(0, 'rgba(255,153,51,0.06)');
  botLine.addColorStop(0.45, '#f97316');
  botLine.addColorStop(1, 'rgba(255,153,51,0.06)');
  ctx.fillStyle = botLine;
  ctx.fillRect(0, botY, width, 2);

  // Vertical center divider
  const midX = Math.round(width * 0.5);
  const divGrad = ctx.createLinearGradient(0, topH + 40, 0, botY - 40);
  divGrad.addColorStop(0, 'rgba(255,255,255,0)');
  divGrad.addColorStop(0.5, 'rgba(255,255,255,0.55)');
  divGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = divGrad;
  ctx.fillRect(midX, topH + 40, 1.5, botY - topH - 80);

  // Left: Real logo-portfolio-white.webp + instruction
  const logoImg = getLoadedImage('/img/logo-portfolio-white.webp', onImageLoaded);
  if (logoImg) {
    drawImageContain(ctx, logoImg, midX - 275, Math.round(height * 0.30), 245, 132);
  } else {
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px "Trebuchet MS", sans-serif';
    ctx.fillText('Paul xp', midX - 30, Math.round(height * 0.37));
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.font = '600 17px "Tahoma", sans-serif';
  ctx.fillText(t.loginToBegin, midX - 28, Math.round(height * 0.51));

  // Right: Authentic XP user account entry (clean silver-framed avatar + Paul)
  const cardX = midX + 34;
  const cardY = Math.round(height * 0.39);
  const avX = cardX + 12;
  const avY = cardY + 12;
  const avS = 64;
  const avatarImg = getLoadedImage('/img/profile-picture.webp', onImageLoaded);
  ctx.save();
  drawRoundedRect(ctx, avX, avY, avS, avS, 5);
  ctx.clip();
  if (avatarImg) {
    drawImageCover(ctx, avatarImg, avX, avY, avS, avS);
  } else {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(avX, avY, avS, avS);
  }
  ctx.restore();
  ctx.strokeStyle = '#dce8ff';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, avX, avY, avS, avS, 5);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#ffffff';
  ctx.font = '500 24px "Tahoma", sans-serif';
  ctx.fillText('Paul', cardX + 92, cardY + 18);
  ctx.fillStyle = '#dbeafe';
  ctx.font = '500 13.5px "Tahoma", sans-serif';
  ctx.fillText(t.loginSubtitle, cardX + 94, cardY + 52);

  // Bottom bar: Shutdown icon + Turn Off Computer + Language
  const btnY = botY + Math.round(botH * 0.30);
  const shutImg = getLoadedImage('/img/icons/shutdown-icon.webp', onImageLoaded);
  if (shutImg) {
    ctx.drawImage(shutImg, 40, btnY, 28, 28);
  } else {
    ctx.fillStyle = '#d9381e';
    drawRoundedRect(ctx, 40, btnY, 28, 28, 5);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 15px "Tahoma", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(t.turnOffComputer, 78, btnY + 14);

  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  drawRoundedRect(ctx, width - 160, btnY, 118, 28, 5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 13px "Tahoma", sans-serif';
  ctx.fillText(lang === 'vi' ? 'Tiếng Việt ▾' : 'English ▾', width - 101, btnY + 14);
}

function drawXpDesktopLive(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  snapshot: XpMonitorSnapshot,
  onImageLoaded?: () => void,
): void {
  const { lang } = snapshot;
  const t = XP_I18N[lang] || XP_I18N.en;

  const pad = 6;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const barH = 34;
  const deskH = innerH - barH;

  // 1. Real Bliss Wallpaper (/img/office-picture.webp)
  const bgImg = getLoadedImage('/img/office-picture.webp', onImageLoaded);
  if (bgImg) {
    drawImageCover(ctx, bgImg, 0, 0, width, height);
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#1c63c9');
    sky.addColorStop(0.55, '#68a9ee');
    sky.addColorStop(0.62, '#6db33f');
    sky.addColorStop(1, '#2f721f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Real Desktop Shortcuts in exact 2-column x 4-row grid
  const desktopApps = XP_WINDOWS.filter((w) => w.onDesktop);
  const scaleX = innerW / Math.max(640, snapshot.viewportWidth || 1440);
  const scaleY = deskH / Math.max(420, (snapshot.viewportHeight || 900) - 32);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  desktopApps.forEach((app, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const ix = pad + 20 + col * 82;
    const iy = pad + 18 + row * 82;
    const iconSize = 40;
    const img = getLoadedImage(app.imgSrc, onImageLoaded);
    if (img) {
      drawImageContain(ctx, img, ix + 14, iy, iconSize, iconSize);
    } else {
      ctx.fillStyle = '#3b82f6';
      drawRoundedRect(ctx, ix + 14, iy, iconSize, iconSize, 6);
      ctx.fill();
    }

    const label = app.title[lang];
    ctx.font = '600 11px "Tahoma", sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillText(label, ix + 35, iy + 45);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, ix + 34, iy + 44);
  });

  // 3. Render ALL live non-minimized open windows in ascending zIndex order
  const visibleWindows = [...snapshot.openWindows]
    .filter((w) => !w.minimized)
    .sort((a, b) => a.zIndex - b.zIndex);

  for (const win of visibleWindows) {
    const cfg = XP_WINDOWS.find((w) => w.id === win.id);
    if (!cfg) continue;

    let wx: number;
    let wy: number;
    let ww: number;
    let wh: number;
    if (win.maximized) {
      wx = pad;
      wy = pad;
      ww = innerW;
      wh = deskH;
    } else {
      wx = Math.round(pad + win.rect.x * scaleX);
      wy = Math.round(pad + win.rect.y * scaleY);
      ww = Math.max(150, Math.round(win.rect.width * scaleX));
      wh = Math.max(115, Math.round(win.rect.height * scaleY));
      wx = Math.max(pad, Math.min(pad + innerW - 90, wx));
      wy = Math.max(pad, Math.min(pad + deskH - 50, wy));
      ww = Math.min(ww, pad + innerW - wx);
      wh = Math.min(wh, pad + deskH - wy);
    }

    const isActive = snapshot.activeWindowId === win.id;
    drawLiveXpWindow(ctx, cfg, wx, wy, ww, wh, isActive, snapshot, onImageLoaded);
  }

  // 4. Live Start Menu (if open)
  if (snapshot.startOpen) {
    drawLiveStartMenu(ctx, pad + 2, pad + deskH - 360, 290, 360, lang, onImageLoaded);
  }

  // 5. Authentic XP Luna Taskbar with live open window tabs
  const barY = height - pad - barH;
  const tbGrad = ctx.createLinearGradient(0, barY, 0, barY + barH);
  tbGrad.addColorStop(0, '#3d95ff');
  tbGrad.addColorStop(0.14, '#245edb');
  tbGrad.addColorStop(0.86, '#245edb');
  tbGrad.addColorStop(1, '#1941a5');
  ctx.fillStyle = tbGrad;
  ctx.fillRect(0, barY, width, barH + pad);

  // Green Start Button (authentic 3.3:1 ratio)
  const startW = Math.round(barH * 3.3);
  const startGrad = ctx.createLinearGradient(0, barY, 0, barY + barH);
  startGrad.addColorStop(0, '#88cf82');
  startGrad.addColorStop(0.18, '#3f9d3a');
  startGrad.addColorStop(0.85, '#358d31');
  startGrad.addColorStop(1, '#287424');
  ctx.fillStyle = startGrad;
  drawRoundedRect(ctx, pad, barY, startW, barH, [0, 14, 14, 0]);
  ctx.fill();

  const winFlag = getLoadedImage('/img/icons/windows-icon.webp', onImageLoaded);
  if (winFlag) {
    drawImageContain(ctx, winFlag, pad + 8, barY + 5, 28, 24);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic bold 19px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(t.startBtn, pad + 40, barY + barH / 2);

  // Open window taskbar tabs
  const trayW = 112;
  const tabsLeft = pad + startW + 8;
  const tabsAvail = Math.max(40, width - pad - trayW - tabsLeft - 6);
  const tabCount = snapshot.openWindows.length;
  if (tabCount > 0) {
    const tabGap = 4;
    const tabW = Math.min(138, Math.max(54, Math.floor((tabsAvail - tabGap * (tabCount - 1)) / tabCount)));
    snapshot.openWindows.forEach((win, idx) => {
      const cfg = XP_WINDOWS.find((w) => w.id === win.id);
      if (!cfg) return;
      const tx = tabsLeft + idx * (tabW + tabGap);
      if (tx + 30 > tabsLeft + tabsAvail) return;
      const isFocused = !win.minimized && snapshot.activeWindowId === win.id;
      ctx.fillStyle = isFocused ? '#1b50b8' : '#3a7df0';
      drawRoundedRect(ctx, tx, barY + 4, tabW, barH - 8, 3);
      ctx.fill();
      ctx.strokeStyle = isFocused ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const iconImg = getLoadedImage(cfg.iconSrc, onImageLoaded);
      if (iconImg) {
        drawImageContain(ctx, iconImg, tx + 5, barY + 9, 16, 16);
      }
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 11px "Tahoma", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(truncateText(ctx, cfg.title[lang], tabW - 28), tx + 24, barY + barH / 2);
    });
  }

  // Cyan System Tray + Live Clock
  const trayX = width - pad - trayW;
  const trayGrad = ctx.createLinearGradient(0, barY, 0, barY + barH);
  trayGrad.addColorStop(0, '#19b4f2');
  trayGrad.addColorStop(0.2, '#0f8de8');
  trayGrad.addColorStop(1, '#0d6ec9');
  ctx.fillStyle = trayGrad;
  ctx.fillRect(trayX, barY, trayW + pad, barH + pad);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(trayX, barY, 1, barH);

  const timeStr = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 12px "Tahoma", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${lang.toUpperCase()}  ${timeStr}`, width - pad - 10, barY + barH / 2);
}

function drawLiveXpWindow(
  ctx: CanvasRenderingContext2D,
  cfg: XpWindowConfig,
  x: number,
  y: number,
  w: number,
  h: number,
  isActive: boolean,
  snapshot: XpMonitorSnapshot,
  onImageLoaded?: () => void,
): void {
  const { lang } = snapshot;
  const t = XP_I18N[lang] || XP_I18N.en;
  const titleH = 22;

  ctx.save();
  // Drop shadow
  ctx.shadowColor = 'rgba(0,0,0,0.42)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;

  // Window outer Luna frame
  drawRoundedRect(ctx, x, y, w, h, [6, 6, 0, 0]);
  ctx.fillStyle = isActive ? '#0831D9' : '#6582F5';
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Clip interior
  drawRoundedRect(ctx, x, y, w, h, [6, 6, 0, 0]);
  ctx.clip();

  // Title bar gradient
  const tbGrad = ctx.createLinearGradient(0, y, 0, y + titleH);
  if (isActive) {
    tbGrad.addColorStop(0, '#3d95ff');
    tbGrad.addColorStop(0.2, '#0b5bf0');
    tbGrad.addColorStop(0.85, '#0841d6');
    tbGrad.addColorStop(1, '#062c9c');
  } else {
    tbGrad.addColorStop(0, '#9bb6f7');
    tbGrad.addColorStop(0.25, '#7a96e8');
    tbGrad.addColorStop(1, '#6882d6');
  }
  ctx.fillStyle = tbGrad;
  ctx.fillRect(x, y, w, titleH);

  // Title icon + label
  const iconImg = getLoadedImage(cfg.iconSrc, onImageLoaded);
  if (iconImg) {
    drawImageContain(ctx, iconImg, x + 5, y + 4, 14, 14);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px "Tahoma", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(truncateText(ctx, cfg.title[lang], w - 78), x + 23, y + titleH / 2);

  // Window buttons (close, max, min)
  const btnS = 15;
  const btnY = y + 3.5;
  const closeX = x + w - btnS - 4;
  ctx.fillStyle = '#e05334';
  drawRoundedRect(ctx, closeX, btnY, btnS, btnS, 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(closeX + 4, btnY + 4);
  ctx.lineTo(closeX + btnS - 4, btnY + btnS - 4);
  ctx.moveTo(closeX + btnS - 4, btnY + 4);
  ctx.lineTo(closeX + 4, btnY + btnS - 4);
  ctx.stroke();

  let nextBtnX = closeX - btnS - 2;
  if (cfg.resizable) {
    ctx.fillStyle = '#2265ea';
    drawRoundedRect(ctx, nextBtnX, btnY, btnS, btnS, 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.strokeRect(nextBtnX + 3.5, btnY + 3.5, btnS - 7, btnS - 7);
    nextBtnX -= btnS + 2;
  }
  ctx.fillStyle = '#2265ea';
  drawRoundedRect(ctx, nextBtnX, btnY, btnS, btnS, 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(nextBtnX + 4, btnY + btnS - 5, btnS - 8, 2);

  // Inner white content area
  const bx = x + 3;
  let by = y + titleH;
  const bw = w - 6;
  const bhTotal = h - titleH - 3;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bx, by, bw, bhTotal);

  // Menu bar
  const menuItems = XP_MENU_HEADERS[cfg.menuHeaderItemsId][lang];
  if (menuItems.length > 0) {
    const mh = 16;
    ctx.fillStyle = '#ECE9D8';
    ctx.fillRect(bx, by, bw, mh);
    ctx.fillStyle = '#c8c4b5';
    ctx.fillRect(bx, by + mh - 1, bw, 1);
    ctx.fillStyle = '#111111';
    ctx.font = '500 9.5px "Tahoma", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(menuItems.join('   '), bx + 6, by + mh / 2);
    by += mh;
  }

  // Explorer toolbar & Address bar ONLY when headerToolsId is present
  if (cfg.headerToolsId) {
    const th = 22;
    ctx.fillStyle = '#ECE9D8';
    ctx.fillRect(bx, by, bw, th);
    ctx.fillStyle = '#c8c4b5';
    ctx.fillRect(bx, by + th - 1, bw, 1);
    // Green Back circle + Search + Files pills
    ctx.fillStyle = '#53a653';
    ctx.beginPath();
    ctx.arc(bx + 12, by + th / 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#444444';
    ctx.font = '500 9px "Tahoma", sans-serif';
    ctx.fillText(`${t.back}    ${t.search}    ${lang === 'vi' ? 'Tệp' : 'Files'}`, bx + 22, by + th / 2);
    by += th;

    if (cfg.isSearchVisible) {
      const ah = 18;
      ctx.fillStyle = '#ECE9D8';
      ctx.fillRect(bx, by, bw, ah);
      ctx.fillStyle = '#c8c4b5';
      ctx.fillRect(bx, by + ah - 1, bw, 1);
      ctx.fillStyle = '#666666';
      ctx.font = '500 8.5px "Tahoma", sans-serif';
      ctx.fillText(t.address, bx + 5, by + ah / 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + 42, by + 3, Math.max(40, bw - 68), ah - 6);
      ctx.strokeStyle = '#7f9db9';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 42, by + 3, Math.max(40, bw - 68), ah - 6);
      ctx.fillStyle = '#111111';
      ctx.fillText(truncateText(ctx, cfg.title[lang], Math.max(30, bw - 78)), bx + 47, by + ah / 2);
      by += ah;
    }
  }

  // Remaining body bounds
  const bodyH = Math.max(10, y + h - 3 - by);
  drawLiveWindowBody(ctx, cfg, bx, by, bw, bodyH, snapshot, onImageLoaded);

  ctx.restore();
}

function drawLiveWindowBody(
  ctx: CanvasRenderingContext2D,
  cfg: XpWindowConfig,
  x: number,
  y: number,
  w: number,
  h: number,
  snapshot: XpMonitorSnapshot,
  onImageLoaded?: () => void,
): void {
  const { lang } = snapshot;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (cfg.id === 'doom') {
    ctx.fillStyle = '#000000';
    ctx.fillRect(x, y, w, h);
    const doomBg = getLoadedImage('/img/icons/doom/doom-background.webp', onImageLoaded);
    if (doomBg) {
      drawImageCover(ctx, doomBg, x, y, w, h);
    } else {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(x, y, w, h);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px "Tahoma", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Click to start', x + w / 2, y + h / 2);
    ctx.fillRect(x + w / 2 - 48, y + h / 2 + 10, 96, 1.2);
    ctx.restore();
    return;
  }

  if (cfg.id === 'notepad') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, w, h);
    if (snapshot.notepadText) {
      ctx.fillStyle = '#111111';
      ctx.font = '11px "Lucida Console", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const lines = snapshot.notepadText.split('\n');
      let ly = y + 8;
      for (const rawLine of lines) {
        if (ly > y + h - 12) break;
        ctx.fillText(truncateText(ctx, rawLine, w - 16), x + 8, ly);
        ly += 15;
      }
    }
    ctx.restore();
    return;
  }

  if (cfg.id === 'terminal') {
    ctx.fillStyle = '#000000';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#e5e7eb';
    ctx.font = '11px "Consolas", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('C:\\>_', x + 8, y + 8);
    ctx.restore();
    return;
  }

  if (cfg.id === 'minesweeper') {
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(x, y, w, h);
    // Top HUD
    ctx.fillStyle = '#000000';
    ctx.fillRect(x + 8, y + 8, 34, 18);
    ctx.fillRect(x + w - 42, y + 8, 34, 18);
    ctx.fillStyle = '#ff2020';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('010', x + 25, y + 17);
    ctx.fillText('000', x + w - 25, y + 17);
    // Smiley
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 17, 7, 0, Math.PI * 2);
    ctx.fill();
    // 9x9 grid
    const gridSize = Math.min(w - 18, h - 42);
    const gx = x + (w - gridSize) / 2;
    const gy = y + 34;
    const cell = gridSize / 9;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const cx = gx + c * cell;
        const cy = gy + r * cell;
        ctx.fillStyle = '#c8c8c8';
        ctx.fillRect(cx, cy, cell - 1, cell - 1);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, cy + cell - 1);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + cell - 1, cy);
        ctx.stroke();
        ctx.strokeStyle = '#7b7b7b';
        ctx.beginPath();
        ctx.moveTo(cx + cell - 1, cy);
        ctx.lineTo(cx + cell - 1, cy + cell - 1);
        ctx.lineTo(cx, cy + cell - 1);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  if (cfg.id === 'myCV') {
    const cv = XP_CV[lang];
    const t = XP_I18N[lang];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, w, h);
    const photo = getLoadedImage('/img/icons/cv/paul-jaguin-photo-cv.webp', onImageLoaded);
    if (photo) {
      drawImageCover(ctx, photo, x + 12, y + 10, 52, 52);
    }
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = 'bold 12px "Tahoma", sans-serif';
    ctx.fillText('Paul Jaguin', x + 74, y + 14);
    ctx.font = '600 10px "Tahoma", sans-serif';
    ctx.fillText(t.yearsOld, x + 74, y + 30);
    ctx.font = 'bold 9.5px "Tahoma", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(truncateText(ctx, t.webDev, Math.max(60, w - 150)), x + w - 12, y + 22);
    ctx.textAlign = 'left';

    let cy = y + 74;
    ctx.font = 'bold 11px "Tahoma", sans-serif';
    ctx.fillText(t.education, x + 12, cy);
    ctx.fillRect(x + 12, cy + 13, 62, 1);
    cy += 18;
    ctx.font = '500 8.5px "Tahoma", sans-serif';
    for (const edu of cv.education.slice(0, 3)) {
      if (cy > y + h - 22) break;
      ctx.fillText(truncateText(ctx, `${edu.degree} — ${edu.institution}`, w - 24), x + 12, cy);
      cy += 14;
    }
    cy += 6;
    if (cy < y + h - 24) {
      ctx.font = 'bold 11px "Tahoma", sans-serif';
      ctx.fillText(t.proExperience, x + 12, cy);
      cy += 16;
      ctx.font = '500 8.5px "Tahoma", sans-serif';
      for (const job of cv.workExperience.slice(0, 3)) {
        if (cy > y + h - 14) break;
        ctx.fillText(truncateText(ctx, `${job.jobTitle} (${job.company})`, w - 24), x + 12, cy);
        cy += 13;
      }
    }
    ctx.restore();
    return;
  }

  if (cfg.id === 'myProjects' || cfg.id === 'services' || cfg.id === 'documents' || cfg.id === 'pictures') {
    // Classic XP blue left sidebar
    const sideW = Math.min(126, Math.round(w * 0.28));
    const sideGrad = ctx.createLinearGradient(x, y, x, y + h);
    sideGrad.addColorStop(0, '#7ba2e7');
    sideGrad.addColorStop(1, '#6375d6');
    ctx.fillStyle = sideGrad;
    ctx.fillRect(x, y, sideW, h);

    // 3 light-blue sidebar cards
    for (let c = 0; c < 3; c++) {
      const cy = y + 8 + c * 66;
      if (cy + 24 > y + h) break;
      ctx.fillStyle = '#d6dff7';
      drawRoundedRect(ctx, x + 6, cy, sideW - 12, 56, 3);
      ctx.fill();
      ctx.fillStyle = '#eff3ff';
      drawRoundedRect(ctx, x + 6, cy, sideW - 12, 14, [3, 3, 0, 0]);
      ctx.fill();
      ctx.fillStyle = '#2452b3';
      for (let l = 0; l < 3; l++) {
        ctx.fillRect(x + 12, cy + 20 + l * 10, Math.max(24, sideW - 34), 3);
      }
    }

    // Right white content pane
    const rx = x + sideW;
    const rw = w - sideW;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(rx, y, rw, h);

    if (cfg.id === 'myProjects') {
      ctx.fillStyle = '#111111';
      ctx.font = 'bold 10px "Tahoma", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(XP_I18N[lang].websites, rx + 10, y + 8);
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(rx + 10, y + 22, Math.min(160, rw - 20), 1.2);
      const cols = Math.max(2, Math.floor((rw - 16) / 92));
      XP_PROJECTS.filter((p) => p.category === 'websites').forEach((p, idx) => {
        const px = rx + 12 + (idx % cols) * 92;
        const py = y + 30 + Math.floor(idx / cols) * 44;
        if (py + 28 > y + h) return;
        const pImg = getLoadedImage(p.icon, onImageLoaded);
        if (pImg) drawImageContain(ctx, pImg, px, py, 24, 24);
        ctx.fillStyle = '#111111';
        ctx.font = '500 9px "Tahoma", sans-serif';
        ctx.fillText(truncateText(ctx, p.name, 58), px + 28, py + 7);
      });
    } else if (cfg.id === 'services') {
      let sy = y + 8;
      for (const cat of XP_SERVICES.slice(0, 3)) {
        if (sy > y + h - 24) break;
        ctx.fillStyle = '#111111';
        ctx.font = 'bold 9.5px "Tahoma", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(cat.name[lang], rx + 10, sy);
        ctx.fillStyle = '#60a5fa';
        ctx.fillRect(rx + 10, sy + 13, Math.min(160, rw - 20), 1);
        cat.services.forEach((srv, sIdx) => {
          const sx = rx + 12 + (sIdx % 2) * 110;
          const itemY = sy + 20 + Math.floor(sIdx / 2) * 30;
          if (itemY + 20 > y + h) return;
          const sImg = getLoadedImage(srv.icon, onImageLoaded);
          if (sImg) drawImageContain(ctx, sImg, sx, itemY, 22, 22);
          ctx.fillStyle = '#111111';
          ctx.font = '500 8.5px "Tahoma", sans-serif';
          ctx.fillText(truncateText(ctx, srv.name[lang], 78), sx + 26, itemY + 6);
        });
        sy += 62;
      }
    } else if (cfg.id === 'pictures') {
      ctx.fillStyle = '#eef2fb';
      ctx.fillRect(rx, y, rw, h);
      const pic = getLoadedImage('/img/icons/pictures/carroussel/colette.webp', onImageLoaded);
      if (pic) {
        drawImageContain(ctx, pic, rx + 12, y + 10, rw - 24, h - 20);
      }
    } else {
      // Documents
      const docImg = getLoadedImage('/img/icons/documents/txt-icon.webp', onImageLoaded);
      [XP_I18N[lang].docAboutTitle, XP_I18N[lang].docLegalTitle].forEach((title, idx) => {
        const dx = rx + 14 + idx * 120;
        if (docImg) drawImageContain(ctx, docImg, dx, y + 14, 28, 28);
        ctx.fillStyle = '#111111';
        ctx.font = '600 9px "Tahoma", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(truncateText(ctx, title, 82), dx + 32, y + 20);
      });
    }

    ctx.restore();
    return;
  }

  if (cfg.id === 'music') {
    const deckGrad = ctx.createLinearGradient(x, y, x, y + 66);
    deckGrad.addColorStop(0, '#eef4ff');
    deckGrad.addColorStop(1, '#d5e4fb');
    ctx.fillStyle = deckGrad;
    ctx.fillRect(x, y, w, 66);
    const firstTrack = XP_PLAYLIST[0];
    const cov = getLoadedImage(firstTrack.coverUrl, onImageLoaded);
    if (cov) drawImageCover(ctx, cov, x + 10, y + 10, 46, 46);
    ctx.fillStyle = '#0A246A';
    ctx.font = 'bold 10.5px "Tahoma", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(firstTrack.name, x + 64, y + 14);
    ctx.fillStyle = '#334155';
    ctx.font = '500 9px "Tahoma", sans-serif';
    ctx.fillText(firstTrack.artist, x + 64, y + 30);

    let ry = y + 74;
    XP_PLAYLIST.slice(0, 6).forEach((tr, idx) => {
      if (ry > y + h - 14) return;
      ctx.fillStyle = idx === 0 ? '#316AC5' : idx % 2 === 0 ? '#ffffff' : '#f8fafc';
      ctx.fillRect(x, ry, w, 18);
      ctx.fillStyle = idx === 0 ? '#ffffff' : '#111111';
      ctx.font = '500 9px "Tahoma", sans-serif';
      ctx.fillText(`${idx + 1}.  ${tr.name} — ${tr.artist}`, x + 10, ry + 4);
      ry += 18;
    });
    ctx.restore();
    return;
  }

  if (cfg.id === 'contact') {
    ctx.fillStyle = '#ECE9D8';
    ctx.fillRect(x, y, w, 66);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 48, y + 8, w - 58, 14);
    ctx.fillRect(x + 48, y + 26, w - 58, 14);
    ctx.fillRect(x + 48, y + 44, w - 58, 14);
    ctx.fillStyle = '#222222';
    ctx.font = '500 9px "Tahoma", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('To:', x + 10, y + 10);
    ctx.fillText('From:', x + 10, y + 28);
    ctx.fillText('Subj:', x + 10, y + 46);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y + 67, w, h - 67);
    ctx.restore();
    return;
  }

  // Calendar or fallback
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, w, h);
  const cols = 7;
  const rows = 5;
  const cw = w / cols;
  const ch = (h - 24) / rows;
  ctx.fillStyle = '#e9effb';
  ctx.fillRect(x, y, w, 24);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.strokeRect(x + c * cw, y + 24 + r * ch, cw, ch);
    }
  }
  ctx.restore();
}

function drawLiveStartMenu(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  lang: Lang,
  onImageLoaded?: () => void,
): void {
  const t = XP_I18N[lang] || XP_I18N.en;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;

  drawRoundedRect(ctx, x, y, w, h, [8, 8, 0, 0]);
  ctx.fillStyle = '#1b58d4';
  ctx.fill();
  ctx.shadowColor = 'transparent';

  drawRoundedRect(ctx, x, y, w, h, [8, 8, 0, 0]);
  ctx.clip();

  // Blue Header with Paul avatar
  const hdrH = 48;
  const hdrGrad = ctx.createLinearGradient(0, y, 0, y + hdrH);
  hdrGrad.addColorStop(0, '#3a8bf7');
  hdrGrad.addColorStop(1, '#1550cc');
  ctx.fillStyle = hdrGrad;
  ctx.fillRect(x, y, w, hdrH);

  const av = getLoadedImage('/img/profile-picture.webp', onImageLoaded);
  if (av) drawImageCover(ctx, av, x + 10, y + 8, 32, 32);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 10, y + 8, 32, 32);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px "Tahoma", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Paul', x + 50, y + hdrH / 2);

  // Orange accent strip
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x, y + hdrH, w, 2);

  // Two columns body
  const bodyY = y + hdrH + 2;
  const footerH = 34;
  const bodyH = h - hdrH - footerH - 2;
  const halfW = Math.round(w * 0.54);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 2, bodyY, halfW - 2, bodyH);
  ctx.fillStyle = '#d3e5fa';
  ctx.fillRect(x + halfW, bodyY, w - halfW - 2, bodyH);

  const leftApps = XP_WINDOWS.filter((app) => app.headerPosition === 'left').slice(0, 6);
  leftApps.forEach((app, idx) => {
    const iy = bodyY + 10 + idx * 36;
    const icon = getLoadedImage(app.iconSrc, onImageLoaded);
    if (icon) drawImageContain(ctx, icon, x + 10, iy, 22, 22);
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 10px "Tahoma", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(truncateText(ctx, app.title[lang], halfW - 42), x + 38, iy + 11);
  });

  const rightApps = XP_WINDOWS.filter((app) => app.headerPosition === 'right').slice(0, 6);
  rightApps.forEach((app, idx) => {
    const iy = bodyY + 10 + idx * 32;
    const icon = getLoadedImage(app.iconSrc, onImageLoaded);
    if (icon) drawImageContain(ctx, icon, x + halfW + 8, iy, 18, 18);
    ctx.fillStyle = '#0C327D';
    ctx.font = '600 9.5px "Tahoma", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(truncateText(ctx, app.title[lang], w - halfW - 36), x + halfW + 30, iy + 9);
  });

  // Bottom bar (Log Off + Turn Off)
  const ftrY = y + h - footerH;
  ctx.fillStyle = '#1b58d4';
  ctx.fillRect(x, ftrY, w, footerH);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 10px "Tahoma", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${t.logOff}   |   ${t.turnOffComputer}`, x + w - 10, ftrY + footerH / 2);

  ctx.restore();
}
