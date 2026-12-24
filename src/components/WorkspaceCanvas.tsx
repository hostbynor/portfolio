import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  PORTFOLIO_PROFILE,
  UI_COPY,
  type Lang,
} from '../data/portfolioData';
import {
  buildWorkspaceScene,
  type InteractionKey,
  type WorkspaceSceneController,
} from '../three/buildWorkspaceScene';
import {
  createInitialMonitorSnapshot,
  type XpMonitorSnapshot,
} from '../three/retroDesktopCanvas';
import { startXpAssetPreloading } from '../utils/assetPreloader';
import { detectPerformanceProfileFromGl } from '../utils/devicePerformance';
import { createAdaptiveDprGovernor } from '../utils/fpsGovernor';
import {
  resolveEffectiveReducedMotion,
  type MotionOverride,
} from '../utils/motionPreference';
import { initSoundOnFirstGesture, playSound } from '../utils/soundEngine';
import {
  clipPolygonNearPlane,
  computeRevealState,
  computeScrollLookBlend,
  dampScrollProgress,
  easeInOutCubic,
  formatButtonClipPolygon,
  MONITOR_EXIT_THRESHOLD,
  MONITOR_SNAP_THRESHOLD,
  stepWheelScroll,
  type Vec3Tuple,
  type WorkspaceView,
} from '../utils/workspaceMath';
import { FilmGrain } from './FilmGrain';
import { GlobeIcon } from './RetroIcons';
import { preloadXpDesktopChunk, RetroDesktop, type DesktopEntryRect } from './RetroDesktop';

interface WorkspaceCanvasProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  initialMonitorOpen: boolean;
}

const OVERVIEW_TARGET = new THREE.Vector3(0.478, 0.52, -0.019);
const OVERVIEW_DIR = new THREE.Vector3(1.8, 1.4, 3.6).normalize();
const WORLD_UP = new THREE.Vector3(0, 1, 0);
const FOCUS_DURATION_MS = 1050;
const GLASS_WARP_MS = 220;
const MIN_LOADING_MS = 900;

const DISK_REST_POS = new THREE.Vector3(0.105, 0.6525, -0.22);
const DISK_LIFT_POS = new THREE.Vector3(0.105, 0.755, -0.175);
const DISK_REST_QUAT = new THREE.Quaternion().setFromEuler(
  new THREE.Euler(-Math.PI / 2, -0.27, 0, 'YXZ'),
);
const DISK_LIFT_QUAT = new THREE.Quaternion().setFromEuler(
  new THREE.Euler(-0.56, -0.18, 0, 'YXZ'),
);

function shouldSkipLoading(initialMonitorOpen: boolean, effectiveReducedMotion: boolean): boolean {
  if (typeof window === 'undefined') return initialMonitorOpen;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1' || effectiveReducedMotion || initialMonitorOpen;
}

