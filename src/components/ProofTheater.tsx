import {
  BookOpen,
  Box,
  ChevronLeft,
  ChevronRight,
  FileText,
  HelpCircle,
  Layers,
  Lightbulb,
  Puzzle,
} from 'lucide-react';
import { useState } from 'react';
import type { ProofSpec } from '../types/proof';
import { usePopUp3D } from './GraphFigureCard';
import { MathTex } from './MathTex';
import { ProofBlocks } from './ProofBlocks';
import { RichMathText } from './RichMathText';

interface ProofTheaterProps {
  proof: ProofSpec;
}

export function ProofTheater({ proof }: ProofTheaterProps) {
  const { openProofTheater3D } = usePopUp3D();
  const [tab, setTab] = useState<'understand' | 'practice' | 'exam'>('understand');
  const [activeStep, setActiveStep] = useState(0);
  const [stepDir, setStepDir] = useState<'next' | 'prev'>('next');
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [openWhyIds, setOpenWhyIds] = useState<Record<string, boolean>>({});

  // Key-step recall quiz state
  const [pivotAnswers, setPivotAnswers] = useState<Record<string, number>>({});

  const goInlineStep = (nextIdx: number) => {
    setStepDir(nextIdx >= activeStep ? 'next' : 'prev');
    setActiveStep(nextIdx);
  };

  const toggleWhy = (id: string) => {
    setOpenWhyIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const pivotSteps = proof.steps.filter((s) => s.keyPivotQuestion);
  const stepPct =
    proof.steps.length > 1
      ? Math.round(((activeStep + 1) / proof.steps.length) * 100)
      : 100;

  const renderStepCard = (step: ProofSpec['steps'][number], idx: number, animated: boolean) => {
    const isActive = activeStep === idx;
    const whyOpen = !!openWhyIds[step.id];
    const slideCls = animated
      ? stepDir === 'next'
        ? 'proof-step-slide-next'
        : 'proof-step-slide-prev'
      : '';
    return (
      <div
        key={animated ? `${proof.id}-${idx}` : step.id}
        className={`proof-step-item ${isActive ? 'active' : ''} ${slideCls}`}
        onClick={() => goInlineStep(idx)}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            <span className="badge badge-lapis">
              گام {idx + 1} از {proof.steps.length}
            </span>
            <strong>
              <RichMathText text={step.title} />
            </strong>
          </div>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ minHeight: '38px', padding: '0.2rem 0.65rem', fontSize: '0.8rem' }}
              onClick={(e) => {
                e.stopPropagation();
                toggleWhy(step.id);
              }}
            >
              <HelpCircle size={14} />
              {whyOpen ? 'بستن دلیل' : 'چرا این خط درسته؟'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ minHeight: '38px', padding: '0.2rem 0.65rem', fontSize: '0.8rem' }}
              onClick={(e) => {
                e.stopPropagation();
                goInlineStep(idx);
                openProofTheater3D(proof, idx);
              }}
            >
              <Box size={14} />
              ۳بعدی گام {idx + 1}
            </button>
          </div>
        </div>

        <p style={{ margin: '0.45rem 0 0.25rem', color: 'var(--ink-2)' }}>
          <RichMathText text={step.text} />
        </p>
        {step.mathTex && <MathTex tex={step.mathTex} block />}

        {whyOpen && (
          <div className="why-drawer why-drawer-anim">
            <strong>گره‌گشای شهودی:</strong> <RichMathText text={step.whyExplanation} />
          </div>
        )}
      </div>
    );
  };

  return (
    <section id={proof.id} className="proof-card" aria-label={`برهان: ${proof.title}`}>
      <div className="proof-header">
        <div>
          <h3 className="sec-h3" style={{ margin: 0, color: 'var(--lapis)' }}>
            <RichMathText text={proof.title} />
          </h3>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.94rem' }}>
            <RichMathText text={proof.statementText} />
          </p>
          {proof.statementTex && <MathTex tex={proof.statementTex} block />}
        </div>
        <div className="proof-badges">
          <span className="badge badge-lapis">{proof.sourceRef}</span>
          <span className="badge badge-gold">
            <RichMathText text={proof.techniqueTag} />
          </span>
        </div>
      </div>

      <div className="golden-idea">
        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Lightbulb size={16} color="var(--gold)" />
          ایده‌ی طلایی شروع در امتحان:
        </strong>{' '}
        <RichMathText text={proof.goldenIdea} />
      </div>

      <div className="tab-strip" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'understand'}
          className={`tab-btn ${tab === 'understand' ? 'active' : ''}`}
          onClick={() => setTab('understand')}
        >
          <BookOpen size={15} style={{ verticalAlign: 'middle', marginLeft: 5 }} />
          درک گام‌به‌گام + سه‌بعدی
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'practice'}
          className={`tab-btn ${tab === 'practice' ? 'active' : ''}`}
          onClick={() => setTab('practice')}
        >
          <Puzzle size={15} style={{ verticalAlign: 'middle', marginLeft: 5 }} />
          خودم اثباتش کنم!
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'exam'}
          className={`tab-btn ${tab === 'exam' ? 'active' : ''}`}
          onClick={() => setTab('exam')}
        >
          <FileText size={15} style={{ verticalAlign: 'middle', marginLeft: 5 }} />
          الگوی برگه‌ی امتحان
        </button>
      </div>

      {tab === 'understand' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.55rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ minHeight: '38px', padding: '0.2rem 0.65rem', fontSize: '0.82rem' }}
                disabled={activeStep <= 0}
                onClick={() => goInlineStep(Math.max(0, activeStep - 1))}
              >
                <ChevronRight size={15} />
                گام قبل
              </button>
              <button
                type="button"
                className="btn-secondary"
                style={{ minHeight: '38px', padding: '0.2rem 0.65rem', fontSize: '0.82rem' }}
                disabled={activeStep >= proof.steps.length - 1}
                onClick={() => goInlineStep(Math.min(proof.steps.length - 1, activeStep + 1))}
              >
                گام بعد
                <ChevronLeft size={15} />
              </button>
              <div style={{ display: 'inline-flex', gap: '0.25rem' }}>
                {proof.steps.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`icon-btn ${i === activeStep ? 'active' : ''}`}
                    style={{ minWidth: '40px', minHeight: '40px', padding: '0 0.45rem', fontSize: '0.82rem' }}
                    aria-label={`گام ${i + 1}`}
                    onClick={() => {
                      setShowAllSteps(false);
                      goInlineStep(i);
                    }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn-secondary ${showAllSteps ? 'active' : ''}`}
                style={{ minHeight: '38px', padding: '0.2rem 0.65rem', fontSize: '0.8rem' }}
                onClick={() => setShowAllSteps((v) => !v)}
              >
                <Layers size={14} />
                {showAllSteps ? 'نمای تک‌گام' : 'همه‌ی گام‌ها یکجا'}
              </button>
              <button
                type="button"
                className="btn-popup-3d"
                onClick={() => openProofTheater3D(proof, activeStep)}
              >
                <Box size={16} />
                تئاتر سه‌بعدی همگام با برهان
              </button>
            </div>
          </div>

          <div className="proof-timeline-bar" aria-hidden="true" style={{ marginBottom: '0.75rem' }}>
            <div className="proof-timeline-fill" style={{ width: `${stepPct}%` }} />
          </div>

          {showAllSteps ? (
            <div>{proof.steps.map((step, idx) => renderStepCard(step, idx, false))}</div>
          ) : (
            <div className="proof-inline-stage">
              {proof.steps[activeStep] && renderStepCard(proof.steps[activeStep], activeStep, true)}
            </div>
          )}
        </div>
      )}

      {tab === 'practice' && (
        <div>
          <div className="callout callout-note" style={{ marginTop: 0 }}>
            <div className="callout-title">بخش ۱ · پازل ترتیب گام‌های برهان (بلوک‌های اثبات)</div>
            <ProofBlocks proof={proof} />
          </div>

          {pivotSteps.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <h4 className="sec-h3">بخش ۲ · نقطه‌ی کلیدی هر گام را حدس بزن</h4>
              {pivotSteps.map((s) => {
                const q = s.keyPivotQuestion!;
                const chosen = pivotAnswers[s.id];
                const answered = chosen !== undefined;
                return (
                  <div key={s.id} className="proof-step-item">
                    <p style={{ margin: '0 0 0.55rem', fontWeight: 600 }}>
                      <RichMathText text={q.prompt} />
                    </p>
                    {q.options.map((opt, oi) => {
                      const cls = !answered
                        ? ''
                        : oi === q.correctIndex
                        ? 'correct'
                        : oi === chosen
                        ? 'wrong'
                        : '';
                      return (
                        <button
                          key={oi}
                          type="button"
                          className={`option-btn ${cls}`}
                          onClick={() => setPivotAnswers((p) => ({ ...p, [s.id]: oi }))}
                        >
                          <span>
                            <RichMathText text={opt} />
                          </span>
                        </button>
                      );
                    })}
                    {answered && (
                      <div className="why-drawer why-drawer-anim" style={{ marginTop: '0.45rem' }}>
                        <RichMathText text={q.explanation} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'exam' && (
        <div className="solution-box" style={{ borderRightColor: 'var(--lapis)' }}>
          <div className="callout-title" style={{ color: 'var(--lapis)' }}>
            <FileText size={16} />
            متن رسمیِ استاندارد برای نوشتن روی برگه‌ی امتحان
          </div>
          <ol style={{ margin: '0.5rem 0', paddingRight: '1.3rem' }}>
            {proof.examSheetLines.map((line, i) => (
              <li key={i} style={{ marginBottom: '0.45rem' }}>
                <div>
                  <RichMathText text={line.text} />
                </div>
                {line.tex && <MathTex tex={line.tex} block />}
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
