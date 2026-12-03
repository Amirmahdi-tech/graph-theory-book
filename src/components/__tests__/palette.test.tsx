import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { collectOutline, fuzzyMatch, headingLabel, normalizeFa } from '../../book/outline';
import { CommandPalette } from '../CommandPalette';
import { RichMathText } from '../RichMathText';

describe('outline helpers', () => {
  it('normalizes Arabic letters, digits and ZWNJ', () => {
    expect(normalizeFa('كيلي ۱۳')).toBe('کیلی 13');
    expect(fuzzyMatch('قضیه‌ی کیلی، کد پرفر', 'کیلی پرفر')).toBe(true);
    expect(fuzzyMatch('قضیه‌ی کیلی', 'کیرشهف')).toBe(false);
  });

  it('collects headings with ids and readable labels, skipping dialogs', () => {
    document.body.innerHTML = `
      <main class="book-viewport"><div data-page-id="3">
        <h1 class="page-title">عنوان</h1>
        <h2 class="sec-h2"><svg></svg>ماتریس</h2>
        <div class="callout-title">فرق <span class="katex"><span class="katex-mathml">G=H</span><span class="katex-html">G=H</span></span></div>
        <div role="dialog"><h3 class="sec-h3">داخل پنجره</h3></div>
      </div></main>`;
    const items = collectOutline(document.querySelector('main'));
    expect(items.map((i) => i.label)).toEqual(['عنوان', 'ماتریس', 'فرق G=H']);
    expect(items.every((i) => i.pageId === 3 && document.getElementById(i.id))).toBe(true);
    expect(headingLabel(document.querySelector('.callout-title')!)).toBe('فرق G=H');
  });
});

describe('RichMathText', () => {
  it('wraps mixed text and math in one inline box (no split flex items)', () => {
    const { container } = render(<div style={{ display: 'flex' }}><RichMathText text="فرق $G=H$ و $G \cong H$" /></div>);
    const flex = container.firstElementChild!;
    expect(flex.childNodes.length).toBe(1);
    expect((flex.firstChild as HTMLElement).className).toContain('rich-math');
  });
});

describe('CommandPalette', () => {
  it('filters pages and opens the chosen one with Enter', () => {
    const onGo = vi.fn();
    const onClose = vi.fn();
    render(<CommandPalette open onClose={onClose} currentPage={0} onGoToPage={onGo} actions={[]} />);
    const input = screen.getByRole('textbox', { name: 'جستجو' });
    fireEvent.change(input, { target: { value: 'کیلی' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onClose).toHaveBeenCalled();
    expect(onGo).toHaveBeenCalledTimes(1);
    expect(onGo.mock.calls[0][0]).toBeGreaterThan(0);
  });

  it('runs actions and closes with Escape', () => {
    const run = vi.fn();
    const onClose = vi.fn();
    render(<CommandPalette open onClose={onClose} currentPage={0} onGoToPage={() => {}} actions={[{ id: 't', label: 'حالت شب', run }]} />);
    const input = screen.getByRole('textbox', { name: 'جستجو' });
    fireEvent.change(input, { target: { value: 'حالت شب' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(run).toHaveBeenCalled();
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});
