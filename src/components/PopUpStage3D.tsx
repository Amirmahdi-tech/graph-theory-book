import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Graph3DEngine, type ThemeMode } from '../three/Graph3DEngine';
import type { GraphSpec } from '../types/graph';
import type { ProofSpec } from '../types/proof';
import { PopUp3DContext } from './GraphFigureCard';
import { MathTex } from './MathTex';
import { RichMathText } from './RichMathText';

type ModalState =
  | { kind: 'closed' }
  | { kind: 'graph'; spec: GraphSpec; initialStep: number }
  | {
      kind: 'compare';
      left: GraphSpec;
      right: GraphSpec;
      leftLabel: string;
      rightLabel: string;
      title: string;
    }
  | { kind: 'proof'; proof: ProofSpec; initialStep: number };

interface PopUp3DProviderProps {
  theme: ThemeMode;
  children: ReactNode;
}

export function PopUp3DProvider({ theme, children }: PopUp3DProviderProps) {
  const [modal, setModal] = useState<ModalState>({ kind: 'closed' });
  const [stepIdx, setStepIdx] = useState(0);
  const [stepDir, setStepDir] = useState<'next' | 'prev'>('next');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [lift, setLift] = useState(1);
  const [compareSide, setCompareSide] = useState<'left' | 'right'>('left');
  const [showWhy, setShowWhy] = useState(false);
  const [showGoldenIdea, setShowGoldenIdea] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<Graph3DEngine | null>(null);
  const backdropDownRef = useRef(false);
  const modalKindRef = useRef(modal.kind);
  modalKindRef.current = modal.kind;

  const activeSpec: GraphSpec | null =
    modal.kind === 'graph'
      ? modal.spec
      : modal.kind === 'proof'
      ? modal.proof.graphSpec
      : modal.kind === 'compare'
      ? compareSide === 'left'
        ? modal.left
        : modal.right
      : null;

  const hasAnimatableContent = Boolean(
    activeSpec?.steps &&
      (activeSpec.steps.length > 1 ||
        activeSpec.steps.some(
          (s) =>
            s.walkSequence?.length ||
            s.pulseEdges?.length ||
            s.endpointSplitEdges?.length ||
            s.waveOriginNode ||
            s.staggerDrawEdges?.length ||
            s.morphPositions ||
            s.contractEdge ||
            s.splitComponents
        ))
  );

  const goStep = (nextIdx: number) => {
    setStepDir(nextIdx >= stepIdx ? 'next' : 'prev');
    setShowWhy(false);
    setStepIdx(nextIdx);
  };

  const openGraph3D = (spec: GraphSpec, initialStep = 0) => {
    setStepIdx(initialStep);
    setStepDir('next');
    setPlaying(false); // Always open static first; user triggers animation explicitly
    setLift(1);
    setShowWhy(false);
    setModal({ kind: 'graph', spec, initialStep });
  };

  const openCompare3D = (
    left: GraphSpec,
    right: GraphSpec,
    leftLabel: string,
    rightLabel: string,
    title: string
  ) => {
    setCompareSide('left');
    setStepIdx(0);
    setStepDir('next');
    setPlaying(false);
    setLift(1);
    setShowWhy(false);
    setModal({ kind: 'compare', left, right, leftLabel, rightLabel, title });
  };

  const openProofTheater3D = (proof: ProofSpec, initialStep = 0) => {
    setStepIdx(initialStep);
    setStepDir('next');
    setPlaying(false);
    setLift(1);
    setShowWhy(false);
    setShowGoldenIdea(typeof window === 'undefined' || window.innerWidth >= 768);
    setModal({ kind: 'proof', proof, initialStep });
  };

  const closeModal = () => {
    setPlaying(false);
    setModal({ kind: 'closed' });
  };

  // Mount & dispose the SINGLE shared WebGLRenderer when modal opens/closes
  useEffect(() => {
    if (modal.kind === 'closed') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new Graph3DEngine(canvas, theme);
    engineRef.current = engine;
    engine.onStepChange = (idx) => {
      if (modalKindRef.current === 'proof') return;
      setStepDir('next');
      setStepIdx(idx);
    };

    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      ro = new ResizeObserver(() => engine.resize());
      ro.observe(canvas.parentElement);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      ro?.disconnect();
      engine.dispose();
      engineRef.current = null;
    };
  }, [modal.kind]);

  useEffect(() => {
    engineRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (!engineRef.current || !activeSpec) return;
    const startStep =
      modal.kind === 'proof'
        ? modal.proof.steps[stepIdx]?.sceneStepIndex ?? 0
        : modal.kind === 'graph'
        ? modal.initialStep
        : 0;
    engineRef.current.loadGraph(activeSpec, theme);
    engineRef.current.setStep(startStep, false);
    engineRef.current.setPlaying(playing, modal.kind !== 'proof');
    engineRef.current.setSpeed(speed);
    engineRef.current.setFlattenFactor(lift);
  }, [activeSpec?.id]);

  useEffect(() => {
    if (!engineRef.current) return;
    if (modal.kind === 'proof') {
      const sceneIdx = modal.proof.steps[stepIdx]?.sceneStepIndex ?? 0;
      engineRef.current.setStep(sceneIdx, false);
    } else {
      engineRef.current.setStep(stepIdx, false);
    }
  }, [stepIdx, modal.kind]);

  // Proof Theater step auto-play
  useEffect(() => {
    if (modal.kind !== 'proof' || !playing) return;
    const total = modal.proof.steps.length;
    if (total <= 1) return;

    const timer = window.setInterval(() => {
      setStepDir('next');
      setShowWhy(false);
      setStepIdx((prev) => {
        if (prev + 1 >= total) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, Math.round(4000 / speed));

    return () => window.clearInterval(timer);
  }, [modal.kind, playing, speed, modal.kind === 'proof' ? modal.proof.id : '']);

  useEffect(() => {
    engineRef.current?.setPlaying(playing, modal.kind !== 'proof');
  }, [playing, modal.kind]);

  useEffect(() => {
    engineRef.current?.setSpeed(speed);
  }, [speed]);

  useEffect(() => {
    engineRef.current?.setFlattenFactor(lift);
  }, [lift]);

  return (
    <PopUp3DContext.Provider value={{ openGraph3D, openCompare3D, openProofTheater3D }}>
      {children}

      {modal.kind !== 'closed' && (
        <div
          className="popup-overlay"
          role="dialog"
          aria-modal="true"
          onPointerDown={(e) => {
            backdropDownRef.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (backdropDownRef.current && e.target === e.currentTarget) {
              closeModal();
            }
            backdropDownRef.current = false;
          }}
        >
          <div className="popup-dialog">
            <div className="popup-header">
              <div style={{ minWidth: 0 }}>
                <div
                  className="figure-title"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}
                >
                  <Sparkles size={16} color="var(--gold)" />
                  <span>
                    {modal.kind === 'proof' ? (
                      <>
                        تئاتر سه‌بعدی برهان: <RichMathText text={modal.proof.title} />
                      </>
                    ) : modal.kind === 'compare' ? (
                      <RichMathText text={modal.title} />
                    ) : (
                      <RichMathText text={modal.spec.title} />
                    )}
                  </span>
                </div>
                {modal.kind === 'compare' && (
                  <div className="tab-strip" style={{ margin: '0.45rem 0 0' }}>
                    <button
                      type="button"
                      className={`tab-btn ${compareSide === 'left' ? 'active' : ''}`}
                      onClick={() => {
                        setCompareSide('left');
                        goStep(0);
                      }}
                    >
                      <RichMathText text={modal.leftLabel} />
                    </button>
                    <button
                      type="button"
                      className={`tab-btn ${compareSide === 'right' ? 'active' : ''}`}
                      onClick={() => {
                        setCompareSide('right');
                        goStep(0);
                      }}
                    >
                      <RichMathText text={modal.rightLabel} />
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="icon-btn"
                aria-label="بستن نمای سه‌بعدی"
                onClick={closeModal}
              >
                <X size={18} />
                <span className="hide-xs">بستن</span>
              </button>
            </div>

            {modal.kind === 'proof' ? (
              <div className="proof-theater-body">
                <div className="proof-theater-steps">
                  <div className="golden-idea golden-idea-compact">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.4rem',
                      }}
                    >
                      <strong>💡 ایده‌ی طلایی شروع:</strong>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ minHeight: '30px', padding: '0.1rem 0.5rem', fontSize: '0.75rem' }}
                        onClick={() => setShowGoldenIdea((v) => !v)}
                      >
                        {showGoldenIdea ? 'بستن نکته' : 'مشاهده نکته'}
                      </button>
                    </div>
                    {showGoldenIdea && (
                      <div style={{ marginTop: '0.3rem' }}>
                        <RichMathText text={modal.proof.goldenIdea} />
                      </div>
                    )}
                  </div>

                  {/* Interactive step timeline */}
                  <div className="proof-timeline-wrap">
                    <div className="proof-timeline-bar" aria-hidden="true">
                      <div
                        className="proof-timeline-fill"
                        style={{
                          width: `${Math.round(((stepIdx + 1) / Math.max(1, modal.proof.steps.length)) * 100)}%`,
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
                      {modal.proof.steps.map((s, i) => (
                        <button
                          key={s.id}
                          type="button"
                          className={`icon-btn ${i === stepIdx ? 'active' : ''}`}
                          style={{ minWidth: '36px', minHeight: '36px', fontSize: '0.8rem', padding: '0 0.45rem' }}
                          aria-label={`رفتن به گام ${i + 1}`}
                          onClick={() => {
                            setPlaying(false);
                            goStep(i);
                          }}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(() => {
                    const pStep = modal.proof.steps[stepIdx];
                    if (!pStep) return null;
                    return (
                      <div
                        key={`${modal.proof.id}-${stepIdx}`}
                        className={`proof-step-item active ${
                          stepDir === 'next' ? 'proof-step-slide-next' : 'proof-step-slide-prev'
                        }`}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                          <span className="badge badge-lapis">
                            گام {stepIdx + 1} از {modal.proof.steps.length}
                          </span>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ minHeight: '34px', padding: '0.15rem 0.6rem', fontSize: '0.78rem' }}
                            onClick={() => setShowWhy((v) => !v)}
                          >
                            <HelpCircle size={14} />
                            چرا این خط درسته؟
                          </button>
                        </div>
                        <h4 className="sec-h3" style={{ marginTop: '0.2rem' }}>
                          <RichMathText text={pStep.title} />
                        </h4>
                        <p style={{ margin: '0.35rem 0', fontSize: '0.92rem' }}>
                          <RichMathText text={pStep.text} />
                        </p>
                        {pStep.mathTex && <MathTex tex={pStep.mathTex} block />}
                        {showWhy && (
                          <div className="why-drawer why-drawer-anim">
                            <strong>توضیح شهودی:</strong>{' '}
                            <RichMathText text={pStep.whyExplanation} />
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div className="proof-theater-stage">
                  <canvas ref={canvasRef} />
                  <div className="canvas-touch-hint" aria-hidden="true">
                    چرخاندن: بکشید · جابه‌جایی رأس: گره را بکشید
                  </div>
                </div>
              </div>
            ) : (
              <div className="popup-body">
                <div className="popup-canvas-wrap">
                  <canvas ref={canvasRef} />
                  <div className="canvas-touch-hint" aria-hidden="true">
                    چرخاندن: بکشید · جابه‌جایی رأس: گره را بکشید
                  </div>
                </div>
                {activeSpec?.steps && activeSpec.steps.length > 0 && (
                  <div
                    key={`${activeSpec.id}-${stepIdx}`}
                    className={`popup-step-banner ${
                      stepDir === 'next' ? 'proof-step-slide-next' : 'proof-step-slide-prev'
                    }`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem', flexWrap: 'wrap' }}>
                      <span className="badge badge-gold">
                        مرحله {stepIdx + 1} از {activeSpec.steps.length}
                      </span>
                      <strong>
                        <RichMathText text={activeSpec.steps[stepIdx]?.title ?? ''} />
                      </strong>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-2)' }}>
                      <RichMathText text={activeSpec.steps[stepIdx]?.caption ?? ''} />
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="popup-controls">
              <div className="ctrl-group popup-ctrl-primary">
                {modal.kind === 'proof' ? (
                  <>
                    <button
                      type="button"
                      className="btn-popup-3d"
                      onClick={() => {
                        if (!playing && stepIdx >= modal.proof.steps.length - 1 && modal.proof.steps.length > 1) {
                          goStep(0);
                        }
                        setPlaying((p) => !p);
                      }}
                    >
                      {playing ? <Pause size={15} /> : <Play size={15} />}
                      {playing ? 'توقف انیمیشن' : 'پخش انیمیشن'}
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={stepIdx === 0}
                      onClick={() => {
                        setPlaying(false);
                        goStep(Math.max(0, stepIdx - 1));
                      }}
                    >
                      <ChevronRight size={15} />
                      قبل
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={stepIdx >= modal.proof.steps.length - 1}
                      onClick={() => {
                        setPlaying(false);
                        goStep(Math.min(modal.proof.steps.length - 1, stepIdx + 1));
                      }}
                    >
                      بعد
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="تغییر سرعت انیمیشن"
                      onClick={() => setSpeed((sp) => (sp === 1 ? 1.5 : sp === 1.5 ? 0.6 : 1))}
                    >
                      {speed}×
                    </button>
                  </>
                ) : (
                  <>
                    {hasAnimatableContent && (
                      <button
                        type="button"
                        className="btn-popup-3d"
                        onClick={() => setPlaying((p) => !p)}
                      >
                        {playing ? <Pause size={15} /> : <Play size={15} />}
                        {playing ? 'توقف انیمیشن' : 'پخش انیمیشن'}
                      </button>
                    )}
                    {activeSpec?.steps && activeSpec.steps.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="گام قبل"
                          disabled={stepIdx <= 0}
                          onClick={() => {
                            setPlaying(false);
                            goStep(Math.max(0, stepIdx - 1));
                          }}
                        >
                          <ChevronRight size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="گام بعد"
                          disabled={stepIdx >= activeSpec.steps.length - 1}
                          onClick={() => {
                            setPlaying(false);
                            const max = (activeSpec.steps?.length ?? 1) - 1;
                            goStep(Math.min(max, stepIdx + 1));
                          }}
                        >
                          <ChevronLeft size={16} />
                        </button>
                      </>
                    )}
                    {hasAnimatableContent && (
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="تغییر سرعت انیمیشن"
                        onClick={() => setSpeed((sp) => (sp === 1 ? 1.5 : sp === 1.5 ? 0.6 : 1))}
                      >
                        {speed}×
                      </button>
                    )}
                  </>
                )}
              </div>

              <div className="ctrl-group popup-ctrl-secondary">
                <button
                  type="button"
                  className="btn-secondary"
                  title="پخش دوباره‌ی باز شدن Pop-Up کتاب"
                  onClick={() => {
                    setLift(1);
                    engineRef.current?.replayPopUp();
                  }}
                >
                  <BookOpen size={15} />
                  بازشدن Pop-Up
                </button>
                <label className="popup-lift-label">
                  <span>برجستگی:</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={lift}
                    onChange={(e) => setLift(Number(e.target.value))}
                    style={{ width: '76px' }}
                  />
                </label>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="بازنشانی دوربین و رئوس"
                  title="بازگردانی دوربین و جای اولیه رئوس"
                  onClick={() => engineRef.current?.resetCamera()}
                >
                  <RotateCcw size={15} />
                  <span className="hide-xs">دوربین</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </PopUp3DContext.Provider>
  );
}
