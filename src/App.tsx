import { BookShell } from './components/BookShell';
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
    resetProgress,
  } = useBookState();

  return (
    <PopUp3DProvider theme={state.theme}>
      <BookShell
        state={state}
        onNavigate={goToPage}
        onToggleBookmark={toggleBookmark}
        onToggleTheme={toggleTheme}
        onCycleFontScale={cycleFontScale}
      >
        <BookPageContent
          pageId={state.currentPage}
          onNavigate={goToPage}
          visitedPages={state.visitedPages}
          solvedExercises={state.solvedExercises}
          onToggleSolved={toggleSolved}
          masteredFlashcards={state.masteredFlashcards}
          onToggleMastered={toggleMastered}
          onResetProgress={resetProgress}
        />
      </BookShell>
    </PopUp3DProvider>
  );
}

export default App;
