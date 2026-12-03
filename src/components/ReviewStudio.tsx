import { Brain, CheckCircle2, Clock, Play, Puzzle, RotateCcw, Shuffle, XCircle } from 'lucide-react';
import { loadProofBlocksRecord } from '../book/proofBlocks';
import { PROOFS } from '../data/proofs';
import { ProofBlocks } from './ProofBlocks';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildReviewQueue, isMastered, MASTERED_BOX, type SrsState } from '../book/srs';
import { FLASHCARDS } from '../data/cramData';
import { CH1_EXERCISES, CH2_EXERCISES } from '../data/exercises';
import { toPersianDigits } from '../math/graphAlgorithms';
import type { ExerciseSpec } from '../types/book';
import { GraphFigureCard } from './GraphFigureCard';
import { MathTex } from './MathTex';
import { RichMathText } from './RichMathText';

const fa = toPersianDigits;

/* ------------------------------------------------------------------ */
/* Timed exam: random draw from the existing exercise bank (no new content) */
/* ------------------------------------------------------------------ */

type ExamPool = 'all' | 'ch1' | 'ch2';

function shuffle<T>(arr: readonly T[], rand: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function drawExam(pool: ExamPool, count: number, rand: () => number = Math.random): ExerciseSpec[] {
  const src = pool === 'ch1' ? CH1_EXERCISES : pool === 'ch2' ? CH2_EXERCISES : [...CH1_EXERCISES, ...CH2_EXERCISES];
  return shuffle(src, rand).slice(0, Math.min(count, src.length));
}

function formatClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return fa(`${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
}

interface TimedExamProps {
  onMarkSolved: (id: string) => void;
}

function TimedExam({ onMarkSolved }: TimedExamProps) {
  const [pool, setPool] = useState<ExamPool>('all');
  const [count, setCount] = useState(3);
  const [minutes, setMinutes] = useState(20);
  const [items, setItems] = useState<ExerciseSpec[] | null>(null);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [grades, setGrades] = useState<Record<string, 'ok' | 'miss'>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!items || finished) return;
    timerRef.current = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setFinished(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [items, finished]);

  const start = () => {
    setItems(drawExam(pool, count));
    setRevealed({});
    setGrades({});
    setSecondsLeft(minutes * 60);
    setFinished(false);
  };

  const okCount = Object.values(grades).filter((g) => g === 'ok').length;

  if (!items) {
    return (
      <div className="review-setup">
        <p style={{ marginTop: 0 }}>
          چند تمرین تصادفی از بانک تمرین‌های کتاب انتخاب می‌شود؛ با زمان‌سنج حل کنید، بعد جواب را ببینید و خودتان
          نمره بدهید.
        </p>
        <div className="review-options">
          <label>
            <span>فصل:</span>
            <select value={pool} onChange={(e) => setPool(e.target.value as ExamPool)}>
              <option value="all">هر دو فصل</option>
              <option value="ch1">فصل ۱</option>
              <option value="ch2">فصل ۲</option>
            </select>
          </label>
          <label>
            <span>تعداد سؤال:</span>
            <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {[3, 5, 8].map((n) => (
                <option key={n} value={n}>
                  {fa(n)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>زمان (دقیقه):</span>
            <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
              {[10, 20, 30, 45, 60].map((n) => (
                <option key={n} value={n}>
                  {fa(n)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button type="button" className="btn-popup-3d" onClick={start}>
          <Play size={16} />
          شروع آزمون زمان‌دار
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className={`exam-timer ${secondsLeft <= 60 && !finished ? 'exam-timer-warn' : ''}`} role="timer" aria-live="off">
        <Clock size={16} />
        <span>{finished ? 'پایان آزمون' : `زمان باقی‌مانده: ${formatClock(secondsLeft)}`}</span>
        <span className="badge badge-teal" aria-live="polite">
          {fa(okCount)} از {fa(items.length)} درست
        </span>
        {!finished && (
          <button type="button" className="btn-secondary" onClick={() => setFinished(true)}>
            پایان و جمع‌بندی
          </button>
        )}
        <button type="button" className="btn-secondary" onClick={start} aria-label="آزمون جدید با سؤال‌های تصادفی دیگر">
          <Shuffle size={15} />
          آزمون جدید
        </button>
      </div>

      {finished && (
        <div className={`callout ${okCount === items.length ? 'callout-tip' : 'callout-thm'}`} role="status">
          <div className="callout-title">
            نتیجه: {fa(okCount)} از {fa(items.length)} سؤال را درست حل کردید.
          </div>
        </div>
      )}

      {items.map((ex, i) => {
        const shown = revealed[ex.id] || finished;
        const grade = grades[ex.id];
        return (
          <article key={ex.id} className="exercise-card">
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.35rem' }}>
              <span className="badge badge-lapis">سؤال {fa(i + 1)}</span>
              <span className="badge badge-gold">{ex.source}</span>
              <strong>
                <RichMathText text={ex.title} />
              </strong>
            </div>
            <p style={{ margin: '0.3rem 0 0.5rem' }}>
              <RichMathText text={ex.prompt} />
            </p>
            {ex.promptTex && <MathTex tex={ex.promptTex} block />}
            {ex.graphSpec && <GraphFigureCard spec={ex.graphSpec} compact />}
            {ex.secondGraphSpec && <GraphFigureCard spec={ex.secondGraphSpec} compact />}
            {shown ? (
              <div className="solution-box">
                <strong>پاسخ تشریحی:</strong>
                <p style={{ margin: '0.35rem 0 0', whiteSpace: 'pre-line' }}>
                  <RichMathText text={ex.solutionText} />
                </p>
                {ex.solutionTex && <MathTex tex={ex.solutionTex} block />}
              </div>
            ) : (
              <button type="button" className="btn-secondary" onClick={() => setRevealed((p) => ({ ...p, [ex.id]: true }))}>
                دیدن جواب
              </button>
            )}
            {shown && (
              <div className="srs-grade-row" role="group" aria-label="خودارزیابی">
                <button
                  type="button"
                  className={`btn-secondary ${grade === 'ok' ? 'active' : ''}`}
                  aria-pressed={grade === 'ok'}
                  onClick={() => {
                    setGrades((p) => ({ ...p, [ex.id]: 'ok' }));
                    onMarkSolved(ex.id);
                  }}
                >
                  <CheckCircle2 size={15} />
                  درست حل کردم
                </button>
                <button
                  type="button"
                  className={`btn-secondary ${grade === 'miss' ? 'active' : ''}`}
                  aria-pressed={grade === 'miss'}
                  onClick={() => setGrades((p) => ({ ...p, [ex.id]: 'miss' }))}
                >
                  <XCircle size={15} />
                  نتوانستم
                </button>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Spaced repetition over the existing flashcards                     */
/* ------------------------------------------------------------------ */

interface SrsReviewProps {
  srs: SrsState;
  onGrade: (id: string, grade: 'again' | 'good') => void;
}

function SrsReview({ srs, onGrade }: SrsReviewProps) {
  const ids = useMemo(() => FLASHCARDS.map((f) => f.id), []);
  // queue is fixed for the session; "again" cards are pushed to the end
  const [queue, setQueue] = useState<string[]>(() => buildReviewQueue(ids, srs));
  const [showBack, setShowBack] = useState(false);
  const [doneCount, setDoneCount] = useState(0);

  const masteredCount = ids.filter((id) => isMastered(srs[id])).length;
  const current = FLASHCARDS.find((f) => f.id === queue[0]);

  const grade = (g: 'again' | 'good') => {
    if (!current) return;
    onGrade(current.id, g);
    setShowBack(false);
    setDoneCount((c) => c + 1);
    setQueue((q) => (g === 'again' ? [...q.slice(1), q[0]] : q.slice(1)));
  };

  return (
    <div>
      <div className="srs-stats" aria-live="polite">
        <span className="badge badge-lapis">برای مرور: {fa(queue.length)}</span>
        <span className="badge badge-teal">
          مسلط (جعبه‌ی {fa(MASTERED_BOX)}+): {fa(masteredCount)} از {fa(ids.length)}
        </span>
        <span className="badge badge-gold">مرور این جلسه: {fa(doneCount)}</span>
      </div>

      {!current ? (
        <div className="callout callout-tip" role="status">
          <div className="callout-title">فعلاً کارتی برای مرور نمانده است!</div>
          <p style={{ margin: 0 }}>کارت‌ها طبق برنامه (۱، ۲، ۴، ۸ و ۱۶ روز بعد) دوباره ظاهر می‌شوند.</p>
          <button
            type="button"
            className="btn-secondary"
            style={{ marginTop: '0.5rem' }}
            onClick={() => setQueue(ids.slice())}
          >
            <RotateCcw size={15} />
            مرور همه‌ی کارت‌ها از اول
          </button>
        </div>
      ) : (
        <div className="exercise-card srs-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', flexWrap: 'wrap' }}>
            <span className="badge badge-lapis">{current.chapter === 'ch1' ? 'فصل ۱' : 'فصل ۲'}</span>
            <span className="badge">
              جعبه‌ی {fa(srs[current.id]?.box ?? 0)}
              {srs[current.id] ? '' : ' · کارت جدید'}
            </span>
          </div>
          <h4 className="sec-h3">
            <RichMathText text={current.frontTitle} />
          </h4>
          <p style={{ margin: '0.35rem 0' }}>
            <RichMathText text={current.frontPrompt} />
          </p>
          {showBack ? (
            <>
              <div className="solution-box">
                <p style={{ margin: 0 }}>
                  <RichMathText text={current.backSummary} />
                </p>
                {current.backTex && <MathTex tex={current.backTex} block />}
                <div style={{ marginTop: '0.4rem', fontSize: '0.84rem', color: 'var(--gold)' }}>
                  <strong>قلاب حافظه:</strong> <RichMathText text={current.goldenHook} />
                </div>
              </div>
              <div className="srs-grade-row" role="group" aria-label="ارزیابی کارت">
                <button type="button" className="btn-secondary srs-again" onClick={() => grade('again')}>
                  <RotateCcw size={15} />
                  دوباره (بلد نبودم)
                </button>
                <button type="button" className="btn-popup-3d" onClick={() => grade('good')}>
                  <CheckCircle2 size={15} />
                  بلد بودم
                </button>
              </div>
            </>
          ) : (
            <button type="button" className="btn-popup-3d" onClick={() => setShowBack(true)}>
              دیدن جواب
            </button>
          )}
        </div>
      )}
    </div>
  );
}

interface ReviewStudioProps {
  srs: SrsState;
  onGrade: (id: string, grade: 'again' | 'good') => void;
  onMarkSolved: (id: string) => void;
}

/** «مرور امتحانی»: timed random exam + spaced-repetition flashcards. */
/* ------------------------------------------------------------------ */
/* Proof gym: Proof Blocks over every proof of the book                */
/* ------------------------------------------------------------------ */
const PROOF_LIST = Object.values(PROOFS);

function ProofGym() {
  const [idx, setIdx] = useState(0);
  const [rec, setRec] = useState(() => loadProofBlocksRecord());
  const proof = PROOF_LIST[idx];
  const solvedProofs = PROOF_LIST.filter((p) => Object.keys(rec).some((k) => k.startsWith(`${p.id}:`) && rec[k].solved)).length;
  return (
    <div className="proof-gym" onClick={() => setRec(loadProofBlocksRecord())}>
      <div className="proof-gym-head">
        <label className="proof-gym-label">
          برهان:
          <select value={idx} onChange={(e) => setIdx(Number(e.target.value))} className="proof-gym-select">
            {PROOF_LIST.map((p, i) => (
              <option key={p.id} value={i}>
                {Object.keys(rec).some((k) => k.startsWith(`${p.id}:`) && rec[k].solved) ? '✓ ' : ''}
                {p.title.replace(/\$[^$]*\$/g, (m) => m.slice(1, -1))}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn-secondary" onClick={() => setIdx(Math.floor(Math.random() * PROOF_LIST.length))}>
          <Shuffle size={15} />
          برهان تصادفی
        </button>
        <span className="pb-stats">
          {fa(solvedProofs)} از {fa(PROOF_LIST.length)} برهان حداقل یک بار چیده شده
        </span>
      </div>
      <div className="callout callout-thm" style={{ margin: '0.4rem 0 0.7rem' }}>
        <div className="callout-title">
          <RichMathText text={proof.title} />
        </div>
        <RichMathText text={proof.statementText} />
        {proof.statementTex && <MathTex tex={proof.statementTex} block />}
      </div>
      <ProofBlocks key={proof.id} proof={proof} />
    </div>
  );
}

export function ReviewStudio({ srs, onGrade, onMarkSolved }: ReviewStudioProps) {
  const [mode, setMode] = useState<'srs' | 'exam' | 'proofs'>('srs');
  return (
    <div className="review-studio">
      <div className="tab-strip" role="tablist" aria-label="نوع مرور">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'srs'}
          className={`tab-btn ${mode === 'srs' ? 'active' : ''}`}
          onClick={() => setMode('srs')}
        >
          <Brain size={15} />
          مرور هوشمند فلش‌کارت‌ها
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'exam'}
          className={`tab-btn ${mode === 'exam' ? 'active' : ''}`}
          onClick={() => setMode('exam')}
        >
          <Clock size={15} />
          آزمون زمان‌دار تصادفی
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'proofs'}
          className={`tab-btn ${mode === 'proofs' ? 'active' : ''}`}
          onClick={() => setMode('proofs')}
        >
          <Puzzle size={15} />
          باشگاه چیدن اثبات
        </button>
      </div>
      {mode === 'srs' && <SrsReview srs={srs} onGrade={onGrade} />}
      {mode === 'exam' && <TimedExam onMarkSolved={onMarkSolved} />}
      {mode === 'proofs' && <ProofGym />}
    </div>
  );
}

export default ReviewStudio;
