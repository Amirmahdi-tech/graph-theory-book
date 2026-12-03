import { describe, expect, test } from 'vitest';
import { portraitAwareFov } from '../Graph3DEngine';
import { buildPopUpTimeline, edgeUnfoldAt, nodeRiseAt, springOut } from '../animation';

describe('storybook pop-up timeline', () => {
  test('spring rises from 0, overshoots softly (<12%) and lands exactly on 1', () => {
    expect(springOut(0)).toBeCloseTo(0, 5);
    expect(springOut(1)).toBe(1);
    let max = 0;
    for (let t = 0; t <= 1; t += 0.01) max = Math.max(max, springOut(t));
    expect(max).toBeGreaterThan(1.02);
    expect(max).toBeLessThan(1.12);
  });

  test('vertices are staggered, edges start after both endpoints rose, total 1.2–1.6 s', () => {
    const tl = buildPopUpTimeline(
      [
        { id: 'a', x: 0, z: 0 },
        { id: 'b', x: 1, z: 0 },
        { id: 'c', x: 2, z: 1 },
      ],
      [
        { id: 'ab', u: 'a', v: 'b' },
        { id: 'bc', u: 'b', v: 'c' },
      ]
    );
    expect(tl.nodeStart.a).toBeLessThan(tl.nodeStart.b);
    expect(tl.nodeStart.b).toBeLessThan(tl.nodeStart.c);
    expect(tl.edgeStart.bc).toBeGreaterThan(tl.nodeStart.c);
    expect(tl.edgeStart.ab).toBeLessThan(tl.edgeStart.bc);
    expect(tl.duration).toBeGreaterThanOrEqual(1.2);
    expect(tl.duration).toBeLessThanOrEqual(1.6);
    expect(nodeRiseAt(0, tl.nodeStart.c)).toBe(0);
    expect(nodeRiseAt(tl.duration, tl.nodeStart.c)).toBe(1);
    expect(edgeUnfoldAt(tl.edgeStart.bc - 0.01, tl.edgeStart.bc)).toBe(0);
    expect(edgeUnfoldAt(tl.duration, tl.edgeStart.bc)).toBeCloseTo(1, 5);
  });
});

describe('portraitAwareFov', () => {
  test('keeps 42° on landscape and widens on portrait phones', () => {
    expect(portraitAwareFov(1.6)).toBe(42);
    expect(portraitAwareFov(0.5)).toBeGreaterThan(60);
    expect(portraitAwareFov(0.2)).toBe(78);
  });
});
