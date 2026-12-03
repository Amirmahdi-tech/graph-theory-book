import type { GraphEdge, GraphNode } from '../types/graph';

export function toPersianDigits(value: string | number): string {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
}

/** Computes vertex degrees; each self-loop contributes +2 to its vertex's degree. */
export function computeDegrees(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'u' | 'v'>[]
): Record<string, number> {
  const deg: Record<string, number> = {};
  for (const n of nodes) deg[n.id] = 0;
  for (const e of edges) {
    if (e.u === e.v) {
      deg[e.u] = (deg[e.u] ?? 0) + 2;
    } else {
      deg[e.u] = (deg[e.u] ?? 0) + 1;
      deg[e.v] = (deg[e.v] ?? 0) + 1;
    }
  }
  return deg;
}

/** Builds n x n adjacency matrix; each self-loop contributes +2 on A[i][i]. */
export function buildAdjacencyMatrix(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'u' | 'v'>[]
): number[][] {
  const idx = new Map(nodes.map((n, i) => [n.id, i]));
  const n = nodes.length;
  const mat = Array.from({ length: n }, () => Array(n).fill(0));
  for (const e of edges) {
    const i = idx.get(e.u);
    const j = idx.get(e.v);
    if (i === undefined || j === undefined) continue;
    if (i === j) {
      mat[i][i] += 2;
    } else {
      mat[i][j] += 1;
      mat[j][i] += 1;
    }
  }
  return mat;
}

/** Builds n x m incidence matrix; a self-loop sets M[i][col] = 2. */
export function buildIncidenceMatrix(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'u' | 'v'>[]
): number[][] {
  const idx = new Map(nodes.map((n, i) => [n.id, i]));
  const n = nodes.length;
  const m = edges.length;
  const mat = Array.from({ length: n }, () => Array(m).fill(0));
  edges.forEach((e, col) => {
    const i = idx.get(e.u);
    const j = idx.get(e.v);
    if (i === undefined || j === undefined) return;
    if (i === j) {
      mat[i][col] = 2;
    } else {
      mat[i][col] = 1;
      mat[j][col] = 1;
    }
  });
  return mat;
}

export interface WalkClassification {
  valid: boolean;
  type: 'walk' | 'trail' | 'path' | 'cycle' | 'closed-walk' | 'closed-trail';
  repeatedEdges: string[];
  repeatedVertices: string[];
  vertexSequence: string[];
}

/**
 * Classifies an ordered list of edge IDs (and optional explicit start vertex)
 * into Walk / Trail / Path / Cycle / Closed Walk / Closed Trail.
 */
