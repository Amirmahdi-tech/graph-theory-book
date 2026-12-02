import { useEffect, useState } from 'react';
import { BookShell } from './components/BookShell';
import { HardcoverBookCover } from './components/HardcoverBookCover';
import { PopUp3DProvider } from './components/PopUpStage3D';
import { useBookState } from './hooks/useBookState';
import { BookPageContent } from './pages/BookPages';

export function App() {
  const {
    state,
    goToPage,
    toggleSolved,
    toggleMastered,
    toggleBookmark,
    toggleTheme,
    cycleFontScale,
    toggleViewMode,
    setViewMode,
    resetProgress,
  } = useBookState();

  const [isCoverClosed, setIsCoverClosed] = useState<boolean>(() => state.viewMode === 'book');
  const [pendingProofFocus, setPendingProofFocus] = useState<string | null>(null);

  const handleJumpToProof = (pageId: number, proofId: string) => {
    setIsCoverClosed(false);
    const partner =
      state.viewMode === 'book'
        ? pageId % 2 === 0
          ? pageId + 1 <= 14
            ? pageId + 1
            : undefined
          : pageId - 1
        : undefined;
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
      onResetProgress={resetProgress}
    />
  );

  return (
    <PopUp3DProvider theme={state.theme}>
      {isCoverClosed ? (
        <HardcoverBookCover
          currentPage={state.currentPage}
          visitedCount={state.visitedPages.length}
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onOpenBook={(targetPage) => {
            setViewMode('book');
            if (targetPage !== undefined) {
              const partner =
                targetPage % 2 === 0
                  ? targetPage + 1 <= 14
                    ? targetPage + 1
                    : undefined
                  : targetPage - 1;
              goToPage(targetPage, partner);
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
          onCloseToCover={() => setIsCoverClosed(true)}
          renderPage={renderPage}
        />
      )}
    </PopUp3DProvider>
  );
}

export default App;
