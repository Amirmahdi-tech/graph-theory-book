import katex from 'katex';
import { describe, expect, it } from 'vitest';
import type { GraphSpec } from '../../types/graph';
import { COMPARE_CHALLENGES } from '../challenges';
import {
  BOOK_PAGES,
  CHEAT_SHEET_ROWS,
  EXAM_QUIZ,
  EXAM_TRAPS,
  FLASHCARDS,
} from '../cramData';
import { CH1_EXERCISES, CH2_EXERCISES } from '../exercises';
import {
  CH1_EX2_NONISO_LEFT,
  CH1_EX2_NONISO_RIGHT,
  CH2_EX4_GRAPH,
  CITY_RAIL_MST_GRAPH,
  COMPLEMENT_C5,
  CONN_FIG1_G1,
  CONN_FIG1_G2,
  CONN_FIG1_G3,
  CONN_FIG1_G4,
  CONNECTIVITY_G1_G4,
  DISTANCE_FIG_1_8,
  FIG_2_3_CUTS,
  GRAPH_C5,
  GRAPH_K33,
  GRAPH_K5,
  GRAPH_Q3,
  GRAPH_W4,
  HAVEL_HAKIMI_GRAPH,
  ISO_G,
  ISO_H,
  LEC01_FIG2_DEGREE,
  LEC02_FIG3_DISCONNECTED,
  LEC04_FIG2_Q1_Q2_Q3,
  LEC06_FIG2_CITY_METRO,
  LEC07_FIG3_DEL_CON,
  LEC07_FIG5_HW,
  LEC09_FIG5_HW,
  LEC09_FIG6_HW,
  LECTURE01_MULTIGRAPH,
  MATRIX_GRAPH_H,
  PETERSEN_GRAPH,
  SPANNING_PUZZLE_GRAPH,
  SUBGRAPH_FIG_1_6,
  WALK_TRAIL_PATH_FIG,
} from '../graphs';
import { PROOFS } from '../proofs';