export function classifyWalk(
  _nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'id' | 'u' | 'v'>[],
  edgeIds: string[],
  startVertexId?: string
): WalkClassification {
  if (edgeIds.length === 0) {
    return {
      valid: false,
      type: 'walk',
      repeatedEdges: [],
      repeatedVertices: [],
      vertexSequence: startVertexId ? [startVertexId] : [],
    };
  }

  const edgeMap = new Map(edges.map((e) => [e.id, e]));
  const seqEdges = edgeIds.map((id) => edgeMap.get(id));
  if (seqEdges.some((e) => !e)) {
    return { valid: false, type: 'walk', repeatedEdges: [], repeatedVertices: [], vertexSequence: [] };
  }

  const e0 = seqEdges[0]!;
  let current: string;
  if (startVertexId) {
    if (e0.u !== startVertexId && e0.v !== startVertexId) {
      return { valid: false, type: 'walk', repeatedEdges: [], repeatedVertices: [], vertexSequence: [] };
    }
    current = startVertexId;
  } else if (seqEdges.length === 1) {
    current = e0.u;
  } else {
    const e1 = seqEdges[1]!;
    if (e0.v === e1.u || e0.v === e1.v) {
      current = e0.u;
    } else if (e0.u === e1.u || e0.u === e1.v) {
      current = e0.v;
    } else {
      return { valid: false, type: 'walk', repeatedEdges: [], repeatedVertices: [], vertexSequence: [] };
    }
  }

  const vertexSequence: string[] = [current];
  for (const e of seqEdges as GraphEdge[]) {
    if (e.u === current) {
      current = e.v;
    } else if (e.v === current) {
      current = e.u;
    } else {
      return { valid: false, type: 'walk', repeatedEdges: [], repeatedVertices: [], vertexSequence: [] };
    }
    vertexSequence.push(current);
  }

  const edgeCounts = new Map<string, number>();
  const repeatedEdges: string[] = [];
  for (const id of edgeIds) {
    const c = (edgeCounts.get(id) ?? 0) + 1;
    edgeCounts.set(id, c);
    if (c === 2) repeatedEdges.push(id);
  }

  const isClosed = vertexSequence[0] === vertexSequence[vertexSequence.length - 1];
  const repeatedVertices: string[] = [];
  const seenVerts = new Set<string>();
  const checkSlice = isClosed ? vertexSequence.slice(0, -1) : vertexSequence;
  for (const v of checkSlice) {
    if (seenVerts.has(v)) {
      if (!repeatedVertices.includes(v)) repeatedVertices.push(v);
    }
    seenVerts.add(v);
  }

  const hasRepeatedEdge = repeatedEdges.length > 0;
  const hasRepeatedInternalOrAllVertex = repeatedVertices.length > 0;

  let type: WalkClassification['type'];
  if (!hasRepeatedEdge && !hasRepeatedInternalOrAllVertex) {
    type = isClosed ? 'cycle' : 'path';
  } else if (!hasRepeatedEdge) {
    type = isClosed ? 'closed-trail' : 'trail';
  } else {
    type = isClosed ? 'closed-walk' : 'walk';
  }

  return {
    valid: true,
    type,
    repeatedEdges,
    repeatedVertices,
    vertexSequence,
  };
}

export function bfsDistances(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'u' | 'v'>[],
  startId: string
): Record<string, number> {
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n.id, []);
  for (const e of edges) {
    if (e.u === e.v) continue;
    adj.get(e.u)?.push(e.v);
    adj.get(e.v)?.push(e.u);
  }
  const dist: Record<string, number> = {};
  for (const n of nodes) dist[n.id] = Infinity;
  if (!adj.has(startId)) return dist;

  dist[startId] = 0;
  const queue: string[] = [startId];
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    for (const nxt of adj.get(cur) ?? []) {
      if (dist[nxt] === Infinity) {
        dist[nxt] = dist[cur] + 1;
        queue.push(nxt);
      }
    }
  }
  return dist;
}

export function computeEccentricitiesRadiusDiameter(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'u' | 'v'>[]
): {
  eccentricities: Record<string, number>;
  radius: number;
  diameter: number;
  centers: string[];
} {
  const eccentricities: Record<string, number> = {};
  let radius = Infinity;
  let diameter = 0;

  for (const n of nodes) {
    const dists = bfsDistances(nodes, edges, n.id);
    let maxD = 0;
    for (const m of nodes) {
      if (dists[m.id] > maxD) maxD = dists[m.id];
    }
    eccentricities[n.id] = maxD;
    if (maxD < radius) radius = maxD;
    if (maxD > diameter) diameter = maxD;
  }

  const centers = nodes.filter((n) => eccentricities[n.id] === radius).map((n) => n.id);
  return { eccentricities, radius, diameter, centers };
}

export function findConnectedComponents(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'u' | 'v'>[]
): string[][] {
  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n.id, []);
  for (const e of edges) {
    if (e.u === e.v) continue;
    adj.get(e.u)?.push(e.v);
    adj.get(e.v)?.push(e.u);
  }

  const visited = new Set<string>();
  const components: string[][] = [];

  for (const n of nodes) {
    if (visited.has(n.id)) continue;
    const comp: string[] = [];
    const queue = [n.id];
    visited.add(n.id);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      comp.push(cur);
      for (const nxt of adj.get(cur) ?? []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    components.push(comp);
  }
  return components;
}

