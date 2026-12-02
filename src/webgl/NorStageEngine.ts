import { buildParticleShapes } from './particleShapes';
import {
  clamp,
  computeSceneTransform,
  computeScrollTimeline,
  computeStoryProgress,
  smootherstep,
  smoothstep,
} from '../utils/storyMath';
import type { ScrollTimelineState } from '../utils/storyMath';
import { stepDampedValue, stepSpringValue } from '../utils/smoothScroll';

const PARTICLE_VERT = `
attribute vec3 a;
attribute vec3 b;
attribute vec2 s;
uniform float m, t, ry, rx, asp, sc, ps, wob, red, conv;
uniform vec2 off;
varying float vr, al;
void main() {
  float k = clamp((m - s.x * 0.3) / 0.7, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  vec3 p = mix(a, b, k);
  float q = sin(k * 3.14159);
  vec3 scatter = vec3(sin(s.x * 40.0), cos(s.x * 71.0), sin(s.x * 93.0)) * q * 0.22;
  vec3 vortex = vec3(-a.y, a.x, (s.x - 0.5) * 0.25) * q * 0.18 * (1.0 - k);
  p += mix(scatter, vortex, conv);
  float activeWob = wob * (1.0 - conv * k);
  p.xy += vec2(sin(t + s.x * 60.0), cos(t * 0.8 + s.x * 47.0)) * activeWob;
  float c = cos(ry), n = sin(ry);
  p.xz = mat2(c, -n, n, c) * p.xz;
  c = cos(rx); n = sin(rx);
  p.yz = mat2(c, -n, n, c) * p.yz;
  float w = 3.2 / (3.2 - p.z);
  gl_Position = vec4(p.x * w * sc / asp + off.x, p.y * w * sc + off.y, 0.0, 1.0);
  float focusBoost = 1.0 + conv * smoothstep(0.65, 1.0, m) * 0.75;
  gl_PointSize = ps * w * (0.7 + s.x * 0.7) * focusBoost;
  vr = s.y * red;
  al = 0.45 + 0.55 * fract(s.x * 7.3);
}
`;

const PARTICLE_FRAG = `
precision mediump float;
varying float vr, al;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = al * smoothstep(0.5, 0.25, d);
  gl_FragColor = vec4(a * (1.0 - vr), a * vr, 0.0, 1.0);
}
`;

const POST_VERT = `
attribute vec2 q;
varying vec2 u;
void main() {
  u = q * 0.5 + 0.5;
  gl_Position = vec4(q, 0.0, 1.0);
}
`;

