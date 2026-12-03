import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { GraphAnimationStep, GraphEdge, GraphSpec } from '../types/graph';
import {
  bookOpenAngleAt,
  buildPopUpTimeline,
  clamp01,
  edgeUnfoldAt,
  nodeRiseAt,
} from './animation';
import { DEFAULT_LOOP_ANGLE } from '../math/figureGeometry2d';
import { layoutEdgeLabels3D, type EdgeLabelItem3D, type LabelObstacle3D } from './edgeLabels3d';
import { RenderScheduler } from './renderScheduler';
import { PaperRisers } from './risers';
import { BOOK_SURFACE_Y, StorybookStage } from './book';
import { AnchoredLoopCurve, buildEdgeCurve } from './curves';
import { createTextSprite } from './labels';
import { DARK_PALETTE, LIGHT_PALETTE, groupToColor, type Palette, type ThemeMode } from './palette';
import type {
  CutBurstVisual,
  EdgeVisual,
  NodeVisual,
  PartitionHaloVisual,
  StepBadgeVisual,
} from './visuals';

export type { ThemeMode } from './palette';

const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 3.65, 7.1);
const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, 0, 0);

export class Graph3DEngine {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private graphGroup: THREE.Group;

  // Storybook 3D base stage
  private bookBaseGroup: THREE.Group;
  private book: StorybookStage | null = null;
  private risers: PaperRisers | null = null;

  private hemiLight: THREE.HemisphereLight | null = null;
  private keyLight: THREE.DirectionalLight | null = null;
  private rimLight: THREE.DirectionalLight | null = null;

  private spec: GraphSpec | null = null;
  private pal: Palette = LIGHT_PALETTE;

  private nodeVisuals = new Map<string, NodeVisual>();
  private edgeVisuals = new Map<string, EdgeVisual>();
  private walkOrb: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial> | null = null;
  private warningRing: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial> | null = null;

  // Effect pools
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

  // Free camera + never-hijack user orbit state
  private camAnimActive = false;
  private hasCustomStepCam = false;
  private userInteractedCamera = false;
  private camTargetPos = DEFAULT_CAMERA_POS.clone();
  private camTargetLook = DEFAULT_CAMERA_TARGET.clone();

  // Direct vertex dragging (Raycaster)
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private dragPlane = new THREE.Plane();
  private dragHitPoint = new THREE.Vector3();
  private dragStartWorld = new THREE.Vector3();
  private dragStartOffset = new THREE.Vector3();
  private draggingNodeId: string | null = null;

  private stepIndex = 0;
  private isPlaying = false;
  private autoAdvanceSteps = true;
  private speed = 1;
  private popUpProgress = 0;
  /** Seconds since the pop-up sequence started */
  private popElapsed = 0;
  private popDuration = 1.45;
  /** Vertices are locked by default; dragging only after an explicit unlock. */
  private verticesLocked = true;
  private coarsePointer = false;
  private scheduler: RenderScheduler;
  private lastCamKey = '';
  private labelsDirty = true;
  private flattenFactor = 1; // 1 = full 3D, 0 = folded flat on book
  private walkTimer = 0;
  private stepAutoTimer = 0;
  private disposed = false;
  private reducedMotion = false;

  public onStepChange?: (idx: number) => void;

