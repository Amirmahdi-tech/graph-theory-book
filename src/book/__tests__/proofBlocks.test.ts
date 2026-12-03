import { describe, expect, it } from 'vitest';
import { PROOFS } from '../../data/proofs';
import { blocksFromProof, buildPuzzle, checkAnswer, moveItem, mulberry32, nextHint } from '../proofBlocks';

const all = Object.values(PROOFS);

describe('proof blocks', () => {
  it('uses only lines that already exist in the book (no new content)', () => {
    const allTexts = new Set(all.flatMap((p) => [...p.examSheetLines.map((l) => l.text), ...p.steps.map((s) => s.text)]));
    for (const p of all) {
      for (const level of ['exam', 'steps', 'mixed'] as const) {
        const blocks = buildPuzzle(p, level, all, mulberry32(7));
        for (const b of blocks) expect(allTexts.has(b.text)).toBe(true);
        const own = blocks.filter((b) => b.order >= 0).map((b) => b.order).sort((a, c) => a - c);
        const expectedLen = level === 'steps' ? p.steps.length : p.examSheetLines.length;
        expect(own).toEqual(Array.from({ length: expectedLen }, (_, i) => i));
        if (level === 'mixed') expect(blocks.filter((b) => b.order < 0).length).toBe(2);
      }
    }
  });

  it('never hands out the solution already in order', () => {
    for (const p of all) {
      for (let seed = 1; seed < 20; seed++) {
        const b = buildPuzzle(p, 'exam', all, mulberry32(seed));
        if (b.length >= 2) expect(b.every((x, i) => x.order === i)).toBe(false);
      }
    }
  });

  it('checks answers, flags the first wrong line and distractors', () => {
    const p = all[0];
    const correct = blocksFromProof(p, 'exam');
    expect(checkAnswer(correct, correct.length).solved).toBe(true);
    const swapped = moveItem(correct, 0, 1);
    const r = checkAnswer(swapped, correct.length);
    expect(r.solved).toBe(false);
    expect(r.firstWrong).toBe(0);
    const partial = checkAnswer(correct.slice(0, 1), correct.length);
    expect(partial.solved).toBe(false);
    expect(partial.missing).toBe(correct.length - 1);
    const mixed = buildPuzzle(p, 'mixed', all, mulberry32(3));
    const d = mixed.find((b) => b.order < 0)!;
    const withD = checkAnswer([correct[0], d], correct.length);
    expect(withD.distractorsUsed).toHaveLength(1);
    expect(withD.firstWrong).toBe(1);
  });

  it('hint keeps the correct prefix and gives the next line', () => {
    const correct = blocksFromProof(all[1], 'exam');
    const ans = [correct[0], correct[2]];
    const h = nextHint(ans, correct);
    expect(h.keep).toBe(1);
    expect(h.block?.order).toBe(1);
  });
});