const POST_FRAG = `
precision mediump float;
varying vec2 u;
uniform sampler2D tx;
uniform float t, nz, gli, bl, asp, colv;
uniform vec2 bc, res;
float h(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}
void main() {
  vec2 v = u;
  float line = floor(u.y * 140.0);
  float band = smoothstep(0.06, 0.0, abs(u.y - fract(t * 0.17)));
  v.x += (h(vec2(line, floor(t * 14.0))) - 0.5) * (0.03 * gli + 0.006 * band * nz);
  float sh = 0.0035 * nz + 0.008 * gli;
  float c = texture2D(tx, v).r;
  float l = texture2D(tx, v - vec2(sh, 0.0)).r;
  float r = texture2D(tx, v + vec2(sh, 0.0)).r;
  float red = texture2D(tx, v).g;
  vec2 d = (u - bc) * vec2(asp, 1.0);
  float dist = length(d);
  float radius = bl * bl * 2.35;
  float edge = dist - radius;
  float lit = bl <= 0.0 ? 0.0 : smoothstep(0.025, -0.015, edge);
  vec3 bg = mix(vec3(0.043, 0.043, 0.047), vec3(0.914, 0.906, 0.878), lit);
  vec3 ink = mix(vec3(0.914, 0.906, 0.878), vec3(0.043, 0.043, 0.047), lit);
  float fade = 1.0 - lit * smoothstep(0.01, 0.16, bl);
  vec3 col = mix(bg, ink, min(c, 1.0) * fade);
  // Incandescent pinpoint halo as the NOR gate converges to 1 point before radiating outward
  float pinpoint = smoothstep(0.55, 1.0, colv) * (1.0 - smoothstep(0.25, 0.72, bl));
  float coreGlow = pinpoint * (exp(-dist * 26.0) * 0.95 + exp(-dist * 7.5) * 0.24);
  // Luminous wave rim expanding outward from the converged point into the ivory transition
  float rim = (bl > 0.002 && bl < 0.96) ? exp(-abs(edge) * 24.0) * 0.42 * (1.0 - bl) : 0.0;
  col += vec3(0.95, 0.94, 0.91) * (coreGlow + rim);
  col += (vec3(l, 0.0, r) - vec3(c, 0.0, c)) * 0.55 * nz * (1.0 - lit);
  col = mix(col, vec3(0.898, 0.216, 0.169), min(red * 1.5, 1.0) * fade);
  col += (h(u * res + fract(t)) - 0.5) * 0.11 * nz;
  col *= 1.0 - 0.16 * nz * step(1.0, mod(u.y * res.y, 3.0));
  col += band * 0.035 * nz;
  col *= 1.0 - (1.0 - lit) * 0.35 * pow(length(u - 0.5) * 1.25, 3.0);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export interface NorStageEngineOptions {
  canvas: HTMLCanvasElement;
  stageEl: HTMLElement;
  storyEl: HTMLElement;
  getSceneElements: () => HTMLElement[];
  isStill: () => boolean;
  onFrame: (state: ScrollTimelineState, chapterChanged: boolean) => void;
  onFallback: () => void;
}

// Scene widths & rotations live in storyMath.ts (computeSceneTransform) for C2 continuity across all boundaries.

function detectSoftwareGl(gl: WebGLRenderingContext): boolean {
  const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
  if (!debugExt) return false;
  const renderer = String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) || '');
  return /SwiftShader|llvmpipe|Software|Mesa OffScreen|WARP/i.test(renderer);
}

interface ParticleUniforms {
  m: WebGLUniformLocation | null;
  t: WebGLUniformLocation | null;
  ry: WebGLUniformLocation | null;
  rx: WebGLUniformLocation | null;
  asp: WebGLUniformLocation | null;
  sc: WebGLUniformLocation | null;
  ps: WebGLUniformLocation | null;
  wob: WebGLUniformLocation | null;
  red: WebGLUniformLocation | null;
  conv: WebGLUniformLocation | null;
  off: WebGLUniformLocation | null;
}

interface PostUniforms {
  t: WebGLUniformLocation | null;
  nz: WebGLUniformLocation | null;
  gli: WebGLUniformLocation | null;
  bl: WebGLUniformLocation | null;
  asp: WebGLUniformLocation | null;
  colv: WebGLUniformLocation | null;
  bc: WebGLUniformLocation | null;
  res: WebGLUniformLocation | null;
}

export class NorStageEngine {
  private gl: WebGLRenderingContext | null = null;
  private particleProg: WebGLProgram | null = null;
  private postProg: WebGLProgram | null = null;
  private particleAttrA = -1;
  private particleAttrB = -1;
  private particleAttrS = -1;
  private postAttrQ = -1;
  private particleUniforms: ParticleUniforms | null = null;
  private postUniforms: PostUniforms | null = null;
  private shapeBuffers: WebGLBuffer[] = [];
  private cloudBuffer: WebGLBuffer | null = null;
  private seedBuffer: WebGLBuffer | null = null;
  private quadBuffer: WebGLBuffer | null = null;
  private texture: WebGLTexture | null = null;
  private framebuffer: WebGLFramebuffer | null = null;

  private count = 9000;
  private isSoftwareGl = false;
  private width = 0;
  private height = 0;
  private dpr = 1;

  private mx = 0;
  private my = 0;
  private smoothMx = 0;
  private smoothMy = 0;
  private startTime: number | null = null;
  private lastFrameTime: number | null = null;
  private smoothedPos: number | null = null;
  private posVelocity = 0;
  private smoothedRy: number | null = null;
  private lastChapter = -1;

  private rafId: number | null = null;
  private timerId: number | null = null;
  private pausedOffscreen = false;
  private disposed = false;

  private readonly opts: NorStageEngineOptions;
  private readonly handlePointerMove: (e: PointerEvent) => void;
  private readonly handleResize: () => void;
  private readonly handleWakeCheck: () => void;

  constructor(opts: NorStageEngineOptions) {
    this.opts = opts;
    this.handlePointerMove = (e: PointerEvent) => {
      if (this.pausedOffscreen) return;
      if (window.innerWidth > 0 && window.innerHeight > 0) {
        this.mx = e.clientX / window.innerWidth - 0.5;
        this.my = e.clientY / window.innerHeight - 0.5;
      }
    };
    this.handleResize = () => {
      this.resize();
      this.handleWakeCheck();
    };
    this.handleWakeCheck = () => {
      if (this.disposed || document.hidden || !this.pausedOffscreen) return;
      const storyRect = this.opts.storyEl.getBoundingClientRect();
      if (storyRect.bottom >= -80) {
        this.pausedOffscreen = false;
        this.lastFrameTime = null;
        this.scheduleNextFrame();
      }
    };
  }

  public init(): boolean {
    const gl = this.opts.canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      this.opts.onFallback();
      return false;
    }

    this.gl = gl;
    this.isSoftwareGl = detectSoftwareGl(gl);
    const isMobile = window.innerWidth < 768;
    this.count = this.isSoftwareGl ? 3800 : isMobile ? 4800 : 8800;

    try {
      this.particleProg = this.createProgram(PARTICLE_VERT, PARTICLE_FRAG);
      this.postProg = this.createProgram(POST_VERT, POST_FRAG);
    } catch {
      this.opts.onFallback();
      return false;
    }

    // Cache all attribute & uniform locations once so renderFrame incurs zero WebGL driver queries
    this.particleAttrA = gl.getAttribLocation(this.particleProg, 'a');
    this.particleAttrB = gl.getAttribLocation(this.particleProg, 'b');
    this.particleAttrS = gl.getAttribLocation(this.particleProg, 's');
    this.postAttrQ = gl.getAttribLocation(this.postProg, 'q');

    this.particleUniforms = {
      m: gl.getUniformLocation(this.particleProg, 'm'),
      t: gl.getUniformLocation(this.particleProg, 't'),
      ry: gl.getUniformLocation(this.particleProg, 'ry'),
      rx: gl.getUniformLocation(this.particleProg, 'rx'),
      asp: gl.getUniformLocation(this.particleProg, 'asp'),
      sc: gl.getUniformLocation(this.particleProg, 'sc'),
      ps: gl.getUniformLocation(this.particleProg, 'ps'),
      wob: gl.getUniformLocation(this.particleProg, 'wob'),
      red: gl.getUniformLocation(this.particleProg, 'red'),
      conv: gl.getUniformLocation(this.particleProg, 'conv'),
      off: gl.getUniformLocation(this.particleProg, 'off'),
    };
    this.postUniforms = {
      t: gl.getUniformLocation(this.postProg, 't'),
      nz: gl.getUniformLocation(this.postProg, 'nz'),
      gli: gl.getUniformLocation(this.postProg, 'gli'),
      bl: gl.getUniformLocation(this.postProg, 'bl'),
      asp: gl.getUniformLocation(this.postProg, 'asp'),
      colv: gl.getUniformLocation(this.postProg, 'colv'),
      bc: gl.getUniformLocation(this.postProg, 'bc'),
      res: gl.getUniformLocation(this.postProg, 'res'),
    };

    const built = buildParticleShapes(this.count);
    this.shapeBuffers = built.shapes.map((arr) => this.createBuffer(arr));
    this.cloudBuffer = this.createBuffer(built.cloud);
    this.seedBuffer = this.createBuffer(built.seedData);
    this.quadBuffer = this.createBuffer(new Float32Array([-1, -1, 3, -1, -1, 3]));

    this.texture = gl.createTexture();
    this.framebuffer = gl.createFramebuffer();
    this.resize();

    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    window.addEventListener('resize', this.handleResize, { passive: true });
    window.addEventListener('scroll', this.handleWakeCheck, { passive: true });
    document.addEventListener('visibilitychange', this.handleWakeCheck);

    this.scheduleNextFrame();
    return true;
  }

  private createProgram(vertSrc: string, fragSrc: string): WebGLProgram {
    const gl = this.gl!;
    const program = gl.createProgram()!;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const err = gl.getShaderInfoLog(shader) || 'Shader compile error';
        gl.deleteShader(shader);
        throw new Error(err);
      }
      gl.attachShader(program, shader);
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, vertSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'Program link error');
    }
    return program;
  }

  private createBuffer(data: Float32Array): WebGLBuffer {
    const gl = this.gl!;
    const buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buffer;
  }

  private bindAttrLoc(loc: number, buffer: WebGLBuffer, size: number): void {
    if (loc < 0) return;
    const gl = this.gl!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  }

  private resize(): void {
    const gl = this.gl;
    if (!gl || !this.texture || !this.framebuffer) return;
    const maxDpr = this.isSoftwareGl ? 1 : 1.5;
    this.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const nextW = Math.max(1, Math.round(this.opts.stageEl.clientWidth * this.dpr));
    const nextH = Math.max(1, Math.round(this.opts.stageEl.clientHeight * this.dpr));
    if (nextW === this.width && nextH === this.height) return;

    this.width = this.opts.canvas.width = nextW;
    this.height = this.opts.canvas.height = nextH;

    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, nextW, nextH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      this.texture,
      0
    );
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      // Yield generously to headless software compositor so UI and screenshots remain snappy
      this.timerId = window.setTimeout(() => {
        if (!this.disposed) {
          this.rafId = window.requestAnimationFrame(this.tick);
        }
      }, 65);
    } else {
      this.rafId = window.requestAnimationFrame(this.tick);
    }
  }

  private readonly tick = (now: number): void => {
    this.rafId = null;
    if (this.disposed) return;
    const shouldContinue = this.renderFrame(now);
    if (shouldContinue) {
      this.scheduleNextFrame();
    } else {
      this.pausedOffscreen = true;
    }
  };

  private renderFrame(now: number): boolean {
    const gl = this.gl;
    if (
      !gl ||
      !this.particleProg ||
      !this.postProg ||
      !this.particleUniforms ||
      !this.postUniforms ||
      !this.seedBuffer ||
      !this.quadBuffer
    ) {
      return false;
    }

    if (document.hidden) return false;

    const storyRect = this.opts.storyEl.getBoundingClientRect();
    const sceneEls = this.opts.getSceneElements();
    if (sceneEls.length < 2) return true;

    const tops = sceneEls.map((el) => el.getBoundingClientRect().top);
    const still = this.opts.isStill();
    const rawState = computeScrollTimeline(tops, still);

    const dt =
      this.lastFrameTime === null
        ? 1 / 60
        : clamp((now - this.lastFrameTime) / 1000, 0.001, 0.05);
    this.lastFrameTime = now;

    // Smoothly follow native scroll at full user speed without artificial velocity caps
    if (this.smoothedPos === null || still || this.isSoftwareGl) {
      this.smoothedPos = rawState.pos;
      this.posVelocity = 0;
    } else {
      const spring = stepSpringValue(this.smoothedPos, this.posVelocity, rawState.pos, dt, {
        stiffness: 120,
        damping: 22,
        mass: 1.0,
        restDelta: 0.0003,
        restSpeed: 0.003,
      });
      this.smoothedPos = spring.value;
      this.posVelocity = spring.velocity;
    }

    const pos = this.smoothedPos;
    const maxSegment = Math.max(1, sceneEls.length - 1);
    const fromIndex = Math.min(Math.floor(pos), maxSegment - 1);
    const toIndex = Math.min(fromIndex + 1, maxSegment);
    const frac = pos - fromIndex;
    const collapse = smootherstep((pos - 6.08) / 0.42);
    // Quintic C2-continuous smootherstep prevents sudden acceleration/deceleration kinks when shapes settle
    const morph = fromIndex === maxSegment - 1 ? collapse : smootherstep((frac - 0.1) / 0.8);
    const chapterIndex = clamp(Math.round(pos + 0.1), 0, maxSegment);
    // Phase 2: Radiant ivory transition erupts from the converged single center point
    const bloom = smootherstep((pos - 6.46) / 0.5);
    const gateCopyOpacity = 1 - smoothstep((pos - 6.06) / 0.22);
    const endCopyOpacity = smoothstep((bloom - 0.58) / 0.38);
    const isLit = bloom > 0.78;
    const baseNoise = clamp(1 - pos / 6.5, 0, 1) * 0.85 + (pos < 6.46 ? 0.1 : 0);
    const noise = still ? 0 : baseNoise * (1 - bloom);
    const redAccent =
      pos < 1
        ? smootherstep((pos - 0.25) / 0.55)
        : pos < 1.45
          ? 1
          : 1 - smootherstep((pos - 1.45) / 0.45);
    const storyProgress = computeStoryProgress(pos, sceneEls.length);

    const state: ScrollTimelineState = {
      pos,
      fromIndex,
      toIndex,
      morph,
      chapterIndex,
      bloom,
      noise,
      isLit,
      gateCopyOpacity,
      endCopyOpacity,
      redAccent,
      storyProgress,
    };

    const chapterChanged = state.chapterIndex !== this.lastChapter;
    if (chapterChanged) {
      this.lastChapter = state.chapterIndex;
    }

    this.opts.onFrame(state, chapterChanged);

    // Pause the WebGL rAF loop completely once scrolled past the story so the Ivory section gets 100% GPU/CPU budget
    if (storyRect.bottom < -60) return false;

    if (this.width === 0 || this.height === 0) {
      this.resize();
    }
    if (this.startTime === null) this.startTime = now;
    const elapsed = (now - this.startTime) / 1000;

    // Smooth pointer parallax
    this.smoothMx = stepDampedValue(this.smoothMx, this.mx, dt, { damping: 6.5, epsilon: 0.0005 });
    this.smoothMy = stepDampedValue(this.smoothMy, this.my, dt, { damping: 6.5, epsilon: 0.0005 });

    const mobile = this.width / this.dpr < 768;
    const asp = this.width / Math.max(1, this.height);
    const transform = computeSceneTransform(
      state.pos,
      elapsed,
      asp,
      mobile,
      still,
      this.smoothMx,
      this.smoothMy,
      sceneEls.length
    );
    const i = transform.fromIndex;
    const j = transform.toIndex;
    const m = transform.morph;
    const sc = transform.sc;
    const ox = transform.ox;
    const oy = transform.oy;

    if (this.smoothedRy === null || still || this.isSoftwareGl) {
      this.smoothedRy = transform.ry;
    } else {
      this.smoothedRy = stepDampedValue(this.smoothedRy, transform.ry, dt, {
        damping: 11.5,
        epsilon: 0.0002,
      });
    }
    const ry = this.smoothedRy;
    const rx = transform.rx;
    const intro = still || this.isSoftwareGl ? 1 : smoothstep(elapsed / 2.1);
    const opening = state.pos < 0.001 && intro < 1;

    // Pass 1: Render 3D particle cloud into offscreen framebuffer
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);
    gl.viewport(0, 0, this.width, this.height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(this.particleProg);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    this.bindAttrLoc(this.particleAttrA, opening ? this.cloudBuffer! : this.shapeBuffers[i], 3);
    this.bindAttrLoc(this.particleAttrB, opening ? this.shapeBuffers[0] : this.shapeBuffers[j], 3);
    this.bindAttrLoc(this.particleAttrS, this.seedBuffer, 2);

    const pu = this.particleUniforms;
    const isFinaleConverge = i === maxSegment - 1 && !opening ? 1 : 0;
    const basePointSize = this.isSoftwareGl ? (mobile ? 2.4 : 2.95) : mobile ? 2.1 : 2.35;
    gl.uniform1f(pu.m, opening ? intro : m);
    gl.uniform1f(pu.t, still ? 0 : elapsed);
    gl.uniform1f(pu.ry, ry);
    gl.uniform1f(pu.rx, rx);
    gl.uniform1f(pu.asp, asp);
    gl.uniform1f(pu.sc, sc);
    gl.uniform1f(pu.ps, basePointSize * this.dpr);
    gl.uniform1f(pu.wob, still ? 0 : 0.006);
    gl.uniform1f(pu.red, state.redAccent);
    gl.uniform1f(pu.conv, isFinaleConverge);
    gl.uniform2f(pu.off, ox, oy);

    gl.drawArrays(gl.POINTS, 0, this.count);
    if (this.particleAttrA >= 0) gl.disableVertexAttribArray(this.particleAttrA);
    if (this.particleAttrB >= 0) gl.disableVertexAttribArray(this.particleAttrB);
    if (this.particleAttrS >= 0) gl.disableVertexAttribArray(this.particleAttrS);

    // Pass 2: Fullscreen MiniDV/CRT post-process + radial ivory bloom from converged point
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.BLEND);
    gl.useProgram(this.postProg);
    this.bindAttrLoc(this.postAttrQ, this.quadBuffer, 2);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);

    const po = this.postUniforms;
    gl.uniform1f(po.t, still ? 0 : elapsed);
    gl.uniform1f(po.nz, state.noise);
    gl.uniform1f(po.gli, 0);
    gl.uniform1f(po.bl, state.bloom);
    gl.uniform1f(po.asp, asp);
    gl.uniform1f(po.colv, transform.collapse);

    // Radiate the ivory bloom directly out of the converged singularity center (ox, oy -> 0, 0)
    gl.uniform2f(po.bc, ox * 0.5 + 0.5, oy * 0.5 + 0.5);
    gl.uniform2f(po.res, this.width / this.dpr, this.height / this.dpr);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (this.postAttrQ >= 0) gl.disableVertexAttribArray(this.postAttrQ);
    return true;
  }

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) window.cancelAnimationFrame(this.rafId);
    if (this.timerId !== null) window.clearTimeout(this.timerId);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('scroll', this.handleWakeCheck);
    document.removeEventListener('visibilitychange', this.handleWakeCheck);

    const gl = this.gl;
    if (!gl) return;
    this.shapeBuffers.forEach((b) => gl.deleteBuffer(b));
    if (this.cloudBuffer) gl.deleteBuffer(this.cloudBuffer);
    if (this.seedBuffer) gl.deleteBuffer(this.seedBuffer);
    if (this.quadBuffer) gl.deleteBuffer(this.quadBuffer);
    if (this.texture) gl.deleteTexture(this.texture);
    if (this.framebuffer) gl.deleteFramebuffer(this.framebuffer);
    if (this.particleProg) gl.deleteProgram(this.particleProg);
    if (this.postProg) gl.deleteProgram(this.postProg);
    this.gl = null;
  }
}
