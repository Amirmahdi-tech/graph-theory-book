import {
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
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [lift, setLift] = useState(1);
  const [compareSide, setCompareSide] = useState<'left' | 'right'>('left');
  const [showWhy, setShowWhy] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<Graph3DEngine | null>(null);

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

  const openGraph3D = (spec: GraphSpec, initialStep = 0) => {
    setStepIdx(initialStep);
    setPlaying((spec.steps?.length ?? 0) > 1);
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
    setPlaying(true);
    setLift(1);
    setShowWhy(false);
    setModal({ kind: 'compare', left, right, leftLabel, rightLabel, title });
  };

  const openProofTheater3D = (proof: ProofSpec, initialStep = 0) => {
    setStepIdx(initialStep);
    setPlaying(false);
    setLift(1);
    setShowWhy(false);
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
      setStepIdx(idx);
    };

    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      engine.dispose();
      engineRef.current = null;
    };
  }, [modal.kind]);

  // Update theme on existing engine
  useEffect(() => {
    engineRef.current?.setTheme(theme);
  }, [theme]);

  // Load graph spec into engine when graph or compare tab changes
  useEffect(() => {
    if (!engineRef.current || !activeSpec) return;
    const startStep =
      modal.kind === 'proof'
        ? modal.proof.steps[stepIdx]?.sceneStepIndex ?? 0
        : modal.kind === 'graph'
        ? modal.initialStep
        : 0;
    engineRef.current.loadGraph(activeSpec, theme);
    engineRef.current.setStep(startStep);
    engineRef.current.setPlaying(playing);
    engineRef.current.setSpeed(speed);
    engineRef.current.setFlattenFactor(lift);
  }, [activeSpec?.id]);

  // Sync step, play, speed, lift
  useEffect(() => {
    if (!engineRef.current) return;
    if (modal.kind === 'proof') {
      const sceneIdx = modal.proof.steps[stepIdx]?.sceneStepIndex ?? 0;
      engineRef.current.setStep(sceneIdx);
    } else {
      engineRef.current.setStep(stepIdx);
    }
  }, [stepIdx, modal.kind]);

  useEffect(() => {
    engineRef.current?.setPlaying(playing);
  }, [playing]);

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
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="popup-dialog">
            <div className="popup-header">
              <div style={{ minWidth: 0 }}>
                <div className="figure-title" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Sparkles size={16} color="var(--gold)" />
                  <span>
                    {modal.kind === 'proof'
                      ? `تئاتر سه‌بعدی برهان: ${modal.proof.title}`
                      : modal.kind === 'compare'
                      ? modal.title
                      : modal.spec.title}
                  </span>
                </div>
                {modal.kind === 'compare' && (
                  <div className="tab-strip" style={{ margin: '0.45rem 0 0' }}>
                    <button
                      type="button"
                      className={`tab-btn ${compareSide === 'left' ? 'active' : ''}`}
                      onClick={() => {
                        setCompareSide('left');
                        setStepIdx(0);
                      }}
                    >
                      {modal.leftLabel}
                    </button>
                    <button
                      type="button"
                      className={`tab-btn ${compareSide === 'right' ? 'active' : ''}`}
                      onClick={() => {
                        setCompareSide('right');
                        setStepIdx(0);
                      }}
                    >
                      {modal.rightLabel}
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
                بستن
              </button>
            </div>

            {modal.kind === 'proof' ? (
              <div className="proof-theater-body">
                <div className="proof-theater-steps">
                  <div className="golden-idea">
                    <strong>💡 ایده‌ی طلایی:</strong> {modal.proof.goldenIdea}
                  </div>

                  {(() => {
                    const pStep = modal.proof.steps[stepIdx];
                    if (!pStep) return null;
                    return (
                      <div className="proof-step-item active">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                          <span className="badge badge-lapis">
                            گام {stepIdx + 1} از {modal.proof.steps.length}
                          </span>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ minHeight: '36px', padding: '0.2rem 0.65rem', fontSize: '0.8rem' }}
                            onClick={() => setShowWhy((v) => !v)}
                          >
                            <HelpCircle size={14} />
                            چرا این خط درسته؟
                          </button>
                        </div>
                        <h4 className="sec-h3" style={{ marginTop: '0.2rem' }}>{pStep.title}</h4>
                        <p style={{ margin: '0.4rem 0', fontSize: '0.94rem' }}>{pStep.text}</p>
                        {pStep.mathTex && <MathTex tex={pStep.mathTex} block />}
                        {showWhy && (
                          <div className="why-drawer">
                            <strong>توضیح شهودی:</strong> {pStep.whyExplanation}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.6rem' }}>
                    {modal.proof.steps.map((s, i) => (
                      <button
                        key={s.id}
                        type="button"
                        className={`icon-btn ${i === stepIdx ? 'active' : ''}`}
                        style={{ minWidth: '40px', minHeight: '40px', fontSize: '0.82rem' }}
                        onClick={() => {
                          setShowWhy(false);
                          setStepIdx(i);
                        }}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="proof-theater-stage">
                  <canvas ref={canvasRef} />
                </div>
              </div>
            ) : (
              <div className="popup-body">
                <div className="popup-canvas-wrap">
                  <canvas ref={canvasRef} />
                </div>
                {activeSpec?.steps && activeSpec.steps.length > 0 && (
                  <div className="popup-step-banner">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                      <span className="badge badge-gold">
                        مرحله {stepIdx + 1} از {activeSpec.steps.length}
                      </span>
                      <strong>{activeSpec.steps[stepIdx]?.title}</strong>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-2)' }}>
                      {activeSpec.steps[stepIdx]?.caption}
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="popup-controls">
              <div className="ctrl-group">
                {modal.kind === 'proof' ? (
                  <>
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={stepIdx === 0}
                      onClick={() => {
                        setShowWhy(false);
                        setStepIdx((s) => Math.max(0, s - 1));
                      }}
                    >
                      <ChevronRight size={16} />
                      گام قبل
                    </button>
                    <button
                      type="button"
                      className="btn-popup-3d"
                      disabled={stepIdx >= modal.proof.steps.length - 1}
                      onClick={() => {
                        setShowWhy(false);
                        setStepIdx((s) => Math.min(modal.proof.steps.length - 1, s + 1));
                      }}
                    >
                      گام بعد
                      <ChevronLeft size={16} />
                    </button>
                  </>
                ) : (
                  <>
                    {activeSpec?.steps && activeSpec.steps.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="btn-popup-3d"
                          onClick={() => setPlaying((p) => !p)}
                        >
                          {playing ? <Pause size={16} /> : <Play size={16} />}
                          {playing ? 'توقف' : 'پخش انیمیشن'}
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="گام قبل"
                          onClick={() => {
                            setPlaying(false);
                            setStepIdx((s) => Math.max(0, s - 1));
                          }}
                        >
                          <ChevronRight size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="گام بعد"
                          onClick={() => {
                            setPlaying(false);
                            const max = (activeSpec.steps?.length ?? 1) - 1;
                            setStepIdx((s) => Math.min(max, s + 1));
                          }}
                        >
                          <ChevronLeft size={16} />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setSpeed((sp) => (sp === 1 ? 1.5 : sp === 1.5 ? 0.6 : 1))}
                    >
                      سرعت {speed}×
                    </button>
                  </>
                )}
              </div>

              <div className="ctrl-group">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem' }}>
                  <span>برجستگی ۳بعدی:</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={lift}
                    onChange={(e) => setLift(Number(e.target.value))}
                    style={{ width: '88px' }}
                  />
                </label>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="بازنشانی دوربین"
                  onClick={() => engineRef.current?.resetCamera()}
                >
                  <RotateCcw size={16} />
                  دوربین
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </PopUp3DContext.Provider>
  );
}
