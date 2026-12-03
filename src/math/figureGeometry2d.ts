import type { GraphEdge, GraphNode } from '../types/graph';
import { formatMathLabel } from './formatLabel';
import { layoutEdgeLabelPlacements, quadPoint, type LabelEdgeInput, type LabelObstacle } from './labelLayout';

/** Geometry for one edge of a 2D SVG figure (viewBox 0 0 360 220). */
export interface EdgeGeometry2D {
  id: string;
  isLoop: boolean;
  d: string;
  labelText?: string;
  labelX: number;
  labelY: number;
  pillW: number;
}

export const LOOP_REACH_2D = 46;
export const LOOP_SPREAD_2D = 26;
export const DEFAULT_LOOP_ANGLE = -Math.PI / 2;

export function pillWidthFor(labelText: string): number {
  return Math.max(22, labelText.length * 7.8 + 10);
}

function edgeLabelText(e: GraphEdge): string | undefined {
  const raw = e.weight !== undefined ? String(e.weight) : e.label;
  return raw ? formatMathLabel(raw) : undefined;
}

function controlPoint(u: GraphNode, v: GraphNode, e: GraphEdge): [number, number] {
  const mx = (u.x2d + v.x2d) / 2;
  const my = (u.y2d + v.y2d) / 2;
  const dx = v.x2d - u.x2d;
  const dy = v.y2d - u.y2d;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const offset = (e.curve ?? 0) * Math.max(24, len * 0.28);
  return [mx + nx * offset, my + ny * offset];
}

/** Unit normal of the quadratic Bézier at t, pointing to the bulge side. */
function outwardNormal(
  p0: readonly [number, number],
  c: readonly [number, number],
  p1: readonly [number, number],
  t: number
): [number, number] {
  const tx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]);
  const ty = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]);
  const len = Math.hypot(tx, ty) || 1;
  let nx = -ty / len;
  let ny = tx / len;
  const mx = (p0[0] + p1[0]) / 2;
  const my = (p0[1] + p1[1]) / 2;
  // orient toward the control point (outside of the curve); straight edges keep the default
  if ((c[0] - mx) * nx + (c[1] - my) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [nx, ny];
}

/**
 * Computes every visible edge path plus a collision-free label position.
 * Labels of crossing edges (e.g. k and l) are slid along their own edges.
 */
export function computeFigureGeometry2D(
  nodes: readonly GraphNode[],
  edges: readonly GraphEdge[],
  hiddenNodes: ReadonlySet<string> = new Set(),
  hiddenEdges: ReadonlySet<string> = new Set(),
  options: { avoidCollisions?: boolean } = {}
): EdgeGeometry2D[] {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const out: EdgeGeometry2D[] = [];
  const obstacles: LabelObstacle[] = [];
  const movable: { input: LabelEdgeInput; geoIndex: number }[] = [];

  for (const n of nodes) {
    if (hiddenNodes.has(n.id)) continue;
    obstacles.push({ center: [n.x2d, n.y2d], halfSize: [11, 11] });
    const lbl = formatMathLabel(n.label);
    obstacles.push({ center: [n.x2d, n.y2d - 20], halfSize: [Math.max(5, lbl.length * 3.6 + 2), 7] });
  }

  for (const e of edges) {
    if (hiddenEdges.has(e.id)) continue;
    const u = nodeMap.get(e.u);
    const v = nodeMap.get(e.v);
    if (!u || !v) continue;
    const labelText = edgeLabelText(e);

    if (e.isLoop || e.u === e.v) {
      const ang = e.loopAngle ?? DEFAULT_LOOP_ANGLE;
      const ux = Math.cos(ang);
      const uy = Math.sin(ang);
      const px = -uy;
      const py = ux;
      const c1x = u.x2d + ux * LOOP_REACH_2D + px * LOOP_SPREAD_2D;
      const c1y = u.y2d + uy * LOOP_REACH_2D + py * LOOP_SPREAD_2D;
      const c2x = u.x2d + ux * LOOP_REACH_2D - px * LOOP_SPREAD_2D;
      const c2y = u.y2d + uy * LOOP_REACH_2D - py * LOOP_SPREAD_2D;
      const d = `M ${u.x2d} ${u.y2d} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${u.x2d} ${u.y2d}`;
      const labelX = u.x2d + ux * 43;
      const labelY = u.y2d + uy * 43;
      if (labelText) obstacles.push({ center: [labelX, labelY], halfSize: [6, 7] });
      out.push({ id: e.id, isLoop: true, d, labelText, labelX, labelY, pillW: 0 });
      continue;
    }

    const c = controlPoint(u, v, e);
    const p0: [number, number] = [u.x2d, u.y2d];
    const p1: [number, number] = [v.x2d, v.y2d];
    const d = `M ${u.x2d} ${u.y2d} Q ${c[0]} ${c[1]} ${v.x2d} ${v.y2d}`;
    const mid = quadPoint(p0, c, p1, 0.5);
    const pillW = labelText ? pillWidthFor(labelText) : 22;
    out.push({ id: e.id, isLoop: false, d, labelText, labelX: mid[0], labelY: mid[1], pillW });
    if (labelText) {
      movable.push({
        geoIndex: out.length - 1,
        input: {
          id: e.id,
          pointAt: (t) => quadPoint(p0, c, p1, t),
          normalAt: (t) => outwardNormal(p0, c, p1, t),
          halfSize: [pillW / 2, 9],
        },
      });
    }
  }

  if (movable.length > 0 && options.avoidCollisions !== false) {
    const chosen = layoutEdgeLabelPlacements(
      movable.map((m) => m.input),
      obstacles,
      { minLabelDistance: 22, margin: 2, normalOffset: 9 }
    );
    for (const m of movable) {
      const p = chosen[m.input.id];
      if (!p) continue;
      out[m.geoIndex].labelX = p.point[0];
      out[m.geoIndex].labelY = p.point[1];
    }
  }

  return out;
}

/** Axis-aligned overlap test used by the figure audit test. */
export function labelBoxesOverlap(
  a: { x: number; y: number; hw: number; hh: number },
  b: { x: number; y: number; hw: number; hh: number }
): boolean {
  return Math.abs(a.x - b.x) < a.hw + b.hw && Math.abs(a.y - b.y) < a.hh + b.hh;
}
