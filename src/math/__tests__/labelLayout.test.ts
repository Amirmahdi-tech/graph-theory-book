import { describe, expect, test } from 'vitest';
import { COMPARE_CHALLENGES } from '../../data/challenges';
import { CH1_EXERCISES, CH2_EXERCISES } from '../../data/exercises';
import * as GRAPHS from '../../data/graphs';
import { PROOFS } from '../../data/proofs';
import type { GraphSpec } from '../../types/graph';
import { computeFigureGeometry2D, computeVertexLabels2D } from '../figureGeometry2d';
import { formatMathLabel } from '../formatLabel';
import { layoutEdgeLabels } from '../labelLayout';

function collectSpecs(): GraphSpec[] {
  const out = new Map<string, GraphSpec>();
  const add = (s?: GraphSpec) => {
    if (s && Array.isArray(s.nodes) && Array.isArray(s.edges)) out.set(s.id, s);
  };
  for (const v of Object.values(GRAPHS)) add(v as GraphSpec);
  for (const c of Object.values(COMPARE_CHALLENGES)) {
    add(c.graphLeft);
    add(c.graphRight);
  }
  for (const p of Object.values(PROOFS)) add(p.graphSpec);
  for (const ex of [...CH1_EXERCISES, ...CH2_EXERCISES]) {
    add(ex.graphSpec);
    add(ex.secondGraphSpec);
  }
  return Array.from(out.values());
}

function collisions(spec: GraphSpec, avoid: boolean): string[] {
  const res = new Set<string>();
  const steps = spec.steps?.length ? spec.steps : [undefined];
  steps.forEach((st, si) => {
    const hiddenN = new Set(st?.hiddenNodes ?? []);
    const hiddenE = new Set(st?.hiddenEdges ?? []);
    const vls = avoid
      ? computeVertexLabels2D(spec.nodes, spec.edges, hiddenN, hiddenE)
      : new Map(spec.nodes.map((n) => [n.id, { x: n.x2d, y: n.y2d - 20 }]));
    const geo = computeFigureGeometry2D(spec.nodes, spec.edges, hiddenN, hiddenE, {
      avoidCollisions: avoid,
      vertexLabels: vls,
    });
    const labs = geo.filter((g) => g.labelText && !g.isLoop);
    for (let i = 0; i < labs.length; i++) {
      for (let j = i + 1; j < labs.length; j++) {
        const a = labs[i];
        const b = labs[j];
        if (Math.abs(a.labelX - b.labelX) < (a.pillW + b.pillW) / 2 && Math.abs(a.labelY - b.labelY) < 18) {
          res.add(`step${si}:${a.id}/${b.id}`);
        }
      }
    }
    for (const a of labs) {
      for (const n of spec.nodes) {
        if (hiddenN.has(n.id)) continue;
        if (Math.abs(a.labelX - n.x2d) < a.pillW / 2 + 10.5 && Math.abs(a.labelY - n.y2d) < 19.5) {
          res.add(`step${si}:${a.id}/vertex ${n.id}`);
        }
        const lw = formatMathLabel(n.label).length * 3.6 + 2;
        const vl = vls.get(n.id) ?? { x: n.x2d, y: n.y2d - 20 };
        if (Math.abs(a.labelX - vl.x) < a.pillW / 2 + lw && Math.abs(a.labelY - vl.y) < 16) {
          res.add(`step${si}:${a.id}/vertex-label ${n.id}`);
        }
      }
    }
  });
  return Array.from(res);
}

describe('edge label collision avoidance', () => {
  test('crossing labels k and l in lecture-1 multigraph no longer overlap', () => {
    const spec = GRAPHS.LECTURE01_MULTIGRAPH;
    expect(collisions(spec, false).some((c) => c.includes('k/l'))).toBe(true);
    expect(collisions(spec, true)).toEqual([]);
    const geo = computeFigureGeometry2D(spec.nodes, spec.edges);
    const k = geo.find((g) => g.id === 'k')!;
    const l = geo.find((g) => g.id === 'l')!;
    expect(Math.hypot(k.labelX - l.labelX, k.labelY - l.labelY)).toBeGreaterThan(22);
  });

  test('every figure in the book is free of edge-edge / edge-vertex label collisions', () => {
    const report: Record<string, string[]> = {};
    for (const spec of collectSpecs()) {
      const c = collisions(spec, true);
      if (c.length) report[spec.id] = c;
    }
    expect(report).toEqual({});
  });

  test('vertex labels move into the free gap between incident edges', () => {
    const spec = GRAPHS.LECTURE01_MULTIGRAPH;
    const vls = computeVertexLabels2D(spec.nodes, spec.edges);
    const x = spec.nodes.find((n) => n.id === 'x')!;
    const lx = vls.get('x')!;
    // x has edges going up (g), up-right (k) and right (n): its name must not sit straight above
    expect(lx.y > x.y2d - 15 || Math.abs(lx.x - x.x2d) > 8).toBe(true);
  });

  test('generic layout works for 3D points and keeps lone labels centred', () => {
    const a = layoutEdgeLabels(
      [
        { id: 'a', pointAt: (t) => [-1 + 2 * t, 0, 0] },
        { id: 'b', pointAt: (t) => [0, 0, -1 + 2 * t] },
        { id: 'c', pointAt: (t) => [5 + t, 0, 0] },
      ],
      [],
      { minLabelDistance: 0.5 }
    );
    expect(a.c).toBe(0.5);
    expect(a.a === 0.5 && a.b === 0.5).toBe(false);
  });
});
