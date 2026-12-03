import { useEffect, useRef, useState } from 'react';
import { clampPage, isValidPage, pageHash, parsePageHash } from '../book/navigation';
import { isMastered, reviewCard, sanitizeSrs, srsFromMastered, type SrsState } from '../book/srs';
import type { ThemeMode } from '../three/palette';

export type BookViewMode = 'book' | 'study';

export interface BookPersistedState {
  currentPage: number;
  visitedPages: number[];
  solvedExercises: string[];
  masteredFlashcards: string[];
  bookmarks: number[];
  theme: ThemeMode;
  fontScale: 0.92 | 1 | 1.12;
  viewMode: BookViewMode;
  /** Lite / 2D mode: disables WebGL 3D views for weak devices */
  liteMode: boolean;
  /** Spaced-repetition schedule per flashcard id */
  flashcardSrs: SrsState;
}

export const STORAGE_KEY = 'gtbook_v2';
/** Previous storage key; read once and migrated (kept untouched for safety). */
export const LEGACY_STORAGE_KEY = 'gtbook_v1';

export const DEFAULT_STATE: BookPersistedState = {
  currentPage: 0,
  visitedPages: [0],
  solvedExercises: [],
  masteredFlashcards: [],
  bookmarks: [],
  theme: 'light',
  fontScale: 1,
  viewMode: 'book',
  liteMode: false,
  flashcardSrs: {},
};

const numArray = (v: unknown, fallback: number[]): number[] =>
  Array.isArray(v) ? v.filter((x): x is number => isValidPage(x)) : fallback;
const strArray = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];

/** Validates any stored blob (v1 or v2) into a full state object. */
export function sanitizeState(parsed: Partial<BookPersistedState> & Record<string, unknown>, isLegacy: boolean): BookPersistedState {
  const mastered = strArray(parsed.masteredFlashcards);
  const srs =
    !isLegacy && parsed.flashcardSrs ? sanitizeSrs(parsed.flashcardSrs) : srsFromMastered(mastered);
  const visited = numArray(parsed.visitedPages, [0]);
  return {
    currentPage: isValidPage(parsed.currentPage) ? parsed.currentPage : 0,
    visitedPages: visited.length ? visited : [0],
    solvedExercises: strArray(parsed.solvedExercises),
    masteredFlashcards: mastered,
    bookmarks: numArray(parsed.bookmarks, []),
    theme: parsed.theme === 'dark' ? 'dark' : 'light',
    fontScale: parsed.fontScale === 0.92 || parsed.fontScale === 1.12 ? parsed.fontScale : 1,
    viewMode: parsed.viewMode === 'study' ? 'study' : 'book',
    liteMode: parsed.liteMode === true,
    flashcardSrs: srs,
  };
}

export function loadInitialState(): BookPersistedState {
  let state = DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const legacy = raw ? null : localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) state = sanitizeState(JSON.parse(raw), false);
    else if (legacy) state = sanitizeState(JSON.parse(legacy), true);
  } catch {
    state = DEFAULT_STATE;
  }
  // A deep link (#/page/N) wins over the stored page
  const fromHash = typeof window !== 'undefined' ? parsePageHash(window.location.hash) : null;
  if (fromHash !== null) {
    state = {
      ...state,
      currentPage: fromHash,
      visitedPages: state.visitedPages.includes(fromHash) ? state.visitedPages : [...state.visitedPages, fromHash],
    };
  }
  return state;
}

/** True when the app was opened through a page link such as …/#/page/5 */
export function openedViaDeepLink(): boolean {
  return typeof window !== 'undefined' && parsePageHash(window.location.hash) !== null;
}

