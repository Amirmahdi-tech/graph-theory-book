import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import { LEGACY_STORAGE_KEY, STORAGE_KEY, useBookState } from '../useBookState';

describe('useBookState', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  test('migrates gtbook_v1 (mastered toggles → SRS) and keeps preferences', () => {
    localStorage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify({
        currentPage: 3,
        visitedPages: [0, 1, 2, 3],
        solvedExercises: ['ch1-ex-3'],
        masteredFlashcards: ['fc-1'],
        bookmarks: [2],
        theme: 'dark',
        fontScale: 1.12,
        viewMode: 'study',
      })
    );
    const { result } = renderHook(() => useBookState());
    expect(result.current.state.currentPage).toBe(3);
    expect(result.current.state.theme).toBe('dark');
    expect(result.current.state.flashcardSrs['fc-1'].box).toBeGreaterThanOrEqual(3);
    expect(result.current.state.liteMode).toBe(false);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).masteredFlashcards).toEqual(['fc-1']);
  });

  test('resetProgress clears progress only (theme / font / view / lite mode stay)', () => {
    const { result } = renderHook(() => useBookState());
    act(() => {
      result.current.toggleTheme();
      result.current.cycleFontScale();
      result.current.toggleViewMode();
      result.current.toggleLiteMode();
      result.current.goToPage(5);
      result.current.toggleBookmark(5);
      result.current.toggleSolved('x');
      result.current.gradeFlashcard('fc', 'good');
    });
    act(() => result.current.resetProgress());
    const s = result.current.state;
    expect(s.theme).toBe('dark');
    expect(s.fontScale).toBe(1.12);
    expect(s.viewMode).toBe('study');
    expect(s.liteMode).toBe(true);
    expect(s.currentPage).toBe(0);
    expect(s.visitedPages).toEqual([0]);
    expect(s.bookmarks).toEqual([]);
    expect(s.solvedExercises).toEqual([]);
    expect(s.flashcardSrs).toEqual({});
  });

  test('hash routing: navigation writes #/page/N and Back (popstate) restores the page', () => {
    const { result } = renderHook(() => useBookState());
    act(() => result.current.goToPage(4));
    expect(window.location.hash).toBe('#/page/4');
    act(() => result.current.goToPage(7));
    expect(window.location.hash).toBe('#/page/7');
    act(() => {
      window.history.replaceState(null, '', '#/page/4');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(result.current.state.currentPage).toBe(4);
  });

  test('a deep link wins over the stored page', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ currentPage: 2 }));
    window.history.replaceState(null, '', '#/page/9');
    const { result } = renderHook(() => useBookState());
    expect(result.current.state.currentPage).toBe(9);
    expect(result.current.state.visitedPages).toContain(9);
  });
});
