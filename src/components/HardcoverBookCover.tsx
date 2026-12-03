import { BookOpen, FileText, Moon, Sparkles, Sun } from 'lucide-react';
import { useState } from 'react';
import type { ThemeMode } from '../three/Graph3DEngine';

interface HardcoverBookCoverProps {
  currentPage: number;
  visitedCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenBook: (targetPage?: number) => void;
  onOpenStudyMode: () => void;
}

export function HardcoverBookCover({
  currentPage,
  visitedCount,
  theme,
  onToggleTheme,
  onOpenBook,
  onOpenStudyMode,
}: HardcoverBookCoverProps) {
  const [opening, setOpening] = useState(false);

  const triggerOpen = (targetPage?: number) => {
    if (opening) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onOpenBook(targetPage);
      return;
    }
    setOpening(true);
    window.setTimeout(() => {
      onOpenBook(targetPage);
    }, 640);
  };

  return (
    <div className="hardcover-stage">
      <button
        type="button"
        className="icon-btn cover-theme-btn"
        aria-label="تغییر حالت روز و شب"
        onClick={onToggleTheme}
      >
        {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        <span>{theme === 'dark' ? 'روز' : 'شب'}</span>
      </button>

      <div className="hardcover-desk-inner">
        <div
          className={`hardcover-3d-book ${opening ? 'opening' : ''}`}
          role="button"
          tabIndex={0}
          aria-label="باز کردن کتاب نظریه گراف ۳بعدی"
          onClick={() => triggerOpen(0)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerOpen(0);
            }
          }}
        >
          {/* Inner cream endpaper revealed beneath the swinging cover */}
          <div className="hardcover-inner-endpaper" aria-hidden="true">
            <div className="endpaper-frame">
              <div className="endpaper-title">پیشگفتارِ میان‌ترم</div>
              <p className="endpaper-text">
                همه‌ی تعاریف، ۱۶ برهان همگام‌سازی‌شده‌ی سه‌بعدی و آزمایشگاه‌های زنده آماده است...
              </p>
            </div>
          </div>

          {/* Stacked cream paper fore-edge on left (RTL opening side) */}
          <div className="hardcover-page-edges" aria-hidden="true" />

          {/* Tactile right-side Persian RTL Spine */}
          <div className="hardcover-spine" aria-hidden="true">
            <span className="spine-rib" />
            <span className="spine-text">نظریه گراف و کاربردهای آن · ۳بعدی</span>
            <span className="spine-rib" />
          </div>

          {/* Satin ribbon bookmark */}
          <div className="hardcover-ribbon" aria-hidden="true" />

          {/* Front Lapis Linen Hardcover Board */}
          <div className="hardcover-front">
            <div className="hardcover-foil-border">
              <div className="hardcover-edition-pill">
                <Sparkles size={13} />
                نسخه‌ی کتاب تعاملی Pop-Up · دانشگاه فردوسی مشهد
              </div>

              <div className="hardcover-crest" aria-hidden="true">
                <svg viewBox="0 0 180 180" className="crest-svg">
                  {/* Outer Pentagon (Petersen motif in antique gold) */}
                  {[
                    [90, 20, 156, 68],
                    [156, 68, 131, 146],
                    [131, 146, 49, 146],
                    [49, 146, 24, 68],
                    [24, 68, 90, 20],
                  ].map(([x1, y1, x2, y2], idx) => (
                    <line key={`o${idx}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#E2B45E" strokeWidth="2.4" />
                  ))}
                  {/* Spokes */}
                  {[
                    [90, 20, 90, 56],
                    [156, 68, 122, 79],
                    [131, 146, 110, 117],
                    [49, 146, 70, 117],
                    [24, 68, 58, 79],
                  ].map(([x1, y1, x2, y2], idx) => (
                    <line key={`s${idx}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#58BCAE" strokeWidth="1.9" strokeOpacity="0.9" />
                  ))}
                  {/* Inner Star */}
                  {[
                    [90, 56, 110, 117],
                    [110, 117, 58, 79],
                    [58, 79, 122, 79],
                    [122, 79, 70, 117],
                    [70, 117, 90, 56],
                  ].map(([x1, y1, x2, y2], idx) => (
                    <line key={`i${idx}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#F0D088" strokeWidth="1.8" strokeOpacity="0.88" />
                  ))}
                  {[
                    [90, 20], [156, 68], [131, 146], [49, 146], [24, 68],
                    [90, 56], [122, 79], [110, 117], [70, 117], [58, 79],
                  ].map(([cx, cy], idx) => (
                    <circle
                      key={`n${idx}`}
                      cx={cx}
                      cy={cy}
                      r={idx < 5 ? 5.2 : 4.2}
                      fill={idx < 5 ? '#E2B45E' : '#FCFAF5'}
                      stroke="#1B2230"
                      strokeWidth="1.4"
                    />
                  ))}
                </svg>
              </div>

              <h1 className="hardcover-title">نظریه گراف و کاربردهای آن</h1>
              <p className="hardcover-subtitle">
                کتاب سه‌بعدی Pop-Up · آمادگی کامل میان‌ترم (فصل ۱ و ۲)
              </p>

              <div className="hardcover-meta-row">
                <span>۱۶ برهان با تئاتر ۳بعدی</span>
                <span>·</span>
                <span>۶ آزمایشگاه زنده</span>
                <span>·</span>
                <span>{visitedCount}/۱۵ صفحه مطالعه شده</span>
              </div>

              <div className="hardcover-cta-row">
                <span className="hardcover-open-cta">
                  <BookOpen size={18} />
                  باز کردن کتاب
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary shortcuts beneath cover */}
        <div className="hardcover-actions" onClick={(e) => e.stopPropagation()}>
          {currentPage > 0 && (
            <button
              type="button"
              className="btn-popup-3d"
              disabled={opening}
              onClick={() => triggerOpen(currentPage)}
            >
              <BookOpen size={16} />
              ادامه از صفحه‌ی {currentPage}
            </button>
          )}
          <button
            type="button"
            className="btn-secondary"
            disabled={opening}
            onClick={onOpenStudyMode}
          >
            <FileText size={16} />
            ورود با نمای مطالعه‌ی سریع
          </button>
        </div>
      </div>
    </div>
  );
}
