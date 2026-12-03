import { ListTree } from 'lucide-react';
import { useEffect, useState } from 'react';
import { collectOutline, type OutlineItem } from '../book/outline';
import { jumpToSection } from './CommandPalette';

/** Sticky "on this page" rail with scroll-spy, for wide screens in study mode. */
export function PageOutline({ pageId }: { pageId: number }) {
  const [items, setItems] = useState<OutlineItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const build = () => {
      if (cancelled) return;
      setItems(collectOutline(document.querySelector('main.book-viewport')).filter((i) => i.level > 1));
    };
    // pages render math/labs lazily; collect again once they settle
    const t1 = window.setTimeout(build, 50);
    const t2 = window.setTimeout(build, 700);
    return () => {
      cancelled = true;
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pageId]);

  useEffect(() => {
    if (!items.length || typeof IntersectionObserver === 'undefined') return;
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top);
          else visible.delete(e.target.id);
        }
        if (visible.size) {
          const top = [...visible.entries()].sort((a, b) => a[1] - b[1])[0][0];
          setActiveId(top);
        }
      },
      { rootMargin: '-70px 0px -55% 0px', threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  if (items.length < 2) return null;

  return (
    <aside className="page-outline" aria-label="بخش‌های این صفحه">
      <div className="page-outline-title">
        <ListTree size={15} aria-hidden="true" />
        <span>در این صفحه</span>
      </div>
      <nav>
        {items.map((i) => (
          <button
            type="button"
            key={i.id}
            className={`page-outline-link lvl-${i.level} ${activeId === i.id ? 'active' : ''}`}
            aria-current={activeId === i.id ? 'location' : undefined}
            onClick={() => {
              jumpToSection(i.id);
              setActiveId(i.id);
            }}
          >
            {i.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
