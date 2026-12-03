import type { GraphSpec } from './graph';

export interface ExerciseSpec {
  id: string;
  source: string;
  level?: 'core' | 'advanced';
  title: string;
  prompt: string;
  promptTex?: string;
  hint1: string;
  hint2: string;
  solutionText: string;
  solutionTex?: string;
  graphSpec?: GraphSpec;
  secondGraphSpec?: GraphSpec;
}

export interface CompareChallengeSpec {
  id: string;
  title: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  graphLeft: GraphSpec;
  graphRight: GraphSpec;
  leftLabel: string;
  rightLabel: string;
}

export interface PageMeta {
  id: number;
  shortTitle: string;
  fullTitle: string;
  chapter: 'cover' | 'ch1' | 'ch2' | 'cram';
  sectionCode: string;
}

export interface FlashcardSpec {
  id: string;
  chapter: 'ch1' | 'ch2';
  frontTitle: string;
  frontPrompt: string;
  backSummary: string;
  backTex?: string;
  goldenHook: string;
  pageId: number;
}

export interface ExamQuizItem {
  id: string;
  chapter: 'ch1' | 'ch2';
  question: string;
  questionTex?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  remediationPageId: number;
}
