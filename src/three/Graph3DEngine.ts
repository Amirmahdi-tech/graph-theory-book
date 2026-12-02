import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { formatMathLabel } from '../math/formatLabel';
import type {
  GraphAnimationStep,
  GraphEdge,
  GraphNode,
  GraphSpec,
  SemanticColorGroup,
} from '../types/graph';

export type ThemeMode = 'light' | 'dark';

interface Palette {
  defaultNode: number;
  lapis: number;
  gold: number;
  teal: number;
  clay: number;
  muted: number;
  edgeDefault: number;
  gridMain: number;
  gridSub: number;
  hemiSky: number;
  hemiGround: number;
  shadowOpacity: number;
  labelBg: string;
  labelText: string;
  labelBorder: string;
}

const LIGHT_PALETTE: Palette = {
  defaultNode: 0x2e4e7e,
  lapis: 0x2e4e7e,
  gold: 0xa8792a,
  teal: 0x2c7a70,
  clay: 0xa9502c,
  muted: 0x9aa3b2,
  edgeDefault: 0x455066,
  gridMain: 0x2e4e7e,
  gridSub: 0x1b2230,
  hemiSky: 0xfffcf5,
  hemiGround: 0xe6dcc7,
  shadowOpacity: 0.18,
  labelBg: 'rgba(252, 250, 245, 0.96)',
  labelText: '#1B2230',
  labelBorder: 'rgba(46, 78, 126, 0.42)',
};

const DARK_PALETTE: Palette = {
  defaultNode: 0x7da7e8,
  lapis: 0x7da7e8,
  gold: 0xe2b45e,
  teal: 0x58bcae,
  clay: 0xe38462,
  muted: 0x566075,
  edgeDefault: 0x8b98b0,
  gridMain: 0x7da7e8,
  gridSub: 0xf0e9da,
  hemiSky: 0xdbe8ff,
  hemiGround: 0x141923,
  shadowOpacity: 0.45,
  labelBg: 'rgba(20, 25, 35, 0.95)',
  labelText: '#F0E9DA',
  labelBorder: 'rgba(125, 167, 232, 0.48)',
};

const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 3.6, 7.0);
const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, 0, 0);

function groupToColor(group: SemanticColorGroup | 'dashed' | undefined, pal: Palette): number {
  switch (group) {
    case 'lapis':
      return pal.lapis;
    case 'gold':
      return pal.gold;
    case 'teal':
      return pal.teal;
    case 'clay':
      return pal.clay;
    case 'muted':
      return pal.muted;
    default:
      return pal.defaultNode;
  }
}

interface PillSpriteOptions {
  small?: boolean;
  accentHex?: string;
  bgOverride?: string;
  textOverride?: string;
  borderOverride?: string;
  scaleMult?: number;
}

