const SUB_DIGITS: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

/** Formats pure math tokens cleanly with Unicode subscripts and typographic prime. */
export function formatMathLabel(raw: string): string {
  const withPrime = raw.replace(/'/g, '′');
  if (/^\d+$/.test(withPrime.trim())) return withPrime;
  return withPrime.replace(/\b([A-Za-z])(\d)\b/g, (_, letter: string, d: string) => {
    return `${letter}${SUB_DIGITS[d] ?? d}`;
  });
}
