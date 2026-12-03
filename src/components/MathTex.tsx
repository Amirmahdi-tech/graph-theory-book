import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathTexProps {
  tex: string;
  block?: boolean;
  /** Renders display math inside a block-styled <span> so it stays valid inside <p>/<button> */
  inlineBlock?: boolean;
  className?: string;
}

const katexCache = new Map<string, string>();

// Arabic-script letters/digits (Persian), ZWNJ and Arabic presentation forms
const PERSIAN_CHAR = '[\\u0600-\\u06FF\\u0750-\\u077F\\uFB50-\\uFDFF\\uFE70-\\uFEFF]';
const PERSIAN_RUN = new RegExp(`${PERSIAN_CHAR}(?:[^<]*${PERSIAN_CHAR})?`);
const TEXT_LEAF = /<span class="(mord(?: [a-z-]+)*)"( style="[^"]*")?>([^<]*)<\/span>/g;

/**
 * KaTeX renders \text{…} with its own Latin fonts, so Persian falls back to a
 * random system font and is laid out LTR. Wrap every Persian run inside a text
 * leaf in a bidi-isolated RTL span that uses the app font (see .katex .fa-text).
 * Leading/trailing neutrals (spaces, "-", ")", "!") stay outside the isolate so
 * they keep their position relative to the surrounding math.
 */
export function isolatePersianInKatex(html: string): string {
  if (!/[\u0600-\u06FF]/.test(html)) return html;
  const marker = '<span class="katex-mathml">';
  const mathmlStart = html.indexOf(marker);
  // Only touch the visual HTML tree, never the MathML accessibility tree
  const head = mathmlStart >= 0 ? html.slice(0, mathmlStart) : '';
  let body = mathmlStart >= 0 ? html.slice(mathmlStart) : html;
  let mathml = '';
  if (mathmlStart >= 0) {
    // katex-mathml wraps a single <math> element (no nested spans)
    const closeMath = body.indexOf('</math></span>');
    if (closeMath >= 0) {
      const cut = closeMath + '</math></span>'.length;
      mathml = body.slice(0, cut);
      body = body.slice(cut);
    }
  }
  const transformed = body.replace(TEXT_LEAF, (whole, cls: string, style: string | undefined, text: string) => {
    const m = PERSIAN_RUN.exec(text);
    if (!m) return whole;
    const before = text.slice(0, m.index);
    const run = m[0];
    const after = text.slice(m.index + run.length);
    return `<span class="${cls}"${style ?? ''}>${before}<span class="fa-text" dir="rtl">${run}</span>${after}</span>`;
  });
  return head + mathml + transformed;
}

export function renderKatexCached(tex: string, displayMode: boolean): string {
  const key = `${displayMode ? 'B' : 'I'}:${tex}`;
  const cached = katexCache.get(key);
  if (cached !== undefined) return cached;
  const html = isolatePersianInKatex(
    katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: false,
    })
  );
  katexCache.set(key, html);
  return html;
}

export function MathTex({ tex, block = false, inlineBlock = false, className = '' }: MathTexProps) {
  const html = renderKatexCached(tex, block);

  if (block) {
    if (inlineBlock) {
      return (
        <span
          dir="ltr"
          className={`math-block math-inline-block ${className}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }
    return (
      <div
        dir="ltr"
        className={`math-block ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      dir="ltr"
      className={`math-inline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
