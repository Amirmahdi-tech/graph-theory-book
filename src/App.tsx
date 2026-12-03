import { lazy, Suspense, useEffect, useState } from 'react';
import { BookShell } from './components/BookShell';
import { HardcoverBookCover } from './components/HardcoverBookCover';
import { PopUp3DProvider } from './components/PopUpStage3D';
import { spreadPartner } from './book/navigation';
import { openedViaDeepLink, useBookState } from './hooks/useBookState';

// Page bodies (all chapters, figures, proofs, labs) live in their own chunk so the
// cover and shell paint before the heavy content is parsed.
const BookPageContent = lazy(() =>
  import('./pages/BookPages').then((m) => ({ default: m.BookPageContent }))
);

function PageFallback() {
  return (
    <article className="book-sheet page-loading" role="status" aria-live="polite">
      <div className="popup-loading-spinner" aria-hidden="true" />
      <span>در حال بارگذاری صفحه…</span>
    </article>
  );
}

export function App() {
  const {
    state,
    goToPage,
    toggleSolved,
    markSolved,
    toggleMastered,
    gradeFlashcard,
    toggleBookmark,
    toggleTheme,
    cycleFontScale,
    toggleViewMode,
    setViewMode,
    toggleLiteMode,
    resetProgress,
  } = useBookState();

  // A shared page link (#/page/N) opens straight on that page instead of the cover
  const [isCoverClosed, setIsCoverClosed] = useState<boolean>(
    () => state.viewMode === 'book' && !openedViaDeepLink()
  );
  const [pendingProofFocus, setPendingProofFocus] = useState<string | null>(null);

  const handleJumpToProof = (pageId: number, proofId: string) => {
    setIsCoverClosed(false);
    const partner = state.viewMode === 'book' ? spreadPartner(pageId) : undefined;
    goToPage(pageId, partner);
    setPendingProofFocus(proofId);
  };

  useEffect(() => {
    if (!pendingProofFocus || isCoverClosed) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(pendingProofFocus);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.classList.add('proof-focus-flash');
        window.setTimeout(() => el.classList.remove('proof-focus-flash'), 1700);
      }
      setPendingProofFocus(null);
    }, 90);
    return () => window.clearTimeout(timer);
  }, [pendingProofFocus, state.currentPage, state.viewMode, isCoverClosed]);

  const renderPage = (pageId: number) => (
    <Suspense fallback={<PageFallback />}>
    <BookPageContent
      pageId={pageId}
      onNavigate={(id) => {
        setIsCoverClosed(false);
        goToPage(id);
      }}
      onJumpToProof={handleJumpToProof}
      visitedPages={state.visitedPages}
      solvedExercises={state.solvedExercises}
      onToggleSolved={toggleSolved}
      masteredFlashcards={state.masteredFlashcards}
      onToggleMastered={toggleMastered}
      flashcardSrs={state.flashcardSrs}
      onGradeFlashcard={gradeFlashcard}
      onMarkSolved={markSolved}
      onResetProgress={resetProgress}
    />
    </Suspense>
  );

  return (
    <PopUp3DProvider theme={state.theme} liteMode={state.liteMode}>
      {isCoverClosed ? (
        <HardcoverBookCover
          currentPage={state.currentPage}
          visitedCount={state.visitedPages.length}
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onOpenBook={(targetPage) => {
            setViewMode('book');
            if (targetPage !== undefined) {
              goToPage(targetPage, spreadPartner(targetPage));
            } else {
              goToPage(0, 1);
            }
            setIsCoverClosed(false);
          }}
          onOpenStudyMode={() => {
            setViewMode('study');
            setIsCoverClosed(false);
          }}
        />
      ) : (
        <BookShell
          state={state}
          onNavigate={goToPage}
          onToggleBookmark={toggleBookmark}
          onToggleTheme={toggleTheme}
          onCycleFontScale={cycleFontScale}
          onToggleViewMode={toggleViewMode}
          onToggleLiteMode={toggleLiteMode}
          onCloseToCover={() => setIsCoverClosed(true)}
          renderPage={renderPage}
        />
      )}
    </PopUp3DProvider>
  );
}

export default App;