export function checkBipartite(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'u' | 'v'>[]
): { isBipartite: boolean; coloring?: Record<string, 0 | 1>; oddCycle?: string[] } {
  for (const e of edges) {
    if (e.u === e.v) {
      return { isBipartite: false, oddCycle: [e.u] };
    }
  }

  const adj = new Map<string, string[]>();
  for (const n of nodes) adj.set(n.id, []);
  for (const e of edges) {
    adj.get(e.u)?.push(e.v);
    adj.get(e.v)?.push(e.u);
  }

  const color: Record<string, 0 | 1> = {};
  const parent: Record<string, string | null> = {};

  for (const start of nodes) {
    if (color[start.id] !== undefined) continue;
    color[start.id] = 0;
    parent[start.id] = null;
    const queue = [start.id];
    while (queue.length > 0) {
      const u = queue.shift()!;
      for (const v of adj.get(u) ?? []) {
        if (color[v] === undefined) {
          color[v] = color[u] === 0 ? 1 : 0;
          parent[v] = u;
          queue.push(v);
        } else if (color[v] === color[u]) {
          // Reconstruct odd cycle from u and v back to LCA
          const pathU: string[] = [];
          let cur: string | null = u;
          const setU = new Set<string>();
          while (cur) {
            pathU.push(cur);
            setU.add(cur);
            cur = parent[cur] ?? null;
          }
          const pathV: string[] = [];
          let curV: string | null = v;
          while (curV && !setU.has(curV)) {
            pathV.push(curV);
            curV = parent[curV] ?? null;
          }
          const lca = curV!;
          const trimU = pathU.slice(0, pathU.indexOf(lca) + 1);
          const oddCycle = [...trimU.reverse(), ...pathV];
          return { isBipartite: false, oddCycle };
        }
      }
    }
  }
  return { isBipartite: true, coloring: color };
}

export function findCutEdges(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'id' | 'u' | 'v'>[]
): string[] {
  const baseComps = findConnectedComponents(nodes, edges).length;
  const bridges: string[] = [];
  for (const e of edges) {
    if (e.u === e.v) continue; // Self-loop is never a bridge
    const remaining = edges.filter((x) => x.id !== e.id);
    if (findConnectedComponents(nodes, remaining).length > baseComps) {
      bridges.push(e.id);
    }
  }
  return bridges;
}

export function findCutVertices(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'id' | 'u' | 'v'>[]
): string[] {
  const baseComps = findConnectedComponents(nodes, edges).length;
  const cuts: string[] = [];
  for (const n of nodes) {
    const remNodes = nodes.filter((x) => x.id !== n.id);
    const remEdges = edges.filter((e) => e.u !== n.id && e.v !== n.id);
    if (findConnectedComponents(remNodes, remEdges).length > baseComps) {
      cuts.push(n.id);
    }
  }
  return cuts;
}

export function isSpanningTree(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'id' | 'u' | 'v'>[],
  selectedEdgeIds: string[]
): { valid: boolean; reason?: 'has-loop' | 'wrong-count' | 'disconnected' | 'cycle' } {
  const selected = edges.filter((e) => selectedEdgeIds.includes(e.id));
  if (selected.some((e) => e.u === e.v)) {
    return { valid: false, reason: 'has-loop' };
  }
  const comps = findConnectedComponents(nodes, selected);
  if (selected.length !== nodes.length - 1) {
    if (selected.length > nodes.length - 1) return { valid: false, reason: 'cycle' };
    return { valid: false, reason: comps.length > 1 ? 'disconnected' : 'wrong-count' };
  }
  if (comps.length > 1) {
    return { valid: false, reason: 'disconnected' };
  }
  return { valid: true };
}

export function deleteEdge<N extends Pick<GraphNode, 'id'>, E extends Pick<GraphEdge, 'id' | 'u' | 'v'>>(
  nodes: N[],
  edges: E[],
  edgeId: string
): { nodes: N[]; edges: E[] } {
  return {
    nodes: [...nodes],
    edges: edges.filter((e) => e.id !== edgeId),
  };
}

