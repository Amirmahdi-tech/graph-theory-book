import type { GraphSpec } from './graph';

export interface KeyPivotQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ProofStep {
  id: string;
  title: string;
  mathTex?: string;
  text: string;
  whyExplanation: string;
  sceneStepIndex: number;
  keyPivotQuestion?: KeyPivotQuestion;
}

export interface ExamSheetLine {
  text: string;
  tex?: string;
}

export interface ProofSpec {
  id: string;
  title: string;
  sourceRef: string;
  techniqueTag: string;
  goldenIdea: string;
  statementTex?: string;
  statementText: string;
  graphSpec: GraphSpec;
  steps: ProofStep[];
  examSheetLines: ExamSheetLine[];
  /** Custom shuffled order of step indices for "خودم اثباتش کنم!" ordering puzzle */
  orderPuzzleIndices?: number[];
}
