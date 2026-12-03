import { BookOpen, CornerDownLeft, FileText, Hash, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BOOK_PAGES } from '../data/cramData';
import { collectOutline, fuzzyMatch, type OutlineItem } from '../book/outline';
import { toPersianDigits } from '../math/graphAlgorithms';
import { RichMathText } from './RichMathText';

export interface PaletteAction {
  id: string;
  label: string;
  hint?: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  currentPage: number;
  onGoToPage: (pageId: number) => void;
  actions: PaletteAction[];
}

type Entry =
  | { kind: 'section'; key: string; label: string; sub: string; item: OutlineItem }
  | { kind: 'page'; key: string; label: string; sub: string; pageId: number }
  | { kind: 'action'; key: string; label: string; sub: string; action: PaletteAction };

/** Scrolls a heading into view under the sticky topbar and flashes it. */
export function jumpToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  el.classList.remove('flash-target');
  // force reflow so the animation restarts
  void (el as HTMLElement).offsetWidth;
  el.classList.add('flash-target');
  window.setTimeout(() => el.classList.remove('flash-target'), 1600);
}

export function CommandPalette({ open, onClose, currentPage, onGoToPage, actions }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [sections, setSections] = useState<OutlineItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const fa = toPersianDigits;

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    setSections(collectOutline(document.querySelector('main.book-viewport')));
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, [open]);

  const entries = useMemo<Entry[]>(() => {
    const q = query.trim();
    const sec: Entry[] = sections
      .filter((s) => s.level > 1)
      .map((s) => ({
        kind: 'section' as const,
        key: `s-${s.id}`,
        label: s.label,
        sub: s.pageId !== null ? `صفحه‌ی ${fa(s.pageId)}` : 'همین صفحه',
        item: s,
      }));
    const pages: Entry[] = BOOK_PAGES.map((p) => ({
      kind: 'page' as const,
      key: `p-${p.id}`,
      label: p.fullTitle,
      sub: `صفحه‌ی ${fa(p.id)} · ${p.sectionCode}`,
      pageId: p.id,
    }));
    const acts: Entry[] = actions.map((a) => ({ kind: 'action' as const, key: `a-${a.id}`, label: a.label, sub: a.hint ?? 'دستور', action: a }));
    if (!q) return [...sec, ...pages.filter((p) => p.kind === 'page' && p.pageId !== currentPage), ...acts];
    const match = (e: Entry) => fuzzyMatch(`${e.label} ${e.sub}${e.kind === 'page' ? ' ' + BOOK_PAGES[e.pageId].shortTitle : ''}`, q);
    return [...sec.filter(match), ...pages.filter(match), ...acts.filter(match)].slice(0, 40);
  }, [query, sections, actions, currentPage, fa]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  const choose = (e: Entry | undefined) => {
    if (!e) return;
    onClose();
    if (e.kind === 'section') window.setTimeout(() => jumpToSection(e.item.id), 60);
    else if (e.kind === 'page') onGoToPage(e.pageId);
    else e.action.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(entries.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(entries[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  let lastKind: Entry['kind'] | null = null;
  const groupLabel: Record<Entry['kind'], string> = {
    section: 'بخش‌های همین صفحه',
    page: 'صفحه‌های کتاب',
    action: 'دستورها',
  };

  return (
    <div className="palette-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="جستجو و پرش سریع" onKeyDown={onKeyDown}>
        <div className="palette-input-row">
          <Search size={18} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی صفحه، بخش یا دستور…"
            aria-label="جستجو"
            aria-controls="palette-list"
            aria-activedescendant={entries[active] ? `pal-${active}` : undefined}
            enterKeyHint="go"
          />
          <button type="button" className="icon-btn palette-close" aria-label="بستن جستجو" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="palette-list" id="palette-list" role="listbox" ref={listRef}>
          {entries.length === 0 && <div className="palette-empty">چیزی پیدا نشد. واژه‌ی دیگری امتحان کنید.</div>}
          {entries.map((e, idx) => {
            const header = e.kind !== lastKind ? <div className="palette-group" key={`g-${e.kind}`}>{groupLabel[e.kind]}</div> : null;
            lastKind = e.kind;
            return (
              <div key={e.key} style={{ display: 'contents' }}>
                {header}
                <div
                  id={`pal-${idx}`}
                  data-idx={idx}
                  role="option"
                  aria-selected={idx === active}
                  className={`palette-item ${idx === active ? 'active' : ''} lvl-${e.kind === 'section' ? e.item.level : 0}`}
                  onMouseMove={() => setActive(idx)}
                  onClick={() => choose(e)}
                >
                  <span className="palette-icon" aria-hidden="true">
                    {e.kind === 'section' ? <Hash size={15} /> : e.kind === 'page' ? <BookOpen size={15} /> : <FileText size={15} />}
                  </span>
                  <span className="palette-text">
                    <span className="palette-label">{e.kind === 'page' ? <RichMathText text={e.label} /> : e.label}</span>
                    <span className="palette-sub">{e.sub}</span>
                  </span>
                  {idx === active && <CornerDownLeft size={14} className="palette-enter" aria-hidden="true" />}
                </div>
              </div>
            );
          })}
        </div>
        <div className="palette-foot" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> حرکت</span>
          <span><kbd>Enter</kbd> رفتن</span>
          <span><kbd>Ctrl</kbd>+<kbd>K</kbd> یا <kbd>/</kbd> باز کردن</span>
          <span><kbd>←</kbd><kbd>→</kbd> ورق زدن</span>
        </div>
      </div>
    </div>
  );
}
