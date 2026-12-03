/**
 * Generic, dimension-agnostic edge-label collision avoidance.
 *
 * Every edge label normally sits at the midpoint of its own edge (t = 0.5).
 * When two labels (or a label and a vertex / vertex label) come closer than a
 * threshold — typically where two edges cross, like k and l in the lecture-1
 * multigraph — each conflicting label is slid along ITS OWN edge to another
 * parameter t (0.38 / 0.62 / 0.3 / 0.7 …) so that every label stays visually
 * attached to the edge it names. Used by both the 2D SVG figures and the 3D
 * engine (works with 2D or 3D points).
 */

export type Point = readonly number[];

export interface LabelEdgeInput {
  id: string;
  /** Point on the edge for parameter t ∈ [0, 1] (label anchor) */
  pointAt: (t: number) => Point;
  /** Optional half extents of the label box (2D AABB test). */
  halfSize?: readonly [number, number];
  /**
   * Optional unit normal at t. When given, labels that cannot be cleared by
   * sliding along the edge may also be nudged perpendicular to it.
   */
  normalAt?: (t: number) => Point;
  /**
   * Optional explicit candidate list (overrides pointAt/normalAt sampling),
   * e.g. 3D world positions already projected to screen pixels.
   */
  explicitCandidates?: readonly { t: number; offset: number; point: Point; pref?: number }[];
}

export interface LabelObstacle {
  center: Point;
  /** Circle radius (distance test) */
  radius?: number;
  /** Half extents (AABB test in 2D) */
  halfSize?: readonly [number, number];
}

export interface LabelLayoutOptions {
  /** Distance under which two labels collide (used when no halfSize is given). */
  minLabelDistance: number;
  /** Extra breathing room for AABB tests. */
  margin?: number;
  /** Candidate parameters, best (most central) first. */
  candidates?: readonly number[];
  /** Maximum number of refinement passes. */
  maxPasses?: number;
  /** Perpendicular nudge distance (only for edges that provide normalAt). */
  normalOffset?: number;
}

export interface LabelPlacement {
  t: number;
  /** Signed perpendicular offset along normalAt(t) (0 = on the edge). */
  offset: number;
  point: Point;
}

export const DEFAULT_LABEL_CANDIDATES: readonly number[] = [0.5, 0.38, 0.62, 0.32, 0.68, 0.26, 0.74];

function dist(a: Point, b: Point): number {
  let s = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const d = a[i] - b[i];
    s += d * d;
  }
  return Math.sqrt(s);
}

/** Positive amount of overlap (0 = no collision). */
function overlapAmount(
  a: Point,
  aHalf: readonly [number, number] | undefined,
  aRadius: number,
  b: Point,
  bHalf: readonly [number, number] | undefined,
  bRadius: number,
  margin: number
): number {
  if (aHalf && bHalf && a.length >= 2 && b.length >= 2) {
    const ox = aHalf[0] + bHalf[0] + margin - Math.abs(a[0] - b[0]);
    const oy = aHalf[1] + bHalf[1] + margin - Math.abs(a[1] - b[1]);
    if (ox <= 0 || oy <= 0) return 0;
    return Math.min(ox, oy);
  }
  const need = aRadius + bRadius;
  const d = dist(a, b);
  return d < need ? need - d : 0;
}

/**
 * Chooses a placement (t along the edge, optional perpendicular nudge) for
 * every labelled edge. Deterministic: same geometry → same result.
 */
