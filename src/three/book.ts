import * as THREE from 'three';
import type { Palette } from './palette';

export function createBookPageTexture(pal: Palette, isRightSide: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = pal.bookPageBg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Inner subtle gutter shading near spine
  const grad = isRightSide
    ? ctx.createLinearGradient(0, 0, 90, 0)
    : ctx.createLinearGradient(canvas.width - 90, 0, canvas.width, 0);
  if (isRightSide) {
    grad.addColorStop(0, 'rgba(14, 18, 26, 0.14)');
    grad.addColorStop(1, 'rgba(14, 18, 26, 0)');
  } else {
    grad.addColorStop(0, 'rgba(14, 18, 26, 0)');
    grad.addColorStop(1, 'rgba(14, 18, 26, 0.14)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Light drafting graph-paper grid
  ctx.strokeStyle = pal.bookPageInk;
  ctx.lineWidth = 1;
  const step = 32;
  for (let x = step; x < canvas.width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 22);
    ctx.lineTo(x, canvas.height - 22);
    ctx.stroke();
  }
  for (let y = step; y < canvas.height; y += step) {
    ctx.beginPath();
    ctx.moveTo(22, y);
    ctx.lineTo(canvas.width - 22, y);
    ctx.stroke();
  }

  // Delicate folio gold trim
  ctx.strokeStyle = pal.bookPageBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}


export const BOOK_SURFACE_Y = -1.36;

/**
 * The physical open book the graph pops out of: cover board, two paper
 * leaves hinged at the spine, gold crease, ribbon and a shadow catcher.
 */
export class StorybookStage {
  private scene: THREE.Scene;
  private group: THREE.Group;
  private pal: Palette;
  private coverMesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial> | null = null;
  private leftLeaf: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial> | null = null;
  private rightLeaf: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial> | null = null;
  private leftTex: THREE.CanvasTexture | null = null;
  private rightTex: THREE.CanvasTexture | null = null;
  private spineCrease: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial> | null = null;
  private ribbon: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial> | null = null;
  shadowPlane: THREE.Mesh<THREE.PlaneGeometry, THREE.ShadowMaterial> | null = null;

  constructor(scene: THREE.Scene, group: THREE.Group, pal: Palette) {
    this.scene = scene;
    this.group = group;
    this.pal = pal;
    this.setPalette(pal);
  }

  private disposeTextures(): void {
    if (this.leftTex) {
      this.leftTex.dispose();
      this.leftTex = null;
    }
    if (this.rightTex) {
      this.rightTex.dispose();
      this.rightTex = null;
    }
  }

  /** (Re)builds page textures and recolours the book for the palette. */
  setPalette(pal: Palette): void {
    this.pal = pal;
    this.disposeTextures();
    this.leftTex = createBookPageTexture(this.pal, false);
    this.rightTex = createBookPageTexture(this.pal, true);

    if (!this.coverMesh) {
      const coverGeo = new THREE.BoxGeometry(8.5, 0.1, 5.5);
      const coverMat = new THREE.MeshStandardMaterial({
        color: this.pal.bookCover,
        roughness: 0.65,
        metalness: 0.08,
      });
      this.coverMesh = new THREE.Mesh(coverGeo, coverMat);
      this.coverMesh.position.set(0, BOOK_SURFACE_Y - 0.08, 0);
      this.coverMesh.receiveShadow = true;
      this.group.add(this.coverMesh);

      const creaseGeo = new THREE.BoxGeometry(0.14, 0.06, 5.22);
      const creaseMat = new THREE.MeshStandardMaterial({
        color: this.pal.gold,
        roughness: 0.45,
        metalness: 0.25,
      });
      this.spineCrease = new THREE.Mesh(creaseGeo, creaseMat);
      this.spineCrease.position.set(0, BOOK_SURFACE_Y - 0.015, 0);
      this.group.add(this.spineCrease);

      const ribGeo = new THREE.BoxGeometry(0.18, 0.03, 0.52);
      const ribMat = new THREE.MeshStandardMaterial({
        color: this.pal.clay,
        roughness: 0.45,
      });
      this.ribbon = new THREE.Mesh(ribGeo, ribMat);
      this.ribbon.position.set(-0.22, BOOK_SURFACE_Y - 0.04, 2.75);
      this.group.add(this.ribbon);

      // Left page leaf pivots cleanly from spine x=0 to left (-4.05)
      const leftGeo = new THREE.PlaneGeometry(4.05, 5.2, 10, 1);
      leftGeo.rotateX(-Math.PI / 2);
      leftGeo.translate(-2.025, 0, 0);
      const leftMat = new THREE.MeshStandardMaterial({
        map: this.leftTex,
        roughness: 0.88,
        metalness: 0.02,
      });
      this.leftLeaf = new THREE.Mesh(leftGeo, leftMat);
      this.leftLeaf.position.set(0, BOOK_SURFACE_Y, 0);
      this.leftLeaf.receiveShadow = true;
      this.group.add(this.leftLeaf);

      // Right page leaf pivots cleanly from spine x=0 to right (+4.05)
      const rightGeo = new THREE.PlaneGeometry(4.05, 5.2, 10, 1);
      rightGeo.rotateX(-Math.PI / 2);
      rightGeo.translate(2.025, 0, 0);
      const rightMat = new THREE.MeshStandardMaterial({
        map: this.rightTex,
        roughness: 0.88,
        metalness: 0.02,
      });
      this.rightLeaf = new THREE.Mesh(rightGeo, rightMat);
      this.rightLeaf.position.set(0, BOOK_SURFACE_Y, 0);
      this.rightLeaf.receiveShadow = true;
      this.group.add(this.rightLeaf);
    } else {
      this.coverMesh.material.color.setHex(this.pal.bookCover);
      if (this.spineCrease) this.spineCrease.material.color.setHex(this.pal.gold);
      if (this.ribbon) this.ribbon.material.color.setHex(this.pal.clay);
      if (this.leftLeaf) {
        this.leftLeaf.material.map = this.leftTex;
        this.leftLeaf.material.needsUpdate = true;
      }
      if (this.rightLeaf) {
        this.rightLeaf.material.map = this.rightTex;
        this.rightLeaf.material.needsUpdate = true;
      }
    }

    if (!this.shadowPlane) {
      const planeGeo = new THREE.PlaneGeometry(10, 8);
      const planeMat = new THREE.ShadowMaterial({ opacity: this.pal.shadowOpacity });
      this.shadowPlane = new THREE.Mesh(planeGeo, planeMat);
      this.shadowPlane.rotation.x = -Math.PI / 2;
      this.shadowPlane.position.y = BOOK_SURFACE_Y + 0.012;
      this.shadowPlane.receiveShadow = true;
      this.scene.add(this.shadowPlane);
    } else {
      this.shadowPlane.material.opacity = this.pal.shadowOpacity;
    }
  }

  /** Opening angle of both leaves around the spine (0 = flat). */
  setLeafAngle(angle: number): void {
    if (this.leftLeaf && this.rightLeaf) {
      this.leftLeaf.rotation.z = -angle;
      this.rightLeaf.rotation.z = angle;
    }
  }

  /** Multiplier on the theme shadow opacity (pop-up shadow growth). */
  setShadowStrength(k: number): void {
    if (this.shadowPlane) {
      this.shadowPlane.material.opacity = this.pal.shadowOpacity * Math.max(0, Math.min(1, k));
    }
  }

  dispose(): void {
    this.disposeTextures();
    for (const m of [this.coverMesh, this.leftLeaf, this.rightLeaf, this.spineCrease, this.ribbon]) {
      if (!m) continue;
      this.group.remove(m);
      m.geometry.dispose();
      m.material.dispose();
    }
    if (this.shadowPlane) {
      this.scene.remove(this.shadowPlane);
      this.shadowPlane.geometry.dispose();
      this.shadowPlane.material.dispose();
    }
  }
}
