import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PORTFOLIO_PROFILE, type Lang } from '../data/portfolioData';
import {
  computePaperUvHit,
  DESKTOP_HEIGHT,
  DESKTOP_WIDTH,
  smoothstep,
} from '../utils/workspaceMath';
import { createBioPaperTextures } from './bioPaperCanvas';
import {
  ANIMATED_KEYBOARD_KEYS,
  sampleKeyboardTyping,
  type AnimatedKeyId,
} from './keyboardTyping';
import {
  createInitialMonitorSnapshot,
  drawRetroDesktopCanvas,
  type XpMonitorSnapshot,
} from './retroDesktopCanvas';
import { mergeStaticGroupMeshes } from './mergeStaticMeshes';
import {
  detectPerformanceProfile,
  type DevicePerformanceProfile,
} from '../utils/devicePerformance';

export type InteractionKey =
  | 'monitor'
  | 'papers'
  | 'frame'
  | 'disk'
  | 'lamp'
  | 'coffee'
  | 'pencil'
  | 'plant'
  | 'keyboard'
  | 'mouse';

const INK_HEX = '#073a9f';
const PAPER_HEX = '#e7e0bd';
const WHITE_HEX = '#ffffff';

/**
 * RoundedBoxGeometry matching the bevelled plastic/wood silhouette of the original workspace.
 */
class RoundedBoxGeometry extends THREE.BoxGeometry {
  constructor(width = 1, height = 1, depth = 1, segments = 2, radius = 0.01) {
    const seg = Math.max(1, segments) * 2 + 1;
    const r = Math.min(width / 2, height / 2, depth / 2, radius);
    super(1, 1, 1, seg, seg, seg);
    if (seg === 1) return;

    const pos = new THREE.Vector3();
    const norm = new THREE.Vector3();
    const half = new THREE.Vector3(width, height, depth).divideScalar(2).subScalar(r);
    const pArr = this.attributes.position.array as Float32Array;
    const nArr = this.attributes.normal.array as Float32Array;
    const step = 0.5 / seg;

    for (let i = 0; i < pArr.length; i += 3) {
      pos.fromArray(pArr, i);
      norm.copy(pos);
      norm.x -= Math.sign(norm.x) * step;
      norm.y -= Math.sign(norm.y) * step;
      norm.z -= Math.sign(norm.z) * step;
      norm.normalize();

      pArr[i] = half.x * Math.sign(pos.x) + norm.x * r;
      pArr[i + 1] = half.y * Math.sign(pos.y) + norm.y * r;
      pArr[i + 2] = half.z * Math.sign(pos.z) + norm.z * r;

      nArr[i] = norm.x;
      nArr[i + 1] = norm.y;
      nArr[i + 2] = norm.z;
    }
    this.computeBoundingBox();
    this.computeBoundingSphere();
  }
}

export interface WorkspaceSceneController {
  root: THREE.Group;
  interactables: THREE.Object3D[];
  floorDisc: THREE.Mesh;
  keyLight: THREE.DirectionalLight;
  setReveal(lightProgress: number, floorScale: number): void;
  setScrollLighting(lampBeamFactor: number, screenGlowIntensity: number): void;
  nudgeCoffee(nowSec: number): void;
  nudgePencil(nowSec: number): void;
  nudgePlant(nowSec: number): void;
  nudgeKeyboard(nowSec: number): void;
  lampIsLit(): boolean;
  toggleLamp(): boolean;
  hoverPaper(hovered: boolean): void;
  flipPaper(targetPage?: 0 | 1): void;
  getActivePage(): 0 | 1;
  paperLink(uv: THREE.Vector2): 'next' | 'prev' | null;
  setLanguage(lang: Lang): void;
  setMonitorSnapshot(snapshot: XpMonitorSnapshot): void;
  setMonitorCanvasPaused(paused: boolean): void;
  consumeShadowDirty(): boolean;
  update(nowSec: number, reducedMotion: boolean): void;
  dispose(): void;
}