export function layoutEdgeLabelPlacements(
  edges: readonly LabelEdgeInput[],
  obstacles: readonly LabelObstacle[],
  opts: LabelLayoutOptions
): Record<string, LabelPlacement> {
  const baseTs = opts.candidates ?? DEFAULT_LABEL_CANDIDATES;
  const margin = opts.margin ?? 0;
  const labelRadius = opts.minLabelDistance / 2;
  const maxPasses = opts.maxPasses ?? 4;
  const nudge = opts.normalOffset ?? 0;
  const scale = Math.max(1e-6, opts.minLabelDistance);

  type Cand = { t: number; offset: number; point: Point; pref: number };
  const cands: Cand[][] = edges.map((e) => {
    if (e.explicitCandidates && e.explicitCandidates.length > 0) {
      return e.explicitCandidates.map((c) => ({
        t: c.t,
        offset: c.offset,
        point: c.point,
        pref: c.pref ?? Math.abs(c.t - 0.5) * 0.02 + 0.06 * Math.abs(c.offset),
      }));
    }
    const list: Cand[] = baseTs.map((t) => ({
      t,
      offset: 0,
      point: e.pointAt(t),
      pref: Math.abs(t - 0.5) * 0.02,
    }));
    if (e.normalAt && nudge > 0) {
      for (const t of baseTs.slice(0, 3)) {
        for (const k of [1, -1, 2, -2, 3, -3]) {
          const p = e.pointAt(t);
          const nrm = e.normalAt(t);
          list.push({
            t,
            offset: k * nudge,
            point: p.map((x, i) => x + (nrm[i] ?? 0) * k * nudge),
            pref: Math.abs(t - 0.5) * 0.02 + 0.06 * Math.abs(k),
          });
        }
      }
    }
    return list;
  });
  const choice = edges.map(() => 0);

  const costAt = (i: number, ci: number): number => {
    const p = cands[i][ci].point;
    const half = edges[i].halfSize;
    let cost = 0;
    for (let j = 0; j < edges.length; j++) {
      if (j === i) continue;
      const q = cands[j][choice[j]].point;
      const ov = overlapAmount(p, half, labelRadius, q, edges[j].halfSize, labelRadius, margin);
      cost += ov * ov * 4;
    }
    for (const ob of obstacles) {
      const ov = overlapAmount(p, half, labelRadius, ob.center, ob.halfSize, ob.radius ?? 0, margin);
      cost += ov * ov * 3;
    }
    return cost;
  };

  for (let pass = 0; pass < maxPasses; pass++) {
    let changed = false;
    for (let i = 0; i < edges.length; i++) {
      const current = costAt(i, choice[i]);
      if (current <= 1e-9) continue;
      let best = choice[i];
      let bestScore = current + cands[i][choice[i]].pref * scale;
      for (let ci = 0; ci < cands[i].length; ci++) {
        if (ci === choice[i]) continue;
        const score = costAt(i, ci) + cands[i][ci].pref * scale;
        if (score < bestScore - 1e-9) {
          bestScore = score;
          best = ci;
        }
      }
      if (best !== choice[i]) {
        choice[i] = best;
        changed = true;
      }
    }
    if (!changed) break;
  }

  const out: Record<string, LabelPlacement> = {};
  edges.forEach((e, i) => {
    const c = cands[i][choice[i]];
    out[e.id] = { t: c.t, offset: c.offset, point: c.point };
  });
  return out;
}

/** Convenience wrapper returning only the chosen t per edge id. */
export function layoutEdgeLabels(
  edges: readonly LabelEdgeInput[],
  obstacles: readonly LabelObstacle[],
  opts: LabelLayoutOptions
): Record<string, number> {
  const placements = layoutEdgeLabelPlacements(edges, obstacles, opts);
  const out: Record<string, number> = {};
  for (const [id, p] of Object.entries(placements)) out[id] = p.t;
  return out;
}

/** Point on a quadratic Bézier (p0, c, p1) at t — shared by SVG and tests. */
export function quadPoint(
  p0: readonly [number, number],
  c: readonly [number, number],
  p1: readonly [number, number],
  t: number
): [number, number] {
  const a = (1 - t) * (1 - t);
  const b = 2 * (1 - t) * t;
  const d = t * t;
  return [a * p0[0] + b * c[0] + d * p1[0], a * p0[1] + b * c[1] + d * p1[1]];
}