export function WorkspaceCanvas({
  lang,
  onChangeLang,
  initialMonitorOpen,
}: WorkspaceCanvasProps) {
  const [osReducedMotion, setOsReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
      : false,
  );
  const [motionOverride, setMotionOverride] = useState<MotionOverride>('system');
  const [motionBannerDismissed, setMotionBannerDismissed] = useState(false);
  const showPerfHud =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('perf') === '1';
  const perfHudRef = useRef<HTMLDivElement | null>(null);

  const effectiveReducedMotion = resolveEffectiveReducedMotion(osReducedMotion, motionOverride);
  const skipInitialLoad = shouldSkipLoading(initialMonitorOpen, effectiveReducedMotion);

  const mainRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const langToggleRef = useRef<HTMLButtonElement | null>(null);
  const langBlueLayerRef = useRef<HTMLSpanElement | null>(null);
  const controllerRef = useRef<WorkspaceSceneController | null>(null);

  const [status, setStatus] = useState<'loading' | 'ready'>(skipInitialLoad ? 'ready' : 'loading');
  const [loadProgress, setLoadProgress] = useState<number>(skipInitialLoad ? 100 : 14);
  const [view, setView] = useState<WorkspaceView>(initialMonitorOpen ? 'monitor' : 'overview');
  const [phase, setPhase] = useState<'idle' | 'crossing' | 'leaving'>('idle');
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [isInteractiveHover, setIsInteractiveHover] = useState(false);
  const [hintReady, setHintReady] = useState(skipInitialLoad);
  const [userInteracted, setUserInteracted] = useState(false);
  const [hintIndex, setHintIndex] = useState<0 | 1>(0);
  const [hintFading, setHintFading] = useState(false);
  const [captionVisible, setCaptionVisible] = useState(false);
  const [captionTopPx, setCaptionTopPx] = useState<number | null>(null);
  const [entryRect, setEntryRect] = useState<DesktopEntryRect | null>(null);
  const [monitorSnapshot, setMonitorSnapshot] = useState<XpMonitorSnapshot>(() =>
    createInitialMonitorSnapshot(lang, 'boot-2'),
  );

  const statusRef = useRef<'loading' | 'ready'>(status);
  statusRef.current = status;
  const viewRef = useRef<WorkspaceView>(view);
  viewRef.current = view;
  const langRef = useRef<Lang>(lang);
  langRef.current = lang;
  const monitorSnapshotRef = useRef<XpMonitorSnapshot>(monitorSnapshot);
  monitorSnapshotRef.current = monitorSnapshot;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const hintReadyRef = useRef(hintReady);
  hintReadyRef.current = hintReady;
  const reducedMotionRef = useRef<boolean>(effectiveReducedMotion);
  reducedMotionRef.current = effectiveReducedMotion;

  // Shared animation refs mutated inside WebGL rAF without React re-renders
  const animStateRef = useRef({
    scrollCurrent: initialMonitorOpen ? 1 : 0,
    scrollTarget: initialMonitorOpen ? 1 : 0,
    warpActive: false,
    warpFrom: 0,
    warpTo: 1,
    warpStartMs: 0,
    revealStartMs: -1,
    revealCompleted: skipInitialLoad,
    focusActive: false,
    focusStartMs: 0,
    focusFromPos: new THREE.Vector3(),
    focusToPos: new THREE.Vector3(),
    focusFromQuat: new THREE.Quaternion(),
    focusToQuat: new THREE.Quaternion(),
    focusTargetView: 'overview' as WorkspaceView,
    diskLift: 0,
    diskTarget: 0,
    pointerNdc: new THREE.Vector2(9, 9),
    pointerMoved: false,
  });

  // External triggers exposed by the WebGL effect
  const actionsRef = useRef<{
    enterMonitor: (instant?: boolean) => void;
    exitMonitor: () => void;
    focusObject: (target: 'overview' | 'papers' | 'frame' | 'disk') => void;
    replayFromLoading: () => void;
  }>({
    enterMonitor: () => {},
    exitMonitor: () => {},
    focusObject: () => {},
    replayFromLoading: () => {},
  });

  // Track live OS prefers-reduced-motion changes & sync CSS override attribute
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setOsReducedMotion(e.matches);
    setOsReducedMotion(mq.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (osReducedMotion && motionOverride === 'full') {
      document.documentElement.dataset.motion = 'full';
    } else {
      delete document.documentElement.dataset.motion;
    }
  }, [osReducedMotion, motionOverride]);

  // Sync language into 3D paper & monitor canvas textures
  useEffect(() => {
    controllerRef.current?.setLanguage(lang);
  }, [lang]);

  // Sync live Windows XP screen state (login, desktop, open windows, notepad text, taskbar) onto the 3D CRT monitor
  useEffect(() => {
    controllerRef.current?.setMonitorSnapshot(monitorSnapshot);
  }, [monitorSnapshot]);

  // Pause 3D CRT canvas redraws while full-viewport Windows XP DOM covers the 3D monitor completely
  useEffect(() => {
    controllerRef.current?.setMonitorCanvasPaused(view === 'monitor' && phase === 'idle');
  }, [view, phase]);

  // Rotating blurred top hints while in overview (until first user interaction)
  useEffect(() => {
    if (!hintReady || userInteracted || view !== 'overview' || status !== 'ready') return;
    let fadeTimer = 0;
    const interval = window.setInterval(() => {
      setHintFading(true);
      fadeTimer = window.setTimeout(() => {
        setHintIndex((i) => (i === 0 ? 1 : 0));
        setHintFading(false);
      }, 520);
    }, 5200);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(fadeTimer);
    };
  }, [hintReady, userInteracted, view, status]);

  // Reveal floating caption slightly after camera settles on frame / disk
  useEffect(() => {
    if (view !== 'frame' && view !== 'disk') {
      setCaptionVisible(false);
      setCaptionTopPx(null);
      return;
    }
    const timer = window.setTimeout(() => setCaptionVisible(true), 520);
    return () => window.clearTimeout(timer);
  }, [view]);

  // Escape exits focused 3D object views (papers / frame / disk)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      setUserInteracted(true);
      if (e.key !== 'Escape') return;
      if (viewRef.current === 'papers' || viewRef.current === 'frame' || viewRef.current === 'disk') {
        playSound('disk');
        actionsRef.current.focusObject('overview');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Main Three.js WebGL initialization (runs once on mount)
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    initSoundOnFirstGesture();
    const autoStart = shouldSkipLoading(initialMonitorOpen, reducedMotionRef.current);

    // Create WebGLRenderer with safe fallback options so GPU/driver quirks never crash to a blank screen
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        stencil: false,
        powerPreference: 'high-performance',
      });
    } catch {
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: true,
          powerPreference: 'default',
        });
      } catch {
        renderer = null;
      }
    }

    const perfProfile = detectPerformanceProfileFromGl(renderer?.getContext());
    const isSoftwareGl = perfProfile.isSoftwareGl;
    const kickXpPreload = (): Promise<void> => {
      preloadXpDesktopChunk();
      return startXpAssetPreloading({
        tier1Concurrency: perfProfile.tier1PreloadConcurrency,
        tier2Concurrency: perfProfile.tier2PreloadConcurrency,
        tier2ChunkSize: perfProfile.tier2PreloadChunkSize,
      });
    };

    // Graceful 2D Windows XP fallback when WebGL2 is unavailable (e.g. Vulkan ANGLE driver mismatch)
    if (!renderer) {
      setWebglUnavailable(true);
      kickXpPreload();
      statusRef.current = 'ready';
      viewRef.current = 'monitor';
      phaseRef.current = 'idle';
      setStatus('ready');
      setLoadProgress(100);
      setEntryRect({ x: 0, y: 0, scaleX: 1, scaleY: 1 });
      setView('monitor');
      setPhase('idle');
      return;
    }

    if (autoStart || initialMonitorOpen) {
      kickXpPreload();
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    // Static scene optimization: only re-render the shadow map when a shadow-casting object moves
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.setPixelRatio(perfProfile.pixelRatio);
    renderer.setSize(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight);
    host.appendChild(renderer.domElement);

    const dprGovernor = createAdaptiveDprGovernor({
      initialPixelRatio: perfProfile.pixelRatio,
      minPixelRatio: perfProfile.isLowEnd ? 0.85 : 1,
      windowFrames: 45,
      slowFrameThresholdMs: 26,
      cooldownMs: 2500,
    });

    const scene = new THREE.Scene();

    let disposed = false;
    let assetLoaded = false;
    let revealCompletedAtMs = autoStart ? performance.now() : Infinity;
    let requestImmediateDraw = () => {};
    let wakeRenderLoop = () => {};

    const controller = buildWorkspaceScene(
      scene,
      renderer,
      langRef.current,
      perfProfile,
      () => {
        assetLoaded = true;
        requestImmediateDraw();
      },
    );
    controllerRef.current = controller;
    controller.setMonitorCanvasPaused(initialMonitorOpen);
    controller.setMonitorSnapshot(monitorSnapshotRef.current);

    const camera = new THREE.PerspectiveCamera(
      34,
      (host.clientWidth || window.innerWidth) / Math.max(1, host.clientHeight || window.innerHeight),
      0.01,
      30,
    );

    // Pre-allocated scratch vectors/matrices (zero allocations inside render loop)
    const tmpOverviewPos = new THREE.Vector3();
    const tmpStagingPos = new THREE.Vector3();
    const tmpMonitorPos = new THREE.Vector3();
    const tmpMonitorLook = new THREE.Vector3();
    const tmpScreenNormal = new THREE.Vector3();
    const tmpScreenUp = new THREE.Vector3(0, 1, 0);
    const tmpScreenQuat = new THREE.Quaternion();
    const tmpLookTarget = new THREE.Vector3();
    const tmpCamPos = new THREE.Vector3();
    const tmpMat4 = new THREE.Matrix4();
    const tmpQuat = new THREE.Quaternion();
    const tmpBox = new THREE.Box3();
    const tmpSize = new THREE.Vector3();
    const tmpCenter = new THREE.Vector3();
    const tmpVecA = new THREE.Vector3();
    const tmpVecB = new THREE.Vector3();
    const tmpUpVec = new THREE.Vector3();
    const scrollCurve = new THREE.CatmullRomCurve3(
      [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()],
      false,
      'centripetal',
    );
    const raycaster = new THREE.Raycaster();

    const screenMesh = controller.root.getObjectByName('screen_glass') as THREE.Mesh | undefined;
    const papersObj = controller.root.getObjectByName('paperwork') as THREE.Object3D | undefined;
    const frameObj = controller.root.getObjectByName('photo_frame') as THREE.Object3D | undefined;
    const diskObj = controller.root.getObjectByName('ideas_disk') as THREE.Object3D | undefined;

    controller.root.updateMatrixWorld(true);

    // Pre-computed unit circle samples for projecting the 3D cream floor disc into exact button-local clip-path
    const FLOOR_RING_SAMPLES = 28;
    const FLOOR_BASE_RADIUS = 1.42;
    const floorCos = new Float32Array(FLOOR_RING_SAMPLES);
    const floorSin = new Float32Array(FLOOR_RING_SAMPLES);
    for (let i = 0; i < FLOOR_RING_SAMPLES; i++) {
      const theta = (i / FLOOR_RING_SAMPLES) * Math.PI * 2;
      floorCos[i] = Math.cos(theta);
      floorSin[i] = Math.sin(theta);
    }
    const floorViewPts: Vec3Tuple[] = Array.from({ length: FLOOR_RING_SAMPLES }, () => ({
      x: 0,
      y: 0,
      z: 0,
    }));
    const screenPts: Array<{ x: number; y: number }> = new Array(FLOOR_RING_SAMPLES);
    const tmpFloorVec = new THREE.Vector3();
    let cachedHostRect: DOMRect | null = null;
    let cachedBtnRect: DOMRect | null = null;
    let cachedBtnEl: HTMLButtonElement | null = null;
    let lastClipRadius = -1;
    let lastClipCamElements: Float32Array | null = null;
    let lastClipStr = '';

    const setBlueClip = (blueLayer: HTMLSpanElement, next: string) => {
      if (next !== lastClipStr) {
        lastClipStr = next;
        blueLayer.style.clipPath = next;
      }
    };

    const invalidateLangToggleRects = () => {
      cachedHostRect = null;
      cachedBtnRect = null;
      lastClipRadius = -1;
      lastClipStr = '';
    };

    const updateLangToggleClip = (force = false) => {
      const btn = langToggleRef.current;
      const blueLayer = langBlueLayerRef.current;
      if (!btn || !blueLayer) return;

      if (btn !== cachedBtnEl) {
        cachedBtnEl = btn;
        cachedBtnRect = null;
        lastClipRadius = -1;
        lastClipStr = '';
      }

      const radius = FLOOR_BASE_RADIUS * controller.floorDisc.scale.x;
      if (radius < 0.02) {
        if (lastClipRadius !== 0 || force) {
          lastClipRadius = 0;
          setBlueClip(blueLayer, 'inset(100%)');
        }
        return;
      }

      camera.updateMatrixWorld();
      const viewMatrix = camera.matrixWorldInverse;
      const elems = viewMatrix.elements;

      // Skip redundant projection & DOM writes when camera matrix, floor disc radius, and rects are unchanged
      if (!force && cachedHostRect && cachedBtnRect && lastClipCamElements && Math.abs(radius - lastClipRadius) < 1e-4) {
        let same = true;
        for (let i = 0; i < 16; i++) {
          if (Math.abs(elems[i] - lastClipCamElements[i]) > 1e-5) {
            same = false;
            break;
          }
        }
        if (same) return;
      }

      if (!cachedHostRect || force) {
        cachedHostRect = renderer.domElement.getBoundingClientRect();
      }
      if (!cachedBtnRect || force) {
        cachedBtnRect = btn.getBoundingClientRect();
      }
      if (!lastClipCamElements) {
        lastClipCamElements = new Float32Array(16);
      }
      lastClipCamElements.set(elems);
      lastClipRadius = radius;

      const projMatrix = camera.projectionMatrix;
      const cx = controller.floorDisc.position.x;
      const cy = controller.floorDisc.position.y;
      const cz = controller.floorDisc.position.z;

      for (let i = 0; i < FLOOR_RING_SAMPLES; i++) {
        tmpFloorVec
          .set(cx + floorCos[i] * radius, cy, cz + floorSin[i] * radius)
          .applyMatrix4(viewMatrix);
        floorViewPts[i].x = tmpFloorVec.x;
        floorViewPts[i].y = tmpFloorVec.y;
        floorViewPts[i].z = tmpFloorVec.z;
      }

      const clipped = clipPolygonNearPlane(floorViewPts, Math.max(0.05, camera.near));
      if (clipped.length < 3) {
        setBlueClip(blueLayer, 'inset(100%)');
        return;
      }

      const hostRect = cachedHostRect;
      const btnRect = cachedBtnRect;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      const count = clipped.length;
      screenPts.length = count;
      for (let i = 0; i < count; i++) {
        tmpFloorVec.set(clipped[i].x, clipped[i].y, clipped[i].z).applyMatrix4(projMatrix);
        const sx = hostRect.left + (tmpFloorVec.x * 0.5 + 0.5) * hostRect.width;
        const sy = hostRect.top + (1 - (tmpFloorVec.y * 0.5 + 0.5)) * hostRect.height;
        if (sx < minX) minX = sx;
        if (sx > maxX) maxX = sx;
        if (sy < minY) minY = sy;
        if (sy > maxY) maxY = sy;
        screenPts[i] = { x: sx, y: sy };
      }

      if (
        maxX < btnRect.left ||
        minX > btnRect.right ||
        maxY < btnRect.top ||
        minY > btnRect.bottom
      ) {
        setBlueClip(blueLayer, 'inset(100%)');
        return;
      }

      setBlueClip(blueLayer, formatButtonClipPolygon(screenPts, btnRect));
    };

    const computeOverviewDistance = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = Math.max(1, host.clientHeight || window.innerHeight);
      const aspect = w / h;
      if (aspect < 0.85) {
        return Math.max(3.6, 2.72 / Math.max(0.45, aspect));
      }
      return Math.max(3.15, 2.6 / aspect);
    };

    // Exact jonatanrobin.com CatmullRom scroll curve: [overviewPos, monitorCenter + normal * 2.8*fitDist, monitorCenter + normal * fitDist]
    const updateCurvePoints = () => {
      const dist = computeOverviewDistance();
      tmpOverviewPos.copy(OVERVIEW_TARGET).addScaledVector(OVERVIEW_DIR, dist);

      if (screenMesh) {
        screenMesh.updateWorldMatrix(true, false);
        tmpBox.setFromObject(screenMesh);
        tmpBox.getCenter(tmpMonitorLook);
        screenMesh.getWorldQuaternion(tmpScreenQuat);
        tmpScreenNormal.set(0, 0, 1).applyQuaternion(tmpScreenQuat).normalize();
        tmpScreenUp.set(0, 1, 0).applyQuaternion(tmpScreenQuat).normalize();

        // Exact screen fit distance matching jonatanrobin.com (0.94 margin)
        const geoBox = screenMesh.geometry.boundingBox;
        const screenW = geoBox ? geoBox.max.x - geoBox.min.x : 0.248;
        const screenH = geoBox ? geoBox.max.y - geoBox.min.y : 0.204;
        const halfFovRad = THREE.MathUtils.degToRad(camera.fov * 0.5);
        const aspect = Math.max(0.45, camera.aspect || 1.6);
        const fitDist =
          (Math.min(screenH, screenW / aspect) / (2 * Math.tan(halfFovRad))) * 0.94;

        tmpMonitorPos.copy(tmpMonitorLook).addScaledVector(tmpScreenNormal, fitDist);
        tmpStagingPos.copy(tmpMonitorLook).addScaledVector(tmpScreenNormal, fitDist * 2.8);
      } else {
        tmpMonitorLook.set(0.68, 0.96, -0.11);
        tmpMonitorPos.set(0.76, 0.96, 0.25);
        tmpStagingPos.set(0.92, 0.96, 0.95);
        tmpScreenUp.set(0, 1, 0);
      }

      scrollCurve.points[0].copy(tmpOverviewPos);
      scrollCurve.points[1].copy(tmpStagingPos);
      scrollCurve.points[2].copy(tmpMonitorPos);
    };

    updateCurvePoints();

    const computeProjectedBottomY = (obj: THREE.Object3D | undefined): number | null => {
      if (!obj) return null;
      const h = host.clientHeight || window.innerHeight;
      obj.updateWorldMatrix(true, false);
      tmpBox.setFromObject(obj);
      const pts: Array<[number, number, number]> = [
        [tmpBox.min.x, tmpBox.min.y, tmpBox.min.z],
        [tmpBox.min.x, tmpBox.min.y, tmpBox.max.z],
        [tmpBox.min.x, tmpBox.max.y, tmpBox.min.z],
        [tmpBox.min.x, tmpBox.max.y, tmpBox.max.z],
        [tmpBox.max.x, tmpBox.min.y, tmpBox.min.z],
        [tmpBox.max.x, tmpBox.min.y, tmpBox.max.z],
        [tmpBox.max.x, tmpBox.max.y, tmpBox.min.z],
        [tmpBox.max.x, tmpBox.max.y, tmpBox.max.z],
      ];
      let maxScreenY = 0;
      for (const [cx, cy, cz] of pts) {
        tmpVecB.set(cx, cy, cz).project(camera);
        const sy = (1 - tmpVecB.y) * 0.5 * h;
        if (sy > maxScreenY) maxScreenY = sy;
      }
      return Math.min(Math.round(maxScreenY) + 14, h - 165);
    };

    const computeProjectedScreenEntry = (): DesktopEntryRect => {
      if (!screenMesh) return { x: 0, y: 0, scaleX: 0.94, scaleY: 0.94 };
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      screenMesh.updateWorldMatrix(true, false);
      tmpBox.setFromObject(screenMesh);
      const pts: Array<[number, number, number]> = [
        [tmpBox.min.x, tmpBox.min.y, tmpBox.min.z],
        [tmpBox.min.x, tmpBox.min.y, tmpBox.max.z],
        [tmpBox.min.x, tmpBox.max.y, tmpBox.min.z],
        [tmpBox.min.x, tmpBox.max.y, tmpBox.max.z],
        [tmpBox.max.x, tmpBox.min.y, tmpBox.min.z],
        [tmpBox.max.x, tmpBox.min.y, tmpBox.max.z],
        [tmpBox.max.x, tmpBox.max.y, tmpBox.min.z],
        [tmpBox.max.x, tmpBox.max.y, tmpBox.max.z],
      ];
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;

      for (const [cx, cy, cz] of pts) {
        tmpVecB.set(cx, cy, cz).project(camera);
        if (tmpVecB.x < minX) minX = tmpVecB.x;
        if (tmpVecB.x > maxX) maxX = tmpVecB.x;
        if (tmpVecB.y < minY) minY = tmpVecB.y;
        if (tmpVecB.y > maxY) maxY = tmpVecB.y;
      }

      const rectW = Math.max(0.25, Math.min(1, (maxX - minX) * 0.5));
      const rectH = Math.max(0.25, Math.min(1, (maxY - minY) * 0.5));
      const centerX = ((minX + maxX) * 0.5) * (w * 0.5);
      const centerY = -((minY + maxY) * 0.5) * (h * 0.5);
      return {
        x: Math.round(centerX * 0.45),
        y: Math.round(centerY * 0.45),
        scaleX: Number(Math.max(0.45, Math.min(0.98, rectW)).toFixed(3)),
        scaleY: Number(Math.max(0.45, Math.min(0.98, rectH)).toFixed(3)),
      };
    };

    let lastScrollAttr = '';
    let lastHeaderOpacity = '';

    const applyCameraAtScroll = (progress: number) => {
      const sc = Math.max(0, Math.min(1, progress));
      scrollCurve.getPoint(sc, tmpCamPos);
      const blend = computeScrollLookBlend(sc);
      tmpLookTarget.lerpVectors(OVERVIEW_TARGET, tmpMonitorLook, blend.targetLerp);
      tmpUpVec.lerpVectors(WORLD_UP, tmpScreenUp, blend.upLerp).normalize();
      camera.up.copy(tmpUpVec);
      camera.position.copy(tmpCamPos);
      camera.lookAt(tmpLookTarget);

      controller.setScrollLighting(blend.lampBeamFactor, blend.screenGlowIntensity);

      if (mainRef.current) {
        const scrollStr = sc.toFixed(2);
        if (scrollStr !== lastScrollAttr) {
          lastScrollAttr = scrollStr;
          mainRef.current.dataset.scroll = scrollStr;
        }
      }
      if (headerRef.current) {
        const fade = sc <= 0.22 ? 1 : Math.max(0, 1 - (sc - 0.22) / 0.34);
        const opacityStr = fade.toFixed(3);
        if (opacityStr !== lastHeaderOpacity) {
          lastHeaderOpacity = opacityStr;
          headerRef.current.style.opacity = opacityStr;
        }
      }
    };

    let phaseTimer = 0;

    const triggerEnterMonitor = (instant = false) => {
      if (viewRef.current === 'monitor' && phaseRef.current === 'idle') return;
      kickXpPreload();
      window.clearTimeout(phaseTimer);
      const s = animStateRef.current;
      s.scrollTarget = 1;
      s.focusActive = false;

      if (instant || reducedMotionRef.current) {
        s.warpActive = false;
        s.scrollCurrent = 1;
        applyCameraAtScroll(1);
        controller.setMonitorCanvasPaused(true);
        setEntryRect({ x: 0, y: 0, scaleX: 1, scaleY: 1 });
        viewRef.current = 'monitor';
        phaseRef.current = 'idle';
        setView('monitor');
        setPhase('idle');
        return;
      }

      // Run exact 220ms glass-warp rush along the final curve segment (from current -> 1.0)
      s.warpActive = true;
      s.warpFrom = s.scrollCurrent;
      s.warpTo = 1;
      s.warpStartMs = performance.now();

      setEntryRect(computeProjectedScreenEntry());
      viewRef.current = 'monitor';
      phaseRef.current = 'crossing';
      setPhase('crossing');
      setView('monitor');

      phaseTimer = window.setTimeout(() => {
        s.warpActive = false;
        s.scrollCurrent = 1;
        phaseRef.current = 'idle';
        controller.setMonitorCanvasPaused(true);
        setPhase('idle');
      }, GLASS_WARP_MS);
    };

    const triggerExitMonitor = () => {
      if (viewRef.current !== 'monitor' || phaseRef.current === 'leaving') return;
      window.clearTimeout(phaseTimer);
      playSound('exitMonitor');
      // Flush any deferred Windows XP screen updates to the 3D CRT texture before rendering zoom-out warp
      controller.setMonitorCanvasPaused(false);
      const s = animStateRef.current;

      if (reducedMotionRef.current) {
        s.warpActive = false;
        s.scrollCurrent = 0;
        s.scrollTarget = 0;
        viewRef.current = 'overview';
        phaseRef.current = 'idle';
        setView('overview');
        setPhase('idle');
        applyCameraAtScroll(0);
        requestImmediateDraw();
        wakeRenderLoop();
        return;
      }

      // Exact 220ms reverse glass-warp (1.0 -> 0.88) followed by smooth glide back to 0.0
      s.warpActive = true;
      s.warpFrom = 1;
      s.warpTo = MONITOR_EXIT_THRESHOLD;
      s.warpStartMs = performance.now();
      phaseRef.current = 'leaving';
      setPhase('leaving');
      applyCameraAtScroll(1);
      requestImmediateDraw();
      wakeRenderLoop();

      phaseTimer = window.setTimeout(() => {
        s.warpActive = false;
        s.scrollCurrent = MONITOR_EXIT_THRESHOLD;
        s.scrollTarget = 0;
        viewRef.current = 'overview';
        phaseRef.current = 'idle';
        setView('overview');
        setPhase('idle');
        applyCameraAtScroll(MONITOR_EXIT_THRESHOLD);
        requestImmediateDraw();
      }, GLASS_WARP_MS);
    };

    const computeFocusCamera = (
      target: 'overview' | 'papers' | 'frame' | 'disk',
      outPos: THREE.Vector3,
      outQuat: THREE.Quaternion,
    ) => {
      updateCurvePoints();
      const aspect = camera.aspect || 1.6;
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const tanHalfV = Math.tan(vFovRad / 2);

      if (target === 'overview') {
        outPos.copy(tmpOverviewPos);
        tmpMat4.lookAt(outPos, OVERVIEW_TARGET, WORLD_UP);
        outQuat.setFromRotationMatrix(tmpMat4);
        return;
      }

      if (target === 'papers' && papersObj) {
        papersObj.updateWorldMatrix(true, false);
        tmpBox.setFromObject(papersObj);
        tmpBox.getCenter(tmpCenter);
        tmpBox.getSize(tmpSize);
        const hNeed = (0.35 / 2) / tanHalfV;
        const wNeed = (0.28 / 2) / (tanHalfV * Math.max(0.55, aspect));
        const d = Math.max(hNeed, wNeed) * 1.18;
        outPos.set(tmpCenter.x + 0.012, tmpCenter.y + d, tmpCenter.z + 0.045);
        tmpMat4.lookAt(outPos, tmpCenter, tmpVecA.set(0.06, 0, -1).normalize());
        outQuat.setFromRotationMatrix(tmpMat4);
        return;
      }

      if (target === 'frame' && frameObj) {
        frameObj.updateWorldMatrix(true, false);
        tmpBox.setFromObject(frameObj);
        tmpBox.getCenter(tmpCenter);
        frameObj.getWorldQuaternion(tmpQuat);
        tmpVecA.set(0, 0, 1).applyQuaternion(tmpQuat).normalize();
        const dist = aspect < 0.85 ? 0.52 : 0.42;
        outPos.copy(tmpCenter).addScaledVector(tmpVecA, dist);
        outPos.y -= 0.01;
        tmpVecB.copy(tmpCenter);
        tmpVecB.y -= 0.015;
        tmpMat4.lookAt(outPos, tmpVecB, WORLD_UP);
        outQuat.setFromRotationMatrix(tmpMat4);
        return;
      }

      if (target === 'disk' && diskObj) {
        tmpCenter.copy(DISK_LIFT_POS);
        tmpVecA.set(0, 0, 1).applyQuaternion(DISK_LIFT_QUAT).normalize();
        const dist = aspect < 0.85 ? 0.34 : 0.27;
        outPos.copy(tmpCenter).addScaledVector(tmpVecA, dist);
        tmpVecB.copy(tmpCenter);
        tmpVecB.y -= 0.012;
        tmpMat4.lookAt(outPos, tmpVecB, WORLD_UP);
        outQuat.setFromRotationMatrix(tmpMat4);
      }
    };

    const triggerFocusObject = (target: 'overview' | 'papers' | 'frame' | 'disk') => {
      const s = animStateRef.current;
      s.warpActive = false;
      camera.up.copy(WORLD_UP);
      s.focusFromPos.copy(camera.position);
      s.focusFromQuat.copy(camera.quaternion);
      computeFocusCamera(target, s.focusToPos, s.focusToQuat);
      s.focusTargetView = target;
      s.focusStartMs = performance.now();
      s.focusActive = true;
      s.diskTarget = target === 'disk' ? 1 : 0;
      if (target === 'overview') {
        s.scrollTarget = 0;
        s.scrollCurrent = 0;
        controller.setScrollLighting(1, 0.45);
        if (mainRef.current) mainRef.current.dataset.scroll = '0.00';
      }
      if (headerRef.current) {
        headerRef.current.style.opacity = '1';
      }
      viewRef.current = target;
      setView(target);
    };

    let loadProgressTimer = 0;
    let loadFinishTimer = 0;
    let rafId = 0;
    let timeoutId = 0;
    let lastTickMs = performance.now();

    const startLoadingSequence = () => {
      window.clearTimeout(loadProgressTimer);
      window.clearTimeout(loadFinishTimer);
      const loadStartMs = performance.now();
      let fontsReady = false;
      let xpTier1Ready = false;
      const fontsPromise = document.fonts?.ready ?? Promise.resolve();
      fontsPromise.then(() => {
        fontsReady = true;
      });
      // Preload Windows XP Tier-1 assets + fonts + XpDesktop chunk during Loading screen
      kickXpPreload().then(() => {
        xpTier1Ready = true;
      });

      const pollLoad = () => {
        if (disposed) return;
        const elapsed = performance.now() - loadStartMs;
        const timeRatio = Math.min(1, elapsed / MIN_LOADING_MS);
        const assetWeight =
          (fontsReady ? 0.3 : 0.08) +
          (assetLoaded ? 0.35 : 0.1) +
          (xpTier1Ready ? 0.35 : 0.08);
        const pct = Math.min(
          98,
          Math.max(14, Math.round((timeRatio * 0.65 + assetWeight * 0.35) * 100)),
        );
        setLoadProgress(pct);

        const readyToLaunch =
          (elapsed >= MIN_LOADING_MS && fontsReady && assetLoaded && xpTier1Ready) ||
          elapsed >= 1800;

        if (readyToLaunch) {
          setLoadProgress(100);
          loadFinishTimer = window.setTimeout(() => {
            if (disposed) return;
            window.clearTimeout(timeoutId);
            timeoutId = 0;
            statusRef.current = 'ready';
            setStatus('ready');
            animStateRef.current.revealStartMs = performance.now();
            lastTickMs = performance.now();
            dprGovernor.reset();
            wakeRenderLoop();
          }, 90);
        } else {
          loadProgressTimer = window.setTimeout(pollLoad, 50);
        }
      };
      loadProgressTimer = window.setTimeout(pollLoad, 50);
    };

    const replayFromLoading = () => {
      if (disposed) return;
      window.clearTimeout(phaseTimer);
      window.clearTimeout(loadProgressTimer);
      window.clearTimeout(loadFinishTimer);
      window.clearTimeout(timeoutId);
      timeoutId = 0;

      const s = animStateRef.current;
      s.warpActive = false;
      s.focusActive = false;
      s.scrollCurrent = 0;
      s.scrollTarget = 0;
      s.diskLift = 0;
      s.diskTarget = 0;
      if (diskObj) {
        diskObj.position.copy(DISK_REST_POS);
        diskObj.quaternion.copy(DISK_REST_QUAT);
      }

      viewRef.current = 'overview';
      phaseRef.current = 'idle';
      setView('overview');
      setPhase('idle');
      setHintReady(false);
      hintReadyRef.current = false;
      if (headerRef.current) headerRef.current.style.opacity = '1';
      if (mainRef.current) mainRef.current.dataset.scroll = '0.00';

      statusRef.current = 'loading';
      setStatus('loading');
      setLoadProgress(14);

      controller.setReveal(0, 0.001);
      camera.up.copy(WORLD_UP);
      camera.position
        .copy(OVERVIEW_TARGET)
        .addScaledVector(OVERVIEW_DIR, computeOverviewDistance() * 1.9);
      camera.lookAt(OVERVIEW_TARGET);
      s.revealCompleted = false;
      s.revealStartMs = -1;
      revealCompletedAtMs = Infinity;
      dprGovernor.reset();
      lastTickMs = performance.now();
      renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      updateLangToggleClip(true);
      startLoadingSequence();
    };

    actionsRef.current = {
      enterMonitor: triggerEnterMonitor,
      exitMonitor: triggerExitMonitor,
      focusObject: triggerFocusObject,
      replayFromLoading,
    };

    // Initial reveal positioning
    if (autoStart) {
      controller.setReveal(1, 1);
      animStateRef.current.revealCompleted = true;
      if (initialMonitorOpen) {
        applyCameraAtScroll(1);
      } else {
        applyCameraAtScroll(0);
      }
    } else {
      controller.setReveal(0, 0.001);
      camera.up.copy(WORLD_UP);
      camera.position
        .copy(OVERVIEW_TARGET)
        .addScaledVector(OVERVIEW_DIR, computeOverviewDistance() * 1.9);
      camera.lookAt(OVERVIEW_TARGET);
      startLoadingSequence();
    }

    // Coalesced resize listener (at most 1 WebGL resize/render per animation frame)
    let resizeRafId = 0;
    const performResize = () => {
      resizeRafId = 0;
      if (disposed) return;
      const w = host.clientWidth || window.innerWidth;
      const h = Math.max(1, host.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateCurvePoints();
      if (viewRef.current === 'papers' || viewRef.current === 'frame' || viewRef.current === 'disk') {
        computeFocusCamera(
          viewRef.current,
          animStateRef.current.focusToPos,
          animStateRef.current.focusToQuat,
        );
        if (!animStateRef.current.focusActive) {
          camera.position.copy(animStateRef.current.focusToPos);
          camera.quaternion.copy(animStateRef.current.focusToQuat);
          if (viewRef.current === 'frame') {
            setCaptionTopPx(computeProjectedBottomY(frameObj));
          } else if (viewRef.current === 'disk') {
            setCaptionTopPx(computeProjectedBottomY(diskObj));
          }
        }
      } else if (viewRef.current === 'overview' && animStateRef.current.revealCompleted) {
        applyCameraAtScroll(animStateRef.current.scrollCurrent);
      }
      invalidateLangToggleRects();
      dprGovernor.reset();
      if (viewRef.current !== 'monitor') {
        renderer.render(scene, camera);
        updateLangToggleClip(true);
      }
    };
    const handleResize = () => {
      if (!resizeRafId) {
        resizeRafId = requestAnimationFrame(performResize);
      }
    };
    window.addEventListener('resize', handleResize, { passive: true });

    // Wheel scroll choreography on 3D workspace
    const handleWheel = (e: WheelEvent) => {
      if (statusRef.current !== 'ready' || viewRef.current === 'monitor' || phaseRef.current !== 'idle') return;
      if (!animStateRef.current.revealCompleted) return;
      e.preventDefault();
      setUserInteracted(true);
      const res = stepWheelScroll(
        animStateRef.current.scrollTarget,
        e.deltaY,
        e.deltaMode,
        viewRef.current,
      );
      if (res.shouldExitFocusView) {
        playSound('disk');
        triggerFocusObject('overview');
        return;
      }
      if (res.nextTarget !== animStateRef.current.scrollTarget) {
        const wasBelow = animStateRef.current.scrollTarget < 1;
        animStateRef.current.scrollTarget = res.nextTarget;
        if (wasBelow && res.nextTarget >= 1) {
          playSound('pc');
        }
      }
    };
    host.addEventListener('wheel', handleWheel, { passive: false });

    // Touch swipe up/down for mobile monitor dive
    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) touchStartY = e.touches[0].clientY;
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (statusRef.current !== 'ready' || viewRef.current === 'monitor' || e.touches.length !== 1) return;
      if (!animStateRef.current.revealCompleted) return;
      const dy = touchStartY - e.touches[0].clientY;
      touchStartY = e.touches[0].clientY;
      if (Math.abs(dy) < 2) return;
      setUserInteracted(true);
      const res = stepWheelScroll(animStateRef.current.scrollTarget, dy * 3.2, 0, viewRef.current);
      if (res.shouldExitFocusView) {
        playSound('disk');
        triggerFocusObject('overview');
        return;
      }
      const wasBelow = animStateRef.current.scrollTarget < 1;
      animStateRef.current.scrollTarget = res.nextTarget;
      if (wasBelow && res.nextTarget >= 1) {
        playSound('pc');
      }
    };
    host.addEventListener('touchstart', handleTouchStart, { passive: true });
    host.addEventListener('touchmove', handleTouchMove, { passive: true });

    // Pointer hover & click raycasting (coalesced to at most 1 raycast per animation frame, reusing cached rect to avoid forced layout reflow)
    const updateNdc = (clientX: number, clientY: number) => {
      const rect = cachedHostRect ?? (cachedHostRect = renderer.domElement.getBoundingClientRect());
      animStateRef.current.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      animStateRef.current.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      animStateRef.current.pointerMoved = true;
    };

    let lastHoveredPaper = false;
    let lastInteractiveHover = false;
    let hoverRafId = 0;
    let pendingHoverX = 0;
    let pendingHoverY = 0;

    const commitInteractiveHover = (next: boolean) => {
      if (next !== lastInteractiveHover) {
        lastInteractiveHover = next;
        setIsInteractiveHover(next);
      }
    };

    const runHoverRaycast = () => {
      hoverRafId = 0;
      if (disposed || statusRef.current !== 'ready' || viewRef.current === 'monitor') return;
      const s = animStateRef.current;
      if (!s.revealCompleted || s.focusActive || s.warpActive) return;

      updateNdc(pendingHoverX, pendingHoverY);
      raycaster.setFromCamera(s.pointerNdc, camera);
      const hits = raycaster.intersectObjects(controller.interactables, false);
      const hit = hits[0];
      const key = hit?.object.userData.interaction as InteractionKey | undefined;

      if (viewRef.current === 'papers') {
        const isPaperLink = key === 'papers' && hit.uv ? controller.paperLink(hit.uv) !== null : false;
        commitInteractiveHover(isPaperLink || key === 'papers' || key === 'pencil');
        if (lastHoveredPaper) {
          controller.hoverPaper(false);
          lastHoveredPaper = false;
        }
        return;
      }

      if (viewRef.current === 'overview') {
        const hoverPaper = key === 'papers';
        if (hoverPaper !== lastHoveredPaper) {
          controller.hoverPaper(hoverPaper);
          lastHoveredPaper = hoverPaper;
        }
        commitInteractiveHover(Boolean(key));
      } else {
        commitInteractiveHover(key === 'frame' || key === 'disk');
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (statusRef.current !== 'ready' || viewRef.current === 'monitor') return;
      pendingHoverX = e.clientX;
      pendingHoverY = e.clientY;
      if (!hoverRafId) {
        hoverRafId = requestAnimationFrame(runHoverRaycast);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (statusRef.current !== 'ready' || viewRef.current === 'monitor' || e.button !== 0) return;
      setUserInteracted(true);
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(animStateRef.current.pointerNdc, camera);
      const hits = raycaster.intersectObjects(controller.interactables, false);
      const hit = hits[0];
      const key = hit?.object.userData.interaction as InteractionKey | undefined;
      const nowSec = performance.now() / 1000;

      if (viewRef.current === 'papers') {
        if (key === 'pencil') {
          playSound('pencil');
          controller.nudgePencil(nowSec);
          return;
        }
        if (key === 'papers') {
          const link = hit.uv ? controller.paperLink(hit.uv) : null;
          if (link === 'next') {
            playSound('page2');
            controller.flipPaper(1);
          } else if (link === 'prev') {
            playSound('page1');
            controller.flipPaper(0);
          } else {
            const nextP: 0 | 1 = controller.getActivePage() === 0 ? 1 : 0;
            playSound(nextP === 1 ? 'page2' : 'page1');
            controller.flipPaper(nextP);
          }
        } else {
          playSound('disk');
          triggerFocusObject('overview');
        }
        return;
      }

      if (viewRef.current === 'frame' || viewRef.current === 'disk') {
        if (key === 'frame' && viewRef.current === 'frame') {
          playSound('miau');
          return;
        }
        if (key === 'disk' && viewRef.current === 'disk') {
          playSound('lechuck');
          return;
        }
        playSound('disk');
        triggerFocusObject('overview');
        return;
      }

      if (!key) return;

      switch (key) {
        case 'monitor':
          kickXpPreload();
          playSound('pc');
          animStateRef.current.scrollTarget = 1;
          break;
        case 'papers':
          playSound('paper');
          controller.hoverPaper(false);
          lastHoveredPaper = false;
          triggerFocusObject('papers');
          break;
        case 'frame':
          playSound('miau');
          triggerFocusObject('frame');
          break;
        case 'disk':
          playSound('disk');
          window.setTimeout(() => playSound('lechuck'), 120);
          triggerFocusObject('disk');
          break;
        case 'lamp': {
          const lit = controller.toggleLamp();
          playSound(lit ? 'on' : 'off');
          break;
        }
        case 'coffee':
          playSound('coffee');
          controller.nudgeCoffee(nowSec);
          break;
        case 'pencil':
          playSound('pencil');
          controller.nudgePencil(nowSec);
          break;
        case 'plant':
          playSound('plant');
          controller.nudgePlant(nowSec);
          break;
        case 'keyboard':
          playSound('keyboard', () => {
            controller.nudgeKeyboard(performance.now() / 1000);
          });
          break;
        case 'mouse':
          playSound('mouse');
          break;
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    // Software-WebGL-friendly frame pacing (WebGL2 fenceSync + pause on SwiftShader)
    const rawGl = renderer.getContext();
    const isWebGL2 =
      typeof WebGL2RenderingContext !== 'undefined' && rawGl instanceof WebGL2RenderingContext;
    let perfGpuLabel = '';
    if (showPerfHud) {
      try {
        const dbg = rawGl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          perfGpuLabel = String(rawGl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
            .replace(/^ANGLE\s*\(/i, '')
            .replace(/\)$/, '')
            .slice(0, 42);
        }
      } catch {
        perfGpuLabel = '';
      }
    }
    let perfFrames = 0;
    let perfDtSum = 0;
    let perfLastSampleMs = performance.now();

    const afterDraw = (next: () => void, didRender: boolean) => {
      if (disposed || document.hidden) return;
      // Completely suspend WebGL scheduling while full-screen Windows XP covers the 3D scene
      if (!didRender && viewRef.current === 'monitor' && phaseRef.current === 'idle') {
        rafId = 0;
        timeoutId = 0;
        return;
      }
      if (!didRender) {
        timeoutId = window.setTimeout(() => {
          timeoutId = 0;
          if (!disposed && !document.hidden) rafId = requestAnimationFrame(next);
        }, 100);
        return;
      }
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(next);
        return;
      }
      const gl2 = isWebGL2 ? (rawGl as WebGL2RenderingContext) : null;
      const sync = gl2 ? gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (sync && gl2) {
        gl2.flush();
        let polls = 0;
        const poll = () => {
          if (disposed) {
            gl2.deleteSync(sync);
            return;
          }
          polls += 1;
          const st = gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
          if (st === gl2.UNSIGNALED && polls < 8) {
            timeoutId = window.setTimeout(poll, 16);
          } else {
            gl2.deleteSync(sync);
            timeoutId = window.setTimeout(() => {
              timeoutId = 0;
              if (!disposed && !document.hidden) rafId = requestAnimationFrame(next);
            }, 64);
          }
        };
        timeoutId = window.setTimeout(poll, 16);
      } else {
        timeoutId = window.setTimeout(() => {
          timeoutId = 0;
          if (!disposed && !document.hidden) rafId = requestAnimationFrame(next);
        }, 90);
      }
    };

    requestImmediateDraw = () => {
      if (disposed || (viewRef.current === 'monitor' && phaseRef.current === 'idle')) return;
      renderer.render(scene, camera);
    };

    const renderTick = () => {
      rafId = 0;
      if (disposed || document.hidden) return;
      const nowMs = performance.now();
      const rawDtMs = nowMs - lastTickMs;
      const rawDtSec = Math.max(0.001, rawDtMs / 1000);
      const dtSec = Math.min(0.05, rawDtSec);
      lastTickMs = nowMs;
      const nowSec = nowMs / 1000;
      const s = animStateRef.current;
      let diskShadowDirty = false;

      // Hold off reveal while loading overlay is visible
      if (statusRef.current !== 'ready') {
        afterDraw(renderTick, false);
        return;
      }

      // 1. 3.3s Intro reveal sequence
      if (!s.revealCompleted) {
        if (s.revealStartMs < 0) s.revealStartMs = nowMs;
        const rev = computeRevealState(nowMs - s.revealStartMs, reducedMotionRef.current);
        controller.setReveal(rev.lightProgress, rev.floorScale);
        const dist = computeOverviewDistance() * rev.cameraMultiplier;
        camera.up.copy(WORLD_UP);
        camera.position.copy(OVERVIEW_TARGET).addScaledVector(OVERVIEW_DIR, dist);
        camera.lookAt(OVERVIEW_TARGET);

        if (rev.hintReady && !hintReadyRef.current) {
          hintReadyRef.current = true;
          setHintReady(true);
        }
        if (rev.done) {
          s.revealCompleted = true;
          revealCompletedAtMs = nowMs;
          dprGovernor.reset();
          if (!hintReadyRef.current) {
            hintReadyRef.current = true;
            setHintReady(true);
          }
        }
      } else if (s.warpActive) {
        // 2a. 220ms Glass-warp camera rush along final scroll curve segment (in: current->1, out: 1->0.88)
        const p = Math.min(1, Math.max(0, (nowMs - s.warpStartMs) / GLASS_WARP_MS));
        const e = easeInOutCubic(p);
        s.scrollCurrent = s.warpFrom + (s.warpTo - s.warpFrom) * e;
        applyCameraAtScroll(s.scrollCurrent);
      } else if (viewRef.current !== 'monitor') {
        // 2b. Smooth floppy disk lift / return animation
        if (diskObj && (s.diskLift !== s.diskTarget)) {
          const prevLift = s.diskLift;
          const liftSpeed = reducedMotionRef.current ? 1 : 1 - Math.exp(-8 * dtSec);
          s.diskLift += (s.diskTarget - s.diskLift) * liftSpeed;
          if (Math.abs(s.diskLift - s.diskTarget) < 0.001) s.diskLift = s.diskTarget;
          if (s.diskLift !== prevLift) {
            const e = easeInOutCubic(s.diskLift);
            diskObj.position.lerpVectors(DISK_REST_POS, DISK_LIFT_POS, e);
            diskObj.quaternion.slerpQuaternions(DISK_REST_QUAT, DISK_LIFT_QUAT, e);
            diskShadowDirty = true;
          }
        }

        // 3. Camera transitions: either Focus view (papers/frame/disk) or exact CatmullRom scroll curve
        if (s.focusActive) {
          const p = reducedMotionRef.current ? 1 : Math.min(1, (nowMs - s.focusStartMs) / FOCUS_DURATION_MS);
          const e = easeInOutCubic(p);
          camera.position.lerpVectors(s.focusFromPos, s.focusToPos, e);
          camera.quaternion.slerpQuaternions(s.focusFromQuat, s.focusToQuat, e);
          if (p >= 1) {
            s.focusActive = false;
            if (viewRef.current === 'frame') {
              setCaptionTopPx(computeProjectedBottomY(frameObj));
            } else if (viewRef.current === 'disk') {
              setCaptionTopPx(computeProjectedBottomY(diskObj));
            }
          }
        } else if (viewRef.current === 'overview') {
          const prev = s.scrollCurrent;
          if (isSoftwareGl) {
            let rem = Math.min(0.85, Math.max(0.05, rawDtSec));
            while (rem > 0.001) {
              const step = Math.min(0.05, rem);
              s.scrollCurrent = dampScrollProgress(
                s.scrollCurrent,
                s.scrollTarget,
                step,
                reducedMotionRef.current,
              );
              rem -= step;
            }
          } else {
            s.scrollCurrent = dampScrollProgress(
              s.scrollCurrent,
              s.scrollTarget,
              dtSec,
              reducedMotionRef.current,
            );
          }
          if (s.scrollCurrent !== prev || s.scrollCurrent > 0 || s.scrollTarget > 0) {
            if (s.scrollTarget > 0.05) kickXpPreload();
            applyCameraAtScroll(s.scrollCurrent);
          }

          // Trigger 220ms glass-warp entry into full CRT OS ONLY once camera reaches snap threshold (>= 0.52)
          if (s.scrollTarget >= 0.99 && s.scrollCurrent >= MONITOR_SNAP_THRESHOLD) {
            triggerEnterMonitor(false);
          }
        }
      }

      // 4. Update procedural animations (steam, keyboard typing, plant sway, paper flip)
      let didRender = false;
      if (viewRef.current !== 'monitor' || phaseRef.current !== 'idle') {
        // Adaptive DPR governor: evaluate & resize BEFORE render so WebGL backbuffer is never cleared after draw,
        // and only after the intro reveal has finished & settled so initial load never triggers a false step-down.
        if (
          !isSoftwareGl &&
          s.revealCompleted &&
          !s.warpActive &&
          !s.focusActive &&
          nowMs - revealCompletedAtMs >= 1500
        ) {
          const nextDpr = dprGovernor.sampleFrame(rawDtMs, nowMs);
          if (nextDpr !== null) {
            renderer.setPixelRatio(nextDpr);
            renderer.setSize(
              host.clientWidth || window.innerWidth,
              Math.max(1, host.clientHeight || window.innerHeight),
              false,
            );
          }
        }

        controller.update(nowSec, reducedMotionRef.current);
        if (diskShadowDirty || controller.consumeShadowDirty()) {
          renderer.shadowMap.needsUpdate = true;
        }
        renderer.render(scene, camera);
        updateLangToggleClip();
        didRender = true;

        if (showPerfHud && perfHudRef.current && rawDtMs > 0 && rawDtMs < 500) {
          perfFrames += 1;
          perfDtSum += rawDtMs;
          const elapsedPerf = nowMs - perfLastSampleMs;
          if (elapsedPerf >= 500) {
            const fps = Math.round((perfFrames * 1000) / elapsedPerf);
            const avgMs = perfDtSum / perfFrames;
            const trisK = (renderer.info.render.triangles / 1000).toFixed(1);
            perfHudRef.current.textContent =
              `${fps} FPS · ${avgMs.toFixed(1)}ms · dpr ${renderer.getPixelRatio()} · ${perfProfile.tier} · ${renderer.info.render.calls} draws · ${trisK}k tris` +
              (perfGpuLabel ? ` · ${perfGpuLabel}` : '');
            perfFrames = 0;
            perfDtSum = 0;
            perfLastSampleMs = nowMs;
          }
        }
      }

      afterDraw(renderTick, didRender);
    };

    wakeRenderLoop = () => {
      if (disposed || document.hidden) return;
      if (viewRef.current === 'monitor' && phaseRef.current === 'idle') return;
      lastTickMs = performance.now();
      dprGovernor.reset();
      if (!rafId && !timeoutId) {
        rafId = requestAnimationFrame(renderTick);
      }
    };

    // Pause WebGL rAF completely when browser tab is backgrounded, resume seamlessly when visible
    const handleVisibilityChange = () => {
      if (disposed) return;
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        window.clearTimeout(timeoutId);
        timeoutId = 0;
      } else {
        wakeRenderLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Pre-compile WebGL shaders once on hardware GPUs so first interactions never stutter
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Initial draw so first frame & static shadow map are ready underneath the loading veil
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    controller.consumeShadowDirty();
    updateLangToggleClip();
    if (!document.hidden) {
      afterDraw(renderTick, true);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRafId);
      cancelAnimationFrame(hoverRafId);
      window.clearTimeout(timeoutId);
      window.clearTimeout(phaseTimer);
      window.clearTimeout(loadProgressTimer);
      window.clearTimeout(loadFinishTimer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      host.removeEventListener('wheel', handleWheel);
      host.removeEventListener('touchstart', handleTouchStart);
      host.removeEventListener('touchmove', handleTouchMove);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      controller.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      controllerRef.current = null;
    };
  }, []);

  const handleBackToDesk = useCallback(() => {
    if (viewRef.current === 'monitor') {
      if (phaseRef.current === 'leaving') return;
      actionsRef.current.exitMonitor();
      return;
    }
    playSound('click');
    actionsRef.current.focusObject('overview');
  }, []);

  const handleBrandClick = useCallback(() => {
    playSound('click');
    if (viewRef.current === 'monitor') {
      actionsRef.current.exitMonitor();
    } else if (viewRef.current !== 'overview') {
      actionsRef.current.focusObject('overview');
    }
  }, []);

  const handleEnableMotion = useCallback(() => {
    playSound('click');
    setMotionOverride('full');
    setMotionBannerDismissed(true);
    reducedMotionRef.current = false;
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.motion = 'full';
    }
    actionsRef.current.replayFromLoading();
  }, []);

  const copy = UI_COPY[lang];
  const isReady = status === 'ready';
  const isPapers = view === 'papers';
  const isMonitor = view === 'monitor';
  const showBackBtn = view === 'papers' || view === 'frame' || view === 'disk';
  const captionLines =
    view === 'frame' ? copy.captions.frame : view === 'disk' ? copy.captions.disk : [];

  return (
    <main
      ref={mainRef}
      className={`ws-page ${
        phase === 'crossing'
          ? 'ws-page-crossing'
          : phase === 'leaving'
            ? 'ws-page-leaving'
            : ''
      }`}
      data-status={status}
      data-view={view}
      data-power={monitorSnapshot.powerState}
      data-lang={lang}
      data-scroll={initialMonitorOpen ? '1.00' : '0.00'}
    >
      {/* Full-bleed WebGL 3D Workspace */}
      <div
        ref={canvasHostRef}
        className={`ws-canvas-host ${isReady ? 'ws-canvas-ready' : ''} ${
          isInteractiveHover ? 'ws-is-interactive' : ''
        }`}
      />

      {/* Animated Duotone Film Grain Overlay (paused when fully covered by Windows XP monitor) */}
      <FilmGrain paused={isMonitor && phase === 'idle'} />

      {/* Authentic Retro Cobalt Loading Screen before 3D Intro Reveal */}
      {!isReady && (
        <div className="ws-loading-overlay" role="status" aria-live="polite">
          <div className="ws-loading">
            <div className="ws-loading-row">
              <span>{copy.loading}</span>
              <span className="ws-loading-pct">{loadProgress}%</span>
            </div>
            <div className="ws-loading-track" aria-hidden="true">
              <div className="ws-loading-bar" style={{ width: `${loadProgress}%` }} />
            </div>
          </div>
        </div>
      )}

      {/* Top Editorial Header (switches ink polarity over bright paper close-up & fades during monitor dive) */}
      {isReady && !isMonitor && (
        <header
          ref={headerRef}
          className={`ws-header ${isPapers ? 'ws-header-papers' : ''}`}
          style={{
            opacity:
              animStateRef.current.scrollCurrent <= 0.22
                ? 1
                : Math.max(0, 1 - (animStateRef.current.scrollCurrent - 0.22) / 0.34),
          }}
        >
          <button
            type="button"
            className="ws-brand"
            onClick={handleBrandClick}
          >
            <span className="ws-nav-name">{PORTFOLIO_PROFILE.name}</span>
            <span className="ws-brand-muted">{PORTFOLIO_PROFILE.role[lang]}</span>
          </button>
          <a
            href={`mailto:${PORTFOLIO_PROFILE.email}`}
            className="ws-contact-btn"
            onClick={() => playSound('click')}
          >
            {copy.contact}
          </a>
        </header>
      )}

      {/* Rotating Blurred Top Hint in Overview (unmounts once dismissed so no hidden blur layer lingers over WebGL) */}
      {isReady && !isMonitor && !userInteracted && view === 'overview' && (
        <div
          className={`ws-top-hint ${hintReady ? 'ws-top-hint-visible' : ''}`}
          aria-live="polite"
        >
          <span className={`ws-top-hint-text ${hintFading ? 'ws-top-hint-fading' : ''}`}>
            {copy.hints[hintIndex]}
          </span>
        </div>
      )}

      {/* Floating Caption positioned right below Photo Frame (Colette) & Floppy Disk */}
      {isReady && !isMonitor && captionLines.length > 0 && (
        <p
          className={`ws-caption ${captionVisible ? 'ws-caption-visible' : ''}`}
          style={captionTopPx !== null ? { top: captionTopPx } : { bottom: 86 }}
        >
          {captionLines.map((line, idx) => (
            <span key={idx}>{line}</span>
          ))}
        </p>
      )}

      {/* Back to desk button for focused 3D objects */}
      {isReady && !isMonitor && showBackBtn && (
        <button
          type="button"
          className="ws-back-btn"
          onClick={handleBackToDesk}
        >
          <span>←</span>
          <span>{copy.backToDesk}</span>
        </button>
      )}

      {/* Hidden Live Perf Diagnostic HUD (enabled only via ?perf=1) */}
      {showPerfHud && <div ref={perfHudRef} className="ws-perf-hud" aria-hidden="true" />}

      {/* Bottom-left Reduced Motion Notice (only shown when OS prefers-reduced-motion: reduce; hides after clicking Enable motion until reload) */}
      {isReady && !isMonitor && osReducedMotion && motionOverride !== 'full' && !motionBannerDismissed && (
        <div
          className={`ws-motion-banner ${showBackBtn ? 'ws-motion-hide-mobile' : ''}`}
          role="region"
          aria-label={copy.motionBanner}
        >
          <span className="ws-motion-banner-text">{copy.motionBanner}</span>
          <button
            type="button"
            className="ws-motion-enable-btn"
            onClick={handleEnableMotion}
          >
            {copy.enableMotion}
          </button>
          <button
            type="button"
            className="ws-motion-dismiss-btn"
            aria-label={copy.dismissNoticeAria}
            onClick={() => {
              playSound('click');
              setMotionBannerDismissed(true);
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* Bottom-right EN / VI Language Toggle on 3D View (pixel-exact blue on cream floor, white on blue background) */}
      {isReady && !isMonitor && (
        <button
          ref={langToggleRef}
          type="button"
          className="ws-lang-toggle"
          aria-label={copy.switchLangAria}
          onClick={() => {
            playSound('click');
            onChangeLang(lang === 'en' ? 'vi' : 'en');
          }}
        >
          <span className="ws-lang-layer ws-lang-layer-white">
            <GlobeIcon size={14} />
            <span>{lang.toUpperCase()}</span>
          </span>
          <span
            ref={langBlueLayerRef}
            className="ws-lang-layer ws-lang-layer-blue"
            aria-hidden="true"
          >
            <GlobeIcon size={14} />
            <span>{lang.toUpperCase()}</span>
          </span>
        </button>
      )}

      {/* 220ms Glass-Warp Dive Overlay */}
      {(phase === 'crossing' || phase === 'leaving') && (
        <div className="ws-glass-warp" aria-hidden="true" />
      )}

      {/* Full-Viewport Windows XP CRT Monitor OS */}
      <RetroDesktop
        active={isMonitor}
        sceneReady={isReady}
        lang={lang}
        onChangeLang={onChangeLang}
        onExitToDesk={handleBackToDesk}
        onSnapshotChange={setMonitorSnapshot}
        entryRect={entryRect}
      />
    </main>
  );
}
