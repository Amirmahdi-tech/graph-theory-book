/**
 * "خودم اجرا کنم" (run it yourself) checkers, inspired by iFlow (arXiv 2411.10484):
 * the student performs each step of an algorithm and gets told exactly what went wrong.
 * Pure functions only, so every message is unit-tested.
 */

/* ------------------------------ Havel-Hakimi ------------------------------ */

export type HHVerdict =
  | { ok: true; next: number[] }
  | { ok: false; kind: 'parse' | 'length' | 'unsorted' | 'not-sorted-first' | 'wrong-count' | 'not-subtracted' | 'other'; message: string };

export function parseSequence(text: string): number[] | null {
  const raw = text
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .split(/[,،\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (raw.length === 0) return [];
  const nums = raw.map(Number);
  if (nums.some((x) => !Number.isInteger(x))) return null;
  return nums;
}

const sortDesc = (a: readonly number[]) => [...a].sort((x, y) => y - x);
const sameMultiset = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && sortDesc(a).every((x, i) => x === sortDesc(b)[i]);
const sameSeq = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** One correct Havel-Hakimi step from `cur` (any order). Returns null when the step is impossible. */
export function hhStep(cur: readonly number[]): number[] | null {
  const s = sortDesc(cur);
  const d1 = s[0];
  const tail = s.slice(1);
  if (d1 > tail.length) return null;
  const after = tail.map((v, i) => (i < d1 ? v - 1 : v));
  if (after.some((v) => v < 0)) return null;
  return sortDesc(after);
}

/** Whether the current sequence must now be declared non-graphic / graphic. */
export function hhStatus(cur: readonly number[]): 'continue' | 'graphic' | 'not-graphic' {
  if (cur.every((x) => x === 0)) return 'graphic';
  if (cur.some((x) => x < 0)) return 'not-graphic';
  return hhStep(cur) === null ? 'not-graphic' : 'continue';
}

export function checkHHStep(cur: readonly number[], userText: string): HHVerdict {
  const user = parseSequence(userText);
  if (user === null || user.length === 0) {
    return { ok: false, kind: 'parse', message: 'فقط اعداد صحیح جدا شده با ویرگول بنویس، مثلاً 2,2,1,1.' };
  }
  const expected = hhStep(cur);
  if (expected === null) {
    return { ok: false, kind: 'other', message: 'این دنباله دیگر قابل کاهش نیست؛ باید تصمیم بگیری که گرافی هست یا نه.' };
  }
  if (user.length !== cur.length - 1) {
    return {
      ok: false,
      kind: 'length',
      message: `دنباله‌ی جدید باید ${cur.length - 1} عدد داشته باشد (رأس اول حذف می‌شود)، ولی ${user.length} عدد نوشتی.`,
    };
  }
  if (sameSeq(user, expected)) return { ok: true, next: expected };
  if (sameMultiset(user, expected)) {
    return { ok: false, kind: 'unsorted', message: 'عددها درست‌اند، ولی یادت نرود دنباله‌ی جدید را نزولی مرتب کنی.' };
  }
  // student used the first number of the *unsorted* sequence as d1
  const asGiven = [...cur];
  if (!sameSeq(asGiven, sortDesc(cur))) {
    const d = asGiven[0];
    const tail = asGiven.slice(1);
    if (d <= tail.length) {
      const wrong = tail.map((v, i) => (i < d ? v - 1 : v));
      if (sameMultiset(user, wrong)) {
        return {
          ok: false,
          kind: 'not-sorted-first',
          message: `اول باید دنباله را نزولی مرتب کنی؛ بزرگ‌ترین عدد (${sortDesc(cur)[0]}) نقش d₁ را دارد، نه ${d}.`,
        };
      }
    }
  }
  const s = sortDesc(cur);
  const d1 = s[0];
  const tail = s.slice(1);
  if (sameMultiset(user, tail)) {
    return { ok: false, kind: 'not-subtracted', message: `d₁ = ${d1} را حذف کردی ولی از ${d1} عدد بعدی ۱ کم نکردی.` };
  }
  for (let k = 0; k <= tail.length; k++) {
    if (k === d1) continue;
    const alt = tail.map((v, i) => (i < k ? v - 1 : v));
    if (sameMultiset(user, alt)) {
      return {
        ok: false,
        kind: 'wrong-count',
        message: `از ${k} عدد ۱ کم کردی؛ باید دقیقاً از d₁ = ${d1} عدد بعدی (بزرگ‌ترین‌ها) ۱ کم کنی.`,
      };
    }
  }
  return { ok: false, kind: 'other', message: `درست نیست. d₁ = ${d1} را حذف کن و از ${d1} عدد بزرگ بعدی هر کدام ۱ کم کن.` };
}

/* ------------------------------ Prüfer encode ------------------------------ */

export function leavesOf(edges: readonly [number, number][], alive: ReadonlySet<number>): number[] {
  const deg = new Map<number, number>();
  for (const v of alive) deg.set(v, 0);
  for (const [u, v] of edges) {
    if (alive.has(u) && alive.has(v)) {
      deg.set(u, (deg.get(u) ?? 0) + 1);
      deg.set(v, (deg.get(v) ?? 0) + 1);
    }
  }
  return [...alive].filter((v) => deg.get(v) === 1).sort((a, b) => a - b);
}

export function neighborIn(edges: readonly [number, number][], alive: ReadonlySet<number>, v: number): number | null {
  for (const [a, b] of edges) {
    if (a === v && alive.has(b)) return b;
    if (b === v && alive.has(a)) return a;
  }
  return null;
}

export type PickVerdict = { ok: true } | { ok: false; message: string };

export function checkEncodeLeafPick(edges: readonly [number, number][], alive: ReadonlySet<number>, pick: number): PickVerdict {
  const leaves = leavesOf(edges, alive);
  if (!leaves.includes(pick)) {
    return { ok: false, message: `رأس ${pick} برگ نیست (درجه‌اش ۱ نیست). برگ‌های فعلی: ${leaves.join('، ')}.` };
  }
  if (pick !== leaves[0]) {
    return { ok: false, message: `${pick} برگ است، ولی کوچک‌ترین برگ نیست؛ برگ کوچک‌تر ${leaves[0]} هم هست.` };
  }
  return { ok: true };
}

export function checkEncodeNeighborPick(
  edges: readonly [number, number][],
  alive: ReadonlySet<number>,
  leaf: number,
  pick: number
): PickVerdict {
  const nb = neighborIn(edges, alive, leaf);
  if (pick === leaf) return { ok: false, message: 'در کد پرفر خودِ برگ ثبت نمی‌شود؛ همسایه‌اش را بنویس.' };
  if (pick !== nb) return { ok: false, message: `${pick} همسایه‌ی برگ ${leaf} نیست؛ رأسی را بزن که به ${leaf} وصل است.` };
  return { ok: true };
}

/* ------------------------------ Prüfer decode ------------------------------ */

export function checkDecodePick(pool: ReadonlySet<number>, restOfCode: readonly number[], pick: number): PickVerdict {
  if (!pool.has(pick)) return { ok: false, message: `رأس ${pick} قبلاً استفاده و از مجموعه حذف شده است.` };
  if (restOfCode.includes(pick)) {
    return { ok: false, message: `${pick} هنوز در باقی‌مانده‌ی دنباله هست، پس فعلاً نمی‌تواند s باشد.` };
  }
  const candidates = [...pool].filter((v) => !restOfCode.includes(v)).sort((a, b) => a - b);
  if (pick !== candidates[0]) {
    return { ok: false, message: `${pick} مجاز است ولی کوچک‌ترین نیست؛ ${candidates[0]} کوچک‌تر است و در دنباله نیامده.` };
  }
  return { ok: true };
}
