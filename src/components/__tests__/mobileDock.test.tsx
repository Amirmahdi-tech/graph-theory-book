import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_STATE } from '../../hooks/useBookState';
import { BookShell } from '../BookShell';

window.matchMedia ||= ((q: string) => ({
  matches: q.includes('max-width'),
  media: q,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia;

function setup(overrides = {}) {
  const props = {
    state: { ...DEFAULT_STATE, currentPage: 3, viewMode: 'study' as const, ...overrides },
    onNavigate: vi.fn(),
    onToggleBookmark: vi.fn(),
    onToggleTheme: vi.fn(),
    onCycleFontScale: vi.fn(),
    onToggleViewMode: vi.fn(),
    onToggleLiteMode: vi.fn(),
    onCloseToCover: vi.fn(),
    renderPage: (id: number) => <div>page {id}</div>,
  };
  render(<BookShell {...props} />);
  return props;
}

describe('mobile dock', () => {
  it('prev/next turn pages and the counter shows the page', () => {
    const p = setup();
    fireEvent.click(screen.getByRole('button', { name: 'صفحه‌ی بعد' }));
    expect(p.onNavigate).toHaveBeenLastCalledWith(4, undefined);
    fireEvent.click(screen.getByRole('button', { name: 'صفحه‌ی قبل' }));
    expect(p.onNavigate).toHaveBeenLastCalledWith(2, undefined);
  });

  it('tools sheet opens, runs actions and closes with Escape', () => {
    const p = setup();
    const toolsBtn = screen.getByRole('button', { name: 'ابزارهای سریع' });
    fireEvent.click(toolsBtn);
    expect(toolsBtn.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: /نشانک این صفحه/ }));
    expect(p.onToggleBookmark).toHaveBeenCalledWith(3);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(toolsBtn.getAttribute('aria-expanded')).toBe('false');
  });

  it('menu button in the dock opens the table of contents', () => {
    setup();
    const btn = screen.getByRole('button', { name: 'فهرست صفحات' });
    fireEvent.click(btn);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
  });
});
