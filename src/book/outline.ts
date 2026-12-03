/** Builds an "on this page" outline from headings already rendered in the book viewport. */
export interface OutlineItem {
  id: string;
  label: string;
  level: 1 | 2 | 3;
  pageId: number | null;
}

const SELECTOR = 'h1.page-title, h2.sec-h2, h3.sec-h3, .callout-title';

/** Plain readable text of a heading: drops KaTeX's hidden MathML copy and icons. */
export function headingLabel(el: Element): string {
  const clone = el.cloneNode(true) as Element;
  clone.querySelectorAll('.katex-mathml, svg, .sr-only, button').forEach((n) => n.remove());
  return (clone.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function levelOf(el: Element): 1 | 2 | 3 {
  if (el.matches('h1.page-title')) return 1;
  if (el.matches('h2.sec-h2')) return 2;
  return 3;
}

export function collectOutline(root: ParentNode | null): OutlineItem[] {
  if (!root) return [];
  const out: OutlineItem[] = [];
  const used = new Set<string>();
  root.querySelectorAll(SELECTOR).forEach((el, idx) => {
    // skip headings inside dialogs, tabs that are hidden, or interactive widgets' internals
    if (el.closest('[role=dialog], .popup-overlay, [hidden], [aria-hidden="true"]')) return;
    const label = headingLabel(el);
    if (!label) return;
    const pageEl = el.closest('[data-page-id]');
    const pageId = pageEl ? Number(pageEl.getAttribute('data-page-id')) : null;
    let id = el.id;
    if (!id || used.has(id)) {
      id = `sec-${pageId ?? 'x'}-${idx}`;
      el.id = id;
    }
    used.add(id);
    out.push({ id, label: label.length > 72 ? `${label.slice(0, 70)}…` : label, level: levelOf(el), pageId });
  });
  return out;
}

/** Normalises Persian/Arabic letter variants and digits so search is forgiving. */
export function normalizeFa(s: string): string {
  return s
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/\u200c/g, ' ')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** True when every query word occurs in the haystack (order-free). */
export function fuzzyMatch(haystack: string, query: string): boolean {
  const h = normalizeFa(haystack);
  return normalizeFa(query)
    .split(' ')
    .filter(Boolean)
    .every((w) => h.includes(w));
}
