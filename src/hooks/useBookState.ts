import { useEffect, useState } from 'react';
import type { ThemeMode } from '../three/Graph3DEngine';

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
}

const STORAGE_KEY = 'gtbook_v1';

const DEFAULT_STATE: BookPersistedState = {
  currentPage: 0,
  visitedPages: [0],
  solvedExercises: [],
  masteredFlashcards: [],
  bookmarks: [],
  theme: 'light',
  fontScale: 1,
  viewMode: 'book',
};

function loadInitial(): BookPersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<BookPersistedState>;
    return {
      currentPage:
        typeof parsed.currentPage === 'number' && parsed.currentPage >= 0 && parsed.currentPage <= 14
          ? parsed.currentPage
          : 0,
      visitedPages: Array.isArray(parsed.visitedPages) ? parsed.visitedPages : [0],
      solvedExercises: Array.isArray(parsed.solvedExercises) ? parsed.solvedExercises : [],
      masteredFlashcards: Array.isArray(parsed.masteredFlashcards) ? parsed.masteredFlashcards : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      fontScale: parsed.fontScale === 0.92 || parsed.fontScale === 1.12 ? parsed.fontScale : 1,
      viewMode: parsed.viewMode === 'study' ? 'study' : 'book',
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useBookState() {
  const [state, setState] = useState<BookPersistedState>(loadInitial);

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
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#141923' : '#2E4E7E');
    }
  }, [state.theme, state.fontScale]);

  const goToPage = (pageId: number, alsoVisit?: number) => {
    const clamped = Math.max(0, Math.min(14, pageId));
    setState((prev) => {
      const nextVisited = new Set(prev.visitedPages);
      nextVisited.add(clamped);
      if (alsoVisit !== undefined && alsoVisit >= 0 && alsoVisit <= 14) {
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

  const toggleMastered = (id: string) => {
    setState((prev) => ({
      ...prev,
      masteredFlashcards: prev.masteredFlashcards.includes(id)
        ? prev.masteredFlashcards.filter((x) => x !== id)
        : [...prev.masteredFlashcards, id],
    }));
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

  const resetProgress = () => {
    setState(DEFAULT_STATE);
  };

  return {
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
  };
}