  private boundPointerDown: (e: PointerEvent) => void;
  private boundPointerMove: (e: PointerEvent) => void;
  private boundPointerUp: (e: PointerEvent) => void;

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
    this.coarsePointer =
      typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches);
    // Phones/tablets: cap the pixel ratio and use the cheaper PCF shadow filter
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.coarsePointer ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    // PCFSoftShadowMap was removed in three r18x (it logs a warning and falls back); use PCFShadowMap directly
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    this.scene = new THREE.Scene();
    this.bookBaseGroup = new THREE.Group();
    this.scene.add(this.bookBaseGroup);
    this.graphGroup = new THREE.Group();
    this.scene.add(this.graphGroup);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    this.camera.position.copy(DEFAULT_CAMERA_POS);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = true;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 18;
    this.controls.maxPolarAngle = Math.PI * 0.56;
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    this.controls.addEventListener('start', () => {
      this.camAnimActive = false;
      this.userInteractedCamera = true;
      this.requestRender();
    });
    this.controls.addEventListener('change', () => this.requestRender());

    this.scheduler = new RenderScheduler((dt) => this.tick(dt), canvas);

    this.boundPointerDown = (e) => this.handlePointerDown(e);
    this.boundPointerMove = (e) => this.handlePointerMove(e);
    this.boundPointerUp = (e) => this.handlePointerUp(e);
    this.canvas.addEventListener('pointerdown', this.boundPointerDown);
    this.canvas.addEventListener('pointermove', this.boundPointerMove);
    this.canvas.addEventListener('pointerup', this.boundPointerUp);
    this.canvas.addEventListener('pointercancel', this.boundPointerUp);

    this.setupLights();
    this.setupStorybookFloor();
    this.risers = new PaperRisers(this.graphGroup, this.pal);
    this.setupWalkIndicators();
    this.setupEffectPools();
    this.resize();
    this.requestRender();
  }

  /** Wake the on-demand render loop. */
  public requestRender(): void {
    this.scheduler?.request();
  }

  /** Lock (default) or unlock free dragging of vertices. Camera orbit always works. */
  public setVerticesLocked(locked: boolean): void {
    this.verticesLocked = locked;
    if (locked && this.draggingNodeId) {
      this.draggingNodeId = null;
      this.controls.enabled = true;
    }
    this.canvas.style.cursor = 'default';
    this.requestRender();
  }

  public isVerticesLocked(): boolean {
    return this.verticesLocked;
  }

  /** Puts every dragged vertex back where the figure defines it. */
  public resetLayout(): void {
    for (const nv of this.nodeVisuals.values()) nv.dragOffset.set(0, 0, 0);
    this.applyStepTargets(false);
    this.labelsDirty = true;
    this.requestRender();
  }

  private updatePointerNdc(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    this.pointerNdc.x = ((e.clientX - rect.left) / w) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / h) * 2 + 1;
  }

  private handlePointerDown(e: PointerEvent): void {
    if (this.verticesLocked) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.updatePointerNdc(e);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const candidateMeshes: THREE.Object3D[] = [];
    const meshToId = new Map<THREE.Object3D, string>();
    for (const [id, nv] of this.nodeVisuals) {
      if (!nv.mesh.visible || nv.currentOpacity < 0.25) continue;
      candidateMeshes.push(nv.mesh);
      meshToId.set(nv.mesh, id);
    }
    const hits = this.raycaster.intersectObjects(candidateMeshes, false);
    if (hits.length === 0) return;

    const hitId = meshToId.get(hits[0].object);
    if (!hitId) return;
    const nv = this.nodeVisuals.get(hitId);
    if (!nv) return;

    this.draggingNodeId = hitId;
    this.controls.enabled = false;
    this.camAnimActive = false;
    this.canvas.style.cursor = 'grabbing';
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events without active pointerId
    }

    const viewDir = new THREE.Vector3();
    this.camera.getWorldDirection(viewDir);
    this.dragPlane.setFromNormalAndCoplanarPoint(viewDir.negate(), nv.currentPos);
    if (this.raycaster.ray.intersectPlane(this.dragPlane, this.dragHitPoint)) {
      this.dragStartWorld.copy(this.dragHitPoint);
    } else {
      this.dragStartWorld.copy(nv.currentPos);
    }
    this.dragStartOffset.copy(nv.dragOffset);
  }

  private handlePointerMove(e: PointerEvent): void {
    this.updatePointerNdc(e);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    if (this.draggingNodeId) {
      const nv = this.nodeVisuals.get(this.draggingNodeId);
      if (!nv) return;
      if (this.raycaster.ray.intersectPlane(this.dragPlane, this.dragHitPoint)) {
        const delta = this.dragHitPoint.clone().sub(this.dragStartWorld);
        nv.dragOffset.copy(this.dragStartOffset).add(delta);
        const rawTarget = nv.targetPos.clone();
        this.applyStepTargets(false);
        // Clamp above open book surface so vertices cannot sink below the page
        if (nv.targetPos.y < -1.16) {
          nv.dragOffset.y += -1.16 - nv.targetPos.y;
          this.applyStepTargets(false);
        }
        void rawTarget;
        nv.currentPos.copy(nv.targetPos);
        nv.mesh.position.copy(nv.currentPos);
        this.requestRender();
      }
      return;
    }

    if (e.pointerType === 'mouse' && !this.verticesLocked) {
      const candidateMeshes = Array.from(this.nodeVisuals.values())
        .filter((n) => n.mesh.visible && n.currentOpacity >= 0.25)
        .map((n) => n.mesh);
      const hits = this.raycaster.intersectObjects(candidateMeshes, false);
      this.canvas.style.cursor = hits.length > 0 ? 'grab' : 'default';
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.draggingNodeId) return;
    this.draggingNodeId = null;
    this.controls.enabled = true;
    this.canvas.style.cursor = 'default';
    try {
      if (this.canvas.hasPointerCapture(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore synthetic events
    }
  }

  private setupLights(): void {
    this.hemiLight = new THREE.HemisphereLight(this.pal.hemiSky, this.pal.hemiGround, 0.95);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff8ec, 1.35);
    this.keyLight.position.set(4.5, 9.5, 5.5);
    this.keyLight.castShadow = true;
    const mapSize = this.coarsePointer ? 512 : 1024;
    this.keyLight.shadow.mapSize.set(mapSize, mapSize);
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

  private setupStorybookFloor(): void {
    if (!this.book) {
      this.book = new StorybookStage(this.scene, this.bookBaseGroup, this.pal);
    } else {
      this.book.setPalette(this.pal);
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
          opacity: 0.14,
          side: THREE.DoubleSide,
        });
        const disc = new THREE.Mesh(discGeo, discMat);
        disc.rotation.x = -Math.PI / 2;
        disc.position.set(cx, BOOK_SURFACE_Y + 0.025, cz);
        this.graphGroup.add(disc);

        const ringGeo = new THREE.RingGeometry(radius - 0.04, radius, 48);
        const ringMat = new THREE.MeshBasicMaterial({
          color: hex,
          transparent: true,
          opacity: 0.58,
          side: THREE.DoubleSide,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(cx, BOOK_SURFACE_Y + 0.03, cz);
        this.graphGroup.add(ring);

        const lbl = createTextSprite(specHalo.label, this.pal, {
          small: true,
          accentHex: cssHex,
          borderOverride: cssHex,
          scaleMult: 0.9,
        });
        lbl.sprite.position.set(cx, BOOK_SURFACE_Y + 0.24, cz + radius * 0.72);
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

    if (step.nodeBadges) {
      for (const [nodeId, badgeText] of Object.entries(step.nodeBadges)) {
        const nv = this.nodeVisuals.get(nodeId);
        if (!nv) continue;
        const badge = createTextSprite(badgeText, this.pal, {
          small: true,
          bgOverride: `#${this.pal.gold.toString(16).padStart(6, '0')}`,
          textOverride: '#FCFAF5',
          borderOverride: '#FCFAF5',
          scaleMult: 0.78,
        });
        badge.sprite.renderOrder = 15;
        badge.sprite.position.set(nv.currentPos.x, nv.currentPos.y + 0.96, nv.currentPos.z);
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

    if (step.edgeBadges) {
      for (const [edgeId, badgeText] of Object.entries(step.edgeBadges)) {
        const ev = this.edgeVisuals.get(edgeId);
        if (!ev) continue;
        const badge = createTextSprite(badgeText, this.pal, {
          small: true,
          bgOverride: `#${this.pal.teal.toString(16).padStart(6, '0')}`,
          textOverride: '#FCFAF5',
          borderOverride: '#FCFAF5',
          scaleMult: 0.78,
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
    this.setupStorybookFloor();
    this.risers?.setPalette(this.pal);
    if (this.spec) {
      // Theme switch must not reset the user's camera or dragged layout
      const savedStep = this.stepIndex;
      const savedOffsets = new Map(
        Array.from(this.nodeVisuals.entries()).map(([id, nv]) => [id, nv.dragOffset.clone()])
      );
      const savedCam = this.camera.position.clone();
      const savedTarget = this.controls.target.clone();
      const savedUserCam = this.userInteractedCamera;
      this.loadGraph(this.spec, theme, true);
      for (const [id, off] of savedOffsets) this.nodeVisuals.get(id)?.dragOffset.copy(off);
      this.setStep(savedStep, false);
      this.applyStepTargets(false);
      for (const nv of this.nodeVisuals.values()) nv.currentPos.copy(nv.targetPos);
      this.camera.position.copy(savedCam);
      this.controls.target.copy(savedTarget);
      this.userInteractedCamera = savedUserCam;
      this.controls.update();
      this.rebuildAllEdges(true);
    }
    this.requestRender();
  }

  private clearGraphMeshes(): void {
    this.clearStepAnnotations();
    this.draggingNodeId = null;
    this.controls.enabled = true;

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
    this.risers?.clear();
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
    this.popElapsed = 0;
    const timeline = buildPopUpTimeline(
      spec.nodes.map((n) => ({ id: n.id, x: n.x3d, z: n.z3d })),
      spec.edges
    );
    this.popDuration = timeline.duration;
    this.labelsDirty = true;
    this.stepIndex = spec.defaultStep ?? 0;
    this.walkTimer = 0;
    this.waveTimer = 0;
    this.pulseTimer = 0;
    this.splitTimer = 0;
    this.staggerElapsed = 0;
    this.hasCustomStepCam = false;
    this.userInteractedCamera = false;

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
      const flatPos = new THREE.Vector3(nxFlat, BOOK_SURFACE_Y + 0.1, nzFlat);
      const basePos = new THREE.Vector3(n.x3d, n.y3d, n.z3d);
      const startPos = skipPopUp || this.reducedMotion ? basePos.clone() : flatPos.clone();
      const popDelay = timeline.nodeStart[n.id] ?? 0;

      mesh.position.copy(startPos);
      mesh.visible = !isHidden;
      selectionHalo.position.set(startPos.x, startPos.y - 0.12, startPos.z);
      this.graphGroup.add(mesh);
      this.graphGroup.add(selectionHalo);

      const lbl = createTextSprite(n.label, this.pal, {
        small: false,
        accentHex: `#${colorHex.toString(16).padStart(6, '0')}`,
      });
      lbl.sprite.position.set(startPos.x, startPos.y + 0.44, startPos.z);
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
        dragOffset: new THREE.Vector3(),
        popDelay,
        popLift: skipPopUp || this.reducedMotion ? 1 : 0,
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
      const isHidden =
        initialHiddenEdges.has(e.id) || initialHiddenNodes.has(e.u) || initialHiddenNodes.has(e.v);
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
        popStart: timeline.edgeStart[e.id] ?? 0,
        popDraw: skipPopUp || this.reducedMotion ? 1 : 0,
      });
    }

    this.applyStepTargets(false);
    this.rebuildAllEdges(true);
    this.rebuildStepAnnotations();
    this.resetCamera();
    this.requestRender();
  }

  public replayPopUp(): void {
    if (this.reducedMotion) return;
    this.popUpProgress = 0;
    this.popElapsed = 0;
    this.flattenFactor = 1;
    for (const nv of this.nodeVisuals.values()) {
      nv.currentPos.copy(nv.flatPos);
      nv.popLift = 0;
    }
    for (const ev of this.edgeVisuals.values()) ev.popDraw = 0;
    this.applyStepTargets(false);
    this.rebuildAllEdges(true);
    this.requestRender();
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
    if (!this.reducedMotion && stepChanged && !this.userInteractedCamera) {
      if (step?.cameraPos || step?.cameraTarget) {
        this.camTargetPos.set(...(step.cameraPos ?? [0, 3.65, 7.1]));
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
    this.labelsDirty = true;
    this.requestRender();
  }

  public setPlaying(playing: boolean, autoAdvanceSteps = true): void {
    this.isPlaying = playing;
    this.autoAdvanceSteps = autoAdvanceSteps;
    this.stepAutoTimer = 0;
    if (!playing) {
      if (this.walkOrb) this.walkOrb.visible = false;
      if (this.warningRing) this.warningRing.visible = false;
      for (const w of this.waveRings) w.visible = false;
      for (const p of this.pulseBeads) p.visible = false;
      for (const s of this.splitBeads) s.visible = false;
      for (const o of this.staggerOrbs) o.visible = false;
    }
    this.requestRender();
  }

  public setSpeed(speed: number): void {
    this.speed = speed;
  }

  public setFlattenFactor(factor: number): void {
    this.flattenFactor = Math.max(0, Math.min(1, factor));
    this.applyStepTargets(false);
    this.requestRender();
  }

  public resetCamera(): void {
    this.camAnimActive = false;
    this.hasCustomStepCam = false;
    this.userInteractedCamera = false;
    this.camera.position.copy(DEFAULT_CAMERA_POS);
    this.controls.target.copy(DEFAULT_CAMERA_TARGET);
    this.controls.update();
    this.requestRender();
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
      const dest = nv.basePos.clone();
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

      const localPop = this.popUpProgress >= 1 ? 1 : nodeRiseAt(this.popElapsed, nv.popDelay);
      nv.popLift = localPop;
      const lift = localPop * this.flattenFactor;
      nv.targetPos.lerpVectors(nv.flatPos, dest, lift).add(nv.dragOffset);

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
      // edges incident to a hidden vertex are hidden too (no dangling tubes)
      const isHidden = hiddenEdges.has(id) || hiddenNodes.has(ev.data.u) || hiddenNodes.has(ev.data.v);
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
    return buildEdgeCurve(e, p1, p2);
  }

  private rebuildAllEdges(force = false): boolean {
    let changed = false;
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
      changed = true;

      ev.mesh.geometry.dispose();
      ev.mesh.position.set(0, 0, 0);
      ev.mesh.rotation.set(0, 0, 0);

      if (ev.data.isLoop || ev.data.u === ev.data.v) {
        const angle = ev.data.loopAngle ?? DEFAULT_LOOP_ANGLE;
        const loopCurve = new AnchoredLoopCurve(p1, angle, 0.34);
        const tube = new THREE.TubeGeometry(loopCurve, 36, radius, 12, true);
        ev.mesh.geometry = tube;
        ev.totalIndexCount = tube.index
          ? tube.index.count
          : tube.attributes.position.count;
        if (ev.labelSprite) {
          const apex = loopCurve.getPoint(0.5);
          ev.labelSprite.position.set(apex.x, apex.y + 0.24, apex.z);
        }
      } else {
        const dist = p1.distanceTo(p2);
        if (dist < 0.02) {
          ev.mesh.geometry = new THREE.BufferGeometry();
          ev.totalIndexCount = 0;
          continue;
        }
        const curve = this.buildEdgeCurve(ev.data, p1, p2);
        ev.curve = curve;
        const tube = new THREE.TubeGeometry(curve, 28, radius, 10, false);
        ev.mesh.geometry = tube;
        ev.totalIndexCount = tube.index
          ? tube.index.count
          : tube.attributes.position.count;
        if (ev.labelSprite && !ev.labelPlaced) {
          const midPt = curve.getPoint(0.5);
          ev.labelSprite.position.set(midPt.x, midPt.y + 0.28, midPt.z);
        }
      }

      if (ev.totalIndexCount > 0) {
        const draw = ev.currentDraw * ev.popDraw;
        const drawCount =
          draw >= 0.999
            ? ev.totalIndexCount
            : Math.max(0, Math.floor((ev.totalIndexCount * draw) / 6) * 6);
        ev.mesh.geometry.setDrawRange(0, drawCount);
      }
    }
    if (changed) this.labelsDirty = true;
    return changed;
  }

  /**
   * Screen-space edge-label collision avoidance (crossing edges such as k / l):
   * labels slide along their own edge or are nudged sideways.
   */
  private layoutEdgeLabels(): void {
    const items: EdgeLabelItem3D[] = [];
    for (const ev of this.edgeVisuals.values()) {
      if (!ev.labelSprite || !ev.curve) continue;
      if (ev.data.isLoop || ev.data.u === ev.data.v) continue;
      if (ev.targetDraw === 0 || !ev.mesh.visible) continue;
      items.push({ id: ev.data.id, curve: ev.curve, sprite: ev.labelSprite });
    }
    if (items.length === 0) return;
    const obstacles: LabelObstacle3D[] = [];
    for (const nv of this.nodeVisuals.values()) {
      if (!nv.mesh.visible || nv.targetOpacity === 0) continue;
      obstacles.push({ pos: nv.targetPos, radius: 0.26 * nv.targetScale });
      obstacles.push({ pos: nv.labelSprite.position, sprite: nv.labelSprite });
    }
    for (const ev of this.edgeVisuals.values()) {
      if (ev.labelSprite && (ev.data.isLoop || ev.data.u === ev.data.v) && ev.mesh.visible) {
        obstacles.push({ pos: ev.labelSprite.position, sprite: ev.labelSprite });
      }
    }
    const size = new THREE.Vector2();
    this.renderer.getSize(size);
    const placed = layoutEdgeLabels3D(items, obstacles, this.camera, {
      width: Math.max(1, size.x),
      height: Math.max(1, size.y),
    });
    for (const [id, pos] of placed) {
      const ev = this.edgeVisuals.get(id);
      if (!ev?.labelSprite) continue;
      ev.labelSprite.position.copy(pos);
      ev.labelPlaced = true;
    }
  }

  private updateWalkOrb(dt: number): void {
    if (!this.walkOrb || !this.warningRing) return;
    const step = this.getCurrentStep();
    const seq = step?.walkSequence;
    if (!this.isPlaying || !seq || seq.length < 2) {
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
    if (ev && (ev.data.isLoop || ev.data.u === ev.data.v)) {
      // travel around the loop instead of sitting still on its vertex
      this.walkOrb.position.copy(this.getLoopPoint(fromNode.currentPos, ev.data, t * Math.PI * 2));
    } else if (ev) {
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
    const angle = e.loopAngle ?? DEFAULT_LOOP_ANGLE;
    const loopCurve = new AnchoredLoopCurve(pVertex, angle, 0.34);
    const t = (((angleTheta / (Math.PI * 2)) % 1) + 1) % 1;
    return loopCurve.getPoint(t);
  }

  private updateManimEffects(dt: number): void {
    const step = this.getCurrentStep();

    // 1. Cut bursts (transient feedback when switching step)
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

    // 2. BFS expanding wave rings (only while playing)
    const waveOriginId = step?.waveOriginNode;
    const originNode = waveOriginId ? this.nodeVisuals.get(waveOriginId) : undefined;
    if (this.isPlaying && originNode && !this.reducedMotion) {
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

    // 3. Flowing edge energy pulse beads (only while playing)
    const pulseIds = step?.pulseEdges ?? [];
    if (this.isPlaying && pulseIds.length > 0 && !this.reducedMotion) {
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

    // 4. Endpoint Split Tokens (only while playing)
    const splitIds = step?.endpointSplitEdges ?? [];
    if (this.isPlaying && splitIds.length > 0 && !this.reducedMotion) {
      this.splitTimer = (this.splitTimer + dt * 0.72 * this.speed) % 1;
      let used = 0;
      for (let idx = 0; idx < splitIds.length && used + 1 < this.splitBeads.length; idx++) {
        const ev = this.edgeVisuals.get(splitIds[idx]);
        if (!ev || ev.targetDraw === 0 || ev.currentDraw < 0.75) continue;
        const nvU = this.nodeVisuals.get(ev.data.u);
        const nvV = this.nodeVisuals.get(ev.data.v);
        if (!nvU || !nvV) continue;

        const phase = (this.splitTimer + idx * 0.13) % 1;
        const ease = 1 - Math.pow(1 - phase, 2);
        const b1 = this.splitBeads[used++];
        const b2 = this.splitBeads[used++];
        b1.visible = true;
        b2.visible = true;

        if (ev.data.isLoop || ev.data.u === ev.data.v) {
          b1.material.color.setHex(this.pal.clay);
          b1.material.emissive.setHex(this.pal.clay);
          b2.material.color.setHex(this.pal.clay);
          b2.material.emissive.setHex(this.pal.clay);
          b1.position.copy(this.getLoopPoint(nvU.currentPos, ev.data, Math.PI * (1 - ease)));
          b2.position.copy(this.getLoopPoint(nvU.currentPos, ev.data, Math.PI * (1 + ease)));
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

    // 6. Keep step badges smoothly positioned above moving/dragged nodes/edges
    for (const sb of this.stepBadges) {
      if (sb.kind === 'node') {
        const nv = this.nodeVisuals.get(sb.targetId);
        if (!nv || nv.currentOpacity < 0.05) {
          sb.sprite.visible = false;
        } else {
          sb.sprite.visible = true;
          sb.material.opacity = nv.currentOpacity;
          sb.sprite.position.set(nv.currentPos.x, nv.currentPos.y + 0.95, nv.currentPos.z);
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
            const angle = ev.data.loopAngle ?? DEFAULT_LOOP_ANGLE;
            const loopCurve = new AnchoredLoopCurve(nvU.currentPos, angle, 0.34);
            const apex = loopCurve.getPoint(0.5);
            sb.sprite.position.set(apex.x + Math.cos(angle) * 0.25, apex.y + 0.56, apex.z + Math.sin(angle) * 0.25);
          } else {
            const curve = this.buildEdgeCurve(ev.data, nvU.currentPos, nvV.currentPos);
            const midPt = curve.getPoint(0.5);
            const dir = nvV.currentPos.clone().sub(nvU.currentPos);
            const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
            if (perp.lengthSq() < 0.001) perp.set(0, 0, 1);
            sb.sprite.position
              .copy(midPt)
              .addScaledVector(perp, 0.22)
              .add(new THREE.Vector3(0, 0.62, 0));
          }
        }
      }
    }
  }

  private updatePopUpStorybookStage(): void {
    const popping = this.popUpProgress < 1;
    this.book?.setLeafAngle(popping ? bookOpenAngleAt(this.popElapsed) : 0.04);

    let liftSum = 0;
    let liftCount = 0;
    const items: { id: string; pos: THREE.Vector3; lift: number }[] = [];
    for (const [id, nv] of this.nodeVisuals) {
      if (!nv.mesh.visible || nv.currentOpacity < 0.2) continue;
      const lift = clamp01(nv.popLift) * this.flattenFactor;
      liftSum += lift;
      liftCount++;
      items.push({ id, pos: nv.currentPos, lift });
    }
    const avgLift = liftCount ? liftSum / liftCount : 1;
    // Shadows grow as the card stock rises off the page
    this.book?.setShadowStrength(0.2 + 0.8 * avgLift);

    // Paper risers: visible while popping (fading out at the end) or when the lift slider is partial
    let riserOpacity = 0;
    if (popping) {
      const p = this.popUpProgress;
      riserOpacity = p < 0.8 ? Math.min(1, p * 6) : Math.max(0, (1 - p) / 0.2);
    } else if (this.flattenFactor > 0.04 && this.flattenFactor < 0.96) {
      riserOpacity = 0.75;
    }
    this.risers?.update(items, riserOpacity);
  }

  private tick(dt: number): boolean {
    if (this.disposed) return false;
    let motion = 0;
    this.staggerElapsed += dt * this.speed;

    // Storybook pop-up sequence (~1.2–1.6 s): book opens, vertices rise one after
    // another with a soft spring, then each edge unfolds from its endpoints.
    const popping = this.popUpProgress < 1;
    if (popping) {
      this.popElapsed += dt;
      this.popUpProgress = Math.min(1, this.popElapsed / Math.max(0.1, this.popDuration));
      this.applyStepTargets(false);
      for (const ev of this.edgeVisuals.values()) {
        ev.popDraw = this.popUpProgress >= 1 ? 1 : edgeUnfoldAt(this.popElapsed, ev.popStart);
      }
      if (this.popUpProgress >= 1) {
        for (const nv of this.nodeVisuals.values()) nv.popLift = 1;
      }
      motion += 1;
    }

    const posAlpha = this.reducedMotion ? 1 : Math.min(1, dt * 8.5);
    const colorAlpha = this.reducedMotion ? 1 : Math.min(1, dt * 7.2);
    const drawAlpha = this.reducedMotion ? 1 : Math.min(1, dt * 4.8);
    const step = this.getCurrentStep();
    const activeNodes = new Set(step?.activeNodes ?? []);

    for (const [id, nv] of this.nodeVisuals) {
      if (this.draggingNodeId !== id) {
        if (popping) {
          nv.currentPos.copy(nv.targetPos); // keep the spring overshoot crisp
        } else {
          const d = nv.currentPos.distanceTo(nv.targetPos);
          if (d < 1e-4) nv.currentPos.copy(nv.targetPos);
          else {
            nv.currentPos.lerp(nv.targetPos, posAlpha);
            motion += d;
          }
        }
      }
      nv.mesh.position.copy(nv.currentPos);
      const isActive = activeNodes.has(id);
      nv.labelSprite.position.set(
        nv.currentPos.x,
        nv.currentPos.y + (isActive ? 0.54 : 0.44),
        nv.currentPos.z
      );

      let pulseBoost = 1;
      if (nv.pulseTimer > 0) {
        nv.pulseTimer = Math.max(0, nv.pulseTimer - dt);
        pulseBoost = 1 + Math.sin((nv.pulseTimer / 0.45) * Math.PI) * 0.24;
        motion += 1;
      }
      const popScale = popping ? 0.3 + 0.7 * Math.min(1.12, Math.max(0, nv.popLift)) : 1;

      motion += Math.abs(nv.targetScale - nv.currentScale);
      nv.currentScale += (nv.targetScale - nv.currentScale) * posAlpha;
      nv.mesh.scale.setScalar(Math.max(0.01, nv.currentScale * pulseBoost * popScale));

      const targetHaloOpacity = isActive ? 0.72 * nv.targetOpacity : 0;
      const targetHaloScale = isActive ? 1.15 : 0.7;
      motion += Math.abs(targetHaloScale - nv.haloScale);
      nv.haloScale += (targetHaloScale - nv.haloScale) * posAlpha;
      nv.selectionHalo.scale.setScalar(nv.haloScale);
      nv.selectionHalo.position.set(nv.currentPos.x, nv.currentPos.y - 0.12, nv.currentPos.z);
      motion += Math.abs(targetHaloOpacity - nv.selectionHalo.material.opacity);
      nv.selectionHalo.material.opacity +=
        (targetHaloOpacity - nv.selectionHalo.material.opacity) * colorAlpha;

      motion +=
        Math.abs(nv.targetOpacity - nv.currentOpacity) +
        Math.abs(nv.targetEmissiveInt - nv.currentEmissiveInt) +
        colorDistance(nv.currentColor, nv.targetColor) +
        colorDistance(nv.currentEmissive, nv.targetEmissive);
      nv.currentColor.lerp(nv.targetColor, colorAlpha);
      nv.currentEmissive.lerp(nv.targetEmissive, colorAlpha);
      nv.currentEmissiveInt += (nv.targetEmissiveInt - nv.currentEmissiveInt) * colorAlpha;
      nv.currentOpacity += (nv.targetOpacity - nv.currentOpacity) * colorAlpha;

      nv.mesh.material.color.copy(nv.currentColor);
      nv.mesh.material.emissive.copy(nv.currentEmissive);
      nv.mesh.material.emissiveIntensity = nv.currentEmissiveInt;
      nv.mesh.material.opacity = nv.currentOpacity;
      // vertex labels fade in once their vertex is mostly up
      nv.labelMat.opacity = nv.currentOpacity * (popping ? clamp01((nv.popLift - 0.55) / 0.4) : 1);

      if (nv.targetOpacity === 0 && nv.currentOpacity < 0.03) {
        nv.mesh.visible = false;
        nv.selectionHalo.visible = false;
        nv.labelSprite.visible = false;
      }
    }

    for (const ev of this.edgeVisuals.values()) {
      motion +=
        Math.abs(ev.targetOpacity - ev.currentOpacity) +
        Math.abs(ev.targetRadius - ev.currentRadius) * 10 +
        Math.abs(ev.targetEmissiveInt - ev.currentEmissiveInt) +
        colorDistance(ev.currentColor, ev.targetColor) +
        colorDistance(ev.currentEmissive, ev.targetEmissive);
      ev.currentColor.lerp(ev.targetColor, colorAlpha);
      ev.currentEmissive.lerp(ev.targetEmissive, colorAlpha);
      ev.currentEmissiveInt += (ev.targetEmissiveInt - ev.currentEmissiveInt) * colorAlpha;
      ev.currentOpacity += (ev.targetOpacity - ev.currentOpacity) * colorAlpha;
      ev.currentRadius += (ev.targetRadius - ev.currentRadius) * posAlpha;

      if (ev.targetDraw === 0 || this.staggerElapsed >= ev.drawDelay) {
        const dd = ev.targetDraw - ev.currentDraw;
        if (Math.abs(dd) < 1e-3) ev.currentDraw = ev.targetDraw;
        else ev.currentDraw += dd * drawAlpha;
        motion += Math.abs(dd);
      } else if (ev.targetDraw !== ev.currentDraw) {
        motion += 1; // waiting for a staggered draw slot
      }

      ev.mesh.material.color.copy(ev.currentColor);
      ev.mesh.material.emissive.copy(ev.currentEmissive);
      ev.mesh.material.emissiveIntensity = ev.currentEmissiveInt;
      ev.mesh.material.opacity = ev.currentOpacity;
      const draw = ev.currentDraw * ev.popDraw;
      if (ev.labelMat) {
        ev.labelMat.opacity =
          Math.min(1, draw * 1.4) * (ev.targetOpacity > 0 ? 1 : ev.currentOpacity);
      }

      if (ev.totalIndexCount > 0) {
        const drawCount =
          draw >= 0.995
            ? ev.totalIndexCount
            : Math.max(0, Math.floor((ev.totalIndexCount * draw) / 6) * 6);
        ev.mesh.geometry.setDrawRange(0, drawCount);
      }

      if (ev.targetDraw === 0 && ev.currentDraw < 0.03) {
        ev.mesh.visible = false;
        if (ev.labelSprite) ev.labelSprite.visible = false;
      }
    }

    this.updatePopUpStorybookStage();
    this.rebuildAllEdges(false);
    this.updateWalkOrb(dt);
    this.updateManimEffects(dt);
    if (this.cutBursts.some((b) => b.active)) motion += 1;

    if (this.camAnimActive && !this.userInteractedCamera && !this.draggingNodeId) {
      const camAlpha = Math.min(1, dt * 5.2);
      this.camera.position.lerp(this.camTargetPos, camAlpha);
      this.controls.target.lerp(this.camTargetLook, camAlpha);
      motion += 1;
      if (
        this.camera.position.distanceTo(this.camTargetPos) < 0.03 &&
        this.controls.target.distanceTo(this.camTargetLook) < 0.03
      ) {
        this.camAnimActive = false;
      }
    }

    if (this.isPlaying && this.autoAdvanceSteps && this.spec?.steps && this.spec.steps.length > 1) {
      this.stepAutoTimer += dt * this.speed;
      const curStep = this.getCurrentStep();
      const interval = curStep?.walkSequence || curStep?.endpointSplitEdges ? 3.8 : 2.8;
      if (this.stepAutoTimer >= interval) {
        this.stepAutoTimer = 0;
        const next = (this.stepIndex + 1) % this.spec.steps.length;
        this.setStep(next, true);
      }
    }

    // OrbitControls.update() returns true while damping is still moving the camera
    const controlsMoving = this.controls.update();

    const e = this.camera.matrixWorld.elements;
    const camKey = `${e[12].toFixed(3)},${e[13].toFixed(3)},${e[14].toFixed(3)},${e[8].toFixed(3)},${e[9].toFixed(3)},${e[10].toFixed(3)}`;
    if (camKey !== this.lastCamKey) {
      this.lastCamKey = camKey;
      this.labelsDirty = true;
    }
    if (this.labelsDirty) {
      this.labelsDirty = false;
      this.layoutEdgeLabels();
    }

    this.renderer.render(this.scene, this.camera);

    const keepGoing =
      popping ||
      this.isPlaying ||
      this.camAnimActive ||
      this.draggingNodeId !== null ||
      controlsMoving ||
      motion > 1e-3;
    return keepGoing;
  }

  public resize(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(200, parent.clientWidth);
    const h = Math.max(180, parent.clientHeight);
    this.camera.aspect = w / h;
    // Portrait phones: keep the horizontal field of view of a landscape stage, so the whole
    // graph fits instead of being cropped at the sides (vertical FOV widens instead).
    this.camera.fov = portraitAwareFov(w / h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.labelsDirty = true;
    this.requestRender();
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.scheduler.dispose();
    this.canvas.removeEventListener('pointerdown', this.boundPointerDown);
    this.canvas.removeEventListener('pointermove', this.boundPointerMove);
    this.canvas.removeEventListener('pointerup', this.boundPointerUp);
    this.canvas.removeEventListener('pointercancel', this.boundPointerUp);

    this.clearGraphMeshes();
    this.book?.dispose();
    this.book = null;

    this.risers?.dispose();
    this.risers = null;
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
    // Release the GL context right away; browsers cap live WebGL contexts (~16) and opening
    // many pop-ups in one session would otherwise lose the oldest context.
    this.renderer.forceContextLoss();
  }
}

function colorDistance(a: THREE.Color, b: THREE.Color): number {
  return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
}

const BASE_VFOV_DEG = 42;
const REF_ASPECT = 1.35;
/** Vertical FOV that keeps the horizontal FOV of a REF_ASPECT stage on narrower screens. */
export function portraitAwareFov(aspect: number): number {
  if (!(aspect > 0) || aspect >= REF_ASPECT) return BASE_VFOV_DEG;
  const half = (BASE_VFOV_DEG * Math.PI) / 360;
  const vfov = (2 * Math.atan((Math.tan(half) * REF_ASPECT) / aspect) * 180) / Math.PI;
  return Math.min(78, vfov);
}