/**
 * Contracts a link edge e = uv (u != v), merging v into u and PRESERVING
 * all parallel edges (and converting parallel edges between u & v into loops).
 */
export function contractEdge<
  N extends Pick<GraphNode, 'id'>,
  E extends Pick<GraphEdge, 'id' | 'u' | 'v'>
>(nodes: N[], edges: E[], edgeId: string): { nodes: N[]; edges: E[] } {
  const target = edges.find((e) => e.id === edgeId);
  if (!target || target.u === target.v) {
    return { nodes: [...nodes], edges: [...edges] };
  }
  const keep = target.u;
  const drop = target.v;

  const newNodes = nodes.filter((n) => n.id !== drop);
  const newEdges = edges
    .filter((e) => e.id !== edgeId)
    .map((e) => ({
      ...e,
      u: e.u === drop ? keep : e.u,
      v: e.v === drop ? keep : e.v,
    }));

  return { nodes: newNodes, edges: newEdges };
}

/**
 * Size caps for the exponential brute-force routines so a large user graph can
 * never freeze the tab. Above the cap the UI shows a Persian notice instead.
 */
export const BRUTE_FORCE_LIMITS = {
  /** Max cyclomatic number m − n + 1 for the deletion–contraction recursion (~2^k calls). */
  spanningTreeMaxCyclomatic: 16,
  /** Max number of vertex/edge subsets examined by the connectivity search. */
  connectivityMaxSubsets: 250_000,
} as const;

export const BRUTE_FORCE_TOO_LARGE_MESSAGE =
  'این گراف برای جست‌وجوی کامل (brute force) در مرورگر بزرگ است؛ برای جلوگیری از هنگ‌کردن صفحه، محاسبه انجام نشد. گراف کوچک‌تری را امتحان کنید.';

function binom(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}

/** True when deletion–contraction would explode (the count is then taken from Kirchhoff). */
export function spanningTreeRecursionTooLarge(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'u' | 'v'>[]
): boolean {
  const links = edges.filter((e) => e.u !== e.v).length;
  return links - nodes.length + 1 > BRUTE_FORCE_LIMITS.spanningTreeMaxCyclomatic;
}

/** Recursive Deletion-Contraction spanning tree counter tau(G) */
export function countSpanningTreesRecursive(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'id' | 'u' | 'v'>[]
): number {
  if (nodes.length <= 1) return 1;
  // Guard: beyond the cap use the (exact, polynomial) Matrix-Tree theorem instead
  if (spanningTreeRecursionTooLarge(nodes, edges)) {
    return countSpanningTreesKirchhoff(nodes, edges).tau;
  }
  // Remove self-loops as they cannot belong to any spanning tree
  const cleanEdges = edges.filter((e) => e.u !== e.v);
  if (cleanEdges.length < nodes.length - 1) return 0;
  if (findConnectedComponents(nodes, cleanEdges).length > 1) return 0;

  // Base case: tree
  if (cleanEdges.length === nodes.length - 1) return 1;

  // Pick a link edge
  const e = cleanEdges[0];
  const del = deleteEdge(nodes, cleanEdges, e.id);
  const con = contractEdge(nodes, cleanEdges, e.id);
  return (
    countSpanningTreesRecursive(del.nodes, del.edges) +
    countSpanningTreesRecursive(con.nodes, con.edges)
  );
}

