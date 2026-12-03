/** Easing helpers and the storybook pop-up timeline (pure functions, unit-tested). */

export function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

export function easeOutBack(x: number): number {
  const t = clamp01(x);
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function easeOutCubic(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutSine(x: number): number {
  const t = clamp01(x);
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

/**
 * Under-damped spring from 0 to 1 with a single soft overshoot (~8%),
 * landing exactly on 1 at x = 1. Feels like card stock springing up.
 */
export function springOut(x: number): number {
  const t = clamp01(x);
  if (t >= 1) return 1;
  const raw = 1 - Math.exp(-6.5 * t) * Math.cos(7 * t);
  // blend the residual out over the last 15% so the curve ends exactly at 1
  const tail = t > 0.85 ? (t - 0.85) / 0.15 : 0;
  return raw + (1 - raw) * easeInOutSine(tail);
}

/** Total length of the pop-up sequence in seconds (book opening → last edge drawn). */
export const POPUP_DURATION = 1.45;
const BOOK_OPEN_END = 0.32;
const NODE_STAGGER_START = 0.12;
const NODE_STAGGER_SPAN = 0.42;
const NODE_RISE = 0.6;
const EDGE_UNFOLD = 0.34;

export interface PopUpTimeline {
  /** Rise start (s) for each node, by node id */
  nodeStart: Record<string, number>;
  /** Unfold start (s) for each edge, by edge id */
  edgeStart: Record<string, number>;
  duration: number;
}

/**
 * Builds a staggered timeline: vertices rise in order of distance from the
 * spine centre, every edge starts unfolding once BOTH endpoints are mostly up.
 */
export function buildPopUpTimeline(
  nodes: readonly { id: string; x: number; z: number }[],
  edges: readonly { id: string; u: string; v: string }[]
): PopUpTimeline {
  const ranked = [...nodes].sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z) || a.id.localeCompare(b.id));
  const nodeStart: Record<string, number> = {};
  const n = ranked.length;
  ranked.forEach((node, i) => {
    nodeStart[node.id] = NODE_STAGGER_START + (n <= 1 ? 0 : (i / (n - 1)) * NODE_STAGGER_SPAN);
  });
  const edgeStart: Record<string, number> = {};
  let duration = BOOK_OPEN_END;
  for (const node of ranked) duration = Math.max(duration, nodeStart[node.id] + NODE_RISE);
  for (const e of edges) {
    const su = nodeStart[e.u] ?? NODE_STAGGER_START;
    const sv = nodeStart[e.v] ?? NODE_STAGGER_START;
    // start when the later endpoint is ~70% risen
    edgeStart[e.id] = Math.max(su, sv) + NODE_RISE * 0.7;
    duration = Math.max(duration, edgeStart[e.id] + EDGE_UNFOLD);
  }
  // keep the whole thing inside the 1.2–1.6 s envelope
  const scale = duration > 1.6 ? 1.6 / duration : duration < 1.2 ? 1.2 / duration : 1;
  if (scale !== 1) {
    for (const k of Object.keys(nodeStart)) nodeStart[k] *= scale;
    for (const k of Object.keys(edgeStart)) edgeStart[k] *= scale;
    duration *= scale;
  }
  return { nodeStart, edgeStart, duration: Math.max(duration, POPUP_DURATION * 0.85) };
}

/** Lift (0 → ~1.08 → 1) of a node at time `elapsed` given its start time. */
export function nodeRiseAt(elapsed: number, start: number, riseDuration = NODE_RISE): number {
  return springOut((elapsed - start) / riseDuration);
}

/** Draw fraction (0 → 1) of an edge at time `elapsed`. */
export function edgeUnfoldAt(elapsed: number, start: number, unfold = EDGE_UNFOLD): number {
  return easeOutCubic((elapsed - start) / unfold);
}

/** Book leaves opening angle over the first part of the sequence (radians). */
export function bookOpenAngleAt(elapsed: number): number {
  return 0.04 + (1 - easeOutCubic(elapsed / BOOK_OPEN_END)) * 0.24;
}
