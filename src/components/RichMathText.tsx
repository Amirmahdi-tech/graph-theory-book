import { Fragment } from 'react';
import { MathTex } from './MathTex';

const MATH_TOKEN_REGEX = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;

interface RichMathTextProps {
  text: string;
  className?: string;
}

/**
 * Splits prose containing $...$ (inline LaTeX) and $$...$$ (display LaTeX)
 * into clean text nodes + RTL-isolated KaTeX spans.
 */
export function RichMathText({ text, className }: RichMathTextProps) {
  if (!text.includes('$')) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  const parts = text.split(MATH_TOKEN_REGEX);
  const content = parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
      const expr = part.slice(2, -2).trim();
      return <MathTex key={idx} tex={expr} block inlineBlock />;
    }
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      const expr = part.slice(1, -1).trim();
      return <MathTex key={idx} tex={expr} />;
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });

  // Always wrap mixed text+math in one inline box: inside flex/grid parents (titles, badges,
  // buttons) bare fragments would otherwise each become a separate flex item and split the
  // sentence into columns.
  return <span className={className ? `rich-math ${className}` : 'rich-math'}>{content}</span>;
}

/**
 * Truncates text with $...$ math expressions without ever slicing inside a math delimiter.
 */
export function truncateMathSafe(text: string, maxLen = 110): string {
  if (text.length <= maxLen) return text;
  const parts = text.split(MATH_TOKEN_REGEX);
  let out = '';
  let budget = maxLen;

  for (const part of parts) {
    if (!part) continue;
    const isMath =
      (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) ||
      (part.startsWith('$') && part.endsWith('$') && part.length > 2);

    if (isMath) {
      if (out.length === 0 || budget >= 6) {
        out += part;
        budget -= Math.min(part.length, 10);
      } else {
        return `${out.trimEnd()}...`;
      }
    } else if (part.length <= budget) {
      out += part;
      budget -= part.length;
    } else {
      const slice = part.slice(0, Math.max(0, budget)).trimEnd();
      out += slice;
      return `${out}...`;
    }
  }

  return out;
}
