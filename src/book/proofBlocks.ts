/**
 * Proof Blocks (Parsons-style proof puzzles), after Poulsen et al., "Proof Blocks:
 * Autogradable Scaffolding Activities for Learning to Write Proofs" (ITiCSE 2022).
 *
 * IMPORTANT: no new mathematical content is created here. Every block is a line that
 * already exists in the book's proofs (the exam-sheet lines or the proof steps), and the
 * "distractor" blocks of the hard level are real lines taken from a *different* proof.
 */
import type { ProofSpec } from '../types/proof';

export type ProofBlocksLevel = 'exam' | 'steps' | 'mixed';

export interface ProofBlock {
  /** stable id: `${proofId}:${kind}:${index}` */
  id: string;
  text: string;
  tex?: string;
  /** index in the correct order, or -1 for a distractor that does not belong to this proof */
  order: number;
  /** for distractors: the proof the line really comes from */
  fromProofTitle?: string;
}

export function blocksFromProof(proof: ProofSpec, kind: 'exam' | 'steps'): ProofBlock[] {
  if (kind === 'exam') {
    return proof.examSheetLines.map((l, i) => ({ id: `${proof.id}:exam:${i}`, text: l.text, tex: l.tex, order: i }));
  }
  return proof.steps.map((s, i) => ({ id: `${proof.id}:step:${i}`, text: s.text, tex: s.mathTex, order: i }));
}

/** Small deterministic PRNG so a "shuffle" can be reproduced in tests. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleBlocks<T extends { order: number }>(blocks: readonly T[], rand: () => number): T[] {
  const a = [...blocks];
  for (let attempt = 0; attempt < 8; attempt++) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    // never hand out the solution already in order (when that is avoidable)
    const inOrder = a.filter((b) => b.order >= 0).every((b, i, arr) => i === 0 || arr[i - 1].order < b.order);
    if (!inOrder || a.length < 2) break;
  }
  return a;
}

/**
 * Builds the puzzle for a proof. Level "mixed" adds up to `distractors` real lines
 * from other proofs' exam sheets; the student has to leave them out.
 */
export function buildPuzzle(
  proof: ProofSpec,
  level: ProofBlocksLevel,
  allProofs: readonly ProofSpec[],
  rand: () => number = Math.random,
  distractors = 2
): ProofBlock[] {
  const base = blocksFromProof(proof, level === 'steps' ? 'steps' : 'exam');
  if (level !== 'mixed') return shuffleBlocks(base, rand);
  const others = allProofs.filter((p) => p.id !== proof.id && p.examSheetLines.length > 0);
  const pool: ProofBlock[] = others.flatMap((p) =>
    p.examSheetLines.map((l, i) => ({
      id: `${p.id}:distractor:${i}`,
      text: l.text,
      tex: l.tex,
      order: -1,
      fromProofTitle: p.title,
    }))
  );
  const own = new Set(base.map((b) => b.text));
  const picked: ProofBlock[] = [];
  const candidates = pool.filter((b) => !own.has(b.text));
  while (picked.length < distractors && candidates.length > 0) {
    const j = Math.floor(rand() * candidates.length);
    picked.push(candidates.splice(j, 1)[0]);
  }
  return shuffleBlocks([...base, ...picked], rand);
}

export interface ProofBlocksCheck {
  solved: boolean;
  /** per answer position: true when that block is the right one for that position */
  positionOk: boolean[];
  /** first position that is wrong, or -1 */
  firstWrong: number;
  /** number of correct blocks still missing from the answer */
  missing: number;
  /** distractors that were placed in the answer */
  distractorsUsed: ProofBlock[];
}

export function checkAnswer(answer: readonly ProofBlock[], totalCorrect: number): ProofBlocksCheck {
  const positionOk = answer.map((b, i) => b.order === i);
  const firstWrong = positionOk.indexOf(false);
  const placedCorrect = answer.filter((b) => b.order >= 0).length;
  const distractorsUsed = answer.filter((b) => b.order < 0);
  return {
    solved: firstWrong === -1 && answer.length === totalCorrect,
    positionOk,
    firstWrong,
    missing: totalCorrect - placedCorrect,
    distractorsUsed,
  };
}

/** The block that should come next after the longest correct prefix (for the hint button). */
export function nextHint(answer: readonly ProofBlock[], all: readonly ProofBlock[]): { keep: number; block: ProofBlock | null } {
  let keep = 0;
  while (keep < answer.length && answer[keep].order === keep) keep++;
  const block = all.find((b) => b.order === keep) ?? null;
  return { keep, block };
}

export function moveItem<T>(arr: readonly T[], from: number, to: number): T[] {
  const a = [...arr];
  if (from < 0 || from >= a.length) return a;
  const clamped = Math.max(0, Math.min(a.length - 1, to));
  const [x] = a.splice(from, 1);
  a.splice(clamped, 0, x);
  return a;
}

/* ---- tiny persistence of solved puzzles (separate from book progress) ---- */
export const PROOF_BLOCKS_KEY = 'gtb-proof-blocks-v1';
export type ProofBlocksRecord = Record<string, { solved: boolean; bestHints: number; bestChecks: number }>;

export function loadProofBlocksRecord(): ProofBlocksRecord {
  try {
    const raw = localStorage.getItem(PROOF_BLOCKS_KEY);
    return raw ? (JSON.parse(raw) as ProofBlocksRecord) : {};
  } catch {
    return {};
  }
}

export function saveProofBlocksResult(key: string, hints: number, checks: number): ProofBlocksRecord {
  const rec = loadProofBlocksRecord();
  const prev = rec[key];
  rec[key] = {
    solved: true,
    bestHints: prev ? Math.min(prev.bestHints, hints) : hints,
    bestChecks: prev ? Math.min(prev.bestChecks, checks) : checks,
  };
  try {
    localStorage.setItem(PROOF_BLOCKS_KEY, JSON.stringify(rec));
  } catch {
    /* storage full / private mode: ignore */
  }
  return rec;
}
