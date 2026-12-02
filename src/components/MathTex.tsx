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

export function renderKatexCached(tex: string, displayMode: boolean): string {
  const key = `${displayMode ? 'B' : 'I'}:${tex}`;
  const cached = katexCache.get(key);
  if (cached !== undefined) return cached;
  const html = katex.renderToString(tex, {
    displayMode,
    throwOnError: false,
    strict: false,
  });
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