const STRAY_UNICODE_MATH = /[≤≥≠∈∉∑κδΔτω⇔⇒⇐∩∪⊂⊆⌊⌋₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿᶜ′]/;
const BARE_PLAIN_FORMULA = /(?:deg\(|diam\(|rad\(|\\?\|V\(|\\?\|E\(|τ\(|κ\()/;

function collectStringsWithLabels(): { loc: string; text: string }[] {
  const items: { loc: string; text: string }[] = [];

  for (const [k, p] of Object.entries(PROOFS)) {
    items.push({ loc: `PROOFS.${k}.title`, text: p.title });
    items.push({ loc: `PROOFS.${k}.goldenIdea`, text: p.goldenIdea });
    items.push({ loc: `PROOFS.${k}.statementText`, text: p.statementText });
    items.push({ loc: `PROOFS.${k}.techniqueTag`, text: p.techniqueTag });
    p.steps.forEach((s, i) => {
      items.push({ loc: `PROOFS.${k}.steps[${i}].title`, text: s.title });
      items.push({ loc: `PROOFS.${k}.steps[${i}].text`, text: s.text });
      items.push({ loc: `PROOFS.${k}.steps[${i}].why`, text: s.whyExplanation });
      if (s.keyPivotQuestion) {
        items.push({ loc: `PROOFS.${k}.steps[${i}].pivot.prompt`, text: s.keyPivotQuestion.prompt });
        items.push({ loc: `PROOFS.${k}.steps[${i}].pivot.expl`, text: s.keyPivotQuestion.explanation });
        s.keyPivotQuestion.options.forEach((opt, oi) =>
          items.push({ loc: `PROOFS.${k}.steps[${i}].pivot.opt[${oi}]`, text: opt })
        );
      }
    });
    p.examSheetLines.forEach((l, i) => {
      items.push({ loc: `PROOFS.${k}.exam[${i}].text`, text: l.text });
    });
    collectGraphStrings(`PROOFS.${k}.graph`, p.graphSpec, items);
  }

  for (const ex of [...CH1_EXERCISES, ...CH2_EXERCISES]) {
    items.push({ loc: `EX.${ex.id}.title`, text: ex.title });
    items.push({ loc: `EX.${ex.id}.prompt`, text: ex.prompt });
    items.push({ loc: `EX.${ex.id}.hint1`, text: ex.hint1 });
    items.push({ loc: `EX.${ex.id}.hint2`, text: ex.hint2 });
    items.push({ loc: `EX.${ex.id}.sol`, text: ex.solutionText });
  }

  for (const [k, c] of Object.entries(COMPARE_CHALLENGES)) {
    items.push({ loc: `CHALLENGE.${k}.title`, text: c.title });
    items.push({ loc: `CHALLENGE.${k}.q`, text: c.question });
    items.push({ loc: `CHALLENGE.${k}.expl`, text: c.explanation });
    items.push({ loc: `CHALLENGE.${k}.left`, text: c.leftLabel });
    items.push({ loc: `CHALLENGE.${k}.right`, text: c.rightLabel });
    c.options.forEach((o, i) => items.push({ loc: `CHALLENGE.${k}.opt[${i}]`, text: o }));
  }

  CHEAT_SHEET_ROWS.forEach((r, i) => {
    items.push({ loc: `CHEAT[${i}].concept`, text: r.concept });
    items.push({ loc: `CHEAT[${i}].note`, text: r.keyNote });
  });

  FLASHCARDS.forEach((f) => {
    items.push({ loc: `FLASH.${f.id}.title`, text: f.frontTitle });
    items.push({ loc: `FLASH.${f.id}.prompt`, text: f.frontPrompt });
    items.push({ loc: `FLASH.${f.id}.back`, text: f.backSummary });
    items.push({ loc: `FLASH.${f.id}.hook`, text: f.goldenHook });
  });

  EXAM_TRAPS.forEach((t, i) => {
    items.push({ loc: `TRAP[${i}].title`, text: t.title });
    items.push({ loc: `TRAP[${i}].trap`, text: t.trap });
    items.push({ loc: `TRAP[${i}].fix`, text: t.fix });
  });

  EXAM_QUIZ.forEach((q) => {
    items.push({ loc: `QUIZ.${q.id}.q`, text: q.question });
    items.push({ loc: `QUIZ.${q.id}.expl`, text: q.explanation });
    q.options.forEach((o, i) => items.push({ loc: `QUIZ.${q.id}.opt[${i}]`, text: o }));
  });

  BOOK_PAGES.forEach((bp) => {
    items.push({ loc: `PAGE.${bp.id}.short`, text: bp.shortTitle });
    items.push({ loc: `PAGE.${bp.id}.full`, text: bp.fullTitle });
  });

  const standaloneGraphs = [
    PETERSEN_GRAPH,
    LECTURE01_MULTIGRAPH,
    ISO_G,
    ISO_H,
    MATRIX_GRAPH_H,
    SUBGRAPH_FIG_1_6,
    WALK_TRAIL_PATH_FIG,
    DISTANCE_FIG_1_8,
    GRAPH_K5,
    GRAPH_Q3,
    GRAPH_K33,
    GRAPH_W4,
    COMPLEMENT_C5,
    GRAPH_C5,
    FIG_2_3_CUTS,
    SPANNING_PUZZLE_GRAPH,
    CITY_RAIL_MST_GRAPH,
    CH2_EX4_GRAPH,
    CONNECTIVITY_G1_G4,
    LEC01_FIG2_DEGREE,
    LEC04_FIG2_Q1_Q2_Q3,
    LEC06_FIG2_CITY_METRO,
    LEC07_FIG3_DEL_CON,
    LEC07_FIG5_HW,
    LEC09_FIG5_HW,
    LEC09_FIG6_HW,
    CONN_FIG1_G1,
    CONN_FIG1_G2,
    CONN_FIG1_G3,
    CONN_FIG1_G4,
    LEC02_FIG3_DISCONNECTED,
    CH1_EX2_NONISO_LEFT,
    CH1_EX2_NONISO_RIGHT,
    HAVEL_HAKIMI_GRAPH,
  ];
  standaloneGraphs.forEach((g) => collectGraphStrings(`GRAPH.${g.id}`, g, items));

  return items;
}

function collectGraphStrings(
  prefix: string,
  g: GraphSpec,
  items: { loc: string; text: string }[]
) {
  items.push({ loc: `${prefix}.title`, text: g.title });
  if (g.subtitle) items.push({ loc: `${prefix}.subtitle`, text: g.subtitle });
  g.steps?.forEach((st, idx) => {
    items.push({ loc: `${prefix}.steps[${idx}].title`, text: st.title });
    items.push({ loc: `${prefix}.steps[${idx}].caption`, text: st.caption });
  });
}

describe('KaTeX Consistency & Validity Audit', () => {
  it('ensures every prose string has valid balanced KaTeX expressions and zero stray Unicode math', () => {
    const allStrings = collectStringsWithLabels();
    const errors: string[] = [];

    for (const { loc, text } of allStrings) {
      // Check valid KaTeX compilation of every $...$ and $$...$$ token
      const withoutDisplay = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr: string) => {
        try {
          katex.renderToString(expr.trim(), { displayMode: true, throwOnError: true, strict: false });
        } catch (err) {
          errors.push(`KaTeX display error at ${loc}: ${expr} -> ${String(err)}`);
        }
        return ' ';
      });

      let inlineCount = 0;
      const stripped = withoutDisplay.replace(/\$([^$\n]+?)\$/g, (_, expr: string) => {
        inlineCount++;
        try {
          katex.renderToString(expr.trim(), { displayMode: false, throwOnError: true, strict: false });
        } catch (err) {
          errors.push(`KaTeX inline error at ${loc}: ${expr} -> ${String(err)}`);
        }
        return ' ';
      });
      void inlineCount;

      if (stripped.includes('$')) {
        errors.push(`Unbalanced $ delimiter at ${loc}: ${text}`);
      }
      if (STRAY_UNICODE_MATH.test(stripped)) {
        errors.push(`Stray Unicode math outside KaTeX at ${loc}: ${stripped}`);
      }
      if (BARE_PLAIN_FORMULA.test(stripped)) {
        errors.push(`Bare plain formula outside KaTeX at ${loc}: ${stripped}`);
      }
    }

    expect(errors).toEqual([]);
  });

  it('ensures every proof step maps to a valid 3D sceneStepIndex within its graphSpec', () => {
    for (const [k, p] of Object.entries(PROOFS)) {
      const stepCount = p.graphSpec.steps?.length ?? 0;
      expect(stepCount, `PROOFS.${k} must have animated 3D steps`).toBeGreaterThanOrEqual(2);
      p.steps.forEach((st) => {
        expect(st.sceneStepIndex).toBeGreaterThanOrEqual(0);
        expect(st.sceneStepIndex).toBeLessThan(stepCount);
      });
    }
  });

  it('ensures every 3D node/edge badge and partition halo label is clean plain text without $ delimiters', () => {
    const graphs = [
      ...Object.values(PROOFS).map((p) => p.graphSpec),
      LEC02_FIG3_DISCONNECTED,
      CH1_EX2_NONISO_LEFT,
      CH1_EX2_NONISO_RIGHT,
      HAVEL_HAKIMI_GRAPH,
      DISTANCE_FIG_1_8,
      MATRIX_GRAPH_H,
      ISO_G,
      ISO_H,
      CH2_EX4_GRAPH,
    ];
    for (const g of graphs) {
      g.steps?.forEach((st, idx) => {
        Object.entries(st.nodeBadges ?? {}).forEach(([nid, txt]) => {
          expect(txt.trim().length, `${g.id}.steps[${idx}].nodeBadges[${nid}]`).toBeGreaterThan(0);
          expect(txt, `${g.id}.steps[${idx}].nodeBadges[${nid}]`).not.toContain('$');
        });
        Object.entries(st.edgeBadges ?? {}).forEach(([eid, txt]) => {
          expect(txt.trim().length, `${g.id}.steps[${idx}].edgeBadges[${eid}]`).toBeGreaterThan(0);
          expect(txt, `${g.id}.steps[${idx}].edgeBadges[${eid}]`).not.toContain('$');
        });
        st.partitionHalos?.forEach((halo, hi) => {
          if (halo.label !== undefined) {
            expect(halo.label.trim().length, `${g.id}.steps[${idx}].partitionHalos[${hi}]`).toBeGreaterThan(0);
            expect(halo.label, `${g.id}.steps[${idx}].partitionHalos[${hi}]`).not.toContain('$');
          }
        });
      });
    }
  });
});
