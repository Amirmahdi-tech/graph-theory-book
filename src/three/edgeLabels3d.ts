import * as THREE from 'three';
import { layoutEdgeLabelPlacements, type LabelEdgeInput, type LabelObstacle } from '../math/labelLayout';

const LABEL_LIFT = 0.28;
const BASE_TS = [0.5, 0.38, 0.62, 0.32, 0.68, 0.26, 0.74];
const NUDGES = [0, 1, -1, 2, -2];
const NUDGE_WORLD = 0.17;

export interface EdgeLabelItem3D {
  id: string;
  curve: THREE.Curve<THREE.Vector3>;
  sprite: THREE.Sprite;
}

export interface LabelObstacle3D {
  pos: THREE.Vector3;
  /** world radius (sphere) or sprite to use its scale */
  radius?: number;
  sprite?: THREE.Sprite;
}

const tmp = new THREE.Vector3();
const viewDir = new THREE.Vector3();

function toScreen(p: THREE.Vector3, camera: THREE.Camera, w: number, h: number): [number, number] {
  tmp.copy(p).project(camera);
  return [(tmp.x * 0.5 + 0.5) * w, (-tmp.y * 0.5 + 0.5) * h];
}

function pxPerUnit(p: THREE.Vector3, camera: THREE.PerspectiveCamera, h: number): number {
  const d = Math.max(0.1, camera.position.distanceTo(p));
  return h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * d);
}

/**
 * Screen-space collision avoidance for 3D edge labels: each label is tried at
 * several points along its own edge (and nudged sideways if needed); the
 * placement minimising overlap with other labels, vertices and vertex labels
 * wins. Returns the world position chosen for every label id.
 */
export function layoutEdgeLabels3D(
  items: readonly EdgeLabelItem3D[],
  obstacles: readonly LabelObstacle3D[],
  camera: THREE.PerspectiveCamera,
  viewport: { width: number; height: number }
): Map<string, THREE.Vector3> {
  const { width: w, height: h } = viewport;
  camera.updateMatrixWorld();
  camera.getWorldDirection(viewDir);
  const worldCands: THREE.Vector3[][] = [];
  const inputs: LabelEdgeInput[] = items.map((it, idx) => {
    const list: THREE.Vector3[] = [];
    const explicit: { t: number; offset: number; point: number[]; pref: number }[] = [];
    for (const t of BASE_TS) {
      const base = it.curve.getPoint(t).add(new THREE.Vector3(0, LABEL_LIFT, 0));
      const tangent = it.curve.getTangent(t);
      const side = new THREE.Vector3().crossVectors(tangent, viewDir);
      if (side.lengthSq() < 1e-6) side.set(0, 1, 0);
      side.normalize();
      for (const k of t === 0.5 || t === 0.38 || t === 0.62 ? NUDGES : [0]) {
        const wp = base.clone().addScaledVector(side, k * NUDGE_WORLD);
        list.push(wp);
        explicit.push({
          t,
          offset: k,
          point: toScreen(wp, camera, w, h),
          pref: Math.abs(t - 0.5) * 0.02 + 0.06 * Math.abs(k),
        });
      }
    }
    worldCands[idx] = list;
    const mid = list[0];
    const f = pxPerUnit(mid, camera, h);
    return {
      id: it.id,
      pointAt: () => explicit[0].point,
      halfSize: [(it.sprite.scale.x / 2) * f * 0.92, (it.sprite.scale.y / 2) * f * 0.85] as const,
      explicitCandidates: explicit,
    };
  });

  const obs: LabelObstacle[] = obstacles.map((o) => {
    const f = pxPerUnit(o.pos, camera, h);
    const c = toScreen(o.pos, camera, w, h);
    if (o.sprite) {
      return { center: c, halfSize: [(o.sprite.scale.x / 2) * f * 0.9, (o.sprite.scale.y / 2) * f * 0.85] as const };
    }
    const r = (o.radius ?? 0.24) * f;
    return { center: c, halfSize: [r, r] as const };
  });

  const placements = layoutEdgeLabelPlacements(inputs, obs, { minLabelDistance: 24, margin: 1 });
  const out = new Map<string, THREE.Vector3>();
  items.forEach((it, idx) => {
    const p = placements[it.id];
    const cands = inputs[idx].explicitCandidates!;
    const ci = Math.max(0, cands.findIndex((c) => c.t === p?.t && c.offset === p?.offset));
    out.set(it.id, worldCands[idx][ci]);
  });
  return out;
}
