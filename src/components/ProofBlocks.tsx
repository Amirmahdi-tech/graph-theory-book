import { ArrowDown, ArrowUp, CheckCircle2, GripVertical, Lightbulb, RotateCcw, Shuffle, X, XCircle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildPuzzle,
  checkAnswer,
  loadProofBlocksRecord,
  moveItem,
  nextHint,
  saveProofBlocksResult,
  type ProofBlock,
  type ProofBlocksCheck,
  type ProofBlocksLevel,
} from '../book/proofBlocks';
import { PROOFS } from '../data/proofs';
import { toPersianDigits } from '../math/graphAlgorithms';
import type { ProofSpec } from '../types/proof';
import { MathTex } from './MathTex';
import { RichMathText } from './RichMathText';

const fa = toPersianDigits;
const ALL_PROOFS = Object.values(PROOFS);

const LEVELS: { id: ProofBlocksLevel; label: string; hint: string }[] = [
  { id: 'exam', label: 'آسان · خط‌های برگه‌ی امتحان', hint: 'خط‌های «الگوی برگه‌ی امتحان» همین برهان را به ترتیب درست بچین.' },
  { id: 'steps', label: 'متوسط · گام‌های کامل برهان', hint: 'متن کامل گام‌های برهان (بدون عنوان گام) را به ترتیب منطقی بچین.' },
  {
    id: 'mixed',
    label: 'سخت · با خط‌های انحرافی',
    hint: 'دو خط از برهان‌های دیگرِ همین کتاب قاطی شده‌اند؛ فقط خط‌های همین برهان را به ترتیب بچین.',
  },
];

interface ProofBlocksProps {
  proof: ProofSpec;
  /** for tests: deterministic shuffle */
  rand?: () => number;
}

function BlockBody({ block }: { block: ProofBlock }) {
  return (
    <span className="pb-body">
      <RichMathText text={block.text} />
      {block.tex && <MathTex tex={block.tex} block inlineBlock />}
    </span>
  );
}

