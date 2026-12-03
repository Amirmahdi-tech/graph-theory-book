import { describe, expect, test } from 'vitest';
import { buildReviewQueue, isMastered, MASTERED_BOX, reviewCard, srsFromMastered } from '../srs';

const DAY = 86_400_000;

describe('spaced repetition', () => {
  test('"good" climbs the Leitner boxes with growing intervals, "again" resets', () => {
    const now = 1_000_000;
    let c = reviewCard(undefined, 'good', now);
    expect(c.box).toBe(1);
    expect(c.due).toBe(now + DAY);
    c = reviewCard(c, 'good', now);
    expect(c.box).toBe(2);
    expect(c.due).toBe(now + 2 * DAY);
    c = reviewCard(c, 'good', now);
    expect(isMastered(c)).toBe(true);
    c = reviewCard(c, 'again', now);
    expect(c.box).toBe(0);
    expect(c.lapses).toBe(1);
    expect(c.due - now).toBeLessThan(DAY);
  });

  test('queue = due cards (oldest first) then unseen cards; future cards excluded', () => {
    const now = 10 * DAY;
    const srs = {
      a: { box: 1, due: now - 5, reviews: 1, lapses: 0 },
      b: { box: 2, due: now + DAY, reviews: 1, lapses: 0 },
      c: { box: 1, due: now - 50, reviews: 1, lapses: 0 },
    };
    expect(buildReviewQueue(['a', 'b', 'c', 'd'], srs, now)).toEqual(['c', 'a', 'd']);
  });

  test('v1 mastered list migrates to mastered SRS cards', () => {
    const srs = srsFromMastered(['x', 'y'], 0);
    expect(srs.x.box).toBe(MASTERED_BOX);
    expect(isMastered(srs.y)).toBe(true);
  });
});