/** Exact integer determinant using BigInt Bareiss algorithm */
export function integerDeterminant(matrix: number[][]): number {
  const n = matrix.length;
  if (n === 0) return 1;
  const m: bigint[][] = matrix.map((row) => row.map((v) => BigInt(Math.round(v))));
  let sign = 1n;
  let prevPivot = 1n;

  for (let k = 0; k < n - 1; k++) {
    if (m[k][k] === 0n) {
      let swapRow = -1;
      for (let r = k + 1; r < n; r++) {
        if (m[r][k] !== 0n) {
          swapRow = r;
          break;
        }
      }
      if (swapRow === -1) return 0;
      [m[k], m[swapRow]] = [m[swapRow], m[k]];
      sign = -sign;
    }
    const pivot = m[k][k];
    for (let i = k + 1; i < n; i++) {
      for (let j = k + 1; j < n; j++) {
        m[i][j] = (m[i][j] * pivot - m[i][k] * m[k][j]) / prevPivot;
      }
      m[i][k] = 0n;
    }
    prevPivot = pivot;
  }

  return Number(sign * m[n - 1][n - 1]);
}

/** Builds Kirchhoff Laplacian matrix Q (loops ignored per Theorem 2-3-7). */
export function buildLaplacianMatrix(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'u' | 'v'>[]
): number[][] {
  const n = nodes.length;
  const idx = new Map(nodes.map((node, i) => [node.id, i]));
  const Q = Array.from({ length: n }, () => Array(n).fill(0));
  for (const e of edges) {
    if (e.u === e.v) continue; // Ignore loops
    const i = idx.get(e.u);
    const j = idx.get(e.v);
    if (i === undefined || j === undefined) continue;
    Q[i][i] += 1;
    Q[j][j] += 1;
    Q[i][j] -= 1;
    Q[j][i] -= 1;
  }
  return Q;
}

/** Kirchhoff Matrix-Tree Theorem: tau(G) = (-1)^(s+t) det(Q*) */
export function countSpanningTreesKirchhoff(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'u' | 'v'>[],
  deleteRow = 0,
  deleteCol = 0
): { tau: number; Q: number[][]; minor: number[][]; rawDet: number } {
  const Q = buildLaplacianMatrix(nodes, edges);
  if (nodes.length <= 1) {
    return { tau: 1, Q, minor: [], rawDet: 1 };
  }
  const minor = Q.filter((_, r) => r !== deleteRow).map((row) =>
    row.filter((_, c) => c !== deleteCol)
  );
  const rawDet = integerDeterminant(minor);
  const sign = (deleteRow + deleteCol) % 2 === 0 ? 1 : -1;
  return { tau: sign * rawDet, Q, minor, rawDet };
}

export interface PruferEncodeResult {
  code: number[];
  steps: { leaf: number; neighbor: number; remainingNodes: number[] }[];
}

export function pruferEncode(
  n: number,
  treeEdges: [number, number][]
): PruferEncodeResult {
  if (n <= 2) return { code: [], steps: [] };
  const adj = new Map<number, Set<number>>();
  for (let i = 1; i <= n; i++) adj.set(i, new Set());
  for (const [u, v] of treeEdges) {
    adj.get(u)?.add(v);
    adj.get(v)?.add(u);
  }

  const remaining = new Set<number>(Array.from({ length: n }, (_, i) => i + 1));
  const code: number[] = [];
  const steps: PruferEncodeResult['steps'] = [];

  for (let step = 0; step < n - 2; step++) {
    let minLeaf = Infinity;
    for (const v of remaining) {
      if ((adj.get(v)?.size ?? 0) === 1 && v < minLeaf) {
        minLeaf = v;
      }
    }
    if (!Number.isFinite(minLeaf)) {
      throw new Error('Input graph is not a valid labeled tree');
    }
    const neighbor = Array.from(adj.get(minLeaf)!)[0];
    code.push(neighbor);
    adj.get(neighbor)!.delete(minLeaf);
    adj.delete(minLeaf);
    remaining.delete(minLeaf);
    steps.push({
      leaf: minLeaf,
      neighbor,
      remainingNodes: Array.from(remaining).sort((a, b) => a - b),
    });
  }
  return { code, steps };
}

export interface PruferDecodeResult {
  edges: [number, number][];
  steps: { s: number; t: number; remainingPool: number[] }[];
}

