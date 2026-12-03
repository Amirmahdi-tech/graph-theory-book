import type { GraphSpec } from '../types/graph';
import type { ProofSpec } from '../types/proof';

export type OpenModalState =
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

export type ModalState = { kind: 'closed' } | (OpenModalState & { nonce: number });