export function buildWorkspaceScene(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  initialLang: Lang,
  perfOrSoftwareGl: boolean | DevicePerformanceProfile,
  onAssetLoaded?: () => void,
): WorkspaceSceneController {
  const perfProfile: DevicePerformanceProfile =
    typeof perfOrSoftwareGl === 'boolean'
      ? detectPerformanceProfile({
          glRendererName: perfOrSoftwareGl ? 'SwiftShader' : '',
          devicePixelRatio: 1,
        })
      : perfOrSoftwareGl;
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const maxAniso = Math.min(perfProfile.maxAnisotropy, renderer.capabilities.getMaxAnisotropy());

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.add(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.add(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.add(t);
    return t;
  };

  // Exact lighting rig from jonatanrobin.com: pure cobalt ambient + warm key casting crisp cobalt shadows
  scene.background = new THREE.Color(0x0752d6);
  scene.fog = new THREE.Fog(0x0752d6, 12, 26);

  const ambientCobalt = new THREE.AmbientLight(0x0752d6, 2.15);
  scene.add(ambientCobalt);

  const keyLight = new THREE.DirectionalLight(0xfff9ec, 0);
  keyLight.position.set(-4.6, 7.2, 4.8);
  keyLight.castShadow = true;
  const shadowSize = perfProfile.shadowMapSize;
  keyLight.shadow.mapSize.set(shadowSize, shadowSize);
  keyLight.shadow.camera.near = 3.5;
  keyLight.shadow.camera.far = 14.5;
  keyLight.shadow.camera.left = -2.35;
  keyLight.shadow.camera.right = 2.35;
  keyLight.shadow.camera.top = 2.35;
  keyLight.shadow.camera.bottom = -2.35;
  keyLight.shadow.normalBias = 0.004;
  keyLight.shadow.bias = -0.00015;
  keyLight.shadow.radius = 1;
  keyLight.shadow.intensity = 0.96;
  keyLight.target.position.set(0.25, 0.3, -0.55);
  scene.add(keyLight.target);
  scene.add(keyLight);

  // 3-step cel/toon gradient map: 0 dark floor keeps back-facing edges (like desk +X side) uniform cobalt with zero double-shadow banding
  const toonGrad = trackTex(
    new THREE.DataTexture(new Uint8Array([0, 164, 255]), 3, 1, THREE.RedFormat),
  );
  toonGrad.minFilter = THREE.NearestFilter;
  toonGrad.magFilter = THREE.NearestFilter;
  toonGrad.generateMipmaps = false;
  toonGrad.needsUpdate = true;

  const makeToon = (color: string, extra: THREE.MeshToonMaterialParameters = {}) =>
    trackMat(new THREE.MeshToonMaterial({ color, gradientMap: toonGrad, ...extra }));

  // Share identical MeshToonMaterial instances so static batching collapses more draw calls
  const paperToonMat = makeToon(PAPER_HEX);
  const whiteToonMat = makeToon(WHITE_HEX);
  const darkToonMat = makeToon('#062d83');

  const mat = {
    desktop: paperToonMat,
    cabinet: makeToon('#ddd8c6'),
    handle: makeToon('#b9cae7'),
    bezel: makeToon('#0a42ae'),
    steel: makeToon('#c4cfdf'),
    ivory: whiteToonMat,
    plastic: paperToonMat,
    ivoryDark: makeToon('#c6d0de'),
    key: paperToonMat,
    keyAccent: makeToon('#91acda'),
    dark: darkToonMat,
    ceramic: paperToonMat,
    pot: paperToonMat,
    soil: darkToonMat,
    stem: paperToonMat,
    leaf: makeToon(PAPER_HEX, { side: THREE.DoubleSide }),
    paper: whiteToonMat,
    inkLine: trackMat(new THREE.MeshBasicMaterial({ color: INK_HEX, fog: false })),
    inkSoft: trackMat(
      new THREE.MeshBasicMaterial({
        color: INK_HEX,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        fog: false,
      }),
    ),
    shadowCobalt: trackMat(
      new THREE.MeshBasicMaterial({
        color: '#103e98',
        transparent: true,
        opacity: 0.56,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  };

  // Single unified distance-adaptive inverted-hull ink outline shader (per-vertex aInkThickness
  // preserves exact per-part outline widths while compiling 1 GPU shader program instead of 14
  // and allowing all static ink shells in a group to batch into 1 draw call!)
  const unifiedInkShellMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: INK_HEX,
      side: THREE.BackSide,
      fog: false,
    }),
  );
  unifiedInkShellMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         attribute float aInkThickness;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float inkDepth = -(modelViewMatrix * vec4(transformed, 1.0)).z;
         transformed += normalize(normal) * aInkThickness
           * clamp(inkDepth / 3.0, 0.2, 1.6);`,
      );
  };
  unifiedInkShellMat.customProgramCacheKey = () => 'ink-shell-unified';

  const attachInkThickness = (
    sourceGeo: THREE.BufferGeometry,
    thickness: number,
  ): THREE.BufferGeometry => {
    const existing = sourceGeo.getAttribute('aInkThickness');
    if (existing && Math.abs(existing.getX(0) - thickness) < 1e-6) {
      return sourceGeo;
    }
    const geo = existing ? trackGeo(sourceGeo.clone()) : sourceGeo;
    const count = geo.getAttribute('position').count;
    const arr = new Float32Array(count);
    arr.fill(thickness);
    geo.setAttribute('aInkThickness', new THREE.BufferAttribute(arr, 1));
    return geo;
  };

  const addMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    material: THREE.Material,
    pos?: [number, number, number],
    rot?: [number, number, number],
    castShadow = true,
    receiveShadow = true,
  ): THREE.Mesh => {
    trackGeo(geo);
    const m = new THREE.Mesh(geo, material);
    if (pos) m.position.set(...pos);
    if (rot) m.rotation.set(...rot);
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    parent.add(m);
    return m;
  };

  const addInkShell = (mesh: THREE.Mesh, thickness = 0.0022): THREE.Mesh => {
    const outlineGeo = attachInkThickness(mesh.geometry, thickness);
    const outline = new THREE.Mesh(outlineGeo, unifiedInkShellMat);
    outline.position.copy(mesh.position);
    outline.rotation.copy(mesh.rotation);
    outline.scale.copy(mesh.scale);
    outline.castShadow = false;
    outline.receiveShadow = false;
    outline.raycast = () => {};
    mesh.parent?.add(outline);
    return outline;
  };

  const addRBox = (
    parent: THREE.Object3D,
    size: [number, number, number],
    pos: [number, number, number],
    material: THREE.Material,
    radius = 0.004,
    outlineThickness = 0.0022,
    segments = 2,
  ): THREE.Mesh => {
    const m = addMesh(
      parent,
      new RoundedBoxGeometry(size[0], size[1], size[2], segments, radius),
      material,
      pos,
    );
    if (outlineThickness > 0) addInkShell(m, outlineThickness);
    return m;
  };

  const tagInteraction = (obj: THREE.Object3D, key: InteractionKey) => {
    obj.userData.interaction = key;
    obj.traverse((child) => {
      if (child.raycast !== THREE.Mesh.prototype.raycast) return;
      child.userData.interaction = key;
    });
  };

  // 1. CIRCULAR CREAM FLOOR ISLAND (default MeshToonMaterial receiving crisp real cobalt shadows)
  const floorDisc = addMesh(
    scene,
    new THREE.CircleGeometry(1.42, 72),
    trackMat(new THREE.MeshToonMaterial({ color: PAPER_HEX })),
    [0.53, 0.029, 0.15],
    [-Math.PI / 2, 0, 0],
    false,
    true,
  );
  floorDisc.name = 'floor_disc';
  floorDisc.scale.setScalar(0.001);

  const root = new THREE.Group();
  root.name = 'retro_workstation';
  scene.add(root);

  // 2. DOUBLE-PEDESTAL 8-DRAWER RETRO DESK (open knee-well matching jonatanrobin.com)
  const deskGroup = new THREE.Group();
  deskGroup.name = 'desk_assembly';
  root.add(deskGroup);

  // Thick beveled tabletop overhanging pedestals so it casts a crisp cel-shadow onto top drawers & knee-well
  addRBox(deskGroup, [1.32, 0.056, 0.71], [0.44, 0.622, -0.062], mat.desktop, 0.005, 0.0028);
  // Crisp front accent line along tabletop bevel
  const deskFrontLine = addMesh(
    deskGroup,
    new THREE.BoxGeometry(1.316, 0.0022, 0.0022),
    mat.inkSoft,
    [0.44, 0.648, 0.292],
    undefined,
    false,
    false,
  );
  deskFrontLine.raycast = () => {};

  // Left & Right Drawer Pedestals (4 drawers each, slim rectangular U-bar metal pulls, open center knee-well)
  const pedestalShadowCoreMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: INK_HEX,
      shadowSide: THREE.FrontSide,
    }),
  );

  const buildPedestal = (cx: number, sideName: string) => {
    const ped = new THREE.Group();
    ped.name = `pedestal_${sideName}`;
    deskGroup.add(ped);

    // Pedestal outer cabinet body embedded cleanly 10mm below floorDisc (y=0.029 -> bottom y=0.019) so rounded bottom bevel never creates a white floor-seam gap, and sealed tightly into underside of tabletop (top y=0.601)
    addRBox(ped, [0.33, 0.582, 0.60], [cx, 0.310, -0.065], mat.desktop, 0.003, 0.0024);

    // Enclosed FrontSide shadow-blocker core inset 2mm inside cabinet so BackSide shadow culling never peter-pans white floor flecks along the pedestal's +X / -Z base seam
    const shadowCore = addMesh(
      ped,
      new THREE.BoxGeometry(0.326, 0.578, 0.596),
      pedestalShadowCoreMat,
      [cx, 0.308, -0.065],
      undefined,
      true,
      false,
    );
    shadowCore.raycast = () => {};

    // 4 stacked drawer faces + slim U-shaped rectangular pulls matching reference
    const drawerCount = 4;
    const startY = 0.108;
    const stepY = 0.132;
    for (let i = 0; i < drawerCount; i++) {
      const dy = startY + i * stepY;
      addRBox(ped, [0.286, 0.114, 0.014], [cx, dy, 0.239], mat.desktop, 0.002, 0.0018, 1);

      // Slim rectangular metal pull handle (top bar + bottom bar + side brackets)
      const pullW = 0.058;
      const pullH = 0.024;
      const pullZ = 0.252;
      addRBox(ped, [pullW, 0.005, 0.007], [cx, dy + pullH / 2, pullZ], mat.handle, 0.001, 0.001, 1);
      addRBox(ped, [pullW, 0.005, 0.007], [cx, dy - pullH / 2, pullZ], mat.handle, 0.001, 0.001, 1);
      addRBox(ped, [0.005, pullH, 0.007], [cx - pullW / 2 + 0.0025, dy, pullZ], mat.handle, 0.001, 0.0009, 1);
      addRBox(ped, [0.005, pullH, 0.007], [cx + pullW / 2 - 0.0025, dy, pullZ], mat.handle, 0.001, 0.0009, 1);
    }
  };
  buildPedestal(-0.02, 'left');
  buildPedestal(0.90, 'right');

  // 3. CLASSIC RETRO TUBULAR-STEEL STUDIO CHAIR (1:1 match to jonatanrobin.com model, angle & placement)
  const chairGroup = new THREE.Group();
  chairGroup.name = 'office_chair';
  chairGroup.position.set(0.44, 0.029, 0.56);
  chairGroup.rotation.y = 0.37;
  root.add(chairGroup);

  const makeChairTube = (
    pts: THREE.Vector3[],
    radius = 0.0108,
    tubularSegs = 28,
    radialSegs = 12,
  ) => {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.12);
    const mesh = addMesh(
      chairGroup,
      new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, false),
      mat.desktop,
    );
    addInkShell(mesh, 0.0017);
    return mesh;
  };

  // Left & Right Inverted-U Tubular Leg Frames + J-Curved Vertical Backrest Upright Supports
  for (const side of [-1, 1]) {
    const xFoot = side * 0.194;
    const xLegTop = side * 0.182;
    const xBackPost = side * 0.164;

    // Continuous inverted-U tubular side leg frame (rear foot -> seat rail -> front foot)
    makeChairTube(
      [
        new THREE.Vector3(xFoot, 0.003, 0.214),
        new THREE.Vector3(side * 0.188, 0.182, 0.186),
        new THREE.Vector3(xLegTop, 0.340, 0.156),
        new THREE.Vector3(xLegTop, 0.360, 0.010),
        new THREE.Vector3(xLegTop, 0.348, -0.142),
        new THREE.Vector3(side * 0.190, 0.182, -0.172),
        new THREE.Vector3(xFoot, 0.003, -0.200),
      ],
      0.0108,
      36,
      12,
    );

    // Separate vertical backrest support bar curving smoothly under rear seat rim into the crossbar (exact reference detail!)
    makeChairTube(
      [
        new THREE.Vector3(xBackPost, 0.338, 0.085),
        new THREE.Vector3(xBackPost, 0.332, 0.156),
        new THREE.Vector3(xBackPost, 0.362, 0.182),
        new THREE.Vector3(xBackPost, 0.468, 0.189),
        new THREE.Vector3(xBackPost, 0.576, 0.196),
      ],
      0.0108,
      28,
      12,
    );

    // Clean flat steel cap closing the top of each vertical backrest post
    const postCap = addMesh(
      chairGroup,
      new THREE.CylinderGeometry(0.0108, 0.0108, 0.005, 12),
      mat.desktop,
      [xBackPost, 0.577, 0.196],
      [0.055, 0, 0],
    );
    addInkShell(postCap, 0.0014);

    // Crisp dark-blue rubber floor glide caps under all 4 tubular feet
    for (const fz of [-0.200, 0.214]) {
      const fp = addMesh(
        chairGroup,
        new THREE.CircleGeometry(0.0132, 16),
        mat.inkLine,
        [xFoot, 0.0015, fz],
        [-Math.PI / 2, 0, 0],
        false,
        false,
      );
      fp.raycast = () => {};
    }
  }

  // Horizontal tubular rear crossbar & under-seat front stretcher connecting the left & right leg frames
  makeChairTube(
    [
      new THREE.Vector3(-0.182, 0.335, 0.158),
      new THREE.Vector3(0, 0.335, 0.158),
      new THREE.Vector3(0.182, 0.335, 0.158),
    ],
    0.0098,
    10,
    10,
  );
  makeChairTube(
    [
      new THREE.Vector3(-0.180, 0.340, -0.130),
      new THREE.Vector3(0, 0.340, -0.130),
      new THREE.Vector3(0.180, 0.340, -0.130),
    ],
    0.0094,
    10,
    10,
  );

  // Molded Softly-Dished Cream/Ivory Seat Shell resting atop the tubular side rails
  const seatW = 0.418;
  const seatH = 0.036;
  const seatD = 0.388;
  const seatGeo = new RoundedBoxGeometry(seatW, seatH, seatD, 5, 0.016);
  const sp = seatGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const vx = sp.getX(i);
    const vy = sp.getY(i);
    const vz = sp.getZ(i);
    const nx = vx / (seatW * 0.5);
    const nz = vz / (seatD * 0.5);
    // Gentle rounded planform taper & ergonomic contoured side curl + front waterfall lip
    const rearPinch = nz > 0 ? 1 - 0.09 * nz * nz : 1 - 0.04 * nz * nz;
    const cornerRound = Math.max(0.86, 1 - 0.10 * (nx * nx) * (nz * nz));
    const sx = vx * rearPinch * cornerRound;
    const sz = vz * cornerRound;
    const sideLift = (nx * nx) * 0.016;
    const rearLift = nz > 0.3 ? (nz - 0.3) * (nz - 0.3) * 0.014 : 0;
    const frontDrop = nz < -0.55 ? -Math.pow(-nz - 0.55, 2) * 0.022 : 0;
    sp.setXYZ(i, sx, vy + sideLift + rearLift + frontDrop, sz);
  }
  seatGeo.computeVertexNormals();
  const seatMesh = addMesh(chairGroup, seatGeo, mat.desktop, [0, 0.378, 0.006], [-0.02, 0, 0]);
  addInkShell(seatMesh, 0.0020);

  // Plump Curved Rounded-Oval Backrest Shell mounted cleanly in front of the two vertical upright posts
  const backW = 0.434;
  const backH = 0.204;
  const backT = 0.044;
  const backGeo = new RoundedBoxGeometry(backW, backH, backT, 6, 0.020);
  const bp = backGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const vx = bp.getX(i);
    const vy = bp.getY(i);
    const vz = bp.getZ(i);
    const nx = vx / (backW * 0.5);
    const ny = vy / (backH * 0.5);
    const absNx = Math.abs(nx);

    // Signature jonatanrobin.com curved pillow-loaf backrest: generously arched top crest, soft rounded shoulders, gently dipping bottom center
    let yOut = vy;
    if (vy >= 0) {
      yOut = vy + 0.024 * (1 - nx * nx) - Math.pow(absNx, 2.3) * 0.048;
    } else {
      yOut = vy - 0.010 * (1 - nx * nx) + Math.pow(absNx, 2.0) * 0.032;
    }
    const xOut = vx * (1 - 0.11 * ny * ny);
    // Smooth forward wrap hugging the sitter around the left/right edges while meeting the upright posts cleanly at x = ±0.164
    const wrapZ = -(xOut * xOut) * 1.18;
    bp.setXYZ(i, xOut, yOut, vz + wrapZ);
  }
  backGeo.computeVertexNormals();
  const backMesh = addMesh(chairGroup, backGeo, mat.desktop, [0, 0.514, 0.190], [0.06, 0, 0]);
  addInkShell(backMesh, 0.0021);

  // 4. RETRO DESKTOP COMPUTER STATION (Tower + CRT Monitor + Live Screen)
  const computerGroup = new THREE.Group();
  computerGroup.name = 'computer_station';
  computerGroup.position.set(0.68, 0.65, -0.21);
  computerGroup.rotation.y = -0.22;
  root.add(computerGroup);

  // Horizontal Desktop CPU Tower
  addRBox(computerGroup, [0.39, 0.102, 0.33], [0, 0.051, 0], mat.ivory, 0.007, 0.0024);
  // Front faceplate trim
  addRBox(computerGroup, [0.365, 0.082, 0.012], [0, 0.052, 0.165], mat.ivory, 0.004, 0.0018);
  // Recessed cream drive bay plate on right with fine outline (matches jonatanrobin.com)
  addRBox(computerGroup, [0.102, 0.056, 0.008], [0.102, 0.052, 0.171], mat.plastic, 0.003, 0.0015);
  // Subtle bay vent lines on right
  for (let v = 0; v < 3; v++) {
    const vent = addMesh(
      computerGroup,
      new THREE.BoxGeometry(0.072, 0.0025, 0.004),
      mat.inkSoft,
      [0.102, 0.038 + v * 0.013, 0.1755],
      undefined,
      false,
      false,
    );
    vent.raycast = () => {};
  }
  // 3.5" Floppy drive slot + eject button on left
  addRBox(computerGroup, [0.135, 0.006, 0.006], [-0.072, 0.062, 0.173], mat.inkLine, 0.0015, 0);
  addRBox(computerGroup, [0.022, 0.012, 0.008], [-0.125, 0.036, 0.173], mat.ivoryDark, 0.002, 0.0012);
  addMesh(
    computerGroup,
    new THREE.SphereGeometry(0.0045, 10, 8),
    makeToon(PAPER_HEX, { emissive: '#cbd8f2', emissiveIntensity: 0.7 }),
    [-0.158, 0.036, 0.174],
  );

  // Swivel monitor stand: circular beveled saucer base + concave neck sitting cleanly on top of CPU tower
  const swivelBasePts = [
    new THREE.Vector2(0.114, 0.000),
    new THREE.Vector2(0.114, 0.005),
    new THREE.Vector2(0.108, 0.012),
    new THREE.Vector2(0.094, 0.017),
    new THREE.Vector2(0.082, 0.018),
    new THREE.Vector2(0.078, 0.014),
    new THREE.Vector2(0.001, 0.014),
  ];
  const swivelBase = addMesh(
    computerGroup,
    new THREE.LatheGeometry(swivelBasePts, 36),
    mat.ivory,
    [0, 0.102, -0.010],
  );
  addInkShell(swivelBase, 0.0019);

  const swivelNeck = addMesh(
    computerGroup,
    new THREE.CylinderGeometry(0.068, 0.082, 0.036, 24),
    mat.ivoryDark,
    [0, 0.134, -0.015],
  );
  addInkShell(swivelNeck, 0.0018);

  // CRT Monitor Assembly (True 3D Recessed Front Bezel + Web-Sample Circular Chin Buttons)
  const crtGroup = new THREE.Group();
  crtGroup.name = 'crt';
  crtGroup.position.set(0, 0.15, -0.02);
  computerGroup.add(crtGroup);

  // Live power LED material synced with monitorSnapshot.powerState
  const monitorLedMat = trackMat(new THREE.MeshBasicMaterial({ color: '#8ef0a8', fog: false }));
  const syncMonitorLed = (powerState: XpMonitorSnapshot['powerState']) => {
    monitorLedMat.color.set(powerState !== 'off' ? '#8ef0a8' : '#1b3d86');
  };

  // Helper: build a watertight 1-piece hollow CRT front housing with deeply recessed sloped inner bezel walls
  const buildRecessedCrtHousing = () => {
    const sampleRoundedRect = (
      halfW: number,
      halfH: number,
      cy: number,
      radius: number,
      cornerSegs = 5,
    ): Array<[number, number]> => {
      const r = Math.min(radius, halfW * 0.45, halfH * 0.45);
      const pts: Array<[number, number]> = [];
      const corners: Array<{ cx: number; cy: number; start: number }> = [
        { cx: halfW - r, cy: cy + halfH - r, start: 0 }, // top-right
        { cx: -halfW + r, cy: cy + halfH - r, start: Math.PI * 0.5 }, // top-left
        { cx: -halfW + r, cy: cy - halfH + r, start: Math.PI }, // bottom-left
        { cx: halfW - r, cy: cy - halfH + r, start: Math.PI * 1.5 }, // bottom-right
      ];
      for (const c of corners) {
        for (let s = 0; s <= cornerSegs; s++) {
          const a = c.start + (s / cornerSegs) * (Math.PI * 0.5);
          pts.push([c.cx + Math.cos(a) * r, c.cy + Math.sin(a) * r]);
        }
      }
      return pts;
    };

    const outerCy = 0.154;
    const screenCy = 0.168;
    const zBack = -0.064;
    const zSideFront = 0.100;
    const zFaceFront = 0.104;
    const zPocket = 0.076; // 2.8cm true 3D recessed cavity depth for curved CRT bubble glass!

    const rings: Array<{ pts: Array<[number, number]>; z: number }> = [
      // Ring 0: Rear edge of front housing (gentle rearward draft into mid cathode shell)
      { pts: sampleRoundedRect(0.164, 0.145, outerCy, 0.011), z: zBack },
      // Ring 1: Outer perimeter front shoulder
      { pts: sampleRoundedRect(0.171, 0.152, outerCy, 0.010), z: zSideFront },
      // Ring 2: Crisp 4mm chamfered outer rim on front face
      { pts: sampleRoundedRect(0.167, 0.148, outerCy, 0.008), z: zFaceFront },
      // Ring 3: Front edge of recessed screen opening
      { pts: sampleRoundedRect(0.146, 0.118, screenCy, 0.006), z: zFaceFront },
      // Ring 4: Deeply recessed inner screen pocket wall (tightly framing curved CRT tube)
      { pts: sampleRoundedRect(0.137, 0.109, screenCy, 0.005), z: zPocket },
    ];

    const ringLen = rings[0].pts.length;
    const positions: number[] = [];
    const pushQuad = (
      a: [number, number, number],
      b: [number, number, number],
      c: [number, number, number],
      d: [number, number, number],
    ) => {
      positions.push(
        a[0], a[1], a[2],
        b[0], b[1], b[2],
        c[0], c[1], c[2],
        a[0], a[1], a[2],
        c[0], c[1], c[2],
        d[0], d[1], d[2],
      );
    };

    // Connect each ring pair as non-indexed crisp bevel strips (CCW outward winding)
    for (let r = 0; r < rings.length - 1; r++) {
      const rA = rings[r];
      const rB = rings[r + 1];
      for (let i = 0; i < ringLen; i++) {
        const next = (i + 1) % ringLen;
        const a: [number, number, number] = [rA.pts[i][0], rA.pts[i][1], rA.z];
        const b: [number, number, number] = [rA.pts[next][0], rA.pts[next][1], rA.z];
        const c: [number, number, number] = [rB.pts[next][0], rB.pts[next][1], rB.z];
        const d: [number, number, number] = [rB.pts[i][0], rB.pts[i][1], rB.z];
        // Loops run CCW in XY, stepping rA -> rB along +Z (outer walls), inward (front face), then -Z (recess walls):
        // (b - a) x (d - a) points cleanly OUTWARD on every strip!
        pushQuad(a, b, c, d);
      }
    }

    // Close the back face at zBack and the recessed inner floor at zPocket so housing is completely solid & shadow-tight
    const backRing = rings[0];
    const pocketRing = rings[rings.length - 1];
    for (let i = 0; i < ringLen; i++) {
      const next = (i + 1) % ringLen;
      // Back cap facing -Z
      positions.push(
        0, outerCy, zBack,
        backRing.pts[next][0], backRing.pts[next][1], zBack,
        backRing.pts[i][0], backRing.pts[i][1], zBack,
      );
      // Pocket backing wall facing +Z (behind screen_glass)
      positions.push(
        0, screenCy, zPocket,
        pocketRing.pts[i][0], pocketRing.pts[i][1], zPocket,
        pocketRing.pts[next][0], pocketRing.pts[next][1], zPocket,
      );
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();

    // Clean smooth outer silhouette hull for crisp ink outline (wraps only outer CRT silhouette, never intrudes into recessed pocket)
    const outerHull = new RoundedBoxGeometry(0.342, 0.304, 0.168, 3, 0.011);
    const ohPos = outerHull.attributes.position;
    for (let i = 0; i < ohPos.count; i++) {
      const vx = ohPos.getX(i);
      const vy = ohPos.getY(i);
      const vz = ohPos.getZ(i);
      const backT = Math.max(0, Math.min(1, (0.084 - vz) / 0.168));
      const tx = 1 - 0.041 * backT;
      const ty = 1 - 0.046 * backT;
      ohPos.setXYZ(i, vx * tx, vy * ty, vz);
    }
    outerHull.translate(0, outerCy, (zBack + zFaceFront) * 0.5);
    outerHull.computeVertexNormals();

    return { geo, outerHull };
  };

  const { geo: crtHousingGeo, outerHull: crtOutlineGeo } = buildRecessedCrtHousing();
  addMesh(crtGroup, crtHousingGeo, mat.ivory);
  trackGeo(crtOutlineGeo);
  const crtOuterInk = new THREE.Mesh(
    attachInkThickness(crtOutlineGeo, 0.0024),
    unifiedInkShellMat,
  );
  crtOuterInk.castShadow = false;
  crtOuterInk.receiveShadow = false;
  crtOuterInk.raycast = () => {};
  crtGroup.add(crtOuterInk);

  // Tapered mid rear cathode housing
  addRBox(crtGroup, [0.278, 0.242, 0.132], [0, 0.158, -0.105], mat.ivory, 0.018, 0.0024);
  // Narrow rear tube housing cap
  addRBox(crtGroup, [0.178, 0.160, 0.086], [0, 0.162, -0.19], mat.ivory, 0.014, 0.0022);

  // Deeply recessed dark CRT tube bezel mask curved smoothly to match the convex screen glass
  const crtRecessMat = makeToon('#0d1119');
  const buildCurvedCrtSurface = (width: number, height: number, bulge: number, segX = 32, segY = 26) => {
    const geo = new THREE.PlaneGeometry(width, height, segX, segY);
    const pos = geo.attributes.position;
    const halfW = width * 0.5;
    const halfH = height * 0.5;
    const arc = 0.78; // Strong authentic spherical CRT bubble curvature
    const cMin = Math.cos(arc) * Math.cos(arc);
    const invSpan = 1 / (1 - cMin);
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) / halfW;
      const v = pos.getY(i) / halfH;
      // Spherical pillow curve: corners tuck deepest into pocket, edge midpoints bow visibly forward, center bulges outward
      const dome = (Math.cos(u * arc) * Math.cos(v * arc) - cMin) * invSpan;
      pos.setZ(i, 0.0008 + bulge * dome);
    }
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    return geo;
  };

  // Curved dark CRT glass bezel backing (hugs the curved glass perimeter with zero gap)
  addMesh(
    crtGroup,
    buildCurvedCrtSurface(0.281, 0.225, 0.0185, 24, 20),
    crtRecessMat,
    [0, 0.168, 0.0768],
    undefined,
    false,
    false,
  );

  // Raised, crisp pure-white circular chin buttons matching the bezel tone (zero blue tint, clean flat +Z cap + hairline collar)
  const addRoundChinButton = (x: number, y: number, radius: number, height = 0.0044) => {
    // Delicate 360° hairline collar flush on front chin so every button reads cleanly straight-on without heavy blue cast
    const socket = addMesh(
      crtGroup,
      new THREE.TorusGeometry(radius + 0.00045, 0.00042, 8, 24),
      mat.inkSoft,
      [x, y, 0.1042],
      undefined,
      false,
      false,
    );
    socket.raycast = () => {};

    // Raised cylinder button with flat +Z face in pure white mat.ivory (eliminates toon-band blue tint & shadow acne)
    const btn = addMesh(
      crtGroup,
      new THREE.CylinderGeometry(radius * 0.94, radius, height, 24),
      mat.ivory,
      [x, y, 0.104 + height * 0.45],
      [Math.PI / 2, 0, 0],
      false,
      false,
    );
    addInkShell(btn, 0.0009);
    return btn;
  };
  // Center-bottom 4 circular OSD buttons matching web mẫu (small, medium, medium, small)
  addRoundChinButton(-0.036, 0.029, 0.0052, 0.0042);
  addRoundChinButton(-0.012, 0.029, 0.0068, 0.0046);
  addRoundChinButton(0.012, 0.029, 0.0068, 0.0046);
  addRoundChinButton(0.036, 0.029, 0.0052, 0.0042);

  // Right-bottom tiny circular LED indicator + prominent raised round Power button
  const ledSocket = addMesh(
    crtGroup,
    new THREE.TorusGeometry(0.0028, 0.0004, 8, 16),
    mat.inkSoft,
    [0.085, 0.029, 0.1042],
    undefined,
    false,
    false,
  );
  ledSocket.raycast = () => {};
  const monitorPowerLed = addMesh(
    crtGroup,
    new THREE.SphereGeometry(0.0025, 12, 10),
    monitorLedMat,
    [0.085, 0.029, 0.1044],
    undefined,
    false,
    false,
  );
  monitorPowerLed.scale.set(1, 1, 0.6);
  addRoundChinButton(0.107, 0.029, 0.0090, 0.0050);

  // Live Curved CRT Glass Screen recessed cleanly inside the hollow bezel cavity
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = DESKTOP_WIDTH;
  screenCanvas.height = DESKTOP_HEIGHT;
  const screenCtx = screenCanvas.getContext('2d')!;
  const screenTex = trackTex(new THREE.CanvasTexture(screenCanvas));
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = maxAniso;

  let monitorSnapshot: XpMonitorSnapshot = createInitialMonitorSnapshot(initialLang);
  syncMonitorLed(monitorSnapshot.powerState);
  let monitorCanvasPaused = false;
  let monitorScreenDirty = false;
  let lastClockStamp = '';
  let pendingImageRedraw = false;
  const getClockStamp = () => {
    const d = new Date();
    return `${d.getHours()}:${d.getMinutes()}`;
  };
  const scheduleImageRedraw = () => {
    if (monitorCanvasPaused) {
      monitorScreenDirty = true;
      return;
    }
    if (pendingImageRedraw) return;
    pendingImageRedraw = true;
    window.setTimeout(() => {
      pendingImageRedraw = false;
      if (monitorCanvasPaused) {
        monitorScreenDirty = true;
        return;
      }
      redrawScreen();
      onAssetLoaded?.();
    }, 16);
  };
  const redrawScreen = () => {
    drawRetroDesktopCanvas(
      screenCtx,
      screenCanvas.width,
      screenCanvas.height,
      monitorSnapshot,
      scheduleImageRedraw,
    );
    screenTex.needsUpdate = true;
    monitorScreenDirty = false;
    lastClockStamp = getClockStamp();
  };
  let lastBootRedrawSec = 0;
  redrawScreen();
  const screenClockTimer = window.setInterval(() => {
    if (monitorCanvasPaused || document.hidden) return;
    if (monitorSnapshot.powerState !== 'desktop' || !monitorSnapshot.loggedIn) return;
    const stamp = getClockStamp();
    if (stamp !== lastClockStamp) {
      redrawScreen();
    }
  }, 15000);

  // Authentic 3D spherical curved CRT glass tube (19.2mm bubble dome curving smoothly back into the 2.8cm bezel pocket)
  const screenGeo = buildCurvedCrtSurface(0.275, 0.219, 0.0192, 32, 26);

  const screenMesh = addMesh(
    crtGroup,
    screenGeo,
    trackMat(new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false })),
    [0, 0.168, 0.0782],
    undefined,
    false,
    false,
  );
  screenMesh.name = 'screen_glass';

  // Subtle curved CRT glass reflection sheen + rounded tube edge vignette (makes curvature read immediately even straight-on!)
  const glassSheenCanvas = document.createElement('canvas');
  glassSheenCanvas.width = 256;
  glassSheenCanvas.height = 256;
  const gCtx = glassSheenCanvas.getContext('2d')!;
  gCtx.clearRect(0, 0, 256, 256);

  // Soft curved tube perimeter darkening (CRT recessed corner & edge shading)
  const vig = gCtx.createRadialGradient(128, 128, 76, 128, 128, 178);
  vig.addColorStop(0, 'rgba(8, 14, 28, 0)');
  vig.addColorStop(0.68, 'rgba(8, 14, 28, 0.04)');
  vig.addColorStop(0.90, 'rgba(8, 14, 28, 0.26)');
  vig.addColorStop(1, 'rgba(5, 9, 20, 0.52)');
  gCtx.fillStyle = vig;
  gCtx.fillRect(0, 0, 256, 256);

  // Subtle curved specular glass reflection arc across upper-left bulge
  gCtx.save();
  gCtx.beginPath();
  gCtx.ellipse(86, 62, 74, 34, -0.34, 0, Math.PI * 2);
  const sheenGrad = gCtx.createRadialGradient(78, 54, 4, 86, 62, 74);
  sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.20)');
  sheenGrad.addColorStop(0.55, 'rgba(225, 240, 255, 0.08)');
  sheenGrad.addColorStop(1, 'rgba(225, 240, 255, 0)');
  gCtx.fillStyle = sheenGrad;
  gCtx.fill();
  gCtx.restore();

  const glassSheenTex = trackTex(new THREE.CanvasTexture(glassSheenCanvas));
  glassSheenTex.colorSpace = THREE.SRGBColorSpace;
  const glassSheenMesh = addMesh(
    crtGroup,
    buildCurvedCrtSurface(0.275, 0.219, 0.0192, 24, 20),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: glassSheenTex,
        transparent: true,
        depthWrite: false,
        fog: false,
      }),
    ),
    [0, 0.168, 0.0790],
    undefined,
    false,
    false,
  );
  glassSheenMesh.raycast = () => {};

  // Soft blue CRT screen glow SpotLight kept strictly above the tabletop (illuminates keyboard without bleeding under desk)
  const screenGlow = new THREE.SpotLight(0x4f83df, 0.45, 0.65, Math.PI / 4, 1, 2);
  screenGlow.position.set(0, 0.18, 0.18);
  screenGlow.target.position.set(0, -0.14, 0.52);
  crtGroup.add(screenGlow);
  crtGroup.add(screenGlow.target);

  tagInteraction(computerGroup, 'monitor');

  // 5. FULL 104-KEY MECHANICAL RETRO KEYBOARD
  const kbGroup = new THREE.Group();
  kbGroup.name = 'keyboard_assembly';
  kbGroup.position.set(0.49, 0.65, 0.055);
  kbGroup.rotation.y = -0.22;
  kbGroup.scale.setScalar(0.72);
  root.add(kbGroup);

  const kbFootprint = addMesh(
    kbGroup,
    new RoundedBoxGeometry(0.556, 0.001, 0.196, 2, 0.008),
    mat.inkLine,
    [0, 0.0005, 0],
    undefined,
    false,
    false,
  );
  kbFootprint.raycast = () => {};

  addRBox(kbGroup, [0.55, 0.025, 0.19], [0, 0.013, 0], mat.plastic, 0.007, 0.0026);
  addRBox(kbGroup, [0.528, 0.005, 0.17], [0, 0.0265, 0], mat.ivoryDark, 0.003, 0.001);

  const keyBaseGeo = new RoundedBoxGeometry(0.0195, 0.011, 0.021, 1, 0.002);
  const staticKeyGeos: THREE.BufferGeometry[] = [];
  const animatedKeyMap = new Map<AnimatedKeyId, THREE.Group>();
  const animatedKeySet = new Set<string>(ANIMATED_KEYBOARD_KEYS);

  const keyDefs: Array<{ text: string; x: number; row: number; units: number; rows: number }> = [];
  const pushKey = (text: string, x: number, row: number, units = 1, rows = 1) =>
    keyDefs.push({ text, x, row, units, rows });
  pushKey('Esc', 0, 0);
  for (let i = 0; i < 12; i++) pushKey(`F${i + 1}`, 2 + i + 0.5 * Math.floor(i / 4), 0);

  const mainRows: Array<Array<string | [string, number]>> = [
    ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', ['Back', 2]],
    [['Tab', 1.5], 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', ['\\', 1.5]],
    [['Caps', 1.75], 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", ['Enter', 2.25]],
    [['Shift', 2.25], 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', ['Shift', 2.75]],
    [['Ctrl', 1.25], ['Win', 1.25], ['Alt', 1.25], ['', 6.25], ['Alt', 1.25], ['Win', 1.25], ['Menu', 1.25], ['Ctrl', 1.25]],
  ];
  mainRows.forEach((rowItems, rIdx) => {
    let cursor = 0;
    rowItems.forEach((item) => {
      const [label, units] = Array.isArray(item) ? item : [item, 1];
      pushKey(label, cursor, rIdx + 1, units);
      cursor += units;
    });
  });

  [['Prt', 'Scr', 'Pause'], ['Ins', 'Home', 'PgUp'], ['Del', 'End', 'PgDn']].forEach((r, ri) =>
    r.forEach((label, ci) => pushKey(label, 15.6 + ci, ri)),
  );
  pushKey('Up', 16.6, 4);
  ['Left', 'Down', 'Right'].forEach((l, i) => pushKey(l, 15.6 + i, 5));
  ['Num', '/', '*', '-'].forEach((l, i) => pushKey(l, 19.2 + i, 1));
  [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3']].forEach((r, ri) =>
    r.forEach((l, ci) => pushKey(l, 19.2 + ci, ri + 2)),
  );
  pushKey('+', 22.2, 2, 1, 2);
  pushKey('EnterNum', 22.2, 4, 1, 2);
  pushKey('0', 19.2, 5, 2);
  pushKey('.', 21.2, 5);

  keyDefs.forEach(({ text, x, row, units, rows }) => {
    const kd = row === 0 ? 0.016 : 0.027 * rows - 0.005;
    const kw = 0.022 * units - 0.0025;
    const kz = row === 0 ? -0.075 : -0.041 + (row - 1) * 0.027 + (rows - 1) * 0.0135;
    const kx = -0.252 + 0.022 * x + kw / 2;
    const keyId = text === '' && units > 4 ? 'Space' : text;

    if (animatedKeySet.has(keyId) && !animatedKeyMap.has(keyId as AnimatedKeyId)) {
      const kGroup = new THREE.Group();
      kGroup.position.set(kx, 0.0345, kz);
      kGroup.userData.baseY = 0.0345;
      const singleGeo = keyBaseGeo.clone().scale(kw / 0.0195, 1, kd / 0.021);
      const km = addMesh(kGroup, singleGeo, mat.key);
      addInkShell(km, 0.0009);
      kbGroup.add(kGroup);
      animatedKeyMap.set(keyId as AnimatedKeyId, kGroup);
    } else {
      staticKeyGeos.push(
        keyBaseGeo
          .clone()
          .scale(kw / 0.0195, 1, kd / 0.021)
          .translate(kx, 0.0345, kz),
      );
    }
  });
  keyBaseGeo.dispose();

  const mergedKeys = mergeGeometries(staticKeyGeos, false);
  staticKeyGeos.forEach((g) => g.dispose());
  if (mergedKeys) {
    const keysMesh = addMesh(kbGroup, mergedKeys, mat.key);
    addInkShell(keysMesh, 0.0009);
  }
  tagInteraction(kbGroup, 'keyboard');

  // 6. RETRO 2-BUTTON MOUSE
  const mouseGroup = new THREE.Group();
  mouseGroup.name = 'retro_mouse';
  mouseGroup.position.set(0.81, 0.65, 0.11);
  mouseGroup.rotation.y = -0.2;
  root.add(mouseGroup);

  addRBox(mouseGroup, [0.06, 0.032, 0.096], [0, 0.011, 0], mat.plastic, 0.013, 0.0018);
  const mouseLines: Array<[[number, number, number], [number, number, number]]> = [
    [[0.062, 0.0008, 0.098], [0, 0.0004, 0]],
    [[0.002, 0.001, 0.044], [0, 0.0274, -0.016]],
    [[0.046, 0.001, 0.002], [0, 0.0274, 0.006]],
  ];
  mouseLines.forEach(([s, p]) => {
    const l = addMesh(mouseGroup, new THREE.BoxGeometry(...s), mat.inkLine, p, undefined, false, false);
    l.raycast = () => {};
  });
  tagInteraction(mouseGroup, 'mouse');

  // 7. CLASSIC PIXAR SPRING-ARM ARCHITECT DESK LAMP (side-profile swing arm with shade aimed directly onto papers & pencil!)
  const lampGroup = new THREE.Group();
  lampGroup.name = 'office_lamp';
  lampGroup.position.set(-0.078, 0.65, -0.21);
  lampGroup.rotation.y = -0.24;
  root.add(lampGroup);

  // Crisp circular dark-ink footprint on tabletop
  const lampFoot = addMesh(
    lampGroup,
    new THREE.CircleGeometry(0.074, 32),
    mat.inkLine,
    [0, 0.0006, 0],
    [-Math.PI / 2, 0, 0],
    false,
    false,
  );
  lampFoot.raycast = () => {};

  // Heavy domed circular saucer base (LatheGeometry matching image_f1229274.png)
  const basePts = [
    new THREE.Vector2(0.072, 0.0),
    new THREE.Vector2(0.072, 0.005),
    new THREE.Vector2(0.068, 0.014),
    new THREE.Vector2(0.058, 0.022),
    new THREE.Vector2(0.042, 0.027),
    new THREE.Vector2(0.001, 0.028),
  ];
  const lampBase = addMesh(lampGroup, new THREE.LatheGeometry(basePts, 36), mat.plastic);
  addInkShell(lampBase, 0.0018);

  // Off-center tapered cylindrical stem socket rising from left-side of domed base
  const stemX = -0.021;
  const lampStem = addMesh(
    lampGroup,
    new THREE.CylinderGeometry(0.0088, 0.012, 0.028, 16),
    mat.ivoryDark,
    [stemX, 0.036, 0],
  );
  addInkShell(lampStem, 0.0014);

  // Helper: rounded triangular gusset bracket plate in XY plane (for lower mount, elbow, and wrist)
  const makeGussetBracket = (
    p1: [number, number],
    p2: [number, number],
    p3: [number, number],
    rivets: Array<[number, number]>,
  ) => {
    const sh = new THREE.Shape();
    sh.moveTo(p1[0], p1[1]);
    sh.lineTo(p2[0], p2[1]);
    sh.lineTo(p3[0], p3[1]);
    sh.closePath();
    const gGeo = new THREE.ExtrudeGeometry(sh, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.0025,
      bevelSize: 0.0035,
      bevelSegments: 2,
    });
    gGeo.translate(0, 0, -0.007);
    const gMesh = addMesh(lampGroup, gGeo, mat.ivoryDark);
    addInkShell(gMesh, 0.0013);

    // Crisp metal rivet bolts on both sides of the gusset plate
    for (const [rx, ry] of rivets) {
      const bolt = addMesh(
        lampGroup,
        new THREE.CylinderGeometry(0.0035, 0.0035, 0.022, 10),
        mat.ivory,
        [rx, ry, 0],
        [Math.PI / 2, 0, 0],
      );
      addInkShell(bolt, 0.0009);
    }
  };

  // Helper: slim parallelogram strut bar between two 3D points
  const makeLampStrut = (a: THREE.Vector3, b: THREE.Vector3, radius = 0.0034) => {
    const rod = addMesh(
      lampGroup,
      new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 4, radius, 8, false),
      mat.steel,
    );
    addInkShell(rod, 0.0011);
    return rod;
  };

  // Helper: ribbed helical tension spring bridging two anchor points (iconic Pixar lamp detail!)
  const makeTensionSpring = (a: THREE.Vector3, b: THREE.Vector3) => {
    const dir = b.clone().sub(a);
    const len = dir.length();
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const springGrp = new THREE.Group();
    springGrp.position.copy(mid);
    springGrp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    lampGroup.add(springGrp);

    // Thin end wire hooks + coiled central barrel with visible coil grooves
    addMesh(
      springGrp,
      new THREE.CylinderGeometry(0.0014, 0.0014, len, 6),
      mat.inkLine,
      undefined,
      undefined,
      false,
      false,
    );
    const coilLen = len * 0.62;
    const coils = 8;
    for (let c = 0; c < coils; c++) {
      const cy = -coilLen / 2 + (c / (coils - 1)) * coilLen;
      const ring = addMesh(
        springGrp,
        new THREE.TorusGeometry(0.0048, 0.0015, 6, 12),
        mat.ivoryDark,
        [0, cy, 0],
        [Math.PI / 2, 0, 0],
      );
      addInkShell(ring, 0.0008);
    }
  };

  // Key joint coordinates in lampGroup local space matching image_f1229274.png proportions
  const elbowX = -0.092;
  const elbowY = 0.212;
  const wristX = 0.036;
  const wristY = 0.292;

  // 1. Lower triangular mounting gusset bracket above stem
  makeGussetBracket(
    [stemX - 0.006, 0.044],
    [stemX + 0.018, 0.046],
    [stemX + 0.018, 0.088],
    [
      [stemX - 0.001, 0.056],
      [stemX + 0.014, 0.050],
    ],
  );

  // 2. Lower parallelogram twin struts leaning back-left (stem -> elbow) + diagonal helical spring
  makeLampStrut(new THREE.Vector3(stemX - 0.002, 0.058, 0.006), new THREE.Vector3(elbowX - 0.004, elbowY - 0.008, 0.006));
  makeLampStrut(new THREE.Vector3(stemX - 0.002, 0.058, -0.006), new THREE.Vector3(elbowX - 0.004, elbowY - 0.008, -0.006));
  makeLampStrut(new THREE.Vector3(stemX + 0.012, 0.052, 0), new THREE.Vector3(elbowX + 0.012, elbowY - 0.014, 0));
  makeTensionSpring(new THREE.Vector3(stemX + 0.016, 0.086, 0), new THREE.Vector3(-0.046, 0.132, 0));

  // 3. Middle elbow triangular gusset bracket + iconic looped wire around outer elbow
  makeGussetBracket(
    [elbowX - 0.010, elbowY + 0.006],
    [elbowX + 0.016, elbowY + 0.012],
    [elbowX + 0.006, elbowY - 0.018],
    [
      [elbowX - 0.005, elbowY + 0.002],
      [elbowX + 0.006, elbowY - 0.010],
    ],
  );
  const elbowLoopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(elbowX - 0.008, elbowY - 0.004, 0),
    new THREE.Vector3(elbowX - 0.022, elbowY + 0.016, 0),
    new THREE.Vector3(elbowX - 0.004, elbowY + 0.028, 0),
    new THREE.Vector3(elbowX + 0.014, elbowY + 0.016, 0),
  ]);
  addMesh(
    lampGroup,
    new THREE.TubeGeometry(elbowLoopCurve, 16, 0.0022, 6, false),
    mat.inkLine,
    undefined,
    undefined,
    false,
    false,
  );

  // 4. Upper parallelogram twin struts reaching up & forward-right (elbow -> wrist) + upper helical spring
  makeLampStrut(new THREE.Vector3(elbowX + 0.012, elbowY + 0.010, 0.005), new THREE.Vector3(wristX - 0.006, wristY + 0.010, 0.005));
  makeLampStrut(new THREE.Vector3(elbowX + 0.012, elbowY + 0.010, -0.005), new THREE.Vector3(wristX - 0.006, wristY + 0.010, -0.005));
  makeLampStrut(new THREE.Vector3(elbowX + 0.010, elbowY - 0.010, 0), new THREE.Vector3(wristX + 0.004, wristY - 0.010, 0));
  makeTensionSpring(new THREE.Vector3(elbowX + 0.014, elbowY + 0.010, 0), new THREE.Vector3(-0.022, 0.238, 0));

  // 5. Upper wrist triangular gusset bracket + knurled adjustment knob + graceful upper wire loop into lamp cap
  makeGussetBracket(
    [wristX - 0.010, wristY + 0.014],
    [wristX + 0.020, wristY + 0.006],
    [wristX + 0.002, wristY - 0.014],
    [
      [wristX - 0.004, wristY + 0.008],
      [wristX + 0.003, wristY - 0.008],
    ],
  );
  // Iconic knurled thumbscrew adjustment knob (cobalt-ink accent matching red knob placement in image_f1229274.png)
  const knobMesh = addMesh(
    lampGroup,
    new THREE.CylinderGeometry(0.0085, 0.0085, 0.022, 12),
    mat.bezel,
    [wristX + 0.015, wristY + 0.005, 0],
    [Math.PI / 2, 0, 0],
  );
  addInkShell(knobMesh, 0.0012);

  // Short chrome neck stem joining wrist bracket to lamp socket cap
  makeLampStrut(new THREE.Vector3(wristX + 0.016, wristY + 0.006, 0), new THREE.Vector3(0.072, 0.312, 0), 0.0038);

  // Iconic arched wire loop rising from wrist bracket into back of lamp socket cap
  const headWireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(wristX - 0.006, wristY + 0.014, 0),
    new THREE.Vector3(wristX - 0.010, wristY + 0.056, 0),
    new THREE.Vector3(wristX + 0.014, wristY + 0.062, 0),
    new THREE.Vector3(0.064, 0.324, 0),
  ]);
  addMesh(
    lampGroup,
    new THREE.TubeGeometry(headWireCurve, 18, 0.0022, 6, false),
    mat.inkLine,
    undefined,
    undefined,
    false,
    false,
  );

  // 6. Deep Classic Pixar Bell-Dome Shade (pitched forward-downward onto the paper stack & pencil!)
  const shadeHolder = new THREE.Group();
  shadeHolder.position.set(0.092, 0.295, 0.006);
  shadeHolder.rotation.set(-0.62, 0.0, 0.42);
  lampGroup.add(shadeHolder);

  // Ordered bottom-to-top along outer wall; DoubleSide ensures raycasting hits both outer & inner walls of the shade
  const shadePts = [
    new THREE.Vector2(0.058, -0.024),
    new THREE.Vector2(0.061, -0.022),
    new THREE.Vector2(0.059, -0.004),
    new THREE.Vector2(0.052, 0.018),
    new THREE.Vector2(0.039, 0.036),
    new THREE.Vector2(0.025, 0.048),
    new THREE.Vector2(0.024, 0.082),
    new THREE.Vector2(0.022, 0.093),
    new THREE.Vector2(0.015, 0.102),
    new THREE.Vector2(0.007, 0.106),
    new THREE.Vector2(0.001, 0.107),
  ];
  const shadeMat = makeToon(WHITE_HEX, { side: THREE.DoubleSide });
  const shadeMesh = addMesh(
    shadeHolder,
    new THREE.LatheGeometry(shadePts, 36),
    shadeMat,
  );
  addInkShell(shadeMesh, 0.0019);

  // Bright reflective interior of the Pixar bell dome — kept raycastable & DoubleSide so clicking inside the shade toggles the lamp!
  const lampBulbMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#ffffff',
      side: THREE.DoubleSide,
      fog: false,
    }),
  );
  addMesh(
    shadeHolder,
    new THREE.CircleGeometry(0.059, 32),
    lampBulbMat,
    [0, -0.022, 0],
    [Math.PI / 2, 0, 0],
    false,
    false,
  );

  // Compute exact 64-segment ray-to-desk-plane clipped volumetric cone (lands flush at y = 0.6508, zero under-desk leak!)
  root.updateMatrixWorld(true);
  lampGroup.updateMatrixWorld(true);
  shadeHolder.updateMatrixWorld(true);

  const BEAM_SEGMENTS = 64;
  const RIM_RADIUS = 0.058;
  const RIM_LOCAL_Y = -0.023;
  const DESK_PLANE_Y = 0.6508;
  const POOL_PLANE_Y = 0.6512;
  const SPREAD_TAN = Math.tan(THREE.MathUtils.degToRad(24));

  const shadeWorldQuat = new THREE.Quaternion();
  shadeHolder.getWorldQuaternion(shadeWorldQuat);
  const beamAxis = new THREE.Vector3(0, -1, 0).applyQuaternion(shadeWorldQuat).normalize();

  const rimWorldPts: THREE.Vector3[] = [];
  const deskHitPts: THREE.Vector3[] = [];
  const poolCenter = new THREE.Vector3();

  for (let i = 0; i <= BEAM_SEGMENTS; i++) {
    const theta = (i / BEAM_SEGMENTS) * Math.PI * 2;
    const lx = Math.cos(theta) * RIM_RADIUS;
    const lz = Math.sin(theta) * RIM_RADIUS;

    const rimPt = new THREE.Vector3(lx, RIM_LOCAL_Y, lz).applyMatrix4(shadeHolder.matrixWorld);
    const radialDir = new THREE.Vector3(Math.cos(theta), 0, Math.sin(theta))
      .applyQuaternion(shadeWorldQuat)
      .normalize();
    const rayDir = beamAxis.clone().addScaledVector(radialDir, SPREAD_TAN).normalize();
    if (rayDir.y > -0.1) {
      rayDir.y = -0.1;
      rayDir.normalize();
    }
    const tHit = Math.max(0.05, (DESK_PLANE_Y - rimPt.y) / rayDir.y);
    const hitPt = rimPt.clone().addScaledVector(rayDir, tHit);
    hitPt.y = DESK_PLANE_Y;

    rimWorldPts.push(rimPt);
    deskHitPts.push(hitPt);
    if (i < BEAM_SEGMENTS) {
      poolCenter.add(hitPt);
    }
  }
  poolCenter.divideScalar(BEAM_SEGMENTS);
  poolCenter.y = POOL_PLANE_Y;

  const conePositions = new Float32Array((BEAM_SEGMENTS + 1) * 2 * 3);
  const coneNormals = new Float32Array((BEAM_SEGMENTS + 1) * 2 * 3);
  const coneUvs = new Float32Array((BEAM_SEGMENTS + 1) * 2 * 2);
  const coneIndices: number[] = [];

  for (let i = 0; i <= BEAM_SEGMENTS; i++) {
    const theta = (i / BEAM_SEGMENTS) * Math.PI * 2;
    const u = i / BEAM_SEGMENTS;
    const rPt = rimWorldPts[i];
    const hPt = deskHitPts[i];
    const vTop = i * 2;
    const vBot = i * 2 + 1;

    // Seamless analytical outward surface normal perpendicular to the cone wall (zero UV-seam crease)
    const radialDir = new THREE.Vector3(Math.cos(theta), 0, Math.sin(theta))
      .applyQuaternion(shadeWorldQuat)
      .normalize();
    const wallNormal = radialDir.clone().addScaledVector(beamAxis, -SPREAD_TAN).normalize();

    conePositions[vTop * 3] = rPt.x;
    conePositions[vTop * 3 + 1] = rPt.y;
    conePositions[vTop * 3 + 2] = rPt.z;
    coneNormals[vTop * 3] = wallNormal.x;
    coneNormals[vTop * 3 + 1] = wallNormal.y;
    coneNormals[vTop * 3 + 2] = wallNormal.z;
    coneUvs[vTop * 2] = u;
    coneUvs[vTop * 2 + 1] = 1;

    conePositions[vBot * 3] = hPt.x;
    conePositions[vBot * 3 + 1] = hPt.y;
    conePositions[vBot * 3 + 2] = hPt.z;
    coneNormals[vBot * 3] = wallNormal.x;
    coneNormals[vBot * 3 + 1] = wallNormal.y;
    coneNormals[vBot * 3 + 2] = wallNormal.z;
    coneUvs[vBot * 2] = u;
    coneUvs[vBot * 2 + 1] = 0;

    if (i < BEAM_SEGMENTS) {
      const nextTop = (i + 1) * 2;
      const nextBot = (i + 1) * 2 + 1;
      // Outward-facing winding for single-layer FrontSide volumetric envelope
      coneIndices.push(vTop, nextBot, vBot, vTop, nextTop, nextBot);
    }
  }

  const clippedConeGeo = trackGeo(new THREE.BufferGeometry());
  clippedConeGeo.setAttribute('position', new THREE.BufferAttribute(conePositions, 3));
  clippedConeGeo.setAttribute('normal', new THREE.BufferAttribute(coneNormals, 3));
  clippedConeGeo.setAttribute('uv', new THREE.BufferAttribute(coneUvs, 2));
  clippedConeGeo.setIndex(coneIndices);

  // Soft-edged volumetric beam shader: feathers grazing silhouette edges (Fresnel) and
  // dissolves naturally when looking straight down the beam (e.g. CV/paper close-up view)
  const BASE_BEAM_OPACITY = 0.44;
  const beamMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: {
        uColorTop: { value: new THREE.Color('#ebf4ff') },
        uColorBottom: { value: new THREE.Color('#daeaff') },
        uBeamAxis: { value: beamAxis.clone() },
        uOpacity: { value: BASE_BEAM_OPACITY },
      },
      vertexShader: /* glsl */ `
        varying float vHeight;
        varying vec3 vViewNormal;
        varying vec3 vViewPos;
        varying vec3 vWorldPos;

        void main() {
          vHeight = uv.y;
          vViewNormal = normalize(normalMatrix * normal);
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          vec4 mvPos = viewMatrix * worldPos;
          vViewPos = mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColorTop;
        uniform vec3 uColorBottom;
        uniform vec3 uBeamAxis;
        uniform float uOpacity;

        varying float vHeight;
        varying vec3 vViewNormal;
        varying vec3 vViewPos;
        varying vec3 vWorldPos;

        void main() {
          // Smooth vertical falloff: brightest at shade rim, fading softly to 0 before desk/paper
          float bottomSoft = smoothstep(0.0, 0.24, vHeight);
          float verticalFalloff = bottomSoft * mix(0.22, 1.0, pow(vHeight, 1.15));

          // Grazing-angle Fresnel edge feathering eliminates hard straight silhouette lines
          vec3 n = normalize(vViewNormal);
          vec3 viewDir = normalize(-vViewPos);
          float ndv = max(0.0, dot(n, viewDir));
          float edgeSoft = pow(smoothstep(0.0, 0.68, ndv), 1.35);

          // Gently attenuate volumetric haze when looking straight down along the beam axis (paper close-up)
          vec3 worldViewDir = normalize(cameraPosition - vWorldPos);
          float axialAlign = abs(dot(normalize(uBeamAxis), worldViewDir));
          float axialFade = 1.0 - smoothstep(0.68, 0.92, axialAlign);

          float alpha = uOpacity * verticalFalloff * edgeSoft * axialFade;
          if (alpha < 0.002) discard;

          vec3 col = mix(uColorBottom, uColorTop, vHeight);
          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      fog: false,
    }),
  );

  // Soft projected desktop light pool flush on tabletop at y = 0.6512
  const poolPositions = new Float32Array((BEAM_SEGMENTS + 2) * 3);
  const poolUvs = new Float32Array((BEAM_SEGMENTS + 2) * 2);
  const poolIndices: number[] = [];
  poolPositions[0] = poolCenter.x;
  poolPositions[1] = POOL_PLANE_Y;
  poolPositions[2] = poolCenter.z;
  poolUvs[0] = 0.5;
  poolUvs[1] = 0.5;

  for (let i = 0; i <= BEAM_SEGMENTS; i++) {
    const theta = (i / BEAM_SEGMENTS) * Math.PI * 2;
    const hPt = deskHitPts[i];
    const idx = i + 1;
    poolPositions[idx * 3] = hPt.x;
    poolPositions[idx * 3 + 1] = POOL_PLANE_Y;
    poolPositions[idx * 3 + 2] = hPt.z;
    poolUvs[idx * 2] = 0.5 + 0.5 * Math.cos(theta);
    poolUvs[idx * 2 + 1] = 0.5 + 0.5 * Math.sin(theta);
    if (i < BEAM_SEGMENTS) {
      poolIndices.push(0, idx, idx + 1);
    }
  }
  const poolGeo = trackGeo(new THREE.BufferGeometry());
  poolGeo.setAttribute('position', new THREE.BufferAttribute(poolPositions, 3));
  poolGeo.setAttribute('uv', new THREE.BufferAttribute(poolUvs, 2));
  poolGeo.setIndex(poolIndices);

  const poolCanvas = document.createElement('canvas');
  poolCanvas.width = 128;
  poolCanvas.height = 128;
  const pCtx = poolCanvas.getContext('2d')!;
  const pGrad = pCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
  pGrad.addColorStop(0, 'rgba(255, 253, 240, 0.24)');
  pGrad.addColorStop(0.55, 'rgba(255, 251, 236, 0.11)');
  pGrad.addColorStop(1, 'rgba(255, 251, 236, 0.0)');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 128, 128);
  const poolTex = trackTex(new THREE.CanvasTexture(poolCanvas));
  poolTex.colorSpace = THREE.SRGBColorSpace;

  const BASE_POOL_OPACITY = 0.88;
  const poolMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: poolTex,
      transparent: true,
      opacity: BASE_POOL_OPACITY,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      fog: false,
    }),
  );

  const lampBeamGroup = new THREE.Group();
  lampBeamGroup.name = 'lamp_beam';
  lampBeamGroup.visible = true;
  root.add(lampBeamGroup);

  const coneMesh = addMesh(lampBeamGroup, clippedConeGeo, beamMat, undefined, undefined, false, false);
  coneMesh.raycast = () => {};
  const poolMesh = addMesh(lampBeamGroup, poolGeo, poolMat, undefined, undefined, false, false);
  poolMesh.raycast = () => {};

  // Note: Lamp illumination stays strictly on & above the tabletop (clipped volumetric beam + desktop light pool)
  // with no unshadowed SpotLight so zero light ever leaks through the desktop into the shaded under-desk cavity!
  let lampLit = true;
  let currentRevealLight = 0;
  let currentLampBeamFactor = 1;

  const syncLampLights = () => {
    const activeFactor = lampLit ? currentRevealLight * currentLampBeamFactor : 0;
    lampBeamGroup.visible = lampLit && activeFactor > 0.005;
    beamMat.uniforms.uOpacity.value = BASE_BEAM_OPACITY * activeFactor;
    poolMat.opacity = BASE_POOL_OPACITY * activeFactor;
    lampBulbMat.color.set(lampLit ? '#fff8e2' : '#7289b8');
  };

  tagInteraction(lampGroup, 'lamp');

  // 8. INTERACTIVE BIO PAPER STACK (2 static base sheets + 2 animated top bilingual CV pages)
  const paperGroup = new THREE.Group();
  paperGroup.name = 'paperwork';
  paperGroup.position.set(0.01, 0.65, 0.08);
  paperGroup.rotation.y = 0.06;
  root.add(paperGroup);

  const baseOffsets = [
    { x: -0.0045, z: 0.0035, rot: -0.038 },
    { x: 0.003, z: -0.003, rot: 0.025 },
  ];
  baseOffsets.forEach((b, idx) => {
    const py = 0.0022 + idx * 0.0018;
    const edge = addMesh(
      paperGroup,
      new RoundedBoxGeometry(0.246, 0.0004, 0.312, 1, 0.001),
      mat.inkLine,
      [b.x, py, b.z],
      [0, b.rot, 0],
      false,
      false,
    );
    edge.raycast = () => {};
    addMesh(
      paperGroup,
      new RoundedBoxGeometry(0.242, 0.0014, 0.308, 1, 0.0006),
      mat.paper,
      [b.x, py + 0.0008, b.z],
      [0, b.rot, 0],
    );
  });

  const bioTexCache: Partial<Record<Lang, [THREE.CanvasTexture, THREE.CanvasTexture]>> = {};
  const getBioTextures = (lang: Lang) => {
    if (!bioTexCache[lang]) {
      const pair = createBioPaperTextures(lang, maxAniso);
      pair.forEach(trackTex);
      bioTexCache[lang] = pair;
    }
    return bioTexCache[lang]!;
  };
  const [initPageA, initPageB] = getBioTextures(initialLang);
  const bioMatA = trackMat(
    new THREE.MeshToonMaterial({ map: initPageA, gradientMap: toonGrad, side: THREE.DoubleSide }),
  );
  const bioMatB = trackMat(
    new THREE.MeshToonMaterial({ map: initPageB, gradientMap: toonGrad, side: THREE.DoubleSide }),
  );

  const lowerSheetY = 0.0072;
  const upperSheetY = 0.0102;
  const sheetPlaneGeo = trackGeo(new THREE.PlaneGeometry(0.236, 0.302, 2, 2));

  const buildPageSheet = (
    pageMat: THREE.Material,
    sheetId: string,
    isTop: boolean,
  ) => {
    const grp = new THREE.Group();
    grp.name = `${sheetId}_group`;
    grp.position.set(0, isTop ? upperSheetY : lowerSheetY, 0);
    paperGroup.add(grp);

    const edge = addMesh(
      grp,
      new RoundedBoxGeometry(0.244, 0.0004, 0.31, 1, 0.001),
      mat.inkLine,
      [0, 0.0001, 0],
      undefined,
      false,
      false,
    );
    edge.raycast = () => {};
    const backing = addMesh(
      grp,
      new RoundedBoxGeometry(0.24, 0.0014, 0.306, 1, 0.0005),
      mat.paper,
      [0, 0.0008, 0],
    );
    backing.raycast = () => {};

    const face = addMesh(
      grp,
      sheetPlaneGeo,
      pageMat,
      [0, 0.0017, 0],
      [-Math.PI / 2, 0, 0],
      false,
      false,
    );
    face.name = isTop ? 'bio_paper' : `${sheetId}_face`;
    face.userData.interaction = 'papers';
    return { group: grp, face };
  };

  const pageA = buildPageSheet(bioMatA, 'bio_paper_a', true);
  const pageB = buildPageSheet(bioMatB, 'bio_paper_b', false);
  tagInteraction(paperGroup, 'papers');

  let activePage: 0 | 1 = 0;
  let flipping = false;
  let flipStartSec = 0;
  let flipFrom: 0 | 1 = 0;
  let flipTo: 0 | 1 = 1;
  let paperHoverTarget = 0;
  let paperHoverCurrent = 0;

  // 9. HEXAGONAL PENCIL
  const pencilGroup = new THREE.Group();
  pencilGroup.name = 'desk_pencil';
  pencilGroup.position.set(0.21, 0.6535, 0.05);
  pencilGroup.rotation.set(Math.PI / 2, 0, 0.22);
  root.add(pencilGroup);

  const pShaft = addMesh(
    pencilGroup,
    new THREE.CylinderGeometry(0.0036, 0.0036, 0.14, 6),
    mat.plastic,
  );
  addInkShell(pShaft, 0.0014);
  addMesh(
    pencilGroup,
    new THREE.CylinderGeometry(0.0012, 0.0036, 0.015, 6),
    mat.paper,
    [0, 0.0775, 0],
  );
  addMesh(
    pencilGroup,
    new THREE.ConeGeometry(0.0012, 0.0055, 6),
    mat.dark,
    [0, 0.0875, 0],
  );
  const pFerrule = addMesh(
    pencilGroup,
    new THREE.CylinderGeometry(0.0038, 0.0038, 0.012, 14),
    mat.steel,
    [0, -0.075, 0],
  );
  addInkShell(pFerrule, 0.0012);
  tagInteraction(pencilGroup, 'pencil');

  // 10. DESK FRAMED PHOTO
  const frameGroup = new THREE.Group();
  frameGroup.name = 'photo_frame';
  frameGroup.position.set(0.30, 0.712, -0.215);
  frameGroup.rotation.set(-0.2, 0.14, 0, 'YXZ');
  frameGroup.scale.setScalar(0.86);
  root.add(frameGroup);

  // Backboard & easel stand
  addRBox(frameGroup, [0.186, 0.146, 0.01], [0, 0, 0], mat.desktop, 0.002, 0.0018);
  const stand = addRBox(frameGroup, [0.058, 0.11, 0.008], [0, -0.02, -0.036], mat.handle, 0.002, 0.0014);
  stand.rotation.x = 0.42;

  // 4 mitered outer frame border bars
  const frameBars: Array<[[number, number, number], [number, number, number]]> = [
    [[0.194, 0.02, 0.012], [0, 0.068, 0.009]],
    [[0.194, 0.02, 0.012], [0, -0.068, 0.009]],
    [[0.02, 0.12, 0.012], [-0.087, 0, 0.009]],
    [[0.02, 0.12, 0.012], [0.087, 0, 0.009]],
  ];
  frameBars.forEach(([s, p]) => addRBox(frameGroup, s, p, mat.desktop, 0.002, 0.0014));

  // Inner ink mat hairline
  const matLines: Array<[[number, number, number], [number, number, number]]> = [
    [[0.154, 0.002, 0.002], [0, 0.058, 0.014]],
    [[0.154, 0.002, 0.002], [0, -0.058, 0.014]],
    [[0.002, 0.118, 0.002], [-0.076, 0, 0.014]],
    [[0.002, 0.118, 0.002], [0.076, 0, 0.014]],
  ];
  matLines.forEach(([s, p]) => {
    const ml = addMesh(frameGroup, new THREE.BoxGeometry(...s), mat.inkSoft, p, undefined, false, false);
    ml.raycast = () => {};
  });

  // Procedural fallback texture immediately visible while framed photo loads
  const fallbackPhotoCanvas = document.createElement('canvas');
  fallbackPhotoCanvas.width = 512;
  fallbackPhotoCanvas.height = 384;
  const fCtx = fallbackPhotoCanvas.getContext('2d')!;
  fCtx.fillStyle = '#e9e5d9';
  fCtx.fillRect(0, 0, 512, 384);
  fCtx.strokeStyle = INK_HEX;
  fCtx.lineWidth = 6;
  fCtx.beginPath();
  fCtx.arc(256, 200, 74, 0, Math.PI * 2);
  fCtx.stroke();
  const catFallbackTex = trackTex(new THREE.CanvasTexture(fallbackPhotoCanvas));
  catFallbackTex.colorSpace = THREE.SRGBColorSpace;

  const photoMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: catFallbackTex,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  // Load desk photo into the 3D frame
  const texLoader = new THREE.TextureLoader();
  texLoader.load(
    PORTFOLIO_PROFILE.framePhotoUrl,
    (loadedTex) => {
      loadedTex.colorSpace = THREE.SRGBColorSpace;
      loadedTex.anisotropy = maxAniso;
      trackTex(loadedTex);
      photoMat.map = loadedTex;
      photoMat.needsUpdate = true;
      onAssetLoaded?.();
    },
    undefined,
    () => {
      onAssetLoaded?.();
    },
  );

  const framePhotoMesh = addMesh(
    frameGroup,
    new THREE.PlaneGeometry(0.152, 0.116),
    photoMat,
    [0, 0, 0.0075],
    undefined,
    false,
    false,
  );
  framePhotoMesh.name = 'frame_photo';
  tagInteraction(frameGroup, 'frame');

  // 11. 3.5" FLOPPY DISK ("PERSONAL BACKUP / good ideas" — Monkey Island Easter Egg)
  const diskGroup = new THREE.Group();
  diskGroup.name = 'ideas_disk';
  diskGroup.position.set(0.105, 0.6525, -0.22);
  diskGroup.rotation.set(-Math.PI / 2, -0.27, 0, 'YXZ');
  root.add(diskGroup);

  // Floppy outer plastic body (local XY plane, +Z faces up when rotated -PI/2 around X)
  addRBox(diskGroup, [0.09, 0.092, 0.0045], [0, 0, 0], mat.plastic, 0.0018, 0.0012);
  // Metal sliding shutter at top
  addRBox(diskGroup, [0.052, 0.032, 0.002], [0.006, 0.028, 0.0022], mat.steel, 0.001, 0.0009);
  // Shutter read window slot
  addRBox(diskGroup, [0.013, 0.02, 0.0016], [0.012, 0.028, 0.0032], mat.dark, 0.0005, 0);

  // Printed floppy paper label ("PERSONAL BACKUP / good ideas")
  const diskCanvas = document.createElement('canvas');
  diskCanvas.width = 512;
  diskCanvas.height = 320;
  const dCtx = diskCanvas.getContext('2d')!;
  dCtx.fillStyle = PAPER_HEX;
  dCtx.fillRect(0, 0, 512, 320);
  dCtx.fillStyle = INK_HEX;
  dCtx.font = 'bold 24px "IBM Plex Mono", monospace';
  dCtx.fillText(PORTFOLIO_PROFILE.floppyHeader, 24, 54);
  dCtx.font = '600 64px "Caveat", cursive';
  dCtx.fillText(PORTFOLIO_PROFILE.floppyTitle, 24, 148);
  dCtx.fillStyle = '#0752d6';
  dCtx.fillRect(24, 178, 464, 5);
  dCtx.fillStyle = INK_HEX;
  dCtx.font = 'bold 20px "IBM Plex Mono", monospace';
  dCtx.fillText(PORTFOLIO_PROFILE.floppyFooter, 24, 268);

  const diskTex = trackTex(new THREE.CanvasTexture(diskCanvas));
  diskTex.colorSpace = THREE.SRGBColorSpace;
  diskTex.anisotropy = maxAniso;
  addMesh(
    diskGroup,
    new THREE.PlaneGeometry(0.072, 0.044),
    trackMat(new THREE.MeshBasicMaterial({ map: diskTex, polygonOffset: true, polygonOffsetFactor: -1 })),
    [0, -0.016, 0.0026],
    undefined,
    false,
    false,
  );
  tagInteraction(diskGroup, 'disk');

  // 12. CERAMIC COFFEE MUG ("graphic design is my passion" + GLSL Animated Steam)
  const coffeeGroup = new THREE.Group();
  coffeeGroup.name = 'coffee_cup';
  coffeeGroup.scale.setScalar(0.92);
  coffeeGroup.position.set(0.96, 0.648, 0.11);
  root.add(coffeeGroup);

  const mugProfile = [
    [0, 0.006],
    [0.034, 0.006],
    [0.04, 0.012],
    [0.044, 0.027],
    [0.046, 0.091],
    [0.044, 0.109],
    [0.041, 0.111],
    [0.038, 0.108],
    [0.04, 0.092],
    [0.038, 0.025],
    [0.031, 0.017],
    [0, 0.017],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const mugBody = addMesh(coffeeGroup, new THREE.LatheGeometry(mugProfile, 36), mat.ceramic);
  addInkShell(mugBody, 0.0014);

  const mugHandle = addMesh(
    coffeeGroup,
    new THREE.TorusGeometry(0.031, 0.006, 10, 28, 1.25 * Math.PI),
    mat.ceramic,
    [0.043, 0.058, 0],
    [0, 0, -0.625 * Math.PI],
  );
  mugHandle.scale.set(0.8, 1.15, 1);
  addInkShell(mugHandle, 0.0013);

  // Dark cobalt coffee surface inside mug
  addMesh(
    coffeeGroup,
    new THREE.CircleGeometry(0.039, 32),
    mat.dark,
    [0, 0.097, 0],
    [-Math.PI / 2, 0, 0],
    false,
    false,
  );

  // Wrapped mug decal ("graphic design is my passion")
  const mugDecalCanvas = document.createElement('canvas');
  mugDecalCanvas.width = 512;
  mugDecalCanvas.height = 256;
  const mCtx = mugDecalCanvas.getContext('2d')!;
  mCtx.fillStyle = PAPER_HEX;
  mCtx.fillRect(0, 0, 512, 256);
  mCtx.fillStyle = INK_HEX;
  mCtx.font = '60px "Mansalva", cursive';
  mCtx.textAlign = 'center';
  mCtx.fillText(PORTFOLIO_PROFILE.mugQuoteLine1, 256, 104);
  mCtx.fillText(PORTFOLIO_PROFILE.mugQuoteLine2, 256, 176);
  const mugDecalTex = trackTex(new THREE.CanvasTexture(mugDecalCanvas));
  mugDecalTex.colorSpace = THREE.SRGBColorSpace;
  mugDecalTex.anisotropy = maxAniso;

  addMesh(
    coffeeGroup,
    new THREE.CylinderGeometry(0.0468, 0.0458, 0.042, 28, 1, true, -0.35 * Math.PI, 0.7 * Math.PI),
    trackMat(
      new THREE.MeshToonMaterial({
        map: mugDecalTex,
        gradientMap: toonGrad,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    ),
    [0, 0.059, 0],
    undefined,
    false,
    false,
  );

  // Animated GLSL Coffee Steam Shader
  const steamMat = trackMat(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        time: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        uniform float time;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.x += sin(uv.y * 7.0 + time * 0.65) * uv.y * 0.009;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float time;
        void main() {
          float center = 0.5 + sin(vUv.y * 9.0 - time * 0.7) * 0.15;
          float a = exp(-pow((vUv.x - center) * 8.0, 2.0));
          a *= sin(vUv.y * 3.14159) * 0.13;
          gl_FragColor = vec4(0.84, 0.90, 0.99, a);
        }
      `,
    }),
  );
  const steamMesh = addMesh(
    coffeeGroup,
    new THREE.PlaneGeometry(0.032, 0.145, 2, 10),
    steamMat,
    [0, 0.172, 0],
    undefined,
    false,
    false,
  );
  steamMesh.raycast = () => {};
  tagInteraction(coffeeGroup, 'coffee');

  // 13. POTTED PLANT WITH ORGANIC STEMS & CURVED LEAVES
  const plantGroup = new THREE.Group();
  plantGroup.name = 'desk_plant';
  plantGroup.position.set(1.01, 0.65, -0.25);
  root.add(plantGroup);

  // Rimmed ceramic planter pot
  const potPts = [
    [0, 0],
    [0.056, 0],
    [0.064, 0.095],
    [0.072, 0.102],
    [0.072, 0.125],
    [0.063, 0.125],
    [0.059, 0.102],
    [0.052, 0.014],
    [0, 0.014],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const potMesh = addMesh(plantGroup, new THREE.LatheGeometry(potPts, 28), mat.pot);
  addInkShell(potMesh, 0.0018);

  // Dark cobalt soil disc
  addMesh(
    plantGroup,
    new THREE.CircleGeometry(0.06, 24),
    mat.soil,
    [0, 0.112, 0],
    [-Math.PI / 2, 0, 0],
    false,
    false,
  );

  // Swaying stem & leaf foliage pivot
  const foliageGroup = new THREE.Group();
  foliageGroup.position.set(0, 0.11, 0);
  plantGroup.add(foliageGroup);

  const mainStemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.008, 0.09, 0.006),
    new THREE.Vector3(0.006, 0.18, -0.004),
    new THREE.Vector3(-0.004, 0.25, 0.004),
  ]);
  const mainStem = addMesh(
    foliageGroup,
    new THREE.TubeGeometry(mainStemCurve, 20, 0.0055, 8, false),
    mat.stem,
  );
  addInkShell(mainStem, 0.0013);

  // Leaf shape geometry
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.022, 0.012, 0.026, 0.048, 0, 0.068);
  leafShape.bezierCurveTo(-0.026, 0.048, -0.022, 0.012, 0, 0);
  const leafGeo = trackGeo(new THREE.ShapeGeometry(leafShape, 10));

  const leafPlacements: Array<{ y: number; rotY: number; tilt: number; scale: number }> = [
    { y: 0.045, rotY: 0.3, tilt: 1.05, scale: 0.95 },
    { y: 0.065, rotY: 2.3, tilt: 0.95, scale: 1.05 },
    { y: 0.095, rotY: -1.4, tilt: 1.0, scale: 1.0 },
    { y: 0.125, rotY: 0.9, tilt: 0.88, scale: 0.92 },
    { y: 0.155, rotY: 3.1, tilt: 0.82, scale: 0.96 },
    { y: 0.185, rotY: -0.7, tilt: 0.72, scale: 0.85 },
    { y: 0.215, rotY: 1.8, tilt: 0.6, scale: 0.78 },
    { y: 0.242, rotY: 0.1, tilt: 0.32, scale: 0.7 },
  ];
  leafPlacements.forEach((lp) => {
    const lPivot = new THREE.Group();
    lPivot.position.set(0, lp.y, 0);
    lPivot.rotation.set(0, lp.rotY, 0);
    foliageGroup.add(lPivot);

    const leaf = addMesh(lPivot, leafGeo, mat.leaf, [0, 0, 0], [lp.tilt, 0, 0]);
    leaf.scale.setScalar(lp.scale);
    // Subtle dark ink rim along leaf edge
    const leafOutline = new THREE.Mesh(leafGeo, mat.inkLine);
    leafOutline.position.set(0, 0, -0.0012);
    leafOutline.rotation.copy(leaf.rotation);
    leafOutline.scale.setScalar(lp.scale * 1.06);
    leafOutline.raycast = () => {};
    lPivot.add(leafOutline);
  });
  tagInteraction(plantGroup, 'plant');

  // Losslessly batch static assemblies into far fewer draw calls while keeping visual output 100% identical
  const mergeOptsBase = {
    onGeometryCreated: (g: THREE.BufferGeometry) => {
      geometries.add(g);
    },
    onGeometryRetired: (g: THREE.BufferGeometry) => {
      geometries.delete(g);
      g.dispose();
    },
  };
  mergeStaticGroupMeshes(deskGroup, mergeOptsBase);
  mergeStaticGroupMeshes(chairGroup, mergeOptsBase);
  mergeStaticGroupMeshes(computerGroup, {
    ...mergeOptsBase,
    exclude: new Set<THREE.Object3D>([screenMesh, glassSheenMesh, monitorPowerLed]),
  });
  mergeStaticGroupMeshes(kbGroup, {
    ...mergeOptsBase,
    exclude: new Set<THREE.Object3D>(animatedKeyMap.values()),
  });
  mergeStaticGroupMeshes(mouseGroup, mergeOptsBase);
  mergeStaticGroupMeshes(lampGroup, mergeOptsBase);
  mergeStaticGroupMeshes(pencilGroup, mergeOptsBase);
  mergeStaticGroupMeshes(frameGroup, {
    ...mergeOptsBase,
    exclude: new Set<THREE.Object3D>([framePhotoMesh]),
  });
  mergeStaticGroupMeshes(diskGroup, mergeOptsBase);
  mergeStaticGroupMeshes(foliageGroup, mergeOptsBase);

  // Freeze world matrices on 100% static assemblies so Three.js skips redundant per-frame matrix math
  root.updateMatrixWorld(true);
  const freezeSubtree = (obj: THREE.Object3D) => {
    obj.traverse((node) => {
      node.matrixAutoUpdate = false;
      node.updateMatrix();
    });
  };
  freezeSubtree(deskGroup);
  freezeSubtree(chairGroup);
  freezeSubtree(computerGroup);
  freezeSubtree(mouseGroup);
  freezeSubtree(lampGroup);
  freezeSubtree(lampBeamGroup);
  freezeSubtree(frameGroup);

  // Collect raycast interactables cleanly (after static batching so raycaster tests far fewer meshes)
  const interactables: THREE.Object3D[] = [];
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.userData.interaction) {
      interactables.push(obj);
    }
  });

  // Nudge timers & on-demand shadow-map dirty tracking
  let coffeeNudgeAt = -10;
  let pencilNudgeAt = -10;
  let plantNudgeAt = -10;
  let keyboardNudgeAt = -10;
  let shadowDirty = true;
  let wasCoffeeMoving = false;
  let wasPencilMoving = false;
  let wasPlantMoving = false;
  let wasTypingMoving = false;
  const pencilBaseZ = pencilGroup.rotation.z;

  return {
    root,
    interactables,
    floorDisc,
    keyLight,
    setReveal(lightProgress: number, floorScale: number) {
      currentRevealLight = Math.max(0, Math.min(1, lightProgress));
      keyLight.intensity = 3.1 * currentRevealLight;
      floorDisc.scale.setScalar(Math.max(0.001, floorScale));
      syncLampLights();
    },
    setScrollLighting(lampBeamFactor: number, screenGlowIntensity: number) {
      currentLampBeamFactor = Math.max(0, Math.min(1, lampBeamFactor));
      screenGlow.intensity = screenGlowIntensity;
      // Subtle editorial-to-CRT lighting shift as camera approaches the monitor
      const diveShift = Math.max(0, Math.min(1, (1 - currentLampBeamFactor) / 0.55));
      keyLight.intensity = (3.1 - 0.55 * diveShift) * currentRevealLight;
      syncLampLights();
    },
    nudgeCoffee(nowSec: number) {
      coffeeNudgeAt = nowSec;
      shadowDirty = true;
    },
    nudgePencil(nowSec: number) {
      pencilNudgeAt = nowSec;
      shadowDirty = true;
    },
    nudgePlant(nowSec: number) {
      plantNudgeAt = nowSec;
      shadowDirty = true;
    },
    nudgeKeyboard(nowSec: number) {
      keyboardNudgeAt = nowSec;
      shadowDirty = true;
    },
    lampIsLit: () => lampLit,
    toggleLamp() {
      lampLit = !lampLit;
      syncLampLights();
      return lampLit;
    },
    hoverPaper(hovered: boolean) {
      paperHoverTarget = hovered ? 1 : 0;
    },
    flipPaper(targetPage?: 0 | 1) {
      const next: 0 | 1 = targetPage !== undefined ? targetPage : activePage === 0 ? 1 : 0;
      if (flipping || next === activePage) return;
      paperHoverTarget = 0;
      paperHoverCurrent = 0;
      flipFrom = activePage;
      flipTo = next;
      flipping = true;
      shadowDirty = true;
      flipStartSec = performance.now() / 1000;
      const incoming = flipTo === 0 ? pageA : pageB;
      const outgoing = flipFrom === 0 ? pageA : pageB;
      incoming.group.renderOrder = 3;
      outgoing.group.renderOrder = 1;
    },
    getActivePage: () => activePage,
    paperLink: (uv: THREE.Vector2) => computePaperUvHit(uv.x, uv.y, activePage),
    setLanguage(lang: Lang) {
      const [texA, texB] = getBioTextures(lang);
      bioMatA.map = texA;
      bioMatA.needsUpdate = true;
      bioMatB.map = texB;
      bioMatB.needsUpdate = true;
      monitorSnapshot = { ...monitorSnapshot, lang };
      if (monitorCanvasPaused) {
        monitorScreenDirty = true;
      } else {
        redrawScreen();
      }
    },
    setMonitorSnapshot(snapshot: XpMonitorSnapshot) {
      monitorSnapshot = snapshot;
      syncMonitorLed(snapshot.powerState);
      if (monitorCanvasPaused) {
        monitorScreenDirty = true;
        return;
      }
      redrawScreen();
      onAssetLoaded?.();
    },
    setMonitorCanvasPaused(paused: boolean) {
      if (monitorCanvasPaused === paused) return;
      monitorCanvasPaused = paused;
      if (!paused && monitorScreenDirty) {
        redrawScreen();
      }
    },
    consumeShadowDirty() {
      const dirty = shadowDirty;
      shadowDirty = false;
      return dirty;
    },
    update(nowSec: number, reducedMotion: boolean) {
      // Paper hover fan & 1.0s 3D sliding page-flip choreography
      if (!flipping) {
        const top = activePage === 0 ? pageA : pageB;
        const bot = activePage === 0 ? pageB : pageA;
        if (!reducedMotion && (paperHoverTarget > 0 || paperHoverCurrent > 0.0005)) {
          paperHoverCurrent += (paperHoverTarget - paperHoverCurrent) * 0.14;
          top.group.position.set(0.003 * paperHoverCurrent, upperSheetY + 0.005 * paperHoverCurrent, 0);
          top.group.rotation.set(0, 0.045 * paperHoverCurrent, 0);
          bot.group.position.set(-0.003 * paperHoverCurrent, lowerSheetY + 0.0025 * paperHoverCurrent, 0);
          bot.group.rotation.set(0, -0.035 * paperHoverCurrent, 0);
          shadowDirty = true;
        } else if (paperHoverCurrent > 0) {
          paperHoverCurrent = 0;
          top.group.position.set(0, upperSheetY, 0);
          top.group.rotation.set(0, 0, 0);
          bot.group.position.set(0, lowerSheetY, 0);
          bot.group.rotation.set(0, 0, 0);
          shadowDirty = true;
        }
      } else {
        shadowDirty = true;
        const outSheet = flipFrom === 0 ? pageA : pageB;
        const inSheet = flipTo === 0 ? pageA : pageB;
        const p = reducedMotion ? 1 : Math.min(1, Math.max(0, nowSec - flipStartSec));

        if (p < 0.4) {
          const e = smoothstep(p / 0.4);
          outSheet.group.position.set(-0.21 * e, upperSheetY + e * (lowerSheetY - upperSheetY), 0);
          outSheet.group.rotation.set(0, -0.07 * e, 0);
          inSheet.group.position.set(0.21 * e, lowerSheetY + e * (upperSheetY + 0.06 - lowerSheetY), 0);
          inSheet.group.rotation.set(0, 0.07 * e, 0);
        } else if (p < 0.72) {
          const e = smoothstep((p - 0.4) / 0.32);
          outSheet.group.position.set(-0.21 * (1 - e), lowerSheetY, 0);
          outSheet.group.rotation.set(0, -0.07 * (1 - e), 0);
          inSheet.group.position.set(0.21 * (1 - e), upperSheetY + 0.032, 0);
          inSheet.group.rotation.set(0, 0.07 * (1 - e), 0);
        } else {
          const e = smoothstep((p - 0.72) / 0.28);
          outSheet.group.position.set(0, lowerSheetY, 0);
          outSheet.group.rotation.set(0, 0, 0);
          inSheet.group.position.set(0, upperSheetY + 0.032 * (1 - e), 0);
          inSheet.group.rotation.set(0, 0, 0);
        }

        if (p >= 1) {
          flipping = false;
          activePage = flipTo;
          outSheet.group.position.set(0, lowerSheetY, 0);
          outSheet.group.rotation.set(0, 0, 0);
          inSheet.group.position.set(0, upperSheetY, 0);
          inSheet.group.rotation.set(0, 0, 0);
          inSheet.group.renderOrder = 2;
          outSheet.group.renderOrder = 1;
          pageA.face.name = activePage === 0 ? 'bio_paper' : 'bio_paper_a_face';
          pageB.face.name = activePage === 1 ? 'bio_paper' : 'bio_paper_b_face';
        }
      }

      if (reducedMotion) return;

      // Keep 3D CRT Windows XP boot loading bar smoothly animating while zoomed out
      if (
        !monitorCanvasPaused &&
        !document.hidden &&
        monitorSnapshot.powerState === 'boot-2' &&
        nowSec - lastBootRedrawSec >= perfProfile.bootRedrawIntervalSec
      ) {
        lastBootRedrawSec = nowSec;
        redrawScreen();
      }

      // Continuous coffee steam animation
      steamMat.uniforms.time.value = nowSec;

      // Damped coffee mug wobble
      const ct = nowSec - coffeeNudgeAt;
      const coffeeMoving = ct >= 0 && ct < 1;
      if (coffeeMoving) {
        coffeeGroup.rotation.z = Math.sin(ct * Math.PI * 5) * Math.exp(-5 * ct) * 0.065;
        shadowDirty = true;
      } else if (wasCoffeeMoving) {
        coffeeGroup.rotation.z = 0;
        shadowDirty = true;
      }
      wasCoffeeMoving = coffeeMoving;

      // Damped pencil wobble
      const pt = nowSec - pencilNudgeAt;
      const pencilMoving = pt >= 0 && pt < 1;
      if (pencilMoving) {
        pencilGroup.rotation.z =
          pencilBaseZ + Math.sin(pt * Math.PI * 5) * Math.exp(-4 * pt) * 0.12;
        shadowDirty = true;
      } else if (wasPencilMoving) {
        pencilGroup.rotation.z = pencilBaseZ;
        shadowDirty = true;
      }
      wasPencilMoving = pencilMoving;

      // Damped plant sway
      const plt = nowSec - plantNudgeAt;
      const plantMoving = plt >= 0 && plt < 1.2;
      if (plantMoving) {
        const env = Math.exp(-3.5 * plt);
        foliageGroup.rotation.z = Math.sin(plt * Math.PI * 4) * env * 0.08;
        foliageGroup.rotation.x = Math.sin(plt * Math.PI * 3) * env * 0.04;
        shadowDirty = true;
      } else if (wasPlantMoving) {
        foliageGroup.rotation.z = 0;
        foliageGroup.rotation.x = 0;
        shadowDirty = true;
      }
      wasPlantMoving = plantMoving;

      // Audio-synchronized 9-stroke mechanical typing animation (matched to /sounds/keyboard.mp3)
      // Keep kbGroup & kbFootprint strictly planted on the desk so shadows never clip or z-fight
      const kt = nowSec - keyboardNudgeAt;
      const typing = sampleKeyboardTyping(kt);
      if (typing.active) {
        animatedKeyMap.forEach((keyObj, keyId) => {
          const drop = typing.keyDrops[keyId] ?? 0;
          keyObj.position.y = keyObj.userData.baseY - drop;
        });
        shadowDirty = true;
        wasTypingMoving = true;
      } else if (wasTypingMoving) {
        animatedKeyMap.forEach((keyObj) => {
          if (keyObj.position.y !== keyObj.userData.baseY) {
            keyObj.position.y = keyObj.userData.baseY;
          }
        });
        shadowDirty = true;
        wasTypingMoving = false;
      }
    },
    dispose() {
      clearInterval(screenClockTimer);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
