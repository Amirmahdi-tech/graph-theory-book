import { lazy, Suspense, useState, type ReactNode } from 'react';
import type { ThemeMode } from '../three/palette';
import type { GraphSpec } from '../types/graph';
import type { ProofSpec } from '../types/proof';
import { PopUp3DContext } from './GraphFigureCard';
import type { ModalState } from './popup3dTypes';

// three.js and the whole 3D stage are only fetched the first time a 3D view opens
const PopUp3DModal = lazy(() => import('./PopUp3DModal'));
// The lite / 2D viewer is tiny but still split out of the first paint bundle
const Lite2DModal = lazy(() => import('./Lite2DModal'));

interface PopUp3DProviderProps {
  theme: ThemeMode;
  /** Lite / 2D mode for weak devices: never creates a WebGL context */
  liteMode?: boolean;
  children: ReactNode;
}

function ModalLoading({ onClose }: { onClose: () => void }) {
  return (
    <div className="popup-overlay" role="dialog" aria-modal="true" aria-busy="true" onClick={onClose}>
      <div className="popup-loading" role="status">
        <span className="popup-loading-spinner" aria-hidden="true" />
        در حال آماده‌سازی نمای سه‌بعدی…
      </div>
    </div>
  );
}

export function PopUp3DProvider({ theme, liteMode = false, children }: PopUp3DProviderProps) {
  const [modal, setModal] = useState<ModalState>({ kind: 'closed' });

  const openGraph3D = (spec: GraphSpec, initialStep = 0) => {
    setModal({ kind: 'graph', spec, initialStep, nonce: Date.now() });
  };

  const openCompare3D = (
    left: GraphSpec,
    right: GraphSpec,
    leftLabel: string,
    rightLabel: string,
    title: string
  ) => {
    setModal({ kind: 'compare', left, right, leftLabel, rightLabel, title, nonce: Date.now() });
  };

  const openProofTheater3D = (proof: ProofSpec, initialStep = 0) => {
    setModal({ kind: 'proof', proof, initialStep, nonce: Date.now() });
  };

  const close = () => setModal({ kind: 'closed' });

  return (
    <PopUp3DContext.Provider value={{ openGraph3D, openCompare3D, openProofTheater3D, liteMode }}>
      {children}
      {modal.kind !== 'closed' && (
        <Suspense fallback={<ModalLoading onClose={close} />}>
          {liteMode ? (
            <Lite2DModal key={modal.nonce} modal={modal} onClose={close} />
          ) : (
            <PopUp3DModal key={modal.nonce} modal={modal} theme={theme} onClose={close} />
          )}
        </Suspense>
      )}
    </PopUp3DContext.Provider>
  );
}
