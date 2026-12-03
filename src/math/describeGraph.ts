import type { GraphSpec } from '../types/graph';
import { formatMathLabel } from './formatLabel';
import { toPersianDigits } from './graphAlgorithms';

/** Strips $…$ LaTeX delimiters and common commands for plain-text screen-reader output. */
export function plainMathText(text: string): string {
  return text
    .replace(/\$\$?/g, '')
    .replace(/\\(leftarrow|rightarrow|Leftarrow|Rightarrow|implies)/g, '←')
    .replace(/\\(neq)/g, '≠')
    .replace(/\\(cong)/g, '≅')
    .replace(/\\([a-zA-Z]+)/g, '$1')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Text alternative for a 3D/2D graph canvas: title, vertex and edge counts,
 * vertex list and edge endpoint list for the visible step.
 */
export function describeGraphForScreenReader(spec: GraphSpec, stepIndex = 0): string {
  const step = spec.steps?.[stepIndex];
  const hiddenN = new Set(step?.hiddenNodes ?? []);
  const hiddenE = new Set(step?.hiddenEdges ?? []);
  const nodes = spec.nodes.filter((n) => !hiddenN.has(n.id));
  const edges = spec.edges.filter((e) => !hiddenE.has(e.id) && !hiddenN.has(e.u) && !hiddenN.has(e.v));
  const label = new Map(spec.nodes.map((n) => [n.id, formatMathLabel(n.label)]));
  const edgeText = edges
    .map((e) => {
      const name = e.label ? `${formatMathLabel(e.label)}: ` : '';
      return e.u === e.v ? `${name}طوقه روی ${label.get(e.u)}` : `${name}${label.get(e.u)}–${label.get(e.v)}`;
    })
    .join('، ');
  return (
    `${plainMathText(spec.title)}. گراف با ${toPersianDigits(nodes.length)} رأس و ${toPersianDigits(edges.length)} یال. ` +
    `رأس‌ها: ${nodes.map((n) => label.get(n.id)).join('، ')}. ` +
    (edgeText ? `یال‌ها: ${edgeText}.` : '') +
    (step ? ` مرحله: ${plainMathText(step.title)}` : '')
  );
}
