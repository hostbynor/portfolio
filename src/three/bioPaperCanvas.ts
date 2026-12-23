import * as THREE from 'three';
import { BIO_CONTENT, PORTFOLIO_PROFILE, UI_COPY, type Lang } from '../data/portfolioData';

function wrapParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(' ');
  let line = '';
  let cursorY = y;

  for (let i = 0; i < words.length; i++) {
    const candidate = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width > maxWidth && line) {
      ctx.fillText(line, x, cursorY);
      line = words[i];
      cursorY += lineHeight;
    } else {
      line = candidate;
    }
  }
  if (line) {
    ctx.fillText(line, x, cursorY);
    cursorY += lineHeight;
  }
  return cursorY;
}

function drawPaperBase(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#f8f5ec';
  ctx.fillRect(0, 0, w, h);

  // Subtle paper fiber lines & margin rule
  ctx.strokeStyle = 'rgba(7, 58, 159, 0.08)';
  ctx.lineWidth = 1.5;
  for (let y = 130; y < h - 120; y += 52) {
    ctx.beginPath();
    ctx.moveTo(76, y);
    ctx.lineTo(w - 76, y);
    ctx.stroke();
  }

  // Subtle cobalt corner registration marks
  ctx.strokeStyle = 'rgba(7, 58, 159, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, w - 84, h - 84);
}

/**
 * Generates high-resolution bilingual Page 1 & Page 2 CanvasTextures for the 3D desk bio papers.
 */
export function createBioPaperTextures(
  lang: Lang,
  maxAnisotropy: number,
): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const bio = BIO_CONTENT[lang] || BIO_CONTENT.en;
  const copy = UI_COPY[lang] || UI_COPY.en;
  const W = 1024;
  const H = 1320;

  // PAGE 1 — Greeting, role, narrative bio paragraphs, Next Page CTA
  const c1 = document.createElement('canvas');
  c1.width = W;
  c1.height = H;
  const ctx1 = c1.getContext('2d')!;
  drawPaperBase(ctx1, W, H);

  ctx1.fillStyle = '#073a9f';
  ctx1.font = '600 22px "IBM Plex Mono", monospace';
  ctx1.fillText('01 / 02', W - 180, 96);

  ctx1.font = '700 46px "DM Sans", sans-serif';
  ctx1.fillText(bio.greeting, 84, 185);

  ctx1.fillStyle = '#0752d6';
  ctx1.font = '500 28px "DM Sans", sans-serif';
  ctx1.fillText(bio.role, 84, 236);

  // Horizontal ink divider
  ctx1.fillStyle = '#073a9f';
  ctx1.fillRect(84, 272, W - 168, 3);

  ctx1.fillStyle = '#0b2d75';
  ctx1.font = '400 31px "DM Sans", sans-serif';
  let y = 345;
  for (const para of bio.paragraphs) {
    y = wrapParagraph(ctx1, para, 84, y, W - 168, 46);
    y += 28;
  }

  // Contact footer on page 1 (email, website & GitHub)
  ctx1.fillStyle = '#0752d6';
  ctx1.font = '600 23px "IBM Plex Mono", monospace';
  ctx1.fillText(PORTFOLIO_PROFILE.email, 84, H - 150);
  ctx1.fillText(`${PORTFOLIO_PROFILE.websiteHost} · ${PORTFOLIO_PROFILE.githubHandle}`, 84, H - 108);

  // Bottom-right "Next page →" hitbox (matches UV x: 0.62..0.96, y: 0.02..0.17)
  ctx1.fillStyle = '#073a9f';
  ctx1.beginPath();
  ctx1.roundRect(W - 330, H - 152, 246, 62, 10);
  ctx1.fill();
  ctx1.fillStyle = '#f8f5ec';
  ctx1.font = '700 26px "DM Sans", sans-serif';
  ctx1.textAlign = 'center';
  ctx1.textBaseline = 'middle';
  ctx1.fillText(copy.paperNext, W - 207, H - 121);

  const tex1 = new THREE.CanvasTexture(c1);
  tex1.colorSpace = THREE.SRGBColorSpace;
  tex1.anisotropy = maxAnisotropy;
  tex1.needsUpdate = true;

  // PAGE 2 — Skills, Selected Clients, Teamwork & Spare Time, Prev Page CTA
  const c2 = document.createElement('canvas');
  c2.width = W;
  c2.height = H;
  const ctx2 = c2.getContext('2d')!;
  drawPaperBase(ctx2, W, H);

  ctx2.fillStyle = '#073a9f';
  ctx2.font = '600 22px "IBM Plex Mono", monospace';
  ctx2.fillText('02 / 02', W - 180, 96);

  ctx2.font = '700 48px "DM Sans", sans-serif';
  ctx2.fillText(bio.legend, 84, 180);

  ctx2.fillStyle = '#073a9f';
  ctx2.fillRect(84, 214, W - 168, 3);

  // Skills grid
  ctx2.fillStyle = '#0752d6';
  ctx2.font = '700 24px "IBM Plex Mono", monospace';
  ctx2.fillText(bio.skillsLabel.toUpperCase(), 84, 276);

  ctx2.fillStyle = '#0b2d75';
  ctx2.font = '500 30px "DM Sans", sans-serif';
  bio.skills.forEach((skill, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    ctx2.fillText(`•  ${skill}`, 84 + col * 430, 336 + row * 54);
  });

  // Clients grid
  ctx2.fillStyle = '#0752d6';
  ctx2.font = '700 24px "IBM Plex Mono", monospace';
  ctx2.fillText(bio.clientsLabel.toUpperCase(), 84, 590);

  ctx2.fillStyle = '#0b2d75';
  ctx2.font = '600 32px "DM Sans", sans-serif';
  bio.clients.forEach((client, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    ctx2.fillText(client, 84 + col * 430, 650 + row * 56);
  });

  // Note section
  ctx2.fillStyle = '#073a9f';
  ctx2.fillRect(84, 905, W - 168, 2);

  ctx2.fillStyle = '#0b2d75';
  ctx2.font = '500 28px "Caveat", cursive';
  wrapParagraph(ctx2, bio.sideNote, 84, 965, W - 168, 42);

  // Bottom-left "← Previous page" hitbox (matches UV x: 0.04..0.38, y: 0.02..0.17)
  ctx2.fillStyle = '#073a9f';
  ctx2.beginPath();
  ctx2.roundRect(84, H - 152, 276, 62, 10);
  ctx2.fill();
  ctx2.fillStyle = '#f8f5ec';
  ctx2.font = '700 25px "DM Sans", sans-serif';
  ctx2.textAlign = 'center';
  ctx2.textBaseline = 'middle';
  ctx2.fillText(copy.paperPrev, 222, H - 121);

  const tex2 = new THREE.CanvasTexture(c2);
  tex2.colorSpace = THREE.SRGBColorSpace;
  tex2.anisotropy = maxAnisotropy;
  tex2.needsUpdate = true;

  return [tex1, tex2];
}
