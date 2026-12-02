import {
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BOOK_PAGES } from '../data/cramData';
import type { BookPersistedState } from '../hooks/useBookState';

interface BookShellProps {
  state: BookPersistedState;
  onNavigate: (pageId: number) => void;
  onToggleBookmark: (pageId: number) => void;
  onToggleTheme: () => void;
  onCycleFontScale: () => void;
  children: ReactNode;
}

export function BookShell({
  state,
  onNavigate,
  onToggleBookmark,
  onToggleTheme,
  onCycleFontScale,
  children,
}: BookShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const currentMeta = BOOK_PAGES[state.currentPage] ?? BOOK_PAGES[0];
  const progressPct = Math.round((state.visitedPages.length / BOOK_PAGES.length) * 100);
  const isBookmarked = state.bookmarks.includes(state.currentPage);

  // Keyboard arrow navigation (RTL: ArrowLeft = Next page, ArrowRight = Prev page)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (document.querySelector('.popup-overlay')) return;
      if (e.key === 'ArrowLeft' && state.currentPage < 14) {
        onNavigate(state.currentPage + 1);
      } else if (e.key === 'ArrowRight' && state.currentPage > 0) {
        onNavigate(state.currentPage - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.currentPage, onNavigate]);

  const groups: { key: 'cover' | 'ch1' | 'ch2' | 'cram'; label: string }[] = [
    { key: 'cover', label: 'آغاز کتاب' },
    { key: 'ch1', label: 'فصل ۱ · تعاریف بنیادی' },
    { key: 'ch2', label: 'فصل ۲ · درخت‌ها و همبندی' },
    { key: 'cram', label: 'جمع‌بندی و امتحان' },
  ];

  return (
    <div className="app-shell">
      <div
        className={`toc-backdrop ${drawerOpen ? 'open' : ''}`}
        onClick={() => setDrawerOpen(false)}
      />

      <aside className={`toc-sidebar ${drawerOpen ? 'open' : ''}`} aria-label="فهرست کتاب">
        <div className="toc-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="toc-brand">
              <BookOpen size={20} />
              <span>نظریه گراف ۳بعدی</span>
            </div>
            <button
              type="button"
              className="icon-btn"
              style={{ display: drawerOpen ? 'inline-flex' : 'none' }}
              aria-label="بستن فهرست"
              onClick={() => setDrawerOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          <div className="toc-progress-wrap">
            <div className="toc-progress-meta">
              <span>پیشرفت مطالعه</span>
              <span>{progressPct}% ({state.visitedPages.length}/۱۵)</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>

        <nav className="toc-list">
          {groups.map((grp) => (
            <div key={grp.key}>
              <div className="toc-group-label">{grp.label}</div>
              {BOOK_PAGES.filter((p) => p.chapter === grp.key).map((p) => {
                const isActive = state.currentPage === p.id;
                const isVisited = state.visitedPages.includes(p.id);
                const hasStar = state.bookmarks.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`toc-item ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      onNavigate(p.id);
                      setDrawerOpen(false);
                    }}
                  >
                    <span className="toc-item-num">{p.id}</span>
                    <span className="toc-item-title">{p.shortTitle}</span>
                    <span className="toc-badges">
                      {hasStar && <Bookmark size={13} fill="var(--gold)" color="var(--gold)" />}
                      {isVisited && !isActive && <Check size={14} color="var(--teal)" />}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className="book-main">
        <header className="topbar">
          <div className="topbar-right">
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label="بازکردن فهرست صفحات"
              onClick={() => setDrawerOpen((o) => !o)}
            >
              <Menu size={18} />
            </button>
            <span className="topbar-title">{currentMeta.shortTitle}</span>
          </div>

          <div className="topbar-left">
            <button
              type="button"
              className={`icon-btn ${isBookmarked ? 'active' : ''}`}
              aria-label="نشانک صفحه"
              onClick={() => onToggleBookmark(state.currentPage)}
            >
              <Bookmark size={17} fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="تغییر اندازه‌ی فونت"
              onClick={onCycleFontScale}
            >
              Aa
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="تغییر حالت روز و شب"
              onClick={onToggleTheme}
            >
              {state.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              type="button"
              className={`icon-btn ${state.currentPage === 14 ? 'active' : ''}`}
              aria-label="مرور شب امتحان"
              onClick={() => onNavigate(14)}
            >
              <Flame size={17} />
            </button>
          </div>
        </header>

        <main
          className="book-viewport"
          onTouchStart={(e) => {
            const t = e.target as HTMLElement | null;
            if (t?.closest('canvas, svg, input, button')) {
              swipeStartRef.current = null;
              return;
            }
            swipeStartRef.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
          }}
          onTouchEnd={(e) => {
            if (!swipeStartRef.current) return;
            const dx = e.changedTouches[0].clientX - swipeStartRef.current.x;
            const dy = e.changedTouches[0].clientY - swipeStartRef.current.y;
            swipeStartRef.current = null;
            if (Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(dy) * 1.8) {
              // In RTL: swipe right -> next page; swipe left -> prev page
              if (dx > 0 && state.currentPage < 14) onNavigate(state.currentPage + 1);
              else if (dx < 0 && state.currentPage > 0) onNavigate(state.currentPage - 1);
            }
          }}
        >
          {children}
        </main>

        <footer className="page-nav-bar">
          <button
            type="button"
            className="nav-turn-btn"
            disabled={state.currentPage <= 0}
            onClick={() => onNavigate(state.currentPage - 1)}
          >
            <ChevronRight size={17} />
            صفحه‌ی قبل
          </button>

          <span className="page-counter">
            صفحه {state.currentPage} از ۱۴
          </span>

          <button
            type="button"
            className="nav-turn-btn primary"
            disabled={state.currentPage >= 14}
            onClick={() => onNavigate(state.currentPage + 1)}
          >
            صفحه‌ی بعد
            <ChevronLeft size={17} />
          </button>
        </footer>
      </div>
    </div>
  );
}