export function pruferDecode(code: number[]): PruferDecodeResult {
  const n = code.length + 2;
  const pool = new Set<number>(Array.from({ length: n }, (_, i) => i + 1));
  const freq = new Map<number, number>();
  for (const x of code) freq.set(x, (freq.get(x) ?? 0) + 1);

  const edges: [number, number][] = [];
  const steps: PruferDecodeResult['steps'] = [];

  for (let i = 0; i < code.length; i++) {
    const t = code[i];
    let s = Infinity;
    for (const candidate of pool) {
      if ((freq.get(candidate) ?? 0) === 0 && candidate < s) {
        s = candidate;
      }
    }
    edges.push([s, t]);
    pool.delete(s);
    freq.set(t, (freq.get(t) ?? 1) - 1);
    steps.push({
      s,
      t,
      remainingPool: Array.from(pool).sort((a, b) => a - b),
    });
  }

  const lastTwo = Array.from(pool).sort((a, b) => a - b);
  if (lastTwo.length === 2) {
    edges.push([lastTwo[0], lastTwo[1]]);
    steps.push({ s: lastTwo[0], t: lastTwo[1], remainingPool: [] });
  }
  return { edges, steps };
}

/** Theorem 2-3-6: T(n, k) = C(n-2, k-1) * (n-1)^(n-k-1) */
export function specifiedDegreeTrees(n: number, k: number): number {
  if (n <= 0 || k <= 0 || k >= n) return 0;
  if (n === 2 && k === 1) return 1;
  const comb = (a: number, b: number): number => {
    if (b < 0 || b > a) return 0;
    let res = 1;
    for (let i = 1; i <= b; i++) {
      res = (res * (a - b + i)) / i;
    }
    return Math.round(res);
  };
  return comb(n - 2, k - 1) * Math.pow(n - 1, n - k - 1);
}

/** Exact vertex connectivity kappa, edge connectivity kappa', and min degree delta */
export function computeConnectivityMetrics(
  nodes: Pick<GraphNode, 'id'>[],
  edges: Pick<GraphEdge, 'id' | 'u' | 'v'>[]
): {
  kappa: number;
  kappaPrime: number;
  delta: number;
  minVertexCut: string[];
  minEdgeCut: string[];
  /** Set when the brute-force search was skipped because the graph is too large */
  tooLarge?: boolean;
} {
  const n = nodes.length;
  const linkEdges = edges.filter((e) => e.u !== e.v);
  const simpleEdgesMap = new Map<string, { u: string; v: string }>();
  for (const e of linkEdges) {
    const key = e.u < e.v ? `${e.u}|${e.v}` : `${e.v}|${e.u}`;
    simpleEdgesMap.set(key, { u: e.u, v: e.v });
  }

  // Degree without loops for min degree delta of underlying graph or full link degrees
  const deg = computeDegrees(nodes, linkEdges);
  const delta = n === 0 ? 0 : Math.min(...nodes.map((x) => deg[x.id] ?? 0));

  if (n <= 1) {
    return { kappa: 0, kappaPrime: 0, delta: 0, minVertexCut: [], minEdgeCut: [] };
  }
  if (findConnectedComponents(nodes, linkEdges).length > 1) {
    return { kappa: 0, kappaPrime: 0, delta, minVertexCut: [], minEdgeCut: [] };
  }

  // Guard: worst-case number of subsets the exhaustive search may examine
  let worstCase = 0;
  for (let size = 1; size <= delta; size++) worstCase += binom(linkEdges.length, size);
  for (let size = 1; size <= Math.min(delta, n - 2); size++) worstCase += binom(n, size);
  if (worstCase > BRUTE_FORCE_LIMITS.connectivityMaxSubsets) {
    return { kappa: NaN, kappaPrime: NaN, delta, minVertexCut: [], minEdgeCut: [], tooLarge: true };
  }

  // Edge connectivity kappa': brute force subsets up to size delta
  let kappaPrime = delta;
  let minEdgeCut: string[] = [];

  const searchEdgeCut = (targetSize: number, startIdx: number, chosen: string[]): boolean => {
    if (chosen.length === targetSize) {
      const rem = linkEdges.filter((e) => !chosen.includes(e.id));
      if (findConnectedComponents(nodes, rem).length > 1) {
        minEdgeCut = [...chosen];
        return true;
      }
      return false;
    }
    for (let i = startIdx; i <= linkEdges.length - (targetSize - chosen.length); i++) {
      chosen.push(linkEdges[i].id);
      if (searchEdgeCut(targetSize, i + 1, chosen)) return true;
      chosen.pop();
    }
    return false;
  };

  for (let size = 1; size <= delta; size++) {
    if (searchEdgeCut(size, 0, [])) {
      kappaPrime = size;
      break;
    }
  }

  // Vertex connectivity kappa: if complete underlying graph => n - 1
  const isComplete = simpleEdgesMap.size === (n * (n - 1)) / 2;
  let kappa = isComplete ? n - 1 : kappaPrime;
  let minVertexCut: string[] = [];

  if (!isComplete) {
    const searchVertexCut = (targetSize: number, startIdx: number, chosen: string[]): boolean => {
      if (chosen.length === targetSize) {
        const remNodes = nodes.filter((nd) => !chosen.includes(nd.id));
        const remEdges = linkEdges.filter((e) => !chosen.includes(e.u) && !chosen.includes(e.v));
        if (findConnectedComponents(remNodes, remEdges).length > 1) {
          minVertexCut = [...chosen];
          return true;
        }
        return false;
      }
      for (let i = startIdx; i <= nodes.length - (targetSize - chosen.length); i++) {
        chosen.push(nodes[i].id);
        if (searchVertexCut(targetSize, i + 1, chosen)) return true;
        chosen.pop();
      }
      return false;
    };

    for (let size = 1; size <= Math.min(kappaPrime, n - 2); size++) {
      if (searchVertexCut(size, 0, [])) {
        kappa = size;
        break;
      }
    }
  } else {
    minVertexCut = nodes.slice(0, n - 1).map((x) => x.id);
  }

  return { kappa, kappaPrime, delta, minVertexCut, minEdgeCut };
}

