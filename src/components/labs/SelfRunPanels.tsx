import { CheckCircle2, Eye, Hand, RotateCcw, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  checkDecodePick,
  checkEncodeLeafPick,
  checkEncodeNeighborPick,
  checkHHStep,
  hhStatus,
  hhStep,
  leavesOf,
  neighborIn,
} from '../../book/selfRun';
import { toPersianDigits } from '../../math/graphAlgorithms';

const fa = toPersianDigits;

type Feedback = { tone: 'ok' | 'bad' | 'info'; text: string } | null;

function FeedbackLine({ fb }: { fb: Feedback }) {
  return (
    <div aria-live="polite" className="selfrun-feedback-wrap">
      {fb && (
        <div className={`selfrun-feedback selfrun-${fb.tone}`}>
          {fb.tone === 'ok' ? <CheckCircle2 size={15} /> : fb.tone === 'bad' ? <XCircle size={15} /> : <Eye size={15} />}
          <span>{fb.text}</span>
        </div>
      )}
    </div>
  );
}

export function SelfRunToggle({ selfRun, onChange }: { selfRun: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="selfrun-toggle" role="radiogroup" aria-label="حالت آزمایشگاه">
      <button type="button" role="radio" aria-checked={!selfRun} className={`btn-secondary ${!selfRun ? 'active' : ''}`} onClick={() => onChange(false)}>
        <Eye size={15} />
        حالت تماشا
      </button>
      <button type="button" role="radio" aria-checked={selfRun} className={`btn-secondary ${selfRun ? 'active' : ''}`} onClick={() => onChange(true)}>
        <Hand size={15} />
        خودم اجرا کنم
      </button>
    </div>
  );
}

const seqStr = (a: readonly number[]) => `(${a.join(', ')})`;

/* ============================== Havel-Hakimi ============================== */

export function HavelHakimiSelfRun({ start }: { start: number[] }) {
  const [history, setHistory] = useState<number[][]>([start]);
  const [text, setText] = useState('');
  const [fb, setFb] = useState<Feedback>(null);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState<null | 'graphic' | 'not-graphic'>(null);

  const startKey = start.join(',');
  useEffect(() => {
    setHistory([start]);
    setText('');
    setFb(null);
    setMistakes(0);
    setDone(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startKey]);

  const cur = history[history.length - 1];
  const status = hhStatus(cur);

  const submit = () => {
    const v = checkHHStep(cur, text);
    if (v.ok) {
      setHistory((h) => [...h, v.next]);
      setText('');
      setFb({ tone: 'ok', text: `درست! ${seqStr(v.next)}` });
    } else {
      setMistakes((m) => m + 1);
      setFb({ tone: 'bad', text: v.message });
    }
  };

  const declare = (claim: 'graphic' | 'not-graphic') => {
    if (claim === status) {
      setDone(claim);
      setFb({
        tone: 'ok',
        text:
          claim === 'graphic'
            ? 'آفرین! همه صفر شدند، پس دنباله گرافی است.'
            : 'آفرین! این دنباله قابل کاهش نیست (درجه‌ی منفی یا d₁ بیشتر از تعداد رئوس باقی‌مانده)، پس گرافی نیست.',
      });
    } else {
      setMistakes((m) => m + 1);
      setFb({
        tone: 'bad',
        text:
          status === 'continue'
            ? 'هنوز زود است؛ این دنباله هنوز یک گام دیگر قابل کاهش است.'
            : status === 'graphic'
            ? 'همه‌ی عددها صفرند؛ یعنی دنباله گرافی است.'
            : 'این دنباله دیگر قابل کاهش نیست؛ پس گرافی نیست.',
      });
    }
  };

  const reveal = () => {
    const nx = hhStep(cur);
    if (nx) {
      setHistory((h) => [...h, nx]);
      setText('');
      setFb({ tone: 'info', text: `گام بعد: ${seqStr(nx)}` });
    }
  };

  return (
    <div className="selfrun-card">
      <p className="selfrun-instr">
        هر گام: دنباله را نزولی مرتب کن، بزرگ‌ترین عدد (d₁) را حذف کن و از d₁ عدد بعدی ۱ کم کن؛ دنباله‌ی جدید را <strong>مرتب‌شده</strong> بنویس.
      </p>
      <ol className="selfrun-history" dir="ltr">
        {history.map((h, i) => (
          <li key={i} className={i === history.length - 1 ? 'current' : ''}>
            {seqStr(h)}
          </li>
        ))}
      </ol>
      {!done && (
        <>
          <div className="selfrun-row">
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              className="selfrun-input"
              placeholder="2,2,1,1"
              aria-label="دنباله‌ی گام بعد"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submit();
              }}
            />
            <button type="button" className="btn-popup-3d" onClick={submit} disabled={!text.trim()}>
              ثبت گام
            </button>
          </div>
          <div className="selfrun-row">
            <button type="button" className="btn-secondary" onClick={() => declare('graphic')}>
              گرافی است ✓
            </button>
            <button type="button" className="btn-secondary" onClick={() => declare('not-graphic')}>
              گرافی نیست ✗
            </button>
            <button type="button" className="btn-secondary" onClick={reveal} disabled={status !== 'continue'}>
              <Eye size={15} />
              این گام را نشانم بده
            </button>
          </div>
        </>
      )}
      <FeedbackLine fb={fb} />
      <div className="selfrun-foot">
        <span>
          {fa(history.length - 1)} گام · {fa(mistakes)} اشتباه
        </span>
        <button type="button" className="btn-secondary" onClick={() => { setHistory([start]); setFb(null); setMistakes(0); setDone(null); setText(''); }}>
          <RotateCcw size={15} />
          از اول
        </button>
      </div>
    </div>
  );
}