export function useBookState() {
  const [state, setState] = useState<BookPersistedState>(loadInitialState);
  const lastHashPage = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.style.setProperty('--fs', String(state.fontScale));
    document.documentElement.toggleAttribute('data-lite', state.liteMode);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#141923' : '#2E4E7E');
    }
  }, [state.theme, state.fontScale, state.liteMode]);

  // Hash routing: keep #/page/N in sync so pages are linkable and Back/Forward work
  useEffect(() => {
    const target = pageHash(state.currentPage);
    if (window.location.hash !== target) {
      if (lastHashPage.current === null) {
        window.history.replaceState(window.history.state, '', target);
      } else {
        window.history.pushState(window.history.state, '', target);
      }
    }
    lastHashPage.current = state.currentPage;
  }, [state.currentPage]);

  useEffect(() => {
    const onNav = () => {
      const page = parsePageHash(window.location.hash);
      if (page === null) return;
      lastHashPage.current = page;
      setState((prev) =>
        prev.currentPage === page
          ? prev
          : {
              ...prev,
              currentPage: page,
              visitedPages: prev.visitedPages.includes(page) ? prev.visitedPages : [...prev.visitedPages, page],
            }
      );
    };
    window.addEventListener('popstate', onNav);
    window.addEventListener('hashchange', onNav);
    return () => {
      window.removeEventListener('popstate', onNav);
      window.removeEventListener('hashchange', onNav);
    };
  }, []);

  const goToPage = (pageId: number, alsoVisit?: number) => {
    const clamped = clampPage(pageId);
    setState((prev) => {
      const nextVisited = new Set(prev.visitedPages);
      nextVisited.add(clamped);
      if (alsoVisit !== undefined && isValidPage(alsoVisit)) {
        nextVisited.add(alsoVisit);
      }
      return {
        ...prev,
        currentPage: clamped,
        visitedPages: Array.from(nextVisited),
      };
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const toggleSolved = (id: string) => {
    setState((prev) => ({
      ...prev,
      solvedExercises: prev.solvedExercises.includes(id)
        ? prev.solvedExercises.filter((x) => x !== id)
        : [...prev.solvedExercises, id],
    }));
  };

  const markSolved = (id: string) => {
    setState((prev) =>
      prev.solvedExercises.includes(id) ? prev : { ...prev, solvedExercises: [...prev.solvedExercises, id] }
    );
  };

  const toggleMastered = (id: string) => {
    setState((prev) => {
      const wasMastered = prev.masteredFlashcards.includes(id);
      const srs = { ...prev.flashcardSrs };
      if (wasMastered) delete srs[id];
      else Object.assign(srs, srsFromMastered([id]));
      return {
        ...prev,
        masteredFlashcards: wasMastered
          ? prev.masteredFlashcards.filter((x) => x !== id)
          : [...prev.masteredFlashcards, id],
        flashcardSrs: srs,
      };
    });
  };

  /** Spaced-repetition grade for a flashcard; keeps the mastered list in sync. */
  const gradeFlashcard = (id: string, grade: 'again' | 'good') => {
    setState((prev) => {
      const card = reviewCard(prev.flashcardSrs[id], grade);
      const mastered = isMastered(card);
      const list = prev.masteredFlashcards.filter((x) => x !== id);
      return {
        ...prev,
        flashcardSrs: { ...prev.flashcardSrs, [id]: card },
        masteredFlashcards: mastered ? [...list, id] : list,
      };
    });
  };

  const toggleBookmark = (pageId: number) => {
    setState((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.includes(pageId)
        ? prev.bookmarks.filter((x) => x !== pageId)
        : [...prev.bookmarks, pageId],
    }));
  };

  const toggleTheme = () => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  };

  const cycleFontScale = () => {
    setState((prev) => ({
      ...prev,
      fontScale: prev.fontScale === 1 ? 1.12 : prev.fontScale === 1.12 ? 0.92 : 1,
    }));
  };

  const toggleViewMode = () => {
    setState((prev) => ({ ...prev, viewMode: prev.viewMode === 'book' ? 'study' : 'book' }));
  };

  const setViewMode = (viewMode: BookViewMode) => {
    setState((prev) => ({ ...prev, viewMode }));
  };

  const toggleLiteMode = () => {
    setState((prev) => ({ ...prev, liteMode: !prev.liteMode }));
  };

  /** Resets study progress only; theme, font size, view mode and lite mode are preferences and stay. */
  const resetProgress = () => {
    setState((prev) => ({
      ...prev,
      currentPage: DEFAULT_STATE.currentPage,
      visitedPages: [...DEFAULT_STATE.visitedPages],
      solvedExercises: [],
      masteredFlashcards: [],
      bookmarks: [],
      flashcardSrs: {},
    }));
  };

  return {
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
  };
}
