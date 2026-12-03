/**
 * Tiny Leitner-style spaced repetition for the existing flashcards.
 * "again" → back to box 0 (see it again in a minute);
 * "good"  → next box, due after 1, 2, 4, 8, 16 days.
 * A card counts as mastered from box MASTERED_BOX upwards.
 */

export interface SrsCardState {
  box: number;
  /** epoch ms when the card is due again */
  due: number;
  reviews: number;
  lapses: number;
}

export type SrsState = Record<string, SrsCardState>;

const DAY = 24 * 60 * 60 * 1000;
export const BOX_INTERVAL_DAYS = [0, 1, 2, 4, 8, 16] as const;
export const MAX_BOX = BOX_INTERVAL_DAYS.length - 1;
export const MASTERED_BOX = 3;
const AGAIN_DELAY_MS = 60 * 1000;

export function reviewCard(prev: SrsCardState | undefined, grade: 'again' | 'good', now = Date.now()): SrsCardState {
  const base: SrsCardState = prev ?? { box: 0, due: now, reviews: 0, lapses: 0 };
  if (grade === 'again') {
    return { box: 0, due: now + AGAIN_DELAY_MS, reviews: base.reviews + 1, lapses: base.lapses + 1 };
  }
  const box = Math.min(MAX_BOX, base.box + 1);
  return { box, due: now + BOX_INTERVAL_DAYS[box] * DAY, reviews: base.reviews + 1, lapses: base.lapses };
}

export function isMastered(card: SrsCardState | undefined): boolean {
  return !!card && card.box >= MASTERED_BOX;
}

/** Cards to study now: due cards first (oldest due first), then never-seen cards in book order. */
export function buildReviewQueue(ids: readonly string[], srs: SrsState, now = Date.now()): string[] {
  const due = ids
    .filter((id) => srs[id] && srs[id].due <= now)
    .sort((a, b) => srs[a].due - srs[b].due);
  const fresh = ids.filter((id) => !srs[id]);
  return [...due, ...fresh];
}

/** Migrates the v1 "mastered" toggle list into SRS cards (already-known → mastered box). */
export function srsFromMastered(mastered: readonly string[], now = Date.now()): SrsState {
  const out: SrsState = {};
  for (const id of mastered) {
    out[id] = { box: MASTERED_BOX, due: now + BOX_INTERVAL_DAYS[MASTERED_BOX] * DAY, reviews: 1, lapses: 0 };
  }
  return out;
}

export function sanitizeSrs(raw: unknown): SrsState {
  const out: SrsState = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue;
    const c = v as Partial<SrsCardState>;
    if (typeof c.box !== 'number' || typeof c.due !== 'number') continue;
    out[id] = {
      box: Math.max(0, Math.min(MAX_BOX, Math.trunc(c.box))),
      due: c.due,
      reviews: typeof c.reviews === 'number' ? c.reviews : 0,
      lapses: typeof c.lapses === 'number' ? c.lapses : 0,
    };
  }
  return out;
}