/* ============================== Prüfer (both ways) ============================== */

interface TreeProps {
  n: number;
  edges: [number, number][];
  alive: ReadonlySet<number>;
  highlight?: number | null;
  onPick?: (v: number) => void;
  pickable?: (v: number) => boolean;
}

function TreePicker({ n, edges, alive, highlight, onPick, pickable }: TreeProps) {
  const pos = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const a = ((2 * Math.PI) / n) * i - Math.PI / 2;
        return { x: 180 + Math.cos(a) * 130, y: 118 + Math.sin(a) * 88 };
      }),
    [n]
  );
  return (
    <div className="figure-svg-wrap selfrun-tree" style={{ cursor: 'default' }}>
      <svg viewBox="0 0 360 236" className="figure-svg" role="group" aria-label="درخت">
        {edges.map(([u, v], i) => {
          const on = alive.has(u) && alive.has(v);
          return (
            <line
              key={i}
              x1={pos[u - 1].x}
              y1={pos[u - 1].y}
              x2={pos[v - 1].x}
              y2={pos[v - 1].y}
              stroke={on ? 'var(--ink-2)' : 'var(--line-2)'}
              strokeDasharray={on ? undefined : '4 4'}
              strokeWidth={on ? 2.2 : 1.4}
            />
          );
        })}
        {pos.map((p, i) => {
          const v = i + 1;
          const on = alive.has(v);
          const can = !!onPick && on && (pickable ? pickable(v) : true);
          return (
            <g
              key={v}
              role={can ? 'button' : undefined}
              tabIndex={can ? 0 : undefined}
              aria-label={can ? `رأس ${v}` : undefined}
              style={{ cursor: can ? 'pointer' : 'default' }}
              onClick={() => can && onPick!(v)}
              onKeyDown={(e) => {
                if (can && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onPick!(v);
                }
              }}
            >
              {/* big invisible touch target */}
              <circle cx={p.x} cy={p.y} r={22} fill="transparent" />
              <circle
                cx={p.x}
                cy={p.y}
                r={14}
                fill={!on ? 'var(--paper-lo)' : highlight === v ? 'var(--gold)' : 'var(--lapis)'}
                stroke={on ? 'var(--paper-hi)' : 'var(--line-2)'}
                strokeWidth={2.2}
                opacity={on ? 1 : 0.6}
              />
              <text x={p.x} y={p.y + 4.5} fontSize="13" fontWeight="800" fill={on ? '#fff' : 'var(--ink-3)'} textAnchor="middle" pointerEvents="none">
                {v}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function PruferEncodeSelfRun({ n, edges, code }: { n: number; edges: [number, number][]; code: number[] }) {
  const all = useMemo(() => new Set(Array.from({ length: n }, (_, i) => i + 1)), [n]);
  const [alive, setAlive] = useState<Set<number>>(() => new Set(all));
  const [written, setWritten] = useState<number[]>([]);
  const [leaf, setLeaf] = useState<number | null>(null);
  const [fb, setFb] = useState<Feedback>(null);
  const [mistakes, setMistakes] = useState(0);
  const key = `${n}:${code.join(',')}`;

  const reset = () => {
    setAlive(new Set(all));
    setWritten([]);
    setLeaf(null);
    setFb(null);
    setMistakes(0);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reset, [key]);

  const finished = written.length === n - 2;

  const pick = (v: number) => {
    if (finished) return;
    if (leaf === null) {
      const r = checkEncodeLeafPick(edges, alive, v);
      if (r.ok) {
        setLeaf(v);
        setFb({ tone: 'ok', text: `درست، ${v} کوچک‌ترین برگ است. حالا همسایه‌اش را بزن (همان عددی که در کد نوشته می‌شود).` });
      } else {
        setMistakes((m) => m + 1);
        setFb({ tone: 'bad', text: r.message });
      }
      return;
    }
    const r = checkEncodeNeighborPick(edges, alive, leaf, v);
    if (!r.ok) {
      setMistakes((m) => m + 1);
      setFb({ tone: 'bad', text: r.message });
      return;
    }
    const nextAlive = new Set(alive);
    nextAlive.delete(leaf);
    const nextWritten = [...written, v];
    setAlive(nextAlive);
    setWritten(nextWritten);
    setLeaf(null);
    setFb(
      nextWritten.length === n - 2
        ? { tone: 'ok', text: `تمام! دو رأس باقی مانده و کد پرفر ${seqStr(nextWritten)} است.` }
        : { tone: 'ok', text: `برگ ${leaf} حذف و ${v} در کد ثبت شد.` }
    );
  };

  const reveal = () => {
    if (finished) return;
    const l = leaf ?? leavesOf(edges, alive)[0];
    const nb = neighborIn(edges, alive, l)!;
    const nextAlive = new Set(alive);
    nextAlive.delete(l);
    setAlive(nextAlive);
    setWritten((w) => [...w, nb]);
    setLeaf(null);
    setFb({ tone: 'info', text: `کوچک‌ترین برگ ${l} بود و همسایه‌اش ${nb}.` });
  };

  return (
    <div className="selfrun-card">
      <p className="selfrun-instr">
        {leaf === null ? 'کوچک‌ترین برگِ درخت را بزن.' : `برگ ${leaf} انتخاب شد؛ حالا همسایه‌اش را بزن.`}
      </p>
      <TreePicker n={n} edges={edges} alive={alive} highlight={leaf} onPick={finished ? undefined : pick} />
      <div className="selfrun-code">
        کد پرفر:{' '}
        <span dir="ltr">
          ({written.join(', ')}
          {!finished && <span className="selfrun-blank">{written.length ? ', _' : '_'}</span>})
        </span>
      </div>
      <div className="selfrun-row">
        <button type="button" className="btn-secondary" onClick={reveal} disabled={finished}>
          <Eye size={15} />
          این گام را نشانم بده
        </button>
      </div>
      <FeedbackLine fb={fb} />
      <div className="selfrun-foot">
        <span>
          {fa(written.length)} از {fa(n - 2)} عدد · {fa(mistakes)} اشتباه
        </span>
        <button type="button" className="btn-secondary" onClick={reset}>
          <RotateCcw size={15} />
          از اول
        </button>
      </div>
    </div>
  );
}

export function PruferDecodeSelfRun({ code }: { code: number[] }) {
  const n = code.length + 2;
  const all = useMemo(() => new Set(Array.from({ length: n }, (_, i) => i + 1)), [n]);
  const [pool, setPool] = useState<Set<number>>(() => new Set(all));
  const [built, setBuilt] = useState<[number, number][]>([]);
  const [fb, setFb] = useState<Feedback>(null);
  const [mistakes, setMistakes] = useState(0);
  const key = code.join(',');

  const reset = () => {
    setPool(new Set(all));
    setBuilt([]);
    setFb(null);
    setMistakes(0);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reset, [key]);

  const i = built.length; // index into the code
  const inCode = i < code.length;
  const finished = built.length === n - 1;
  const rest = code.slice(i);

  const finishLast = (p: Set<number>, b: [number, number][]) => {
    const lastTwo = [...p].sort((a, c) => a - c);
    if (lastTwo.length === 2) {
      setBuilt([...b, [lastTwo[0], lastTwo[1]]]);
      setPool(new Set());
      setFb({ tone: 'ok', text: `تمام! دو رأس آخر ${lastTwo[0]} و ${lastTwo[1]} به هم وصل شدند و درخت ${n} رأسی ساخته شد.` });
    }
  };

  const apply = (s: number, tone: 'ok' | 'info') => {
    const t = code[i];
    const nextPool = new Set(pool);
    nextPool.delete(s);
    const nextBuilt: [number, number][] = [...built, [s, t]];
    setPool(nextPool);
    setBuilt(nextBuilt);
    setFb({ tone, text: `s${toSub(i + 1)} = ${s} و t${toSub(i + 1)} = ${t} ← یال {${s}, ${t}} اضافه شد.` });
    if (i + 1 === code.length) finishLast(nextPool, nextBuilt);
  };

  const pick = (v: number) => {
    if (!inCode) return;
    const r = checkDecodePick(pool, rest, v);
    if (r.ok) apply(v, 'ok');
    else {
      setMistakes((m) => m + 1);
      setFb({ tone: 'bad', text: r.message });
    }
  };

  const reveal = () => {
    if (!inCode) return;
    const s = [...pool].filter((v) => !rest.includes(v)).sort((a, c) => a - c)[0];
    apply(s, 'info');
  };

  return (
    <div className="selfrun-card">
      <p className="selfrun-instr">
        {inCode ? (
          <>
            عدد بعدی دنباله t = <strong>{code[i]}</strong>. کوچک‌ترین رأسی را بزن که هنوز استفاده نشده و در باقی‌مانده‌ی دنباله{' '}
            <span dir="ltr">({rest.join(', ')})</span> نیامده است.
          </>
        ) : (
          'درخت کامل شد.'
        )}
      </p>
      <TreePicker n={n} edges={built} alive={all} onPick={inCode ? pick : undefined} pickable={(v) => pool.has(v)} />
      <div className="selfrun-pool" dir="ltr">
        {[...all].map((v) => (
          <button
            key={v}
            type="button"
            className={`selfrun-chip ${pool.has(v) ? '' : 'used'}`}
            disabled={!inCode || !pool.has(v)}
            onClick={() => pick(v)}
            aria-label={`انتخاب ${v}`}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="selfrun-row">
        <button type="button" className="btn-secondary" onClick={reveal} disabled={!inCode}>
          <Eye size={15} />
          این گام را نشانم بده
        </button>
      </div>
      <FeedbackLine fb={fb} />
      <div className="selfrun-foot">
        <span>
          {fa(built.length)} از {fa(n - 1)} یال · {fa(mistakes)} اشتباه {finished ? '· ✓' : ''}
        </span>
        <button type="button" className="btn-secondary" onClick={reset}>
          <RotateCcw size={15} />
          از اول
        </button>
      </div>
    </div>
  );
}

function toSub(k: number): string {
  return String(k).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
}
