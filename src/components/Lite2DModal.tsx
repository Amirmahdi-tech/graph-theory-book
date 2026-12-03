import { ChevronLeft, ChevronRight, Layers, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { GraphSpec } from '../types/graph';
import { GraphSvg } from './GraphFigureCard';
import { MathTex } from './MathTex';
import { RichMathText } from './RichMathText';
import type { OpenModalState } from './popup3dTypes';

interface Lite2DModalProps {
  modal: OpenModalState;
  onClose: () => void;
}

/**
 * Lite / 2D mode viewer: the same figures, steps and proof text as the 3D
 * stage, drawn with the 2D SVG renderer (no WebGL, minimal CPU/GPU use).
 */
export default function Lite2DModal({ modal, onClose }: Lite2DModalProps) {
  const [stepIdx, setStepIdx] = useState(modal.kind === 'compare' ? 0 : modal.initialStep);
  const [side, setSide] = useState<'left' | 'right'>('left');
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, []);

  const spec: GraphSpec =
    modal.kind === 'graph'
      ? modal.spec
      : modal.kind === 'proof'
      ? modal.proof.graphSpec
      : side === 'left'
      ? modal.left
      : modal.right;

  const totalSteps = modal.kind === 'proof' ? modal.proof.steps.length : spec.steps?.length ?? 0;
  const sceneStep =
    modal.kind === 'proof' ? modal.proof.steps[stepIdx]?.sceneStepIndex ?? 0 : stepIdx;
  const graphStep = spec.steps?.[sceneStep];
  const proofStep = modal.kind === 'proof' ? modal.proof.steps[stepIdx] : undefined;

  return (
    <div
      className="popup-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lite2d-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="popup-dialog popup-dialog-lite">
        <div className="popup-header">
          <div style={{ minWidth: 0 }}>
            <div id="lite2d-title" className="figure-title" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <Layers size={16} color="var(--teal)" />
              <span className="badge badge-teal">حالت سبک ۲بعدی</span>
              <RichMathText
                text={modal.kind === 'proof' ? modal.proof.title : modal.kind === 'compare' ? modal.title : modal.spec.title}
              />
            </div>
            {modal.kind === 'compare' && (
              <div className="tab-strip" style={{ margin: '0.45rem 0 0' }}>
                {(['left', 'right'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    className={`tab-btn ${side === k ? 'active' : ''}`}
                    aria-pressed={side === k}
                    onClick={() => {
                      setSide(k);
                      setStepIdx(0);
                    }}
                  >
                    <RichMathText text={k === 'left' ? modal.leftLabel : modal.rightLabel} />
                  </button>
                ))}
              </div>
            )}
          </div>
          <button ref={closeBtnRef} type="button" className="icon-btn" aria-label="بستن نمای مرحله‌ای" onClick={onClose}>
            <X size={18} />
            <span className="hide-xs">بستن</span>
          </button>
        </div>

        <div className="lite-body">
          <div className="figure-svg-wrap lite-svg-wrap">
            <GraphSvg spec={spec} stepIndex={sceneStep} />
          </div>
          <div aria-live="polite" className="popup-step-banner">
            {proofStep ? (
              <>
                <span className="badge badge-lapis">
                  گام {stepIdx + 1} از {totalSteps}
                </span>
                <h4 className="sec-h3" style={{ marginTop: '0.3rem' }}>
                  <RichMathText text={proofStep.title} />
                </h4>
                <p style={{ margin: '0.3rem 0' }}>
                  <RichMathText text={proofStep.text} />
                </p>
                {proofStep.mathTex && <MathTex tex={proofStep.mathTex} block />}
              </>
            ) : graphStep ? (
              <>
                <span className="badge badge-gold">
                  مرحله {stepIdx + 1} از {totalSteps}
                </span>{' '}
                <strong>
                  <RichMathText text={graphStep.title} />
                </strong>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem', color: 'var(--ink-2)' }}>
                  <RichMathText text={graphStep.caption} />
                </p>
              </>
            ) : (
              spec.subtitle && <RichMathText text={spec.subtitle} />
            )}
          </div>
        </div>

        {totalSteps > 1 && (
          <div className="popup-controls">
            <div className="ctrl-group">
              <button
                type="button"
                className="btn-secondary"
                disabled={stepIdx <= 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              >
                <ChevronRight size={15} />
                قبل
              </button>
              <button
                type="button"
                className="btn-secondary"
                disabled={stepIdx >= totalSteps - 1}
                onClick={() => setStepIdx((i) => Math.min(totalSteps - 1, i + 1))}
              >
                بعد
                <ChevronLeft size={15} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