export function kruskalMST(
  nodes: Pick<GraphNode, 'id'>[],
  edges: GraphEdge[]
): {
  totalWeight: number;
  edges: GraphEdge[];
  steps: { edge: GraphEdge; accepted: boolean; reason: string }[];
} {
  const parent = new Map<string, string>();
  for (const n of nodes) parent.set(n.id, n.id);

  const find = (x: string): string => {
    let cur = x;
    while (parent.get(cur) !== cur) cur = parent.get(cur)!;
    return cur;
  };

  const sorted = [...edges]
    .filter((e) => e.u !== e.v)
    .sort((a, b) => (a.weight ?? 1) - (b.weight ?? 1));

  const chosen: GraphEdge[] = [];
  const steps: { edge: GraphEdge; accepted: boolean; reason: string }[] = [];
  let totalWeight = 0;

  for (const e of sorted) {
    const ru = find(e.u);
    const rv = find(e.v);
    if (ru !== rv) {
      parent.set(ru, rv);
      chosen.push(e);
      totalWeight += e.weight ?? 1;
      steps.push({ edge: e, accepted: true, reason: 'دور نمی‌سازد ← پذیرفته شد' });
    } else {
      steps.push({ edge: e, accepted: false, reason: 'ایجاد دور می‌کند ← رد شد' });
    }
    if (chosen.length === nodes.length - 1) break;
  }

  return { totalWeight, edges: chosen, steps };
}

export interface HavelHakimiStep {
  before: number[];
  removed: number;
  after: number[];
  valid: boolean;
  reason?: string;
}

/**
 * Traces the Havel-Hakimi graphic-sequence reduction algorithm step-by-step
 * (Theorem 1-2-5, Textbook p. 16-17).
 */
