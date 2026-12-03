import { BOOK_PAGES } from '../data/cramData';

/** Index of the last page (the exam cram studio). Derived, never hardcoded. */
export const LAST_PAGE = BOOK_PAGES.length - 1;
export const PAGE_COUNT = BOOK_PAGES.length;

export function clampPage(pageId: number): number {
  if (!Number.isFinite(pageId)) return 0;
  return Math.max(0, Math.min(LAST_PAGE, Math.trunc(pageId)));
}

export function isValidPage(pageId: unknown): pageId is number {
  return typeof pageId === 'number' && Number.isInteger(pageId) && pageId >= 0 && pageId <= LAST_PAGE;
}

/**
 * In the two-page spread, even pages sit on the right and are paired with the
 * next odd page on the left (RTL). Returns the other page of the spread, if any.
 */
export function spreadPartner(pageId: number): number | undefined {
  if (pageId % 2 === 0) return pageId + 1 <= LAST_PAGE ? pageId + 1 : undefined;
  return pageId - 1;
}

/** Right-hand (even) page of the spread containing pageId. */
export function spreadRightPage(pageId: number): number {
  return Math.floor(pageId / 2) * 2;
}

const HASH_RE = /^#\/page\/(\d+)\/?$/;

/** Parses `#/page/N` → N (or null when absent/invalid). */
export function parsePageHash(hash: string): number | null {
  const m = HASH_RE.exec(hash);
  if (!m) return null;
  const n = Number(m[1]);
  return isValidPage(n) ? n : null;
}

export function pageHash(pageId: number): string {
  return `#/page/${clampPage(pageId)}`;
}
