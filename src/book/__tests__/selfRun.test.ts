import { describe, expect, it } from 'vitest';
import { havelHakimiTrace, pruferDecode, pruferEncode } from '../../math/graphAlgorithms';
import {
  checkDecodePick,
  checkEncodeLeafPick,
  checkEncodeNeighborPick,
  checkHHStep,
  hhStatus,
  hhStep,
  leavesOf,
  neighborIn,
  parseSequence,
} from '../selfRun';

describe('Havel-Hakimi self-run', () => {
  it('agrees with the trace used by the watch mode', () => {
    for (const seq of [[5, 3, 3, 3, 2, 2, 1, 1], [6, 6, 5, 4, 3, 3, 1], [3, 3, 2, 2, 2], [4, 4, 4, 1, 1], [3, 3, 3, 3]]) {
      const trace = havelHakimiTrace(seq);
      let cur = seq;
      while (hhStatus(cur) === 'continue') cur = hhStep(cur)!;
      expect(hhStatus(cur) === 'graphic').toBe(trace.graphic);
    }
  });

  it('accepts the right step and explains typical mistakes', () => {
    const cur = [5, 3, 3, 3, 2, 2, 1, 1];
    expect(checkHHStep(cur, '2,2,2,1,1,1,1')).toEqual({ ok: true, next: [2, 2, 2, 1, 1, 1, 1] });
    expect(checkHHStep(cur, '۲،۲،۲،۱،۱،۱،۱').ok).toBe(true);
    expect(checkHHStep(cur, '1,1,1,1,2,2,2')).toMatchObject({ ok: false, kind: 'unsorted' });
    expect(checkHHStep(cur, '3,3,3,2,2,1,1')).toMatchObject({ ok: false, kind: 'not-subtracted' });
    expect(checkHHStep(cur, '2,2,2,1,2,1,1')).toMatchObject({ ok: false, kind: 'wrong-count' });
    expect(checkHHStep(cur, '2,2,2,1,1,1')).toMatchObject({ ok: false, kind: 'length' });
    expect(checkHHStep(cur, 'abc')).toMatchObject({ ok: false, kind: 'parse' });
    // used the first (unsorted) entry as d1
    expect(checkHHStep([2, 3, 3, 2], '2,2,2')).toMatchObject({ ok: false, kind: 'not-sorted-first' });
    expect(parseSequence('1, 2 3')).toEqual([1, 2, 3]);
  });
});

describe('Prüfer self-run', () => {
  const code = [1, 1, 8, 8, 1, 2];
  const n = code.length + 2;
  const { edges } = pruferDecode(code);

  it('encode: picking smallest leaf + neighbour reproduces the code', () => {
    const alive = new Set(Array.from({ length: n }, (_, i) => i + 1));
    const out: number[] = [];
    for (let k = 0; k < n - 2; k++) {
      const leaf = leavesOf(edges, alive)[0];
      expect(checkEncodeLeafPick(edges, alive, leaf).ok).toBe(true);
      const nb = neighborIn(edges, alive, leaf)!;
      expect(checkEncodeNeighborPick(edges, alive, leaf, nb).ok).toBe(true);
      expect(checkEncodeNeighborPick(edges, alive, leaf, leaf).ok).toBe(false);
      out.push(nb);
      alive.delete(leaf);
    }
    expect(out).toEqual(pruferEncode(n, edges).code);
    expect(out).toEqual(code);
  });

  it('encode: explains non-leaf and non-smallest leaf picks', () => {
    const alive = new Set(Array.from({ length: n }, (_, i) => i + 1));
    const leaves = leavesOf(edges, alive);
    const r1 = checkEncodeLeafPick(edges, alive, 1);
    expect(r1.ok).toBe(false);
    if (leaves.length > 1) expect(checkEncodeLeafPick(edges, alive, leaves[1]).ok).toBe(false);
  });

  it('decode: picks match pruferDecode and wrong picks are explained', () => {
    const pool = new Set(Array.from({ length: n }, (_, i) => i + 1));
    const steps = pruferDecode(code).steps;
    for (let i = 0; i < code.length; i++) {
      const rest = code.slice(i);
      expect(checkDecodePick(pool, rest, steps[i].s).ok).toBe(true);
      expect(checkDecodePick(pool, rest, rest[0]).ok).toBe(false);
      pool.delete(steps[i].s);
    }
    expect(checkDecodePick(new Set([5]), [], 3).ok).toBe(false);
  });
});
