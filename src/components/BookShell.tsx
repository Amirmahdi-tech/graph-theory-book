import {
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Box,
  FileText,
  Flame,
  Layers,
  Menu,
  Moon,
  MoreHorizontal,
  RotateCcw,
  ArrowUp,
  Type,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { LAST_PAGE, PAGE_COUNT, spreadPartner, spreadRightPage } from '../book/navigation';
import { BOOK_PAGES } from '../data/cramData';
import { toPersianDigits } from '../math/graphAlgorithms';
import type { BookPersistedState } from '../hooks/useBookState';
import { RichMathText } from './RichMathText';
import { CommandPalette, type PaletteAction } from './CommandPalette';
import { PageOutline } from './PageOutline';

interface BookShellProps {
  state: BookPersistedState;
  onNavigate: (pageId: number, alsoVisit?: number) => void;
  onToggleBookmark: (pageId: number) => void;
  onToggleTheme: () => void;
  onCycleFontScale: () => void;
  onToggleViewMode: () => void;
  onToggleLiteMode?: () => void;
  onCloseToCover: () => void;
  renderPage: (pageId: number) => ReactNode;
}

export function BookShell({
  state,
  onNavigate,
  onToggleBookmark,
  onToggleTheme,
  onCycleFontScale,
  onToggleViewMode,
  onToggleLiteMode,
  onCloseToCover,
  renderPage,
}: BookShellProps) {
  const fa = toPersianDigits;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [flipDir, setFlipDir] = useState<'next' | 'prev' | null>(null);
  const [flipKey, setFlipKey] = useState(0);
  const [isWideDesktop, setIsWideDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1060px)').matches : true
  );
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const flipTimerRef = useRef<number | null>(null);
  // Mobile: hide the bottom page bar while scrolling down (more room to read), show it on scroll up
  const [navHidden, setNavHidden] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 1023px)');
    let lastY = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const dy = y - lastY;
        const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 80;
        if (!mq.matches || y < 120 || nearBottom) setNavHidden(false);
        else if (dy > 14) setNavHidden(true);
        else if (dy < -10) setNavHidden(false);
        if (Math.abs(dy) > 10) lastY = y;
        setShowTop(mq.matches && y > window.innerHeight * 1.5);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrollPct(max > 40 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);
  useEffect(() => {
    setNavHidden(false);
    setToolsOpen(false);
  }, [state.currentPage]);
  useEffect(() => {
    if (!toolsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setToolsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toolsOpen]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1060px)');
    const onChange = (e: MediaQueryListEvent) => setIsWideDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const isBookMode = state.viewMode === 'book';
  const isSpreadDesktop = isBookMode && isWideDesktop;

  const rightPageId = spreadRightPage(state.currentPage);
  const leftPageId = spreadPartner(rightPageId) ?? null;

  const currentMeta = BOOK_PAGES[state.currentPage] ?? BOOK_PAGES[0];
  const progressPct = Math.round((state.visitedPages.length / BOOK_PAGES.length) * 100);
  const isBookmarked = state.bookmarks.includes(state.currentPage);

  const paletteActions: PaletteAction[] = [
    { id: 'theme', label: state.theme === 'dark' ? 'حالت روز' : 'حالت شب', hint: 'ظاهر', run: onToggleTheme },
    { id: 'view', label: isBookMode ? 'رفتن به نمای مطالعه‌ی سریع' : 'رفتن به نمای کتابی', hint: 'نما', run: onToggleViewMode },
    { id: 'font', label: 'تغییر اندازه‌ی متن', hint: 'ظاهر', run: onCycleFontScale },
    { id: 'bookmark', label: isBookmarked ? 'حذف نشانک این صفحه' : 'نشانک‌گذاری این صفحه', hint: 'نشانک', run: () => onToggleBookmark(state.currentPage) },
    ...(onToggleLiteMode ? [{ id: 'lite', label: state.liteMode ? 'روشن کردن نمای سه‌بعدی' : 'حالت سبک ۲بعدی', hint: 'کارایی', run: onToggleLiteMode }] : []),
    { id: 'cover', label: 'بستن کتاب و نمایش جلد', hint: 'ناوبری', run: onCloseToCover },
    { id: 'top', label: 'برگشت به بالای صفحه', hint: 'ناوبری', run: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
  ];

  const navigateWithFlip = (targetPage: number, alsoVisit?: number) => {
    const dir = targetPage >= state.currentPage ? 'next' : 'prev';
    setFlipDir(dir);
    setFlipKey((k) => k + 1);
    onNavigate(targetPage, alsoVisit);
    if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    flipTimerRef.current = window.setTimeout(() => {
      setFlipDir(null);
    }, 440);
  };

  const handleTurnPrev = () => {
    if (isSpreadDesktop) {
      if (rightPageId <= 0) return;
      const targetRight = Math.max(0, rightPageId - 2);
      navigateWithFlip(targetRight, targetRight + 1);
    } else if (state.currentPage > 0) {
      navigateWithFlip(state.currentPage - 1);
    }
  };

  const handleTurnNext = () => {
    if (isSpreadDesktop) {
      if (rightPageId + 2 > LAST_PAGE) return;
      const targetRight = rightPageId + 2;
      navigateWithFlip(targetRight, spreadPartner(targetRight));
    } else if (state.currentPage < LAST_PAGE) {
      navigateWithFlip(state.currentPage + 1);
    }
  };

  const handleTurnPrevRef = useRef<() => void>(() => {});
  const handleTurnNextRef = useRef<() => void>(() => {});
  handleTurnPrevRef.current = handleTurnPrev;
  handleTurnNextRef.current = handleTurnNext;

  // Ctrl/Cmd+K or "/" opens search & jump palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) || t.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      } else if (!typing && e.key === '/' && !document.querySelector('.popup-overlay')) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Keyboard arrow navigation (RTL: ArrowLeft = Next page/spread, ArrowRight = Prev page/spread)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (document.querySelector('.popup-overlay, .palette-overlay')) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft') {
        handleTurnNextRef.current();
      } else if (e.key === 'ArrowRight') {
        handleTurnPrevRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const groups: { key: 'cover' | 'ch1' | 'ch2' | 'cram'; label: string }[] = [
    { key: 'cover', label: 'آغاز کتاب' },
    { key: 'ch1', label: 'فصل ۱ · تعاریف بنیادی' },
    { key: 'ch2', label: 'فصل ۲ · درخت‌ها و همبندی' },
    { key: 'cram', label: 'جمع‌بندی و امتحان' },
  ];

  return (
    <div className={`app-shell ${isBookMode ? 'mode-book' : 'mode-study'} ${navHidden ? 'chrome-hidden' : ''}`}>
      <div
        className={`toc-backdrop ${drawerOpen ? 'open' : ''}`}
        aria-hidden="true"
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
              <span>{progressPct}% ({state.visitedPages.length}/{fa(PAGE_COUNT)})</span>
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
                const isActive = isSpreadDesktop
                  ? p.id === rightPageId || p.id === leftPageId
                  : state.currentPage === p.id;
                const isVisited = state.visitedPages.includes(p.id);
                const hasStar = state.bookmarks.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`toc-item ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      const pairPartner = isSpreadDesktop ? spreadPartner(p.id) : undefined;
                      navigateWithFlip(p.id, pairPartner);
                      setDrawerOpen(false);
                    }}
                  >
                    <span className="toc-item-num">{p.id}</span>
                    <span className="toc-item-title">
                      <RichMathText text={p.shortTitle} />
                    </span>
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

        <div className="toc-mobile-tools" aria-label="ابزارهای نمایش و نشانک در موبایل">
          <button
            type="button"
            className={`icon-btn ${isBookMode ? 'active' : ''}`}
            onClick={() => {
              onToggleViewMode();
              setDrawerOpen(false);
            }}
          >
            {isBookMode ? <BookOpen size={16} /> : <FileText size={16} />}
            <span>{isBookMode ? 'نمای کتابی' : 'نمای سریع'}</span>
          </button>
          <button
            type="button"
            className={`icon-btn ${isBookmarked ? 'active' : ''}`}
            onClick={() => onToggleBookmark(state.currentPage)}
          >
            <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
            <span>{isBookmarked ? 'حذف نشانک' : 'نشانک'}</span>
          </button>
          <button type="button" className="icon-btn" onClick={onCycleFontScale} aria-label="تغییر اندازه‌ی فونت">
            <span>اندازه فونت (Aa)</span>
          </button>
          {onToggleLiteMode && (
            <button
              type="button"
              className={`icon-btn ${state.liteMode ? 'active' : ''}`}
              aria-pressed={state.liteMode}
              onClick={onToggleLiteMode}
            >
              {state.liteMode ? <Layers size={16} /> : <Box size={16} />}
              <span>{state.liteMode ? 'حالت سبک ۲بعدی (روشن)' : 'حالت سبک ۲بعدی'}</span>
            </button>
          )}
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setDrawerOpen(false);
              onCloseToCover();
            }}
          >
            <RotateCcw size={15} />
            <span>جلد کتاب</span>
          </button>
        </div>
      </aside>

      <div className="book-main">
        <header className="topbar">
          <div className="topbar-right">
            <button
              type="button"
              className={`icon-btn ${isBookMode ? '' : 'mobile-menu-btn'}`}
              aria-label="بازکردن فهرست صفحات"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((o) => !o)}
            >
              <Menu size={18} />
              {isBookMode && <span className="hide-xs">فهرست</span>}
            </button>
            <span className="topbar-title">
              {isSpreadDesktop ? (
                leftPageId !== null ? (
                  <>صفحات {rightPageId} و {leftPageId} · <RichMathText text={BOOK_PAGES[rightPageId].shortTitle} /></>
                ) : (
                  <>صفحه {fa(LAST_PAGE)} · <RichMathText text={BOOK_PAGES[LAST_PAGE].shortTitle} /></>
                )
              ) : (
                <RichMathText text={currentMeta.shortTitle} />
              )}
            </span>
          </div>

          <div className="topbar-left">
            <button
              type="button"
              className={`icon-btn hide-sm-toolbar ${isBookMode ? 'active' : ''}`}
              aria-label="تغییر نمای کتابی و مطالعه‌ی سریع"
              title={isBookMode ? 'تغییر به نمای مطالعه‌ی سریع' : 'تغییر به نمای کتاب واقعی'}
              onClick={onToggleViewMode}
            >
              {isBookMode ? <BookOpen size={17} /> : <FileText size={17} />}
              <span className="hide-xs">{isBookMode ? 'نمای کتابی' : 'نمای سریع'}</span>
            </button>

            <button
              type="button"
              className="icon-btn hide-sm-toolbar"
              aria-label="نمایش جلد کتاب"
              title="بستن کتاب و نمایش جلد سخت"
              onClick={onCloseToCover}
            >
              <RotateCcw size={16} />
              <span className="hide-xs">جلد</span>
            </button>

            <button
              type="button"
              className={`icon-btn hide-sm-toolbar ${isBookmarked ? 'active' : ''}`}
              aria-label="نشانک صفحه"
              onClick={() => onToggleBookmark(state.currentPage)}
            >
              <Bookmark size={17} fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              className="icon-btn hide-sm-toolbar"
              aria-label="تغییر اندازه‌ی فونت"
              onClick={onCycleFontScale}
            >
              Aa
            </button>
            {onToggleLiteMode && (
              <button
                type="button"
                className={`icon-btn hide-sm-toolbar ${state.liteMode ? 'active' : ''}`}
                aria-pressed={state.liteMode}
                aria-label={state.liteMode ? 'روشن کردن نمای سه‌بعدی' : 'حالت سبک (بدون سه‌بعدی) برای دستگاه‌های ضعیف'}
                title={state.liteMode ? 'حالت سبک ۲بعدی فعال است؛ برای فعال‌کردن ۳بعدی بزنید' : 'حالت سبک ۲بعدی برای دستگاه‌های ضعیف'}
                onClick={onToggleLiteMode}
              >
                {state.liteMode ? <Layers size={17} /> : <Box size={17} />}
                <span className="hide-xs">{state.liteMode ? '۲بعدی' : '۳بعدی'}</span>
              </button>
            )}
            <button
              type="button"
              className="icon-btn search-trigger"
              aria-label="جستجو و پرش سریع"
              title="جستجو و پرش سریع (Ctrl+K)"
              onClick={() => setPaletteOpen(true)}
            >
              <Search size={17} />
              <span className="search-trigger-text">جستجو</span>
              <kbd className="search-trigger-kbd">Ctrl K</kbd>
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="تغییر حالت روز و شب"
              title="تغییر حالت روز و شب"
              onClick={onToggleTheme}
            >
              {state.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              type="button"
              className={`icon-btn ${state.currentPage === LAST_PAGE ? 'active' : ''}`}
              aria-label="مرور شب امتحان"
              title="مرور شب امتحان"
              onClick={() => navigateWithFlip(LAST_PAGE)}
            >
              <Flame size={17} />
            </button>
          </div>
          <div className="read-progress" aria-hidden="true" style={{ transform: `scaleX(${scrollPct / 100})` }} />
        </header>

        <main
          className={`book-viewport ${isBookMode ? 'book-viewport-physical' : ''}`}
          onTouchStart={(e) => {
            const t = e.target as HTMLElement | null;
            if (t?.closest('canvas, svg, input, select, textarea, button, .math-block, .tab-strip, .pb-zone, .selfrun-card, [data-noswipe]') || window.getSelection()?.toString()) {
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
              if (dx > 0) handleTurnNext();
              else handleTurnPrev();
            }
          }}
        >
          {isSpreadDesktop ? (
            <div className="open-book-desk">
              <div className="open-book-frame">
                <div className="open-book-stack-right" aria-hidden="true" />
                <div className="open-book-stack-left" aria-hidden="true" />

                <div className="book-spread">
                  {/* Right Half: Even Page (in RTL reading order, lower page number is on the RIGHT) */}
                  <div className="book-spread-page book-spread-right" data-page-id={rightPageId}>
                    {renderPage(rightPageId)}
                  </div>

                  {/* Center Spine Gutter + Bookmark Ribbon */}
                  <div className="book-spine-gutter" aria-hidden="true">
                    <div className="book-spine-ribbon" />
                  </div>

                  {/* Left Half: Odd Page or Back Endpaper Colophon */}
                  <div
                    className="book-spread-page book-spread-left"
                    data-page-id={leftPageId ?? 'colophon'}
                  >
                    {leftPageId !== null ? (
                      renderPage(leftPageId)
                    ) : (
                      <section className="book-sheet book-colophon">
                        <div className="page-kicker">
                          <BookOpen size={14} />
                          <span>صفحه‌ی پایانی کتاب</span>
                        </div>
                        <h2 className="page-title">پایان دفتر میان‌ترم · آماده‌ی ۲۰ گرفتن!</h2>
                        <p className="page-lead">
                          تمام مطالب فصل اول و دوم و ۱۶ برهان اصلی امتحان با تئاتر سه‌بعدی مرور شد.
                        </p>
                        <div className="callout callout-tip" style={{ marginTop: '1.2rem' }}>
                          <div className="callout-title">کارنامه‌ی مطالعه‌ی شما</div>
                          <p style={{ margin: '0.3rem 0' }}>
                            پیشرفت کل: <strong>{progressPct}%</strong> ({state.visitedPages.length} از {fa(PAGE_COUNT)} صفحه دیده شده)
                          </p>
                          <p style={{ margin: '0.3rem 0' }}>
                            تمرین‌های حل‌شده: <strong>{state.solvedExercises.length}</strong> · فلش‌کارت‌های مسلط:{' '}
                            <strong>{state.masteredFlashcards.length}</strong>
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1.2rem' }}>
                          <button type="button" className="btn-popup-3d" onClick={onCloseToCover}>
                            <RotateCcw size={16} />
                            بستن جلد کتاب
                          </button>
                          <button type="button" className="btn-secondary" onClick={() => navigateWithFlip(0, 1)}>
                            بازگشت به جلد و فهرست
                          </button>
                        </div>
                      </section>
                    )}
                  </div>

                  {/* 3D Animated Page-Flip Overlay when turning spreads */}
                  {flipDir && (
                    <div
                      key={flipKey}
                      className={`page-flip-leaf ${flipDir === 'next' ? 'flip-next' : 'flip-prev'}`}
                      aria-hidden="true"
                    />
                  )}
                </div>
              </div>
            </div>
          ) : isBookMode ? (
            <div
              key={`leaf-${state.currentPage}-${flipKey}`}
              className={`mobile-book-leaf ${
                flipDir === 'next'
                  ? 'book-leaf-flip-next'
                  : flipDir === 'prev'
                  ? 'book-leaf-flip-prev'
                  : ''
              }`}
            >
              {renderPage(state.currentPage)}
            </div>
          ) : (
            <>
              {renderPage(state.currentPage)}
              <PageOutline pageId={state.currentPage} />
            </>
          )}
        </main>

        {/* Mobile: back-to-top floating button */}
        <button
          type="button"
          className={`fab-top ${showTop && !navHidden ? 'show' : ''}`}
          aria-label="برگشت به بالای صفحه"
          tabIndex={showTop ? 0 : -1}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUp size={20} />
        </button>

        {/* Mobile: quick tools bottom sheet */}
        <div className={`sheet-backdrop ${toolsOpen ? 'open' : ''}`} aria-hidden="true" onClick={() => setToolsOpen(false)} />
        <div
          className={`tools-sheet ${toolsOpen ? 'open' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label="ابزارهای سریع"
          aria-hidden={!toolsOpen}
        >
          <div className="tools-sheet-grip" aria-hidden="true" />
          <div className="tools-sheet-title">ابزارهای سریع</div>
          <div className="tools-grid">
            <button
              type="button"
              className="tool-tile"
              tabIndex={toolsOpen ? 0 : -1}
              onClick={() => {
                setToolsOpen(false);
                setPaletteOpen(true);
              }}
            >
              <Search size={20} />
              <span>جستجو و بخش‌ها</span>
            </button>
            <button type="button" className={`tool-tile ${isBookmarked ? 'active' : ''}`} tabIndex={toolsOpen ? 0 : -1} onClick={() => onToggleBookmark(state.currentPage)}>
              <Bookmark size={20} fill={isBookmarked ? 'currentColor' : 'none'} />
              <span>{isBookmarked ? 'حذف نشانک' : 'نشانک این صفحه'}</span>
            </button>
            <button type="button" className="tool-tile" tabIndex={toolsOpen ? 0 : -1} onClick={onToggleTheme}>
              {state.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              <span>{state.theme === 'dark' ? 'حالت روز' : 'حالت شب'}</span>
            </button>
            <button type="button" className="tool-tile" tabIndex={toolsOpen ? 0 : -1} onClick={onCycleFontScale} aria-label="تغییر اندازه‌ی فونت">
              <Type size={20} />
              <span>اندازه‌ی متن ×{fa(String(state.fontScale))}</span>
            </button>
            <button type="button" className={`tool-tile ${isBookMode ? 'active' : ''}`} tabIndex={toolsOpen ? 0 : -1} onClick={onToggleViewMode}>
              {isBookMode ? <BookOpen size={20} /> : <FileText size={20} />}
              <span>{isBookMode ? 'نمای کتابی' : 'نمای سریع'}</span>
            </button>
            {onToggleLiteMode && (
              <button
                type="button"
                className={`tool-tile ${state.liteMode ? 'active' : ''}`}
                aria-pressed={state.liteMode}
                tabIndex={toolsOpen ? 0 : -1}
                onClick={onToggleLiteMode}
              >
                {state.liteMode ? <Layers size={20} /> : <Box size={20} />}
                <span>{state.liteMode ? 'سبک ۲بعدی: روشن' : 'حالت سبک ۲بعدی'}</span>
              </button>
            )}
            <button
              type="button"
              className="tool-tile"
              tabIndex={toolsOpen ? 0 : -1}
              onClick={() => {
                setToolsOpen(false);
                navigateWithFlip(LAST_PAGE);
              }}
            >
              <Flame size={20} />
              <span>مرور شب امتحان</span>
            </button>
            <button
              type="button"
              className="tool-tile"
              tabIndex={toolsOpen ? 0 : -1}
              onClick={() => {
                setToolsOpen(false);
                onCloseToCover();
              }}
            >
              <RotateCcw size={20} />
              <span>جلد کتاب</span>
            </button>
          </div>
        </div>

        <footer className={`page-nav-bar ${navHidden ? 'nav-hidden' : ''}`}>
          <div
            className="page-nav-progress"
            aria-hidden="true"
            style={{ width: `${Math.round((Math.min(state.currentPage, LAST_PAGE) / LAST_PAGE) * 100)}%` }}
          />
          <button
            type="button"
            className="nav-turn-btn"
            aria-label="صفحه‌ی قبل"
            disabled={isSpreadDesktop ? rightPageId <= 0 : state.currentPage <= 0}
            onClick={handleTurnPrev}
          >
            <ChevronRight size={18} />
            <span className="nav-turn-label">{isSpreadDesktop ? 'ورق قبل' : <><span className="hide-xs">صفحه‌ی </span>قبل</>}</span>
          </button>

          <button
            type="button"
            className="dock-btn dock-only"
            aria-label="فهرست صفحات"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={19} />
            <span>فهرست</span>
          </button>

          <span className="page-counter">
            {isSpreadDesktop
              ? leftPageId !== null
                ? `صفحات ${fa(rightPageId)} و ${fa(leftPageId)} از ${fa(LAST_PAGE)}`
                : `صفحه ${fa(LAST_PAGE)} از ${fa(LAST_PAGE)} (پایان)`
              : <><strong>{fa(state.currentPage)}</strong><span className="page-counter-of"> از {fa(LAST_PAGE)}</span></>}
          </span>

          <button
            type="button"
            className={`dock-btn dock-only ${toolsOpen ? 'active' : ''}`}
            aria-label="ابزارهای سریع"
            aria-expanded={toolsOpen}
            onClick={() => setToolsOpen((o) => !o)}
          >
            <MoreHorizontal size={19} />
            <span>ابزار</span>
          </button>

          <button
            type="button"
            className="nav-turn-btn primary"
            aria-label="صفحه‌ی بعد"
            disabled={isSpreadDesktop ? rightPageId + 2 > LAST_PAGE : state.currentPage >= LAST_PAGE}
            onClick={handleTurnNext}
          >
            <span className="nav-turn-label">{isSpreadDesktop ? 'ورق بعد' : <><span className="hide-xs">صفحه‌ی </span>بعد</>}</span>
            <ChevronLeft size={18} />
          </button>
        </footer>
      </div>
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        currentPage={state.currentPage}
        onGoToPage={(id) => navigateWithFlip(id, isSpreadDesktop ? spreadPartner(id) : undefined)}
        actions={paletteActions}
      />
    </div>
  );
}
