import { describe, expect, test } from 'vitest';
import { BOOK_PAGES } from '../../data/cramData';
import { clampPage, LAST_PAGE, pageHash, parsePageHash, spreadPartner, spreadRightPage } from '../navigation';

describe('book navigation helpers', () => {
  test('LAST_PAGE is derived from BOOK_PAGES', () => {
    expect(LAST_PAGE).toBe(BOOK_PAGES.length - 1);
  });

  test('spreadPartner pairs even (right) with next odd (left) and stops at the last page', () => {
    expect(spreadPartner(0)).toBe(1);
    expect(spreadPartner(1)).toBe(0);
    expect(spreadPartner(6)).toBe(7);
    const lastEven = LAST_PAGE % 2 === 0 ? LAST_PAGE : LAST_PAGE - 1;
    expect(spreadPartner(lastEven)).toBe(lastEven + 1 <= LAST_PAGE ? lastEven + 1 : undefined);
    expect(spreadRightPage(7)).toBe(6);
  });

  test('hash routes round-trip and reject out-of-range pages', () => {
    expect(parsePageHash(pageHash(5))).toBe(5);
    expect(parsePageHash('#/page/0')).toBe(0);
    expect(parsePageHash(`#/page/${LAST_PAGE + 1}`)).toBeNull();
    expect(parsePageHash('#/foo')).toBeNull();
    expect(clampPage(999)).toBe(LAST_PAGE);
    expect(clampPage(-3)).toBe(0);
  });
});
