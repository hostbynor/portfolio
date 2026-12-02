export interface ParticleShapeSet {
  shapes: Float32Array[];
  cloud: Float32Array;
  seedData: Float32Array;
}

/**
 * Generates deterministic 3D point clouds for all 8 story scenes.
 * Every particle keeps its index across shapes; indices [0..nI) form the letter "i"
 * which splits into the red REC dot and the horizontal "_" cursor.
 */
export function buildParticleShapes(count: number): ParticleShapeSet {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const nDot = Math.floor(count * 0.05);
  const nStem = Math.floor(count * 0.1);
  const nI = nDot + nStem;
  const redMask = new Float32Array(count);
  for (let i = 0; i < nDot; i++) {
    redMask[i] = 1;
  }

  const offscreen = document.createElement('canvas');
  offscreen.width = 1200;
  offscreen.height = 600;
  const ctx = offscreen.getContext('2d', { willReadFrequently: true });

  const samplePixels = (draw: () => void): [number, number][] => {
    if (!ctx) return [[600, 300]];
    ctx.clearRect(0, 0, 1200, 600);
    ctx.fillStyle = '#ffffff';
    draw();
    const data = ctx.getImageData(0, 0, 1200, 600).data;
    const pts: [number, number][] = [];
    for (let y = 0; y < 600; y += 2) {
      for (let x = 0; x < 1200; x += 2) {
        if (data[(y * 1200 + x) * 4 + 3] > 128) {
          pts.push([x, y]);
        }
      }
    }
    return pts.length > 0 ? pts : [[600, 300]];
  };

  const toWorld = (x: number, y: number, z: number): [number, number, number] => [
    (x - 600) / 420,
    (300 - y) / 420,
    z,
  ];

  const fillRange = (
    target: Float32Array,
    from: number,
    to: number,
    points: [number, number][]
  ) => {
    for (let i = from; i < to; i++) {
      const p = points[Math.floor(rnd() * points.length)];
      const w = toWorld(p[0] + rnd() * 2, p[1] + rnd() * 2, (rnd() - 0.5) * 0.09);
      target[i * 3] = w[0];
      target[i * 3 + 1] = w[1];
      target[i * 3 + 2] = w[2];
    }
  };

  const buildWordPair = (): [Float32Array, Float32Array] => {
    const wordNoir = new Float32Array(count * 3);
    const wordNor = new Float32Array(count * 3);

    if (!ctx) return [wordNoir, wordNor];

    ctx.font = '300 400px Newsreader, Georgia, serif';
    ctx.textBaseline = 'alphabetic';
    const chars = ['n', 'o', 'i', 'r'] as const;
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalWidth = widths.reduce((sum, w) => sum + w, 0);

    let cursorX = 600 - totalWidth / 2;
    const glyphPoints: Record<string, [number, number][]> = {};
    chars.forEach((ch, idx) => {
      const xPos = cursorX;
      glyphPoints[ch] = samplePixels(() => ctx.fillText(ch, xPos, 420));
      cursorX += widths[idx];
    });

    // Separate the dot of "i" from its vertical stem
    const ys = glyphPoints.i.map((p) => p[1]);
    const topY = Math.min(...ys);
    let splitY = topY;
    const ySet = new Set(ys);
    while (ySet.has(splitY)) {
      splitY += 2;
    }
    const dotPts = glyphPoints.i.filter((p) => p[1] < splitY);
    const stemPts = glyphPoints.i.filter((p) => p[1] >= splitY);

    fillRange(wordNoir, 0, nDot, dotPts.length > 0 ? dotPts : glyphPoints.i);
    fillRange(wordNoir, nDot, nI, stemPts.length > 0 ? stemPts : glyphPoints.i);

    const norWidth = totalWidth - widths[2];
    const startNorX = 600 - norWidth / 2 - 60;
    const baseOffset = startNorX - (600 - totalWidth / 2);
    const shifts: Record<'n' | 'o' | 'r', number> = {
      n: baseOffset,
      o: baseOffset,
      r: baseOffset - widths[2],
    };
    const underscoreX = startNorX + norWidth + 10;

    const rest = count - nI;
    const third = Math.floor(rest / 3);
    (['n', 'o', 'r'] as const).forEach((ch, idx) => {
      const from = nI + idx * third;
      const to = idx === 2 ? count : from + third;
      fillRange(wordNoir, from, to, glyphPoints[ch]);
      fillRange(
        wordNor,
        from,
        to,
        glyphPoints[ch].map(([px, py]) => [px + shifts[ch], py])
      );
    });

    // Dot becomes elevated REC dot; stem lies flat as "_"
    fillRange(
      wordNor,
      0,
      nDot,
      samplePixels(() => {
        ctx.beginPath();
        ctx.arc(underscoreX + 135, 190, 24, 0, Math.PI * 2);
        ctx.fill();
      })
    );
    fillRange(
      wordNor,
      nDot,
      nI,
      samplePixels(() => {
        ctx.fillRect(underscoreX, 420, 120, 16);
      })
    );

    return [wordNoir, wordNor];
  };

  const generate = (
    fn: (i: number, u: number, v: number) => [number, number, number]
  ): Float32Array => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const [x, y, z] = fn(i, rnd(), rnd());
      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = z;
    }
    return arr;
  };

  const [wordNoir, wordNor] = buildWordPair();

  // Helpers for crisp parametric stroke / curve / polygon sampling
  const seg2d =
    (x1: number, y1: number, x2: number, y2: number) =>
    (t: number): [number, number] => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
  const cubic2d =
    (
      p0: [number, number],
      p1: [number, number],
      p2: [number, number],
      p3: [number, number]
    ) =>
    (t: number): [number, number] => {
      const u = 1 - t;
      return [
        u * u * u * p0[0] +
          3 * u * u * t * p1[0] +
          3 * u * t * t * p2[0] +
          t * t * t * p3[0],
        u * u * u * p0[1] +
          3 * u * u * t * p1[1] +
          3 * u * t * t * p2[1] +
          t * t * t * p3[1],
      ];
    };
  const arc2d =
    (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number) =>
    (t: number): [number, number] => {
      const a = a0 + (a1 - a0) * t;
      return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    };

  type Stroke2D = [(t: number) => [number, number], number];
  const sampleStrokes = (strokes: Stroke2D[], u: number): [number, number] => {
    const total = strokes.reduce((acc, s) => acc + s[1], 0);
    let r = u * total;
    let idx = 0;
    while (idx < strokes.length - 1 && r > strokes[idx][1]) {
      r -= strokes[idx][1];
      idx++;
    }
    return strokes[idx][0](Math.min(1, Math.max(0, r / strokes[idx][1])));
  };

  // Scene 02: Flag of Vietnam (3:2 proportion, gentle 3D cloth wave, crisp flagpole + iconic 5-pointed star)
  const flagW = 2.04;
  const flagH = 1.36;
  const flagLeft = -0.96;
  const flagRight = flagLeft + flagW;
  const flagHalfH = flagH / 2;
  const starCx = flagLeft + flagW * 0.5;
  const starCy = 0;
  const starOuterR = 0.41;
  const starInnerR = starOuterR * 0.381966;

  const starVertices: [number, number][] = [];
  for (let k = 0; k < 10; k++) {
    const angle = Math.PI / 2 + (k * Math.PI) / 5;
    const rad = k % 2 === 0 ? starOuterR : starInnerR;
    starVertices.push([starCx + Math.cos(angle) * rad, starCy + Math.sin(angle) * rad]);
  }

  const flagWave = (x: number, y: number): [number, number, number] => {
    const distFromPole = Math.max(0, x - flagLeft);
    const waveAmp = Math.min(1, distFromPole / 0.55);
    const phase = distFromPole * 2.55 + y * 0.45;
    const z = Math.sin(phase) * 0.14 * waveAmp;
    const dy = Math.sin(phase - 0.6) * 0.032 * waveAmp;
    return [x, y + dy, z];
  };

  const vietnamFlag = generate((i, u, v) => {
    const bucket = i / count;

    // 1. Flagpole + finial along left edge (~6%)
    if (bucket < 0.06) {
      const poleX = flagLeft - 0.055;
      if (v < 0.12) {
        const a = u * Math.PI * 2;
        const r = 0.042 * (0.5 + 0.5 * rnd());
        return [poleX + Math.cos(a) * r, flagHalfH + 0.11 + Math.sin(a) * r, (rnd() - 0.5) * 0.02];
      }
      const py = -flagHalfH - 0.24 + u * (flagH + 0.33);
      return [poleX + (v - 0.5) * 0.016, py, (rnd() - 0.5) * 0.016];
    }

    // 2. Crisp 3:2 flag rectangular perimeter (~28%)
    if (bucket < 0.34) {
      const perim = u * 2 * (flagW + flagH);
      let fx = flagLeft;
      let fy = 0;
      if (perim < flagW) {
        fx = flagLeft + perim;
        fy = flagHalfH;
      } else if (perim < flagW + flagH) {
        fx = flagRight;
        fy = flagHalfH - (perim - flagW);
      } else if (perim < 2 * flagW + flagH) {
        fx = flagRight - (perim - flagW - flagH);
        fy = -flagHalfH;
      } else {
        fx = flagLeft;
        fy = -flagHalfH + (perim - 2 * flagW - flagH);
      }
      const [wx, wy, wz] = flagWave(fx, fy);
      return [wx + (v - 0.5) * 0.014, wy + (rnd() - 0.5) * 0.014, wz + (rnd() - 0.5) * 0.014];
    }

    // 3. Subtle woven cloth field lines (leaving clear dark halo around star for crisp contrast, ~18%)
    if (bucket < 0.52) {
      let fx = flagLeft + 0.03 + u * (flagW - 0.06);
      let fy = -flagHalfH + 0.04 + v * (flagH - 0.08);
      // Push particles slightly away from immediate star halo so the 5-pointed star pops
      const dx = fx - starCx;
      const dy = fy - starCy;
      const d = Math.hypot(dx, dy);
      if (d < starOuterR * 1.16) {
        const push = (starOuterR * 1.18) / Math.max(0.05, d);
        fx = Math.min(flagRight - 0.03, Math.max(flagLeft + 0.03, starCx + dx * push));
        fy = Math.min(flagHalfH - 0.04, Math.max(-flagHalfH + 0.04, starCy + dy * push));
      }
      const [wx, wy, wz] = flagWave(fx, fy);
      return [wx, wy, wz + (rnd() - 0.5) * 0.018];
    }

    // 4. Iconic 5-pointed star — crisp outline + luminous filled 5-point triangles (~48%)
    if (bucket < 0.78) {
      // Crisp 10-edge star outline
      const edgeIdx = Math.floor(u * 10) % 10;
      const t = u * 10 - Math.floor(u * 10);
      const a = starVertices[edgeIdx];
      const b = starVertices[(edgeIdx + 1) % 10];
      const fx = a[0] + (b[0] - a[0]) * t;
      const fy = a[1] + (b[1] - a[1]) * t;
      const [wx, wy, wz] = flagWave(fx, fy);
      return [wx + (v - 0.5) * 0.01, wy + (rnd() - 0.5) * 0.01, wz + 0.015 + (rnd() - 0.5) * 0.012];
    }

    // Filled star interior (10 triangles from center -> consecutive star vertices)
    const triIdx = Math.floor(rnd() * 10);
    const va = starVertices[triIdx];
    const vb = starVertices[(triIdx + 1) % 10];
    let r1 = u;
    let r2 = v;
    if (r1 + r2 > 1) {
      r1 = 1 - r1;
      r2 = 1 - r2;
    }
    const fx = starCx + (va[0] - starCx) * r1 + (vb[0] - starCx) * r2;
    const fy = starCy + (va[1] - starCy) * r1 + (vb[1] - starCy) * r2;
    const [wx, wy, wz] = flagWave(fx, fy);
    return [wx, wy, wz + 0.012 + (rnd() - 0.5) * 0.014];
  });

  // Scene 03: Three interlocking orbital rings (BA, Dev, DevOps)
  const rings = generate((i, u, v) => {
    const k = i % 3;
    const angle = u * Math.PI * 2;
    const radius = 0.78 + (v - 0.5) * 0.05;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (k === 0) return [x, y, 0];
    if (k === 1) return [x, y * 0.35, y * 0.94];
    return [x * 0.35, y, x * 0.94];
  });

  // Scene 04: 5-motif 3D parallax constellation ("A few things I spend time on")
  // 1) Laptop with code (center), 2) Hiragana あ (top-left), 3) Circuit board (top-right),
  // 4) Game controller (bottom-left), 5) Skateboard (bottom-right)
  const laptopStrokes: Stroke2D[] = [
    // Screen outer rectangle
    [seg2d(-0.42, 0.34, 0.42, 0.34), 0.84],
    [seg2d(0.42, 0.34, 0.42, -0.14), 0.48],
    [seg2d(0.42, -0.14, -0.42, -0.14), 0.84],
    [seg2d(-0.42, -0.14, -0.42, 0.34), 0.48],
    // Tilted keyboard base trapezoid
    [seg2d(-0.42, -0.14, -0.54, -0.34), 0.24],
    [seg2d(0.42, -0.14, 0.54, -0.34), 0.24],
    [seg2d(-0.54, -0.34, 0.54, -0.34), 1.08],
    [seg2d(-0.54, -0.38, 0.54, -0.38), 0.9],
    // Keyboard rows & trackpad
    [seg2d(-0.36, -0.21, 0.36, -0.21), 0.5],
    [seg2d(-0.4, -0.27, 0.4, -0.27), 0.52],
    [seg2d(-0.1, -0.32, 0.1, -0.32), 0.24],
    // Code lines & < /> brackets inside screen
    [seg2d(-0.33, 0.24, -0.14, 0.24), 0.26],
    [seg2d(-0.08, 0.24, 0.16, 0.24), 0.28],
    [seg2d(-0.26, 0.15, 0.08, 0.15), 0.36],
    [seg2d(0.14, 0.15, 0.3, 0.15), 0.22],
    [seg2d(-0.2, 0.06, 0.22, 0.06), 0.42],
    [seg2d(-0.26, -0.02, 0.02, -0.02), 0.32],
    [seg2d(0.08, -0.02, 0.24, -0.02), 0.22],
    // Minimal "</>" accent on top-right of screen
    [seg2d(0.24, 0.26, 0.2, 0.23), 0.09],
    [seg2d(0.2, 0.23, 0.24, 0.2), 0.09],
    [seg2d(0.29, 0.27, 0.26, 0.19), 0.1],
    [seg2d(0.31, 0.26, 0.35, 0.23), 0.09],
    [seg2d(0.35, 0.23, 0.31, 0.2), 0.09],
  ];

  // Authentic 3-stroke Hiragana あ calligraphy path
  const hiraganaAStrokes: Stroke2D[] = [
    // Stroke 1: slightly upward-slanted horizontal bar
    [cubic2d([-0.26, 0.24], [-0.08, 0.27], [0.1, 0.28], [0.26, 0.3]), 0.65],
    // Stroke 2: gentle curved vertical spine
    [cubic2d([-0.02, 0.42], [-0.06, 0.18], [-0.09, -0.06], [-0.02, -0.34]), 0.9],
    // Stroke 3a: right diagonal sweep down-left into bottom-left bowl
    [cubic2d([0.13, 0.16], [0.02, -0.04], [-0.14, -0.22], [-0.26, -0.28]), 0.68],
    // Stroke 3b: bottom-left turnaround rising back over the right arch
    [cubic2d([-0.26, -0.28], [-0.36, -0.32], [-0.24, -0.4], [-0.08, -0.24]), 0.55],
    [cubic2d([-0.08, -0.24], [0.08, -0.06], [0.24, 0.06], [0.3, -0.08]), 0.68],
    // Stroke 3c: graceful right-side sweep ending bottom-right
    [cubic2d([0.3, -0.08], [0.34, -0.22], [0.22, -0.36], [0.05, -0.39]), 0.65],
  ];

  // Circuit board (IC chip + pins + 45-degree PCB traces + circular via pads)
  const circuitStrokes: Stroke2D[] = [
    // Central IC chip square + inner notch
    [seg2d(-0.15, 0.15, 0.15, 0.15), 0.34],
    [seg2d(0.15, 0.15, 0.15, -0.15), 0.34],
    [seg2d(0.15, -0.15, -0.15, -0.15), 0.34],
    [seg2d(-0.15, -0.15, -0.15, 0.15), 0.34],
    [seg2d(-0.07, 0.07, 0.07, 0.07), 0.16],
    [seg2d(0.07, 0.07, 0.07, -0.07), 0.16],
    [seg2d(0.07, -0.07, -0.07, -0.07), 0.16],
    [seg2d(-0.07, -0.07, -0.07, 0.07), 0.16],
    // Top traces + pads
    [seg2d(-0.07, 0.15, -0.07, 0.3), 0.18],
    [seg2d(-0.07, 0.3, -0.22, 0.38), 0.2],
    [arc2d(-0.26, 0.4, 0.045, 0.045, 0, Math.PI * 2), 0.26],
    [seg2d(0.07, 0.15, 0.07, 0.34), 0.22],
    [arc2d(0.07, 0.39, 0.045, 0.045, 0, Math.PI * 2), 0.26],
    // Right traces + pads
    [seg2d(0.15, 0.06, 0.31, 0.06), 0.2],
    [seg2d(0.31, 0.06, 0.4, 0.16), 0.18],
    [arc2d(0.43, 0.19, 0.045, 0.045, 0, Math.PI * 2), 0.26],
    [seg2d(0.15, -0.08, 0.38, -0.08), 0.26],
    [arc2d(0.43, -0.08, 0.045, 0.045, 0, Math.PI * 2), 0.26],
    // Bottom traces + pads
    [seg2d(0.06, -0.15, 0.06, -0.29), 0.18],
    [seg2d(0.06, -0.29, 0.2, -0.38), 0.2],
    [arc2d(0.24, -0.4, 0.045, 0.045, 0, Math.PI * 2), 0.26],
    [seg2d(-0.08, -0.15, -0.08, -0.35), 0.22],
    [arc2d(-0.08, -0.4, 0.045, 0.045, 0, Math.PI * 2), 0.26],
    // Left traces + pads
    [seg2d(-0.15, 0.05, -0.35, 0.05), 0.24],
    [arc2d(-0.4, 0.05, 0.045, 0.045, 0, Math.PI * 2), 0.26],
    [seg2d(-0.15, -0.08, -0.29, -0.08), 0.18],
    [seg2d(-0.29, -0.08, -0.38, -0.2), 0.18],
    [arc2d(-0.41, -0.23, 0.045, 0.045, 0, Math.PI * 2), 0.26],
  ];

  // Game controller (ergonomic dual-grip silhouette + D-pad + 4 face buttons + triggers)
  const gamepadStrokes: Stroke2D[] = [
    // Top bridge & shoulder bumpers
    [seg2d(-0.22, 0.22, 0.22, 0.22), 0.44],
    [cubic2d([-0.22, 0.22], [-0.36, 0.22], [-0.42, 0.1], [-0.44, -0.06]), 0.36],
    [cubic2d([0.22, 0.22], [0.36, 0.22], [0.42, 0.1], [0.44, -0.06]), 0.36],
    // Left & right handles
    [cubic2d([-0.44, -0.06], [-0.46, -0.24], [-0.36, -0.34], [-0.25, -0.26]), 0.4],
    [cubic2d([0.44, -0.06], [0.46, -0.24], [0.36, -0.34], [0.25, -0.26]), 0.4],
    // Inner bottom arch connecting grips
    [cubic2d([-0.25, -0.26], [-0.17, -0.14], [-0.12, -0.12], [0, -0.12]), 0.32],
    [cubic2d([0.25, -0.26], [0.17, -0.14], [0.12, -0.12], [0, -0.12]), 0.32],
    // Left D-pad (+)
    [seg2d(-0.28, 0.04, -0.14, 0.04), 0.28],
    [seg2d(-0.21, 0.11, -0.21, -0.03), 0.28],
    // Right 4 face buttons (diamond cluster)
    [arc2d(0.21, 0.1, 0.032, 0.032, 0, Math.PI * 2), 0.22],
    [arc2d(0.21, -0.02, 0.032, 0.032, 0, Math.PI * 2), 0.22],
    [arc2d(0.14, 0.04, 0.032, 0.032, 0, Math.PI * 2), 0.22],
    [arc2d(0.28, 0.04, 0.032, 0.032, 0, Math.PI * 2), 0.22],
    // Center Select/Start ticks
    [seg2d(-0.05, 0.04, -0.01, 0.04), 0.1],
    [seg2d(0.01, 0.04, 0.05, 0.04), 0.1],
  ];

  // Skateboard (angled deck with kicked nose/tail + grip stripe + trucks & wheels)
  const skateAngle = 0.28;
  const skateCos = Math.cos(skateAngle);
  const skateSin = Math.sin(skateAngle);
  const rotSkate =
    (fn: (t: number) => [number, number]) =>
    (t: number): [number, number] => {
      const [x, y] = fn(t);
      return [x * skateCos - y * skateSin, x * skateSin + y * skateCos];
    };
  const skateboardStrokes: Stroke2D[] = [
    // Top & bottom curved deck profile (nose + flat + tail)
    [rotSkate(cubic2d([-0.48, 0.13], [-0.36, 0.04], [-0.24, 0.04], [0, 0.04])), 0.5],
    [rotSkate(cubic2d([0, 0.04], [0.24, 0.04], [0.36, 0.04], [0.48, 0.13])), 0.5],
    [rotSkate(cubic2d([-0.46, 0.07], [-0.34, -0.02], [-0.22, -0.02], [0, -0.02])), 0.48],
    [rotSkate(cubic2d([0, -0.02], [0.22, -0.02], [0.34, -0.02], [0.46, 0.07])), 0.48],
    // Nose & tail rounded tips
    [rotSkate(seg2d(-0.48, 0.13, -0.46, 0.07)), 0.12],
    [rotSkate(seg2d(0.48, 0.13, 0.46, 0.07)), 0.12],
    // Subtle center deck line
    [rotSkate(seg2d(-0.26, 0.01, 0.26, 0.01)), 0.36],
    // Left & right trucks
    [rotSkate(seg2d(-0.24, -0.02, -0.24, -0.11)), 0.16],
    [rotSkate(seg2d(-0.28, -0.08, -0.2, -0.08)), 0.14],
    [rotSkate(seg2d(0.24, -0.02, 0.24, -0.11)), 0.16],
    [rotSkate(seg2d(0.2, -0.08, 0.28, -0.08)), 0.14],
    // Front & back wheels (double-circle depth illusion)
    [rotSkate(arc2d(-0.24, -0.15, 0.075, 0.075, 0, Math.PI * 2)), 0.42],
    [rotSkate(arc2d(-0.24, -0.15, 0.028, 0.028, 0, Math.PI * 2)), 0.16],
    [rotSkate(arc2d(0.24, -0.15, 0.075, 0.075, 0, Math.PI * 2)), 0.42],
    [rotSkate(arc2d(0.24, -0.15, 0.028, 0.028, 0, Math.PI * 2)), 0.16],
  ];

  const interestsCollage = generate((i, u, v) => {
    const bucket = i / count;
    let pt: [number, number];
    let cx = 0;
    let cy = 0;
    let cz = 0;
    let scale = 1;

    if (bucket < 0.28) {
      // Center: Coding laptop with code lines on screen
      pt = sampleStrokes(laptopStrokes, u);
      cx = 0.0;
      cy = 0.04;
      cz = 0.16;
      scale = 0.94;
    } else if (bucket < 0.46) {
      // Top-left: Hiragana あ
      pt = sampleStrokes(hiraganaAStrokes, u);
      cx = -0.88;
      cy = 0.48;
      cz = -0.16;
      scale = 0.88;
    } else if (bucket < 0.64) {
      // Top-right: Circuit board (mạch điện)
      pt = sampleStrokes(circuitStrokes, u);
      cx = 0.9;
      cy = 0.48;
      cz = 0.22;
      scale = 0.82;
    } else if (bucket < 0.82) {
      // Bottom-left: Gamepad controller (tay cầm chơi game)
      pt = sampleStrokes(gamepadStrokes, u);
      cx = -0.86;
      cy = -0.5;
      cz = 0.2;
      scale = 0.9;
    } else {
      // Bottom-right: Skateboard (ván trượt)
      pt = sampleStrokes(skateboardStrokes, u);
      cx = 0.86;
      cy = -0.5;
      cz = -0.14;
      scale = 0.92;
    }

    return [
      cx + pt[0] * scale + (v - 0.5) * 0.015,
      cy + pt[1] * scale + (rnd() - 0.5) * 0.015,
      cz + (rnd() - 0.5) * 0.04,
    ];
  });

  // Scene 05: Flat tranquil waveform ("No Surprises")
  const flatWave = generate((_i, u, v) => {
    const x = (u - 0.5) * 2.5;
    return [x, Math.sin(x * 9) * 0.035 * Math.exp(-x * x * 2) + (v - 0.5) * 0.008, 0];
  });

  // Scene 06 & 07: NOR logic gate schematic symbol
  const lineSeg = (x1: number, y1: number, x2: number, y2: number) => (t: number): [number, number] => [
    x1 + (x2 - x1) * t,
    y1 + (y2 - y1) * t,
  ];
  const quadBezier =
    (a: [number, number], b: [number, number], c: [number, number]) =>
    (t: number): [number, number] => [
      (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
      (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1],
    ];

  const gateParts: [(t: number) => [number, number], number][] = [
    [quadBezier([-0.55, 0.6], [-0.2, 0], [-0.55, -0.6]), 1.4],
    [quadBezier([-0.55, 0.6], [0.25, 0.62], [0.62, 0]), 1.5],
    [quadBezier([-0.55, -0.6], [0.25, -0.62], [0.62, 0]), 1.5],
    [lineSeg(-1.15, 0.28, -0.43, 0.28), 0.72],
    [lineSeg(-1.15, -0.28, -0.43, -0.28), 0.72],
    [(t) => [0.73 + Math.cos(t * Math.PI * 2) * 0.11, Math.sin(t * Math.PI * 2) * 0.11], 0.69],
    [lineSeg(0.84, 0, 1.2, 0), 0.36],
  ];
  const gateTotalWeight = gateParts.reduce((acc, p) => acc + p[1], 0);

  const norGate = generate((_i, u, v) => {
    let r = u * gateTotalWeight;
    let idx = 0;
    while (idx < gateParts.length - 1 && r > gateParts[idx][1]) {
      r -= gateParts[idx][1];
      idx++;
    }
    const [gx, gy] = gateParts[idx][0](r / gateParts[idx][1]);
    return [gx + (v - 0.5) * 0.018, gy + (rnd() - 0.5) * 0.018, (rnd() - 0.5) * 0.14];
  });

  // Scene 07 pre-bloom target: all NOR gate particles converge tightly into a single luminous center point
  const norSingularity = generate((_i, u, v) => {
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const r = Math.pow(rnd(), 2.2) * 0.022;
    return [
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta),
      r * Math.cos(phi),
    ];
  });

  // Opening dispersed cloud
  const cloud = generate(() => [
    (rnd() - 0.5) * 4,
    (rnd() - 0.5) * 2.6,
    (rnd() - 0.5) * 2,
  ]);

  const seedData = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    seedData[i * 2] = rnd();
    seedData[i * 2 + 1] = redMask[i];
  }

  return {
    shapes: [wordNoir, wordNor, vietnamFlag, rings, interestsCollage, flatWave, norGate, norSingularity],
    cloud,
    seedData,
  };
}
