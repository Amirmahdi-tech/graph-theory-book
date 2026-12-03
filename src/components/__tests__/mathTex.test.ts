import { describe, expect, test } from 'vitest';
import { isolatePersianInKatex, renderKatexCached } from '../MathTex';

const norm = (h: string) => h.replace(/\u00a0/g, ' ');

describe('Persian text inside KaTeX', () => {
  test('wraps Persian \\text runs in an RTL isolate using the app font class', () => {
    const html = norm(renderKatexCached(
      'V_1 = \\{u \\mid \\deg(u) \\text{ زوج}\\}, \\quad V_2 = \\{u \\mid \\deg(u) \\text{ فرد}\\}',
      true
    ));
    expect(html).toContain('<span class="fa-text" dir="rtl">زوج</span>');
    expect(html).toContain('<span class="fa-text" dir="rtl">فرد</span>');
    // the leading space stays outside of the isolate (keeps spacing next to ")")
    expect(html).toMatch(/> <span class="fa-text" dir="rtl">زوج<\/span>/);
  });

  test('keeps neutral punctuation (hyphen, colon, !) outside and multi-word runs together', () => {
    const html = norm(renderKatexCached('k\\text{-منتظم: } \\text{ دنباله را گرافی نمی‌کند!}', false));
    expect(html).toContain('-<span class="fa-text" dir="rtl">منتظم</span>: ');
    expect(html).toContain('<span class="fa-text" dir="rtl">دنباله را گرافی نمی‌کند</span>!');
  });

  test('never touches the MathML accessibility tree or pure-Latin formulas', () => {
    const html = renderKatexCached('\\text{ زوج} + x', false);
    const mathml = html.slice(html.indexOf('<math'), html.indexOf('</math>'));
    expect(mathml).not.toContain('fa-text');
    const latin = '<span class="katex"><span class="mord">abc</span></span>';
    expect(isolatePersianInKatex(latin)).toBe(latin);
  });
});