function createTextSprite(
  rawText: string,
  pal: Palette,
  opts: PillSpriteOptions = {}
): { sprite: THREE.Sprite; texture: THREE.CanvasTexture; material: THREE.SpriteMaterial } {
  const { small = false, accentHex, bgOverride, textOverride, borderOverride, scaleMult = 1 } = opts;
  const text = formatMathLabel(rawText);
  const canvas = document.createElement('canvas');
  const dpr = 3;
  const fontSize = small ? 18 : 22;
  const isPureLatinMath = /^[A-Za-z0-9₀₁₂₃₄₅₆₇₈₉′′().,=+\-<>∈∉\s]+$/.test(text);
  const fontSpec = isPureLatinMath
    ? `700 italic ${fontSize * dpr}px Georgia, "Times New Roman", "Yekan Bakh", serif`
    : `700 ${fontSize * dpr}px "Yekan Bakh", Tahoma, sans-serif`;

  const ctx = canvas.getContext('2d')!;
  ctx.font = fontSpec;
  const metrics = ctx.measureText(text);
  const padX = (small ? 11 : 14) * dpr;
  const padY = (small ? 7 : 8) * dpr;
  const dotSpace = accentHex ? 12 * dpr : 0;
  canvas.width = Math.max(60, Math.ceil(metrics.width + padX * 2 + dotSpace));
  canvas.height = Math.ceil(fontSize * dpr + padY * 2);

  // Redraw after resize
  ctx.font = fontSpec;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const pad = 4 * dpr;
  const w = canvas.width;
  const h = canvas.height;
  const r = (h - pad * 2) / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(14, 18, 26, 0.24)';
  ctx.shadowBlur = 6 * dpr;
  ctx.shadowOffsetY = 2 * dpr;
  ctx.fillStyle = bgOverride ?? pal.labelBg;
  ctx.beginPath();
  ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, r);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = borderOverride ?? accentHex ?? pal.labelBorder;
  ctx.lineWidth = 2.2 * dpr;
  ctx.beginPath();
  ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, r);
  ctx.stroke();

  if (accentHex) {
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(pad + 11 * dpr, h / 2, 4.2 * dpr, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = textOverride ?? pal.labelText;
  const textX = accentHex ? (w + dotSpace * 0.7) / 2 : w / 2;
  ctx.fillText(text, textX, h / 2 + 1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    opacity: 1,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(material);
  const scaleFactor = (small ? 0.0029 : 0.0036) * scaleMult;
  sprite.scale.set(canvas.width * scaleFactor, canvas.height * scaleFactor, 1);
  sprite.renderOrder = 12;
  return { sprite, texture, material };
}

interface NodeVisual {
  data: GraphNode;
  mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshPhysicalMaterial>;
  selectionHalo: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
  labelSprite: THREE.Sprite;
  labelTex: THREE.CanvasTexture;
  labelMat: THREE.SpriteMaterial;
  basePos: THREE.Vector3;
  flatPos: THREE.Vector3;
  currentPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  currentScale: number;
  targetScale: number;
  currentColor: THREE.Color;
  targetColor: THREE.Color;
  currentEmissive: THREE.Color;
  targetEmissive: THREE.Color;
  currentEmissiveInt: number;
  targetEmissiveInt: number;
  currentOpacity: number;
  targetOpacity: number;
  wasHidden: boolean;
  wasActive: boolean;
  pulseTimer: number;
  haloScale: number;
}

interface EdgeVisual {
  data: GraphEdge;
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  labelSprite?: THREE.Sprite;
  labelTex?: THREE.CanvasTexture;
  labelMat?: THREE.SpriteMaterial;
  lastKey: string;
  currentColor: THREE.Color;
  targetColor: THREE.Color;
  currentEmissive: THREE.Color;
  targetEmissive: THREE.Color;
  currentEmissiveInt: number;
  targetEmissiveInt: number;
  currentOpacity: number;
  targetOpacity: number;
  currentRadius: number;
  targetRadius: number;
  currentDraw: number;
  targetDraw: number;
  drawDelay: number;
  wasHidden: boolean;
  totalIndexCount: number;
}

interface CutBurstVisual {
  mesh: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
  active: boolean;
  elapsed: number;
  duration: number;
}

interface PartitionHaloVisual {
  disc: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>;
  ring: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  labelSprite: THREE.Sprite;
  labelTex: THREE.CanvasTexture;
  labelMat: THREE.SpriteMaterial;
}

interface StepBadgeVisual {
  kind: 'node' | 'edge';
  targetId: string;
  sprite: THREE.Sprite;
  texture: THREE.CanvasTexture;
  material: THREE.SpriteMaterial;
}

export class Graph3DEngine {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private graphGroup: THREE.Group;

  // Studio environment objects
  private gridHelper: THREE.GridHelper | null = null;
  private shadowPlane: THREE.Mesh<THREE.PlaneGeometry, THREE.ShadowMaterial> | null = null;
  private plinthRing: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial> | null = null;
  private hemiLight: THREE.HemisphereLight | null = null;
  private keyLight: THREE.DirectionalLight | null = null;
  private rimLight: THREE.DirectionalLight | null = null;

  private spec: GraphSpec | null = null;
  private pal: Palette = LIGHT_PALETTE;

  private nodeVisuals = new Map<string, NodeVisual>();
  private edgeVisuals = new Map<string, EdgeVisual>();
  private walkOrb: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial> | null = null;
  private warningRing: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial> | null = null;

  // Manim & Pedagogical effect pools
  private cutBursts: CutBurstVisual[] = [];
  private waveRings: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>[] = [];
  private pulseBeads: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>[] = [];
  private splitBeads: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>[] = [];
  private staggerOrbs: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>[] = [];
  private partitionHalos: PartitionHaloVisual[] = [];
  private stepBadges: StepBadgeVisual[] = [];

  private waveTimer = 0;
  private pulseTimer = 0;
  private splitTimer = 0;
  private staggerElapsed = 0;

  // Smooth camera transition state (never hijacks user orbit unless step requests cam)
  private camAnimActive = false;
  private hasCustomStepCam = false;
  private camTargetPos = DEFAULT_CAMERA_POS.clone();
  private camTargetLook = DEFAULT_CAMERA_TARGET.clone();

  private stepIndex = 0;
  private isPlaying = false;
  private speed = 1;
  private popUpProgress = 0;
  private flattenFactor = 1; // 1 = full 3D, 0 = flat on paper
  private walkTimer = 0;
  private stepAutoTimer = 0;
  private rafId: number | null = null;
  private lastTime = performance.now();
  private disposed = false;
  private reducedMotion = false;

  public onStepChange?: (idx: number) => void;

  constructor(canvas: HTMLCanvasElement, theme: ThemeMode = 'light') {
    this.canvas = canvas;
    this.pal = theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    this.scene = new THREE.Scene();
    this.graphGroup = new THREE.Group();
    this.scene.add(this.graphGroup);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    this.camera.position.copy(DEFAULT_CAMERA_POS);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 18;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.addEventListener('start', () => {
      this.camAnimActive = false;
    });

    this.setupLights();
    this.setupStudioFloor();
    this.setupWalkIndicators();
    this.setupEffectPools();
    this.resize();
    this.startLoop();
  }

  private setupLights(): void {
    this.hemiLight = new THREE.HemisphereLight(this.pal.hemiSky, this.pal.hemiGround, 0.9);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff8ec, 1.35);
    this.keyLight.position.set(4.5, 9.5, 5.5);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 22;
    this.keyLight.shadow.camera.left = -5.5;
    this.keyLight.shadow.camera.right = 5.5;
    this.keyLight.shadow.camera.top = 5.5;
    this.keyLight.shadow.camera.bottom = -5.5;
    this.keyLight.shadow.bias = -0.0008;
    this.keyLight.shadow.radius = 4;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x8bb6f2, 0.55);
    this.rimLight.position.set(-6, 4.5, -5);
    this.scene.add(this.rimLight);
  }

  private setupStudioFloor(): void {
    if (this.gridHelper) {
      this.scene.remove(this.gridHelper);
      this.gridHelper.geometry.dispose();
      (this.gridHelper.material as THREE.Material).dispose();
    }
    this.gridHelper = new THREE.GridHelper(14, 14, this.pal.gridMain, this.pal.gridSub);
    this.gridHelper.position.y = -1.35;
    const gMat = this.gridHelper.material as THREE.Material;
    gMat.transparent = true;
    gMat.opacity = 0.12;
    this.scene.add(this.gridHelper);

    if (!this.shadowPlane) {
      const planeGeo = new THREE.PlaneGeometry(18, 18);
      const planeMat = new THREE.ShadowMaterial({ opacity: this.pal.shadowOpacity });
      this.shadowPlane = new THREE.Mesh(planeGeo, planeMat);
      this.shadowPlane.rotation.x = -Math.PI / 2;
      this.shadowPlane.position.y = -1.36;
      this.shadowPlane.receiveShadow = true;
      this.scene.add(this.shadowPlane);
    } else {
      this.shadowPlane.material.opacity = this.pal.shadowOpacity;
    }

    if (!this.plinthRing) {
      const ringGeo = new THREE.RingGeometry(3.38, 3.44, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: this.pal.gridMain,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
      });
      this.plinthRing = new THREE.Mesh(ringGeo, ringMat);
      this.plinthRing.rotation.x = -Math.PI / 2;
      this.plinthRing.position.y = -1.352;
      this.scene.add(this.plinthRing);
    } else {
      this.plinthRing.material.color.setHex(this.pal.gridMain);
    }
  }

  private setupWalkIndicators(): void {
    const orbGeo = new THREE.SphereGeometry(0.16, 20, 20);
    const orbMat = new THREE.MeshStandardMaterial({
      color: 0xe2b45e,
      emissive: 0xd99b26,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });
    this.walkOrb = new THREE.Mesh(orbGeo, orbMat);
    this.walkOrb.castShadow = true;
    this.walkOrb.visible = false;
    this.graphGroup.add(this.walkOrb);

    const ringGeo = new THREE.TorusGeometry(0.36, 0.045, 12, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd94b2b,
      transparent: true,
      opacity: 0.9,
    });
    this.warningRing = new THREE.Mesh(ringGeo, ringMat);
    this.warningRing.rotation.x = Math.PI / 2;
    this.warningRing.visible = false;
    this.graphGroup.add(this.warningRing);
  }

  private setupEffectPools(): void {
    // 4 reusable cut-flash bursts
    for (let i = 0; i < 4; i++) {
      const geo = new THREE.TorusGeometry(0.32, 0.045, 10, 28);
      const mat = new THREE.MeshBasicMaterial({
        color: this.pal.clay,
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.graphGroup.add(mesh);
      this.cutBursts.push({ mesh, active: false, elapsed: 0, duration: 0.65 });
    }

    // 2 reusable BFS expanding wave rings
    for (let i = 0; i < 2; i++) {
      const geo = new THREE.TorusGeometry(0.5, 0.032, 10, 42);
      const mat = new THREE.MeshBasicMaterial({
        color: this.pal.lapis,
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.visible = false;
      this.graphGroup.add(mesh);
      this.waveRings.push(mesh);
    }

    // 6 reusable glowing edge energy pulse beads
    for (let i = 0; i < 6; i++) {
      const geo = new THREE.SphereGeometry(0.085, 14, 14);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xe2b45e,
        emissive: 0xe2b45e,
        emissiveIntensity: 1.0,
        roughness: 0.15,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.graphGroup.add(mesh);
      this.pulseBeads.push(mesh);
    }

    // 24 reusable endpoint-split tokens (each edge can launch 2 tokens toward u and v)
    for (let i = 0; i < 24; i++) {
      const geo = new THREE.SphereGeometry(0.075, 12, 12);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xe2b45e,
        emissive: 0xd99b26,
        emissiveIntensity: 1.05,
        roughness: 0.18,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.graphGroup.add(mesh);
      this.splitBeads.push(mesh);
    }

    // 4 reusable stagger-draw leading tip orbs
    for (let i = 0; i < 4; i++) {
      const geo = new THREE.SphereGeometry(0.095, 14, 14);
      const mat = new THREE.MeshStandardMaterial({
        color: 0x58bcae,
        emissive: 0x58bcae,
        emissiveIntensity: 1.15,
        roughness: 0.15,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.graphGroup.add(mesh);
      this.staggerOrbs.push(mesh);
    }
  }

  private triggerBurstAt(pos: THREE.Vector3, colorHex: number): void {
    if (this.reducedMotion) return;
    const slot = this.cutBursts.find((b) => !b.active) ?? this.cutBursts[0];
    if (!slot) return;
    slot.active = true;
    slot.elapsed = 0;
    slot.mesh.position.copy(pos);
    slot.mesh.lookAt(this.camera.position);
    slot.mesh.material.color.setHex(colorHex);
    slot.mesh.material.opacity = 0.95;
    slot.mesh.scale.setScalar(0.35);
    slot.mesh.visible = true;
  }

  private clearStepAnnotations(): void {
    for (const ph of this.partitionHalos) {
      this.graphGroup.remove(ph.disc);
      this.graphGroup.remove(ph.ring);
      this.graphGroup.remove(ph.labelSprite);
      ph.disc.geometry.dispose();
      ph.disc.material.dispose();
      ph.ring.geometry.dispose();
      ph.ring.material.dispose();
      ph.labelTex.dispose();
      ph.labelMat.dispose();
    }
    this.partitionHalos = [];

    for (const sb of this.stepBadges) {
      this.graphGroup.remove(sb.sprite);
      sb.texture.dispose();
      sb.material.dispose();
    }
    this.stepBadges = [];
  }

  private rebuildStepAnnotations(): void {
    this.clearStepAnnotations();
    const step = this.getCurrentStep();
    if (!step) return;

    // 1. Partition Halos (3D translucent grounded discs around vertex groups)
    if (step.partitionHalos?.length) {
      for (const specHalo of step.partitionHalos) {
        const pts = specHalo.nodeIds
          .map((id) => this.nodeVisuals.get(id)?.targetPos)
          .filter((p): p is THREE.Vector3 => Boolean(p));
        if (pts.length === 0) continue;

        let cx = 0;
        let cz = 0;
        for (const p of pts) {
          cx += p.x;
          cz += p.z;
        }
        cx /= pts.length;
        cz /= pts.length;

        let maxR = 0.65;
        for (const p of pts) {
          const d = Math.hypot(p.x - cx, p.z - cz);
          if (d + 0.55 > maxR) maxR = d + 0.55;
        }
        const radius = Math.min(2.6, Math.max(0.85, maxR));
        const hex = groupToColor(specHalo.color, this.pal);
        const cssHex = `#${hex.toString(16).padStart(6, '0')}`;

        const discGeo = new THREE.CircleGeometry(radius, 48);
        const discMat = new THREE.MeshBasicMaterial({
          color: hex,
          transparent: true,
          opacity: 0.12,
          side: THREE.DoubleSide,
        });
        const disc = new THREE.Mesh(discGeo, discMat);
        disc.rotation.x = -Math.PI / 2;
        disc.position.set(cx, -1.33, cz);
        this.graphGroup.add(disc);

        const ringGeo = new THREE.RingGeometry(radius - 0.04, radius, 48);
        const ringMat = new THREE.MeshBasicMaterial({
          color: hex,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(cx, -1.325, cz);
        this.graphGroup.add(ring);

        const lbl = createTextSprite(specHalo.label, this.pal, {
          small: true,
          accentHex: cssHex,
          borderOverride: cssHex,
        });
        lbl.sprite.position.set(cx, -1.12, cz + radius * 0.72);
        lbl.sprite.renderOrder = 13;
        this.graphGroup.add(lbl.sprite);

        this.partitionHalos.push({
          disc,
          ring,
          labelSprite: lbl.sprite,
          labelTex: lbl.texture,
          labelMat: lbl.material,
        });
      }
    }

    // 2. Per-step floating teaching callouts on nodes
    if (step.nodeBadges) {
      for (const [nodeId, badgeText] of Object.entries(step.nodeBadges)) {
        const nv = this.nodeVisuals.get(nodeId);
        if (!nv) continue;
        const badge = createTextSprite(badgeText, this.pal, {
          small: true,
          bgOverride: `#${this.pal.gold.toString(16).padStart(6, '0')}`,
          textOverride: '#FCFAF5',
          borderOverride: '#FCFAF5',
          scaleMult: 0.92,
        });
        badge.sprite.renderOrder = 15;
        badge.sprite.position.set(nv.currentPos.x, nv.currentPos.y + 0.88, nv.currentPos.z);
        this.graphGroup.add(badge.sprite);
        this.stepBadges.push({
          kind: 'node',
          targetId: nodeId,
          sprite: badge.sprite,
          texture: badge.texture,
          material: badge.material,
        });
      }
    }

    // 3. Per-step floating teaching callouts near edge midpoints
    if (step.edgeBadges) {
      for (const [edgeId, badgeText] of Object.entries(step.edgeBadges)) {
        const ev = this.edgeVisuals.get(edgeId);
        if (!ev) continue;
        const badge = createTextSprite(badgeText, this.pal, {
          small: true,
          bgOverride: `#${this.pal.teal.toString(16).padStart(6, '0')}`,
          textOverride: '#FCFAF5',
          borderOverride: '#FCFAF5',
          scaleMult: 0.9,
        });
        badge.sprite.renderOrder = 15;
        this.graphGroup.add(badge.sprite);
        this.stepBadges.push({
          kind: 'edge',
          targetId: edgeId,
          sprite: badge.sprite,
          texture: badge.texture,
          material: badge.material,
        });
      }
    }
  }

  public setTheme(theme: ThemeMode): void {
    this.pal = theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
    if (this.hemiLight) {
      this.hemiLight.color.setHex(this.pal.hemiSky);
      this.hemiLight.groundColor.setHex(this.pal.hemiGround);
    }
    this.setupStudioFloor();
    if (this.spec) {
      const savedStep = this.stepIndex;
      this.loadGraph(this.spec, theme, true);
      this.setStep(savedStep, false);
    }
  }

  private clearGraphMeshes(): void {
    this.clearStepAnnotations();

    for (const nv of this.nodeVisuals.values()) {
      this.graphGroup.remove(nv.mesh);
      this.graphGroup.remove(nv.selectionHalo);
      this.graphGroup.remove(nv.labelSprite);
      nv.mesh.geometry.dispose();
      nv.mesh.material.dispose();
      nv.selectionHalo.geometry.dispose();
      nv.selectionHalo.material.dispose();
      nv.labelTex.dispose();
      nv.labelMat.dispose();
    }
    this.nodeVisuals.clear();

    for (const ev of this.edgeVisuals.values()) {
      this.graphGroup.remove(ev.mesh);
      ev.mesh.geometry.dispose();
      ev.mesh.material.dispose();
      if (ev.labelSprite) {
        this.graphGroup.remove(ev.labelSprite);
        ev.labelTex?.dispose();
        ev.labelMat?.dispose();
      }
    }
    this.edgeVisuals.clear();

    if (this.walkOrb) this.walkOrb.visible = false;
    if (this.warningRing) this.warningRing.visible = false;
    for (const b of this.cutBursts) {
      b.active = false;
      b.mesh.visible = false;
    }
    for (const w of this.waveRings) w.visible = false;
    for (const p of this.pulseBeads) p.visible = false;
    for (const s of this.splitBeads) s.visible = false;
    for (const o of this.staggerOrbs) o.visible = false;
  }

  public loadGraph(spec: GraphSpec, theme?: ThemeMode, skipPopUp = false): void {
    if (theme) {
      this.pal = theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
    }
    this.clearGraphMeshes();
    this.spec = spec;
    this.popUpProgress = skipPopUp || this.reducedMotion ? 1 : 0;
    this.stepIndex = spec.defaultStep ?? 0;
    this.walkTimer = 0;
    this.waveTimer = 0;
    this.pulseTimer = 0;
    this.splitTimer = 0;
    this.staggerElapsed = 0;
    this.hasCustomStepCam = false;

    const xs2d = spec.nodes.map((n) => n.x2d);
    const ys2d = spec.nodes.map((n) => n.y2d);
    const minX = Math.min(...xs2d);
    const maxX = Math.max(...xs2d);
    const minY = Math.min(...ys2d);
    const maxY = Math.max(...ys2d);
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);

    const initialStep = this.getCurrentStep();
    const initialHiddenNodes = new Set(initialStep?.hiddenNodes ?? []);
    const initialHiddenEdges = new Set(initialStep?.hiddenEdges ?? []);

    for (const n of spec.nodes) {
      const geo = new THREE.SphereGeometry(0.24, 32, 32);
      const colorHex = groupToColor(n.group, this.pal);
      const isHidden = initialHiddenNodes.has(n.id);
      const mat = new THREE.MeshPhysicalMaterial({
        color: colorHex,
        roughness: 0.22,
        metalness: 0.08,
        clearcoat: 0.7,
        clearcoatRoughness: 0.16,
        transparent: true,
        opacity: isHidden ? 0 : 1,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const haloGeo = new THREE.TorusGeometry(0.33, 0.026, 10, 32);
      const haloMat = new THREE.MeshBasicMaterial({
        color: this.pal.gold,
        transparent: true,
        opacity: 0,
      });
      const selectionHalo = new THREE.Mesh(haloGeo, haloMat);
      selectionHalo.rotation.x = Math.PI / 2;
      selectionHalo.visible = !isHidden;

      const nxFlat = ((n.x2d - minX) / spanX - 0.5) * 4.8;
      const nzFlat = ((n.y2d - minY) / spanY - 0.5) * 3.4;
      const flatPos = new THREE.Vector3(nxFlat, -1.05, nzFlat);
      const basePos = new THREE.Vector3(n.x3d, n.y3d, n.z3d);
      const startPos = skipPopUp || this.reducedMotion ? basePos.clone() : flatPos.clone();

      mesh.position.copy(startPos);
      mesh.visible = !isHidden;
      selectionHalo.position.set(startPos.x, startPos.y - 0.12, startPos.z);
      this.graphGroup.add(mesh);
      this.graphGroup.add(selectionHalo);

      const lbl = createTextSprite(n.label, this.pal, {
        small: false,
        accentHex: `#${colorHex.toString(16).padStart(6, '0')}`,
      });
      lbl.sprite.position.set(startPos.x, startPos.y + 0.46, startPos.z);
      lbl.sprite.visible = !isHidden;
      lbl.material.opacity = isHidden ? 0 : 1;
      this.graphGroup.add(lbl.sprite);

      const c = new THREE.Color(colorHex);
      this.nodeVisuals.set(n.id, {
        data: n,
        mesh,
        selectionHalo,
        labelSprite: lbl.sprite,
        labelTex: lbl.texture,
        labelMat: lbl.material,
        basePos,
        flatPos,
        currentPos: startPos,
        targetPos: basePos.clone(),
        currentScale: isHidden ? 0.01 : 1,
        targetScale: isHidden ? 0.01 : 1,
        currentColor: c.clone(),
        targetColor: c.clone(),
        currentEmissive: new THREE.Color(0x000000),
        targetEmissive: new THREE.Color(0x000000),
        currentEmissiveInt: 0,
        targetEmissiveInt: 0,
        currentOpacity: isHidden ? 0 : 1,
        targetOpacity: isHidden ? 0 : 1,
        wasHidden: isHidden,
        wasActive: false,
        pulseTimer: 0,
        haloScale: 0.7,
      });
    }

    for (const e of spec.edges) {
      const geo = new THREE.BufferGeometry();
      const colorHex =
        e.style && e.style !== 'dashed' ? groupToColor(e.style, this.pal) : this.pal.edgeDefault;
      const isHidden = initialHiddenEdges.has(e.id);
      const initOpacity = isHidden ? 0 : e.style === 'dashed' ? 0.35 : 0.92;
      const mat = new THREE.MeshPhysicalMaterial({
        color: colorHex,
        roughness: 0.34,
        metalness: 0.12,
        clearcoat: 0.32,
        transparent: true,
        opacity: initOpacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.visible = !isHidden;
      this.graphGroup.add(mesh);

      let labelObj: ReturnType<typeof createTextSprite> | undefined;
      const edgeText = e.weight !== undefined ? String(e.weight) : e.label;
      if (edgeText) {
        labelObj = createTextSprite(edgeText, this.pal, { small: true });
        labelObj.sprite.visible = !isHidden;
        labelObj.material.opacity = isHidden ? 0 : 1;
        this.graphGroup.add(labelObj.sprite);
      }

      const c = new THREE.Color(colorHex);
      this.edgeVisuals.set(e.id, {
        data: e,
        mesh,
        labelSprite: labelObj?.sprite,
        labelTex: labelObj?.texture,
        labelMat: labelObj?.material,
        lastKey: '',
        currentColor: c.clone(),
        targetColor: c.clone(),
        currentEmissive: new THREE.Color(0x000000),
        targetEmissive: new THREE.Color(0x000000),
        currentEmissiveInt: 0,
        targetEmissiveInt: 0,
        currentOpacity: initOpacity,
        targetOpacity: initOpacity,
        currentRadius: 0.038,
        targetRadius: 0.038,
        currentDraw: isHidden ? 0 : 1,
        targetDraw: isHidden ? 0 : 1,
        drawDelay: 0,
        wasHidden: isHidden,
        totalIndexCount: 0,
      });
    }

    this.applyStepTargets(false);
    this.rebuildAllEdges(true);
    this.rebuildStepAnnotations();
    this.resetCamera();
  }

  private getCurrentStep(): GraphAnimationStep | undefined {
    return this.spec?.steps?.[this.stepIndex];
  }

  public setStep(index: number, notify = false): void {
    if (!this.spec?.steps?.length) return;
    const clamped = Math.max(0, Math.min(index, this.spec.steps.length - 1));
    const stepChanged = clamped !== this.stepIndex;
    this.stepIndex = clamped;
    this.walkTimer = 0;
    this.splitTimer = 0;
    this.staggerElapsed = 0;
    this.stepAutoTimer = 0;
    this.applyStepTargets(stepChanged);
    if (stepChanged || this.stepBadges.length === 0) {
      this.rebuildStepAnnotations();
    }

    const step = this.getCurrentStep();
    if (!this.reducedMotion && stepChanged) {
      if (step?.cameraPos || step?.cameraTarget) {
        this.camTargetPos.set(...(step.cameraPos ?? [0, 3.6, 7.0]));
        this.camTargetLook.set(...(step.cameraTarget ?? [0, 0, 0]));
        this.camAnimActive = true;
        this.hasCustomStepCam = true;
      } else if (this.hasCustomStepCam) {
        this.camTargetPos.copy(DEFAULT_CAMERA_POS);
        this.camTargetLook.copy(DEFAULT_CAMERA_TARGET);
        this.camAnimActive = true;
        this.hasCustomStepCam = false;
      }
    }

    if (notify) this.onStepChange?.(clamped);
  }

  public setPlaying(playing: boolean): void {
    this.isPlaying = playing;
    this.stepAutoTimer = 0;
  }

  public setSpeed(speed: number): void {
    this.speed = speed;
  }

  public setFlattenFactor(factor: number): void {
    this.flattenFactor = Math.max(0, Math.min(1, factor));
    this.applyStepTargets(false);
  }

  public resetCamera(): void {
    this.camAnimActive = false;
    this.hasCustomStepCam = false;
    this.camera.position.copy(DEFAULT_CAMERA_POS);
    this.controls.target.copy(DEFAULT_CAMERA_TARGET);
    this.controls.update();
  }

  private applyStepTargets(triggerTransitions = true): void {
    if (!this.spec) return;
    const step = this.getCurrentStep();
    const activeNodes = new Set(step?.activeNodes ?? []);
    const hiddenNodes = new Set(step?.hiddenNodes ?? []);
    const activeEdges = new Set(step?.activeEdges ?? []);
    const hiddenEdges = new Set(step?.hiddenEdges ?? []);
    const flashNodes = new Set(step?.cutFlashNodes ?? []);
    const flashEdges = new Set(step?.cutFlashEdges ?? []);
    const staggerList = step?.staggerDrawEdges ?? [];

    for (const [id, nv] of this.nodeVisuals) {
      let dest = nv.basePos.clone();
      if (step?.morphPositions?.[id]) {
        const [mx, my, mz] = step.morphPositions[id];
        dest.set(mx, my, mz);
      } else if (step?.splitComponents?.[id]) {
        const [sx, sy, sz] = step.splitComponents[id];
        dest.set(sx, sy, sz);
      }

      if (step?.contractEdge && id === step.contractEdge.mergeNode) {
        const keep = this.nodeVisuals.get(step.contractEdge.keepNode);
        if (keep) {
          dest.copy(keep.basePos);
        }
      }

      const lift = this.popUpProgress * this.flattenFactor;
      nv.targetPos.lerpVectors(nv.flatPos, dest, lift);

      const isHidden = hiddenNodes.has(id);
      const isActive = !isHidden && activeNodes.has(id);

      if (triggerTransitions && ((!nv.wasHidden && isHidden) || flashNodes.has(id))) {
        this.triggerBurstAt(nv.currentPos, this.pal.clay);
      }
      if (triggerTransitions && !nv.wasActive && isActive && !this.reducedMotion) {
        nv.pulseTimer = 0.45;
      }

      nv.targetOpacity = isHidden ? 0 : 1;
      nv.targetScale = isHidden ? 0.01 : isActive ? 1.32 : 1.0;

      if (!isHidden) {
        nv.mesh.visible = true;
        nv.selectionHalo.visible = true;
        nv.labelSprite.visible = true;
      }

      const colorGroup = step?.nodeColors?.[id] ?? nv.data.group;
      const baseHex = groupToColor(colorGroup, this.pal);
      nv.targetColor.setHex(baseHex);
      nv.targetEmissive.setHex(isActive ? baseHex : 0x000000);
      nv.targetEmissiveInt = isActive ? 0.48 : 0;
      nv.selectionHalo.material.color.setHex(isActive ? this.pal.gold : baseHex);

      nv.wasHidden = isHidden;
      nv.wasActive = isActive;
    }

    for (const [id, ev] of this.edgeVisuals) {
      const isHidden = hiddenEdges.has(id);
      const isActive = !isHidden && activeEdges.has(id);
      const styleGroup = step?.edgeColors?.[id] ?? ev.data.style;
      const colorHex =
        styleGroup && styleGroup !== 'dashed'
          ? groupToColor(styleGroup, this.pal)
          : this.pal.edgeDefault;

      if (triggerTransitions && ((!ev.wasHidden && isHidden) || flashEdges.has(id))) {
        const nvU = this.nodeVisuals.get(ev.data.u);
        const nvV = this.nodeVisuals.get(ev.data.v);
        if (nvU && nvV) {
          const mid = nvU.currentPos.clone().add(nvV.currentPos).multiplyScalar(0.5);
          this.triggerBurstAt(mid, this.pal.clay);
        }
      }

      const staggerIdx = staggerList.indexOf(id);
      if (triggerTransitions && !isHidden && !this.reducedMotion) {
        if (staggerIdx !== -1) {
          ev.currentDraw = 0;
          ev.drawDelay = staggerIdx * 0.28;
        } else if (ev.wasHidden) {
          ev.currentDraw = 0;
          ev.drawDelay = 0;
        } else {
          ev.drawDelay = 0;
        }
      } else {
        ev.drawDelay = 0;
      }

      ev.targetDraw = isHidden ? 0 : 1;
      ev.targetOpacity = isHidden ? 0 : styleGroup === 'dashed' ? 0.35 : isActive ? 1 : 0.88;
      ev.targetRadius = isActive ? 0.056 : 0.038;
      ev.targetColor.setHex(colorHex);
      ev.targetEmissive.setHex(isActive ? colorHex : 0x000000);
      ev.targetEmissiveInt = isActive ? 0.52 : 0;

      if (!isHidden) {
        ev.mesh.visible = true;
        if (ev.labelSprite) ev.labelSprite.visible = true;
      }

      ev.wasHidden = isHidden;
    }
  }

  private buildEdgeCurve(
    e: GraphEdge,
    p1: THREE.Vector3,
    p2: THREE.Vector3
  ): THREE.Curve<THREE.Vector3> {
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    const dir = p2.clone().sub(p1);
    const len = Math.max(0.001, dir.length());
    const curveAmount = e.curve ?? 0;

    const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    if (perp.lengthSq() < 0.001) perp.set(1, 0, 0);
    const ctrl = mid
      .clone()
      .addScaledVector(perp, curveAmount * Math.max(0.9, len * 0.42))
      .add(new THREE.Vector3(0, Math.abs(curveAmount) * 0.35, 0));

    return new THREE.QuadraticBezierCurve3(p1, ctrl, p2);
  }

  private rebuildAllEdges(force = false): void {
    for (const ev of this.edgeVisuals.values()) {
      if (!ev.mesh.visible && ev.targetDraw === 0) continue;
      const nvU = this.nodeVisuals.get(ev.data.u);
      const nvV = this.nodeVisuals.get(ev.data.v);
      if (!nvU || !nvV) continue;

      const p1 = nvU.currentPos;
      const p2 = nvV.currentPos;
      const radius = ev.currentRadius;

      const key = `${p1.x.toFixed(2)},${p1.y.toFixed(2)},${p1.z.toFixed(2)}|${p2.x.toFixed(2)},${p2.y.toFixed(2)},${p2.z.toFixed(2)}|${radius.toFixed(3)}`;
      if (!force && key === ev.lastKey) continue;
      ev.lastKey = key;

      ev.mesh.geometry.dispose();

      if (ev.data.isLoop || ev.data.u === ev.data.v) {
        const torus = new THREE.TorusGeometry(0.32, radius, 12, 32);
        ev.mesh.geometry = torus;
        ev.totalIndexCount = torus.index
          ? torus.index.count
          : torus.attributes.position.count;
        const angle = ev.data.loopAngle ?? -Math.PI / 4;
        const offset = new THREE.Vector3(Math.cos(angle) * 0.36, 0.14, Math.sin(angle) * 0.36);
        ev.mesh.position.copy(p1).add(offset);
        ev.mesh.rotation.set(Math.PI / 3, angle, 0);
        if (ev.labelSprite) {
          ev.labelSprite.position.copy(p1).add(offset.clone().multiplyScalar(2.15));
        }
      } else {
        ev.mesh.position.set(0, 0, 0);
        ev.mesh.rotation.set(0, 0, 0);
        const dist = p1.distanceTo(p2);
        if (dist < 0.02) {
          ev.mesh.geometry = new THREE.BufferGeometry();
          ev.totalIndexCount = 0;
          continue;
        }
        const curve = this.buildEdgeCurve(ev.data, p1, p2);
        const tube = new THREE.TubeGeometry(curve, 28, radius, 10, false);
        ev.mesh.geometry = tube;
        ev.totalIndexCount = tube.index
          ? tube.index.count
          : tube.attributes.position.count;
        if (ev.labelSprite) {
          const midPt = curve.getPoint(0.5);
          ev.labelSprite.position.set(midPt.x, midPt.y + 0.28, midPt.z);
        }
      }

      if (ev.totalIndexCount > 0) {
        const drawCount =
          ev.currentDraw >= 0.999
            ? ev.totalIndexCount
            : Math.max(0, Math.floor((ev.totalIndexCount * ev.currentDraw) / 6) * 6);
        ev.mesh.geometry.setDrawRange(0, drawCount);
      }
    }
  }

  private updateWalkOrb(dt: number): void {
    if (!this.walkOrb || !this.warningRing) return;
    const step = this.getCurrentStep();
    const seq = step?.walkSequence;
    if (!seq || seq.length < 2) {
      this.walkOrb.visible = false;
      this.warningRing.visible = false;
      return;
    }

    this.walkOrb.visible = true;
    const segCount = seq.length - 1;
    const segDuration = 0.85 / this.speed;
    this.walkTimer = (this.walkTimer + dt) % (segCount * segDuration);
    const segFloat = this.walkTimer / segDuration;
    const segIdx = Math.min(segCount - 1, Math.floor(segFloat));
    const t = segFloat - segIdx;

    const fromNode = this.nodeVisuals.get(seq[segIdx].nodeId);
    const toNode = this.nodeVisuals.get(seq[segIdx + 1].nodeId);
    if (!fromNode || !toNode) return;

    const edgeId = seq[segIdx + 1].edgeId;
    const ev = edgeId ? this.edgeVisuals.get(edgeId) : undefined;
    if (ev && !ev.data.isLoop && ev.data.u !== ev.data.v) {
      const pStart = fromNode.currentPos;
      const pEnd = toNode.currentPos;
      const curve =
        ev.data.u === seq[segIdx].nodeId
          ? this.buildEdgeCurve(ev.data, pStart, pEnd)
          : this.buildEdgeCurve(ev.data, pEnd, pStart);
      const param = ev.data.u === seq[segIdx].nodeId ? t : 1 - t;
      this.walkOrb.position.copy(curve.getPoint(param));
    } else {
      this.walkOrb.position.lerpVectors(fromNode.currentPos, toNode.currentPos, t);
    }

    const warn = seq[segIdx + 1].repeatWarning;
    if (warn && t > 0.65) {
      this.warningRing.visible = true;
      this.warningRing.position.copy(toNode.currentPos);
      const pulse = 1 + Math.sin(performance.now() * 0.015) * 0.16;
      this.warningRing.scale.set(pulse, pulse, pulse);
    } else {
      this.warningRing.visible = false;
    }
  }

  private getLoopPoint(pVertex: THREE.Vector3, e: GraphEdge, angleTheta: number): THREE.Vector3 {
    const angle = e.loopAngle ?? -Math.PI / 4;
    const offset = new THREE.Vector3(Math.cos(angle) * 0.36, 0.14, Math.sin(angle) * 0.36);
    const center = pVertex.clone().add(offset);
    const localPt = new THREE.Vector3(Math.cos(angleTheta) * 0.32, Math.sin(angleTheta) * 0.32, 0);
    localPt.applyEuler(new THREE.Euler(Math.PI / 3, angle, 0));
    return center.add(localPt);
  }

  private updateManimEffects(dt: number): void {
    const step = this.getCurrentStep();

    // 1. Cut bursts
    for (const b of this.cutBursts) {
      if (!b.active) continue;
      b.elapsed += dt;
      const p = Math.min(1, b.elapsed / b.duration);
      const ease = 1 - Math.pow(1 - p, 3);
      b.mesh.scale.setScalar(0.35 + ease * 1.95);
      b.mesh.material.opacity = (1 - p) * 0.95;
      b.mesh.lookAt(this.camera.position);
      if (p >= 1) {
        b.active = false;
        b.mesh.visible = false;
      }
    }

    // 2. BFS expanding wave rings
    const waveOriginId = step?.waveOriginNode;
    const originNode = waveOriginId ? this.nodeVisuals.get(waveOriginId) : undefined;
    if (originNode && !this.reducedMotion) {
      this.waveTimer = (this.waveTimer + dt * 0.62 * this.speed) % 1;
      for (let i = 0; i < this.waveRings.length; i++) {
        const ring = this.waveRings[i];
        const phase = (this.waveTimer + i * 0.5) % 1;
        ring.visible = true;
        ring.position.copy(originNode.currentPos);
        ring.scale.setScalar(0.45 + phase * 3.8);
        ring.material.color.setHex(i === 0 ? this.pal.lapis : this.pal.teal);
        ring.material.opacity = (1 - phase) * 0.72;
      }
    } else {
      for (const ring of this.waveRings) ring.visible = false;
    }

    // 3. Flowing edge energy pulse beads
    const pulseIds = step?.pulseEdges ?? [];
    if (pulseIds.length > 0 && !this.reducedMotion) {
      this.pulseTimer = (this.pulseTimer + dt * 0.85 * this.speed) % 1;
      for (let i = 0; i < this.pulseBeads.length; i++) {
        const bead = this.pulseBeads[i];
        const edgeId = pulseIds[i];
        if (!edgeId) {
          bead.visible = false;
          continue;
        }
        const ev = this.edgeVisuals.get(edgeId);
        if (!ev || ev.targetDraw === 0 || ev.currentDraw < 0.8) {
          bead.visible = false;
          continue;
        }
        const nvU = this.nodeVisuals.get(ev.data.u);
        const nvV = this.nodeVisuals.get(ev.data.v);
        if (!nvU || !nvV) {
          bead.visible = false;
          continue;
        }
        bead.visible = true;
        const t = (this.pulseTimer + i * 0.17) % 1;
        if (ev.data.isLoop || ev.data.u === ev.data.v) {
          bead.position.copy(this.getLoopPoint(nvU.currentPos, ev.data, t * Math.PI * 2));
        } else {
          const curve = this.buildEdgeCurve(ev.data, nvU.currentPos, nvV.currentPos);
          bead.position.copy(curve.getPoint(t));
        }
      }
    } else {
      for (const bead of this.pulseBeads) bead.visible = false;
    }

    // 4. Endpoint Split Tokens (shows why every edge adds 2 endpoints: 1+1 on links, +2 on loops)
    const splitIds = step?.endpointSplitEdges ?? [];
    if (splitIds.length > 0 && !this.reducedMotion) {
      this.splitTimer = (this.splitTimer + dt * 0.72 * this.speed) % 1;
      let used = 0;
      for (let idx = 0; idx < splitIds.length && used + 1 < this.splitBeads.length; idx++) {
        const ev = this.edgeVisuals.get(splitIds[idx]);
        if (!ev || ev.targetDraw === 0 || ev.currentDraw < 0.75) continue;
        const nvU = this.nodeVisuals.get(ev.data.u);
        const nvV = this.nodeVisuals.get(ev.data.v);
        if (!nvU || !nvV) continue;

        const phase = (this.splitTimer + idx * 0.13) % 1;
        // Eased 0..1 progress from center toward endpoints
        const ease = 1 - Math.pow(1 - phase, 2);
        const b1 = this.splitBeads[used++];
        const b2 = this.splitBeads[used++];
        b1.visible = true;
        b2.visible = true;

        if (ev.data.isLoop || ev.data.u === ev.data.v) {
          // Clay tint on loops (+2 hits the same vertex from two sides!)
          b1.material.color.setHex(this.pal.clay);
          b1.material.emissive.setHex(this.pal.clay);
          b2.material.color.setHex(this.pal.clay);
          b2.material.emissive.setHex(this.pal.clay);
          b1.position.copy(this.getLoopPoint(nvU.currentPos, ev.data, Math.PI - ease * Math.PI));
          b2.position.copy(this.getLoopPoint(nvU.currentPos, ev.data, Math.PI + ease * Math.PI));
        } else {
          b1.material.color.setHex(this.pal.gold);
          b1.material.emissive.setHex(this.pal.gold);
          b2.material.color.setHex(this.pal.teal);
          b2.material.emissive.setHex(this.pal.teal);
          const curve = this.buildEdgeCurve(ev.data, nvU.currentPos, nvV.currentPos);
          b1.position.copy(curve.getPoint(0.5 - 0.5 * ease));
          b2.position.copy(curve.getPoint(0.5 + 0.5 * ease));
        }
      }
      for (let i = used; i < this.splitBeads.length; i++) {
        this.splitBeads[i].visible = false;
      }
    } else {
      for (const b of this.splitBeads) b.visible = false;
    }

    // 5. Stagger-draw leading tip orbs
    const staggerIds = step?.staggerDrawEdges ?? [];
    if (staggerIds.length > 0 && !this.reducedMotion) {
      let orbIdx = 0;
      for (const edgeId of staggerIds) {
        if (orbIdx >= this.staggerOrbs.length) break;
        const ev = this.edgeVisuals.get(edgeId);
        if (!ev || ev.targetDraw === 0 || ev.currentDraw <= 0.02 || ev.currentDraw >= 0.96) continue;
        const nvU = this.nodeVisuals.get(ev.data.u);
        const nvV = this.nodeVisuals.get(ev.data.v);
        if (!nvU || !nvV || ev.data.isLoop || ev.data.u === ev.data.v) continue;
        const orb = this.staggerOrbs[orbIdx++];
        orb.visible = true;
        const curve = this.buildEdgeCurve(ev.data, nvU.currentPos, nvV.currentPos);
        orb.position.copy(curve.getPoint(ev.currentDraw));
      }
      for (let i = orbIdx; i < this.staggerOrbs.length; i++) {
        this.staggerOrbs[i].visible = false;
      }
    } else {
      for (const o of this.staggerOrbs) o.visible = false;
    }

    // 6. Keep step badges smoothly positioned above moving nodes/edges
    for (const sb of this.stepBadges) {
      if (sb.kind === 'node') {
        const nv = this.nodeVisuals.get(sb.targetId);
        if (!nv || nv.currentOpacity < 0.05) {
          sb.sprite.visible = false;
        } else {
          sb.sprite.visible = true;
          sb.material.opacity = nv.currentOpacity;
          sb.sprite.position.set(nv.currentPos.x, nv.currentPos.y + 0.86, nv.currentPos.z);
        }
      } else {
        const ev = this.edgeVisuals.get(sb.targetId);
        const nvU = ev ? this.nodeVisuals.get(ev.data.u) : undefined;
        const nvV = ev ? this.nodeVisuals.get(ev.data.v) : undefined;
        if (!ev || !nvU || !nvV || (ev.targetDraw === 0 && ev.currentDraw < 0.05)) {
          sb.sprite.visible = false;
        } else {
          sb.sprite.visible = true;
          sb.material.opacity = Math.min(1, ev.currentDraw * 1.4);
          if (ev.data.isLoop || ev.data.u === ev.data.v) {
            const angle = ev.data.loopAngle ?? -Math.PI / 4;
            const offset = new THREE.Vector3(Math.cos(angle) * 0.85, 0.56, Math.sin(angle) * 0.85);
            sb.sprite.position.copy(nvU.currentPos).add(offset);
          } else {
            const curve = this.buildEdgeCurve(ev.data, nvU.currentPos, nvV.currentPos);
            const midPt = curve.getPoint(0.5);
            const dir = nvV.currentPos.clone().sub(nvU.currentPos);
            const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
            if (perp.lengthSq() < 0.001) perp.set(0, 0, 1);
            sb.sprite.position
              .copy(midPt)
              .addScaledVector(perp, 0.24)
              .add(new THREE.Vector3(0, 0.58, 0));
          }
        }
      }
    }
  }

  private startLoop(): void {
    const tick = (now: number) => {
      if (this.disposed) return;
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.staggerElapsed += dt * this.speed;

      if (this.popUpProgress < 1) {
        this.popUpProgress = Math.min(1, this.popUpProgress + dt * 2.1);
        this.applyStepTargets(false);
      }

      const posAlpha = this.reducedMotion ? 1 : Math.min(1, dt * 8.5);
      const colorAlpha = this.reducedMotion ? 1 : Math.min(1, dt * 7.2);
      const drawAlpha = this.reducedMotion ? 1 : Math.min(1, dt * 4.8);
      const step = this.getCurrentStep();
      const activeNodes = new Set(step?.activeNodes ?? []);

      // Smoothly interpolate node positions, scales, halos, opacities, colors
      for (const [id, nv] of this.nodeVisuals) {
        nv.currentPos.lerp(nv.targetPos, posAlpha);
        nv.mesh.position.copy(nv.currentPos);
        const isActive = activeNodes.has(id);
        nv.labelSprite.position.set(
          nv.currentPos.x,
          nv.currentPos.y + (isActive ? 0.54 : 0.45),
          nv.currentPos.z
        );

        let pulseBoost = 1;
        if (nv.pulseTimer > 0) {
          nv.pulseTimer = Math.max(0, nv.pulseTimer - dt);
          pulseBoost = 1 + Math.sin((nv.pulseTimer / 0.45) * Math.PI) * 0.24;
        }

        nv.currentScale += (nv.targetScale - nv.currentScale) * posAlpha;
        nv.mesh.scale.setScalar(Math.max(0.01, nv.currentScale * pulseBoost));

        const targetHaloOpacity = isActive ? 0.72 * nv.targetOpacity : 0;
        const targetHaloScale = isActive ? 1.15 : 0.7;
        nv.haloScale += (targetHaloScale - nv.haloScale) * posAlpha;
        nv.selectionHalo.scale.setScalar(nv.haloScale);
        nv.selectionHalo.position.set(nv.currentPos.x, nv.currentPos.y - 0.12, nv.currentPos.z);
        nv.selectionHalo.material.opacity +=
          (targetHaloOpacity - nv.selectionHalo.material.opacity) * colorAlpha;

        nv.currentColor.lerp(nv.targetColor, colorAlpha);
        nv.currentEmissive.lerp(nv.targetEmissive, colorAlpha);
        nv.currentEmissiveInt += (nv.targetEmissiveInt - nv.currentEmissiveInt) * colorAlpha;
        nv.currentOpacity += (nv.targetOpacity - nv.currentOpacity) * colorAlpha;

        nv.mesh.material.color.copy(nv.currentColor);
        nv.mesh.material.emissive.copy(nv.currentEmissive);
        nv.mesh.material.emissiveIntensity = nv.currentEmissiveInt;
        nv.mesh.material.opacity = nv.currentOpacity;
        nv.labelMat.opacity = nv.currentOpacity;

        if (nv.targetOpacity === 0 && nv.currentOpacity < 0.03) {
          nv.mesh.visible = false;
          nv.selectionHalo.visible = false;
          nv.labelSprite.visible = false;
        }
      }

      // Smoothly interpolate edge colors, opacities, radius, and progressive staggered draw range
      for (const ev of this.edgeVisuals.values()) {
        ev.currentColor.lerp(ev.targetColor, colorAlpha);
        ev.currentEmissive.lerp(ev.targetEmissive, colorAlpha);
        ev.currentEmissiveInt += (ev.targetEmissiveInt - ev.currentEmissiveInt) * colorAlpha;
        ev.currentOpacity += (ev.targetOpacity - ev.currentOpacity) * colorAlpha;
        ev.currentRadius += (ev.targetRadius - ev.currentRadius) * posAlpha;

        if (ev.targetDraw === 0 || this.staggerElapsed >= ev.drawDelay) {
          ev.currentDraw += (ev.targetDraw - ev.currentDraw) * drawAlpha;
        }

        ev.mesh.material.color.copy(ev.currentColor);
        ev.mesh.material.emissive.copy(ev.currentEmissive);
        ev.mesh.material.emissiveIntensity = ev.currentEmissiveInt;
        ev.mesh.material.opacity = ev.currentOpacity;
        if (ev.labelMat) {
          ev.labelMat.opacity =
            Math.min(1, ev.currentDraw * 1.4) * (ev.targetOpacity > 0 ? 1 : ev.currentOpacity);
        }

        if (ev.totalIndexCount > 0) {
          const drawCount =
            ev.currentDraw >= 0.995
              ? ev.totalIndexCount
              : Math.max(0, Math.floor((ev.totalIndexCount * ev.currentDraw) / 6) * 6);
          ev.mesh.geometry.setDrawRange(0, drawCount);
        }

        if (ev.targetDraw === 0 && ev.currentDraw < 0.03) {
          ev.mesh.visible = false;
          if (ev.labelSprite) ev.labelSprite.visible = false;
        }
      }

      this.rebuildAllEdges(false);
      this.updateWalkOrb(dt);
      this.updateManimEffects(dt);

      if (this.camAnimActive) {
        const camAlpha = Math.min(1, dt * 5.2);
        this.camera.position.lerp(this.camTargetPos, camAlpha);
        this.controls.target.lerp(this.camTargetLook, camAlpha);
        if (
          this.camera.position.distanceTo(this.camTargetPos) < 0.03 &&
          this.controls.target.distanceTo(this.camTargetLook) < 0.03
        ) {
          this.camAnimActive = false;
        }
      }

      if (this.isPlaying && this.spec?.steps && this.spec.steps.length > 1) {
        this.stepAutoTimer += dt * this.speed;
        const curStep = this.getCurrentStep();
        const interval = curStep?.walkSequence || curStep?.endpointSplitEdges ? 3.8 : 2.8;
        if (this.stepAutoTimer >= interval) {
          this.stepAutoTimer = 0;
          const next = (this.stepIndex + 1) % this.spec.steps.length;
          this.setStep(next, true);
        }
      }

      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  public resize(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(200, parent.clientWidth);
    const h = Math.max(200, parent.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.clearGraphMeshes();
    if (this.gridHelper) {
      this.gridHelper.geometry.dispose();
      (this.gridHelper.material as THREE.Material).dispose();
    }
    if (this.shadowPlane) {
      this.shadowPlane.geometry.dispose();
      this.shadowPlane.material.dispose();
    }
    if (this.plinthRing) {
      this.plinthRing.geometry.dispose();
      this.plinthRing.material.dispose();
    }
    if (this.walkOrb) {
      this.walkOrb.geometry.dispose();
      this.walkOrb.material.dispose();
    }
    if (this.warningRing) {
      this.warningRing.geometry.dispose();
      this.warningRing.material.dispose();
    }
    for (const b of this.cutBursts) {
      b.mesh.geometry.dispose();
      b.mesh.material.dispose();
    }
    for (const w of this.waveRings) {
      w.geometry.dispose();
      w.material.dispose();
    }
    for (const p of this.pulseBeads) {
      p.geometry.dispose();
      p.material.dispose();
    }
    for (const s of this.splitBeads) {
      s.geometry.dispose();
      s.material.dispose();
    }
    for (const o of this.staggerOrbs) {
      o.geometry.dispose();
      o.material.dispose();
    }
    this.controls.dispose();
    this.renderer.dispose();
  }
}
