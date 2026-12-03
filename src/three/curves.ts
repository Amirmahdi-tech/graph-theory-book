import * as THREE from 'three';
import type { GraphEdge } from '../types/graph';

/**
 * Parametric closed self-loop curve mathematically anchored at `origin`:
 * P(0) = P(1) = origin, expanding smoothly along `loopAngle` with an upward pop-up tilt.
 */
export class AnchoredLoopCurve extends THREE.Curve<THREE.Vector3> {
  private origin: THREE.Vector3;
  private uDir: THREE.Vector3;
  private vDir: THREE.Vector3;
  private radius: number;

  constructor(origin: THREE.Vector3, loopAngle: number, radius = 0.34) {
    super();
    this.origin = origin;
    this.uDir = new THREE.Vector3(
      Math.cos(loopAngle) * 0.86,
      0.51,
      Math.sin(loopAngle) * 0.86
    ).normalize();
    this.vDir = new THREE.Vector3(-Math.sin(loopAngle), 0, Math.cos(loopAngle)).normalize();
    this.radius = radius;
  }

  getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const theta = t * Math.PI * 2;
    return optionalTarget
      .copy(this.origin)
      .addScaledVector(this.uDir, this.radius * (1 - Math.cos(theta)))
      .addScaledVector(this.vDir, this.radius * Math.sin(theta));
  }
}

/** Quadratic Bézier tube path for a (possibly parallel/curved) link edge. */
export function buildEdgeCurve(
  e: GraphEdge,
  p1: THREE.Vector3,
  p2: THREE.Vector3
): THREE.QuadraticBezierCurve3 {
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