export function ProofBlocks({ proof, rand }: ProofBlocksProps) {
  const [level, setLevel] = useState<ProofBlocksLevel>('exam');
  const [seed, setSeed] = useState(0);
  const blocks = useMemo(
    () => buildPuzzle(proof, level, ALL_PROOFS, rand ?? Math.random),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [proof, level, seed]
  );
  const totalCorrect = blocks.filter((b) => b.order >= 0).length;
  const [answer, setAnswer] = useState<ProofBlock[]>([]);
  const [result, setResult] = useState<ProofBlocksCheck | null>(null);
  const [checks, setChecks] = useState(0);
  const [hints, setHints] = useState(0);
  const [record, setRecord] = useState(() => loadProofBlocksRecord());
  const [announce, setAnnounce] = useState('');
  const dragFrom = useRef<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  useEffect(() => {
    setAnswer([]);
    setResult(null);
    setChecks(0);
    setHints(0);
    setAnnounce('');
  }, [blocks]);

  const recordKey = `${proof.id}:${level}`;
  const bank = blocks.filter((b) => !answer.some((a) => a.id === b.id));
  const solved = result?.solved ?? false;

  const change = (next: ProofBlock[]) => {
    setAnswer(next);
    setResult(null);
  };

  const place = (b: ProofBlock) => {
    if (solved) return;
    change([...answer, b]);
    setAnnounce(`خط به جایگاه ${fa(answer.length + 1)} رفت.`);
  };
  const unplace = (idx: number) => {
    if (solved) return;
    change(answer.filter((_, i) => i !== idx));
  };
  const move = (from: number, to: number) => {
    if (solved || to < 0 || to >= answer.length) return;
    change(moveItem(answer, from, to));
    setAnnounce(`خط ${fa(from + 1)} به جایگاه ${fa(to + 1)} رفت.`);
  };

  const doCheck = () => {
    const r = checkAnswer(answer, totalCorrect);
    setResult(r);
    const nChecks = checks + 1;
    setChecks(nChecks);
    if (r.solved) {
      setRecord(saveProofBlocksResult(recordKey, hints, nChecks));
      setAnnounce('آفرین! برهان درست چیده شد.');
    } else {
      setAnnounce(r.firstWrong >= 0 ? `خط ${fa(r.firstWrong + 1)} سر جایش نیست.` : 'هنوز خطی کم است.');
    }
  };

  const doHint = () => {
    const { keep, block } = nextHint(answer, blocks);
    if (!block) return;
    const kept = answer.slice(0, keep);
    // the rest of the answer goes back to the bank; the right next line is placed
    change([...kept, block]);
    setHints((h) => h + 1);
    setAnnounce(`راهنما: خط ${fa(keep + 1)} گذاشته شد.`);
  };

  const levelInfo = LEVELS.find((l) => l.id === level)!;
  const best = record[recordKey];

  return (
    <div className="proof-blocks" data-testid="proof-blocks">
      <div className="pb-levels" role="radiogroup" aria-label="سطح پازل">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={level === l.id}
            className={`btn-secondary pb-level-btn ${level === l.id ? 'active' : ''}`}
            onClick={() => setLevel(l.id)}
          >
            {record[`${proof.id}:${l.id}`]?.solved ? '✓ ' : ''}
            {l.label}
          </button>
        ))}
      </div>
      <p className="pb-hint-text">{levelInfo.hint}</p>

      <div className="pb-columns">
        <div className="pb-zone">
          <div className="pb-zone-title">
            خط‌های برهم‌ریخته <span className="pb-count">({fa(bank.length)})</span>
          </div>
          {bank.length === 0 ? (
            <div className="pb-empty">همه‌ی خط‌ها را گذاشتی. حالا «بررسی» را بزن.</div>
          ) : (
            <ul className="pb-list">
              {bank.map((b) => (
                <li key={b.id}>
                  <button
                    type="button"
                    className="pb-block pb-bank-block"
                    disabled={solved}
                    draggable={!solved}
                    onDragStart={(e) => {
                      dragFrom.current = null;
                      e.dataTransfer.setData('text/plain', b.id);
                    }}
                    onClick={() => place(b)}
                    aria-label="افزودن این خط به برهان"
                  >
                    <BlockBody block={b} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div
          className="pb-zone pb-answer-zone"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            const id = e.dataTransfer.getData('text/plain');
            const b = bank.find((x) => x.id === id);
            if (b) place(b);
            setDragOver(null);
          }}
        >
          <div className="pb-zone-title">
            برهان تو <span className="pb-count">({fa(answer.length)} از {fa(totalCorrect)})</span>
          </div>
          {answer.length === 0 ? (
            <div className="pb-empty">روی خط‌ها بزن (یا بکششان اینجا) تا به ترتیب اینجا قرار بگیرند.</div>
          ) : (
            <ol className="pb-list">
              {answer.map((b, i) => {
                const state = result ? (result.positionOk[i] ? 'ok' : i === result.firstWrong ? 'bad' : 'unknown') : '';
                return (
                  <li
                    key={b.id}
                    className={`pb-answer-item ${dragOver === i ? 'drag-over' : ''}`}
                    draggable={!solved}
                    onDragStart={() => {
                      dragFrom.current = i;
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(i);
                    }}
                    onDragLeave={() => setDragOver(null)}
                    onDrop={(e) => {
                      e.stopPropagation();
                      setDragOver(null);
                      if (dragFrom.current !== null) {
                        move(dragFrom.current, i);
                        dragFrom.current = null;
                        return;
                      }
                      const id = e.dataTransfer.getData('text/plain');
                      const nb = bank.find((x) => x.id === id);
                      if (nb) {
                        const next = [...answer];
                        next.splice(i, 0, nb);
                        change(next);
                      }
                    }}
                  >
                    <div className={`pb-block pb-placed pb-${state || 'idle'}`}>
                      <span className="pb-num" aria-hidden="true">
                        <GripVertical size={14} className="pb-grip" />
                        {fa(i + 1)}
                      </span>
                      <BlockBody block={b} />
                      {!solved && (
                        <span className="pb-tools">
                          <button type="button" className="pb-tool" aria-label={`بالا بردن خط ${i + 1}`} disabled={i === 0} onClick={() => move(i, i - 1)}>
                            <ArrowUp size={16} />
                          </button>
                          <button
                            type="button"
                            className="pb-tool"
                            aria-label={`پایین بردن خط ${i + 1}`}
                            disabled={i === answer.length - 1}
                            onClick={() => move(i, i + 1)}
                          >
                            <ArrowDown size={16} />
                          </button>
                          <button type="button" className="pb-tool" aria-label={`برگرداندن خط ${i + 1}`} onClick={() => unplace(i)}>
                            <X size={16} />
                          </button>
                        </span>
                      )}
                    </div>
                    {result && b.order < 0 && (
                      <div className="pb-distractor-note">
                        این خط مال این برهان نیست؛ از «<RichMathText text={b.fromProofTitle ?? ''} />» آمده.
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>

      <div className="pb-actions">
        <button type="button" className="btn-popup-3d" disabled={answer.length === 0 || solved} onClick={doCheck}>
          <CheckCircle2 size={16} />
          بررسی
        </button>
        <button type="button" className="btn-secondary" disabled={solved} onClick={doHint}>
          <Lightbulb size={16} />
          راهنما (خط بعدی)
        </button>
        <button type="button" className="btn-secondary" onClick={() => setSeed((s) => s + 1)}>
          {solved ? <Shuffle size={16} /> : <RotateCcw size={16} />}
          {solved ? 'دوباره با ترتیب تازه' : 'از نو'}
        </button>
        <span className="pb-stats">
          {fa(checks)} بررسی · {fa(hints)} راهنما
          {best?.solved ? ` · بهترین: ${fa(best.bestChecks)} بررسی، ${fa(best.bestHints)} راهنما` : ''}
        </span>
      </div>

      {result && (
        <div className={`callout ${result.solved ? 'callout-tip' : 'callout-warn'} pb-feedback`}>
          {result.solved ? (
            <>
              <CheckCircle2 size={16} /> آفرین! برهان را کامل و به ترتیب درست چیدی
              {hints === 0 ? ' — بدون هیچ راهنمایی!' : '.'}
            </>
          ) : (
            <>
              <XCircle size={16} />{' '}
              {result.firstWrong >= 0
                ? answer[result.firstWrong].order < 0
                  ? `خط ${fa(result.firstWrong + 1)} اصلاً جزو این برهان نیست. `
                  : `تا خط ${fa(result.firstWrong)} درست است؛ خط ${fa(result.firstWrong + 1)} سر جایش نیست. `
                : ''}
              {result.missing > 0 ? `${fa(result.missing)} خط از برهان هنوز جا مانده.` : ''}
            </>
          )}
        </div>
      )}
      <div className="sr-only" aria-live="polite">
        {announce}
      </div>
    </div>
  );
}

export default ProofBlocks;