export function havelHakimiTrace(input: number[]): {
  graphic: boolean;
  steps: HavelHakimiStep[];
  reason: string;
} {
  if (input.length === 0) {
    return { graphic: false, steps: [], reason: 'دنباله نمی‌تواند تهی باشد.' };
  }
  const n = input.length;
  if (input.some((d) => !Number.isInteger(d) || d < 0)) {
    return { graphic: false, steps: [], reason: 'تمام درجات باید اعداد صحیح نامنفی باشند.' };
  }
  if (input.some((d) => d > n - 1)) {
    return {
      graphic: false,
      steps: [],
      reason: `در گراف ساده‌ی ${n} رأسی، هیچ درجه‌ای نمی‌تواند از ${n - 1} بیشتر باشد.`,
    };
  }
  const sum = input.reduce((a, b) => a + b, 0);
  if (sum % 2 !== 0) {
    return {
      graphic: false,
      steps: [],
      reason: `مجموع درجات (${sum}) فرد است؛ طبق لم دست‌دادن دنباله گرافی نیست.`,
    };
  }

  const steps: HavelHakimiStep[] = [];
  let cur = [...input].sort((a, b) => b - a);

  while (cur.some((x) => x > 0)) {
    const before = [...cur];
    const d1 = before[0];
    const tail = before.slice(1);
    if (d1 > tail.length) {
      steps.push({
        before,
        removed: d1,
        after: tail,
        valid: false,
        reason: `رأس اول درجه‌ی ${d1} دارد ولی فقط ${tail.length} رأس دیگر باقی مانده است.`,
      });
      return { graphic: false, steps, reason: 'درجه‌ی بیش از تعداد رئوس باقی‌مانده رخ داد.' };
    }
    const after = tail.map((val, idx) => (idx < d1 ? val - 1 : val));
    if (after.some((v) => v < 0)) {
      steps.push({
        before,
        removed: d1,
        after,
        valid: false,
        reason: 'پس از کسر ۱ واحد، درجه‌ی منفی ایجاد شد.',
      });
      return { graphic: false, steps, reason: 'درجه‌ی منفی پس از کاهش تولید شد ← دنباله گرافی نیست.' };
    }
    const sortedAfter = [...after].sort((a, b) => b - a);
    steps.push({
      before,
      removed: d1,
      after: sortedAfter,
      valid: true,
    });
    cur = sortedAfter;
  }

  return {
    graphic: true,
    steps,
    reason: 'تمامی اعداد به صفر رسیدند؛ بنابراین دنباله حتماً گرافی است.',
  };
}

/**
 * Constructs a canonical simple graph realizing a graphic degree sequence
 * by pairing each vertex with the top `d1` remaining degree vertices.
 */
export function buildGraphFromGraphicSequence(
  input: number[]
): { nodes: GraphNode[]; edges: GraphEdge[] } | null {
  const check = havelHakimiTrace(input);
  if (!check.graphic) return null;

  const n = input.length;
  const items = input.map((deg, idx) => ({
    id: `v${idx + 1}`,
    deg,
  }));

  const edges: GraphEdge[] = [];
  let eIdx = 1;

  while (true) {
    items.sort((a, b) => b.deg - a.deg);
    const first = items.shift();
    if (!first || first.deg === 0) break;
    for (let i = 0; i < first.deg; i++) {
      items[i].deg -= 1;
      edges.push({
        id: `hh_e${eIdx++}`,
        u: first.id,
        v: items[i].id,
      });
    }
  }

  const nodes: GraphNode[] = input.map((d, i) => {
    const a = (2 * Math.PI * i) / n - Math.PI / 2;
    return {
      id: `v${i + 1}`,
      label: `v${i + 1} (${d})`,
      x2d: Math.round(180 + Math.cos(a) * 110),
      y2d: Math.round(112 + Math.sin(a) * 80),
      x3d: Number((Math.cos(a) * 2.1).toFixed(2)),
      y3d: Number((Math.sin(a * 1.5) * 0.45).toFixed(2)),
      z3d: Number((Math.sin(a) * 1.8).toFixed(2)),
      group: i === 0 ? 'gold' : 'lapis',
    };
  });

  return { nodes, edges };
}
