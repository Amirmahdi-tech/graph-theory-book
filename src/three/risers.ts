import * as THREE from 'three';
import { BOOK_SURFACE_Y } from './book';
import type { Palette } from './palette';

/**
 * Paper-fold risers: every vertex is held up by a small V-folded card strip
 * glued to the page, exactly like the tabs in a physical pop-up book. The
 * fold opens wide while the vertex is low and closes as it rises.
 */
export class PaperRisers {
  private group = new THREE.Group();
  private material: THREE.MeshStandardMaterial;
  private creaseMaterial: THREE.LineBasicMaterial;
  private strips = new Map<
    string,
    { a: THREE.Mesh; b: THREE.Mesh; crease: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial> }
  >();

  constructor(parent: THREE.Object3D, pal: Palette) {
    this.material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.bookPageBg),
      roughness: 0.92,
      metalness: 0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.creaseMaterial = new THREE.LineBasicMaterial({ color: pal.gold, transparent: true, opacity: 0 });
    parent.add(this.group);
    this.group.visible = false;
  }

  setPalette(pal: Palette): void {
    this.material.color.set(pal.bookPageBg);
    this.creaseMaterial.color.setHex(pal.gold);
  }

  private ensure(id: string) {
    let s = this.strips.get(id);
    if (!s) {
      const mk = () => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3));
        g.setIndex([0, 1, 2, 0, 2, 3]);
        const m = new THREE.Mesh(g, this.material);
        m.castShadow = true;
        m.frustumCulled = false;
        return m;
      };
      const cg = new THREE.BufferGeometry();
      cg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3));
      const crease = new THREE.Line(cg, this.creaseMaterial);
      crease.frustumCulled = false;
      s = { a: mk(), b: mk(), crease };
      this.group.add(s.a, s.b, crease);
      this.strips.set(id, s);
    }
    return s;
  }

  /**
   * @param items node anchor positions and their individual lift (0..1)
   * @param opacity overall strip opacity (0 hides everything)
   */
  update(items: readonly { id: string; pos: THREE.Vector3; lift: number }[], opacity: number): void {
    if (opacity <= 0.01 || items.length === 0) {
      this.group.visible = false;
      return;
    }
    this.group.visible = true;
    this.material.opacity = opacity * 0.92;
    this.creaseMaterial.opacity = opacity * 0.7;
    const seen = new Set<string>();
    const halfW = 0.15;
    for (const it of items) {
      seen.add(it.id);
      const s = this.ensure(it.id);
      const top = it.pos;
      const baseY = BOOK_SURFACE_Y + 0.012;
      const h = Math.max(0, top.y - 0.2 - baseY);
      const visible = h > 0.03;
      s.a.visible = s.b.visible = s.crease.visible = visible;
      if (!visible) continue;
      // fold spread: wide while flat, nearly closed when fully popped
      const spread = 0.08 + (1 - Math.min(1, Math.max(0, it.lift))) * 0.38 + h * 0.06;
      const topY = top.y - 0.2;
      const write = (mesh: THREE.Mesh, dir: number) => {
        const attr = (mesh.geometry as THREE.BufferGeometry).getAttribute('position') as THREE.BufferAttribute;
        const bx = top.x + dir * spread;
        attr.setXYZ(0, bx, baseY, top.z - halfW);
        attr.setXYZ(1, bx, baseY, top.z + halfW);
        attr.setXYZ(2, top.x, topY, top.z + halfW);
        attr.setXYZ(3, top.x, topY, top.z - halfW);
        attr.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
        mesh.geometry.computeBoundingSphere();
      };
      write(s.a, -1);
      write(s.b, 1);
      const cattr = s.crease.geometry.getAttribute('position') as THREE.BufferAttribute;
      cattr.setXYZ(0, top.x, topY, top.z - halfW);
      cattr.setXYZ(1, top.x, topY, top.z + halfW);
      cattr.needsUpdate = true;
    }
    for (const [id, s] of this.strips) {
      if (!seen.has(id)) s.a.visible = s.b.visible = s.crease.visible = false;
    }
  }

  clear(): void {
    for (const s of this.strips.values()) {
      this.group.remove(s.a, s.b, s.crease);
      s.a.geometry.dispose();
      s.b.geometry.dispose();
      s.crease.geometry.dispose();
    }
    this.strips.clear();
    this.group.visible = false;
  }

  dispose(): void {
    this.clear();
    this.material.dispose();
    this.creaseMaterial.dispose();
    this.group.parent?.remove(this.group);
  }
}
