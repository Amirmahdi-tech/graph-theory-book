import {
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  Compass,
  FileText,
  Flame,
  Layers,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { LAST_PAGE, PAGE_COUNT } from '../book/navigation';
import type { SrsState } from '../book/srs';
import { toPersianDigits } from '../math/graphAlgorithms';
import { CompareChallenge } from '../components/CompareChallenge';
import { ExerciseCard } from '../components/ExerciseCard';
import { GraphFigureCard, usePopUp3D } from '../components/GraphFigureCard';
import { MathTex } from '../components/MathTex';
import { ProofTheater } from '../components/ProofTheater';
import { RichMathText } from '../components/RichMathText';
import { TheoremDependencyMap } from '../components/TheoremDependencyMap';
import {
  BipartiteColoringPuzzle,
  CutHunterPuzzle,
  IsomorphismMatcherPuzzle,
  SpanningTreeBuilderPuzzle,
} from '../components/TactilePuzzles';
import { COMPARE_CHALLENGES } from '../data/challenges';
import {
  BOOK_PAGES,
  CHEAT_SHEET_ROWS,
  EXAM_QUIZ,
  EXAM_TRAPS,
  FLASHCARDS,
} from '../data/cramData';
import { CH1_EXERCISES, CH2_EXERCISES } from '../data/exercises';
import {
  CH1_EX2_NONISO_LEFT,
  CH1_EX2_NONISO_RIGHT,
  COMPLEMENT_C5,
  CONN_FIG1_G1,
  CONN_FIG1_G2,
  CONN_FIG1_G3,
  CONN_FIG1_G4,
  DISTANCE_FIG_1_8,
  FIG_2_3_CUTS,
  GRAPH_C5,
  GRAPH_K33,
  GRAPH_K5,
  GRAPH_Q3,
  GRAPH_W4,
  ISO_G,
  ISO_H,
  LEC01_FIG2_DEGREE,
  LEC02_FIG3_DISCONNECTED,
  LEC04_FIG2_Q1_Q2_Q3,
  LEC07_FIG3_DEL_CON,
  LECTURE01_MULTIGRAPH,
  MATRIX_GRAPH_H,
  PETERSEN_GRAPH,
  SPANNING_PUZZLE_GRAPH,
  SUBGRAPH_FIG_1_6,
  WALK_TRAIL_PATH_FIG,
} from '../data/graphs';
import { PROOFS } from '../data/proofs';

// Interactive labs are split into their own chunks and loaded when their page is shown
const HandshakingLab = lazy(() =>
  import('../components/labs/HandshakingLab').then((m) => ({ default: m.HandshakingLab }))
);
const HavelHakimiLab = lazy(() =>
  import('../components/labs/HavelHakimiLab').then((m) => ({ default: m.HavelHakimiLab }))
);
const DeletionContractionLab = lazy(() =>
  import('../components/labs/DeletionContractionLab').then((m) => ({ default: m.DeletionContractionLab }))
);
const PruferCayleyLab = lazy(() =>
  import('../components/labs/PruferCayleyLab').then((m) => ({ default: m.PruferCayleyLab }))
);
const DegreeCountKirchhoffLab = lazy(() =>
  import('../components/labs/DegreeCountKirchhoffLab').then((m) => ({ default: m.DegreeCountKirchhoffLab }))
);
const ConnectivityWhitneyLab = lazy(() =>
  import('../components/labs/ConnectivityWhitneyLab').then((m) => ({ default: m.ConnectivityWhitneyLab }))
);
const ReviewStudio = lazy(() => import('../components/ReviewStudio'));

function LabFallback() {
  return (
    <div className="lab-card lab-loading" role="status" aria-live="polite">
      در حال بارگذاری آزمایشگاه تعاملی…
    </div>
  );
}
import { buildAdjacencyMatrix, buildIncidenceMatrix } from '../math/graphAlgorithms';
import type { ExerciseSpec } from '../types/book';

export interface BookPageProps {
  pageId: number;
  onNavigate: (pageId: number) => void;
  onJumpToProof: (pageId: number, proofId: string) => void;
  visitedPages: number[];
  solvedExercises: string[];
  onToggleSolved: (id: string) => void;
  masteredFlashcards: string[];
  onToggleMastered: (id: string) => void;
  flashcardSrs?: SrsState;
  onGradeFlashcard?: (id: string, grade: 'again' | 'good') => void;
  onMarkSolved?: (id: string) => void;
  onResetProgress: () => void;
}

/* ---------- Interactive Matrix Explorer for Page 3 ---------- */
function InteractiveMatrixExplorer() {
  const { openGraph3D } = usePopUp3D();
  const [hlCell, setHlCell] = useState<{ type: 'A' | 'M'; r: number; c: number } | null>(null);

  const A = buildAdjacencyMatrix(MATRIX_GRAPH_H.nodes, MATRIX_GRAPH_H.edges);
  const M = buildIncidenceMatrix(MATRIX_GRAPH_H.nodes, MATRIX_GRAPH_H.edges);

  const activeHighlight = (() => {
    if (!hlCell) return { nodes: [] as string[], edges: [] as string[], msg: 'روی هر درایه از $A(H)$ یا $M(H)$ بزنید تا در سه‌بعدی برجسته شود!' };
    if (hlCell.type === 'A') {
      const u = MATRIX_GRAPH_H.nodes[hlCell.r].id;
      const v = MATRIX_GRAPH_H.nodes[hlCell.c].id;
      const edges = MATRIX_GRAPH_H.edges
        .filter((e) => (e.u === u && e.v === v) || (e.u === v && e.v === u))
        .map((e) => e.id);
      return {
        nodes: u === v ? [u] : [u, v],
        edges,
        msg:
          u === v
            ? `درایه‌ی قطری $A(${u},${u}) = ${A[hlCell.r][hlCell.c]}$ (طوقه ۲ بار شمرده می‌شود!)`
            : `بین $${u}$ و $${v}$ دقیقاً $${A[hlCell.r][hlCell.c]}$ یال وجود دارد.`,
      };
    }
    const v = MATRIX_GRAPH_H.nodes[hlCell.r].id;
    const e = MATRIX_GRAPH_H.edges[hlCell.c];
    return {
      nodes: [v],
      edges: M[hlCell.r][hlCell.c] > 0 ? [e.id] : [],
      msg:
        M[hlCell.r][hlCell.c] === 2
          ? `یال $${e.label}$ یک طوقه روی $${v}$ است، پس در ماتریس وقوع $2$ دارد!`
          : M[hlCell.r][hlCell.c] === 1
          ? `یال $${e.label}$ بر رأس $${v}$ واقع است (درایه $= 1$).`
          : `یال $${e.label}$ بر رأس $${v}$ واقع نیست (درایه $= 0$).`,
    };
  })();

  const highlightedSpec = {
    ...MATRIX_GRAPH_H,
    steps: [
      {
        title: 'هایلایت ماتریسی',
        caption: activeHighlight.msg,
        activeNodes: activeHighlight.nodes,
        activeEdges: activeHighlight.edges,
      },
    ],
  };

  return (
    <div className="lab-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <strong>جدول زنده‌ی ماتریس مجاورت <MathTex tex="A(H)" /> و ماتریس وقوع <MathTex tex="M(H)" /> (شکل ۲ جزوه‌ی ۳)</strong>
        <button type="button" className="btn-popup-3d" onClick={() => openGraph3D(highlightedSpec)}>
          <Box size={16} />
          مشاهده‌ی هایلایت در ۳بعدی
        </button>
      </div>

      <p style={{ margin: '0 0 0.6rem', fontSize: '0.88rem', color: 'var(--teal)', fontWeight: 600 }}>
        <RichMathText text={activeHighlight.msg} />
      </p>

      <div className="matrix-grid-wrap">
        <div style={{ overflowX: 'auto' }}>
          <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '0.86rem' }}>ماتریس مجاورت <MathTex tex="A(H) \;(4 \times 4)" /></div>
          <table className="math-matrix-table">
            <thead>
              <tr>
                <th>A</th>
                {MATRIX_GRAPH_H.nodes.map((n) => <th key={n.id}>{n.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {A.map((row, ri) => (
                <tr key={ri}>
                  <th>{MATRIX_GRAPH_H.nodes[ri].label}</th>
                  {row.map((val, ci) => (
                    <td
                      key={ci}
                      className={hlCell?.type === 'A' && hlCell.r === ri && hlCell.c === ci ? 'hl' : ''}
                      onClick={() => setHlCell({ type: 'A', r: ri, c: ci })}
                    >
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '0.86rem' }}>ماتریس وقوع <MathTex tex="M(H) \;(4 \times 8)" /></div>
          <table className="math-matrix-table">
            <thead>
              <tr>
                <th>M</th>
                {MATRIX_GRAPH_H.edges.map((e) => <th key={e.id}>{e.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {M.map((row, ri) => (
                <tr key={ri}>
                  <th>{MATRIX_GRAPH_H.nodes[ri].label}</th>
                  {row.map((val, ci) => (
                    <td
                      key={ci}
                      className={hlCell?.type === 'M' && hlCell.r === ri && hlCell.c === ci ? 'hl' : ''}
                      onClick={() => setHlCell({ type: 'M', r: ri, c: ci })}
                    >
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------- Page 14: Exam Cram Studio ---------- */
function ExamCramStudio({
  onNavigate,
  onJumpToProof,
  masteredFlashcards,
  onToggleMastered,
  flashcardSrs,
  onGradeFlashcard,
  onMarkSolved,
  onResetProgress,
}: {
  onNavigate: (id: number) => void;
  onJumpToProof: (pageId: number, proofId: string) => void;
  masteredFlashcards: string[];
  onToggleMastered: (id: string) => void;
  flashcardSrs?: SrsState;
  onGradeFlashcard?: (id: string, grade: 'again' | 'good') => void;
  onMarkSolved?: (id: string) => void;
  onResetProgress: () => void;
}) {
  const [tab, setTab] = useState<'cheat' | 'map' | 'flash' | 'traps' | 'quiz' | 'review'>('cheat');
  const [cheatFilter, setCheatFilter] = useState<'all' | 'ch1' | 'ch2'>('all');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const filteredRows = CHEAT_SHEET_ROWS.filter(
    (r) => cheatFilter === 'all' || r.chapter === cheatFilter
  );

  const correctQuizCount = EXAM_QUIZ.filter(
    (q) => quizAnswers[q.id] === q.correctIndex
  ).length;
  const scoreOutOf20 = correctQuizCount * 2;

  return (
    <div>
      <div className="tab-strip">
        <button type="button" className={`tab-btn ${tab === 'cheat' ? 'active' : ''}`} onClick={() => setTab('cheat')}>
          تقلب‌نامه‌ی فرمول‌ها
        </button>
        <button type="button" className={`tab-btn ${tab === 'map' ? 'active' : ''}`} onClick={() => setTab('map')}>
          نقشه‌ی قضیه‌ها (۱۶ برهان)
        </button>
        <button type="button" className={`tab-btn ${tab === 'flash' ? 'active' : ''}`} onClick={() => setTab('flash')}>
          فلش‌کارت‌ها ({masteredFlashcards.length}/{FLASHCARDS.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'traps' ? 'active' : ''}`} onClick={() => setTab('traps')}>
          تله‌های امتحانی
        </button>
        <button type="button" className={`tab-btn ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          آزمونک ۲۰ نمره‌ای
        </button>
        {onGradeFlashcard && onMarkSolved && (
          <button type="button" className={`tab-btn ${tab === 'review' ? 'active' : ''}`} onClick={() => setTab('review')}>
            مرور امتحانی (زمان‌دار و هوشمند)
          </button>
        )}
      </div>

      <div className="print-actions no-print">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => window.print()}
          aria-label="چاپ یا ذخیره‌ی PDF از این بخش"
          title="چاپ / ذخیره به صورت PDF"
        >
          <FileText size={15} />
          چاپ / PDF
        </button>
      </div>

      {tab === 'review' && onGradeFlashcard && onMarkSolved && (
        <Suspense fallback={<LabFallback />}>
          <ReviewStudio srs={flashcardSrs ?? {}} onGrade={onGradeFlashcard} onMarkSolved={onMarkSolved} />
        </Suspense>
      )}

      {tab === 'map' && <TheoremDependencyMap onJumpToProof={onJumpToProof} />}

      {tab === 'cheat' && (
        <div>
          <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.8rem', flexWrap: 'wrap' }}>
            {(['all', 'ch1', 'ch2'] as const).map((f) => (
              <button
                key={f}
                type="button"
                className={`btn-secondary ${cheatFilter === f ? 'active' : ''}`}
                onClick={() => setCheatFilter(f)}
              >
                {f === 'all' ? 'همه‌ی فصل‌ها' : f === 'ch1' ? 'فقط فصل ۱' : 'فقط فصل ۲'}
              </button>
            ))}
          </div>
          <div className="cheat-grid">
            {filteredRows.map((row, idx) => (
              <div key={idx} className="cheat-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
                  <strong style={{ fontSize: '0.94rem' }}>
                    <RichMathText text={row.concept} />
                  </strong>
                  <span className="badge badge-lapis">{row.chapter === 'ch1' ? 'فصل ۱' : 'فصل ۲'}</span>
                </div>
                <MathTex tex={row.formulaTex} block />
                <p style={{ margin: '0.4rem 0 0', fontSize: '0.86rem', color: 'var(--ink-2)' }}>
                  <RichMathText text={row.keyNote} />
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'flash' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0.8rem' }}>
          {FLASHCARDS.map((fc) => {
            const flipped = !!flippedIds[fc.id];
            const mastered = masteredFlashcards.includes(fc.id);
            return (
              <div
                key={fc.id}
                className="exercise-card"
                style={{
                  margin: 0,
                  borderRight: mastered ? '4px solid var(--teal)' : '4px solid var(--lapis)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
                    <span className="badge badge-lapis">{fc.chapter === 'ch1' ? 'فصل ۱' : 'فصل ۲'}</span>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ minHeight: '36px', padding: '0.2rem 0.55rem', fontSize: '0.78rem' }}
                      onClick={() => onNavigate(fc.pageId)}
                    >
                      صفحه {fc.pageId}
                    </button>
                  </div>
                  <h4 className="sec-h3" style={{ marginTop: 0 }}>
                    <RichMathText text={fc.frontTitle} />
                  </h4>
                  <p style={{ margin: '0.35rem 0', fontSize: '0.9rem' }}>
                    <RichMathText text={fc.frontPrompt} />
                  </p>
                  {flipped && (
                    <div className="solution-box">
                      <p style={{ margin: 0 }}>
                        <RichMathText text={fc.backSummary} />
                      </p>
                      {fc.backTex && <MathTex tex={fc.backTex} block />}
                      <div style={{ marginTop: '0.4rem', fontSize: '0.84rem', color: 'var(--gold)' }}>
                        <strong>قلاب حافظه:</strong> <RichMathText text={fc.goldenHook} />
                      </div>
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => setFlippedIds((p) => ({ ...p, [fc.id]: !p[fc.id] }))}
                  >
                    {flipped ? 'پنهان‌کردن جواب' : 'دیدن جواب'}
                  </button>
                  <button
                    type="button"
                    className={`btn-secondary ${mastered ? 'active' : ''}`}
                    onClick={() => onToggleMastered(fc.id)}
                  >
                    <CheckCircle2 size={15} />
                    {mastered ? 'مسلطم' : 'یاد گرفتم'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'traps' && (
        <div>
          {EXAM_TRAPS.map((t, i) => (
            <div key={i} className="callout callout-warn">
              <div className="callout-title">
                <RichMathText text={t.title} />
              </div>
              <p style={{ margin: '0.25rem 0' }}>
                <strong>دام رایج:</strong> <RichMathText text={t.trap} />
              </p>
              <p style={{ margin: '0.25rem 0 0', color: 'var(--teal)' }}>
                <strong>راه‌حل درست:</strong> <RichMathText text={t.fix} />
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === 'quiz' && (
        <div>
          {quizSubmitted && (
            <div className={`callout ${scoreOutOf20 >= 16 ? 'callout-tip' : 'callout-thm'}`}>
              <div className="callout-title">
                <Award size={18} />
                نمره‌ی شبیه‌ساز میان‌ترم شما: {scoreOutOf20} از ۲۰ ({correctQuizCount} از ۱۰ سوال صحیح)
              </div>
              <p style={{ margin: 0 }}>
                {scoreOutOf20 === 20
                  ? 'فوق‌العاده! برای ۲۰ گرفتن در میان‌ترم کاملاً آماده‌ای!'
                  : 'سوالات غلط را با لینک «بازگشت به درس» همان‌جا مرور کن و دوباره بزن!'}
              </p>
            </div>
          )}

          {EXAM_QUIZ.map((q, qi) => {
            const chosen = quizAnswers[q.id];
            return (
              <div key={q.id} className="exercise-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span className="badge badge-lapis">سوال {qi + 1} · ۲ نمره</span>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ minHeight: '36px', fontSize: '0.78rem' }}
                    onClick={() => onNavigate(q.remediationPageId)}
                  >
                    مرور در صفحه {q.remediationPageId}
                  </button>
                </div>
                <p style={{ fontWeight: 600, margin: '0.3rem 0 0.6rem' }}>
                  <RichMathText text={q.question} />
                </p>
                {q.options.map((opt, oi) => {
                  const cls = !quizSubmitted
                    ? chosen === oi
                      ? 'active'
                      : ''
                    : oi === q.correctIndex
                    ? 'correct'
                    : chosen === oi
                    ? 'wrong'
                    : '';
                  return (
                    <button
                      key={oi}
                      type="button"
                      className={`option-btn ${cls}`}
                      style={!quizSubmitted && chosen === oi ? { borderColor: 'var(--lapis)', background: 'var(--lapis-soft)' } : undefined}
                      onClick={() => {
                        if (!quizSubmitted) setQuizAnswers((p) => ({ ...p, [q.id]: oi }));
                      }}
                    >
                      <span>
                        <RichMathText text={opt} />
                      </span>
                    </button>
                  );
                })}
                {quizSubmitted && (
                  <div className="why-drawer" style={{ marginTop: '0.45rem' }}>
                    <RichMathText text={q.explanation} />
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1rem' }}>
            <button
              type="button"
              className="btn-popup-3d"
              onClick={() => setQuizSubmitted(true)}
            >
              <Award size={16} />
              تصحیح آزمون و دیدن نمره از ۲۰
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setQuizAnswers({});
                setQuizSubmitted(false);
              }}
            >
              <RotateCcw size={15} />
              آزمون مجدد
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ marginRight: 'auto', color: 'var(--clay)' }}
              onClick={onResetProgress}
            >
              پاک‌کردن کل پیشرفت ذخیره شده
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Interactive G1..G4 Explorer from همبندی گراف‌ها.pdf ---------- */
function ConnectivityG1ToG4Explorer() {
  const [selected, setSelected] = useState<'G1' | 'G2' | 'G3' | 'G4'>('G1');
  const map = {
    G1: { spec: CONN_FIG1_G1, summary: 'درخت ۵رأسی: $\\kappa(G_1) = \\kappa\'(G_1) = \\delta(G_1) = 1$ (هر یال و رأس میانی برشی است).' },
    G2: { spec: CONN_FIG1_G2, summary: 'پاپیون (دو مثلث با رأس مشترک $c$): $\\kappa(G_2) = 1 < \\kappa\'(G_2) = 2 = \\delta(G_2)$؛ نامساوی اکید ویتنی!' },
    G3: { spec: CONN_FIG1_G3, summary: 'چرخ $W_4$: $\\kappa(G_3) = \\kappa\'(G_3) = \\delta(G_3) = 3$؛ گراف $3$-همبند (با حذف ۱ یا ۲ رأس ناهمبند نمی‌شود).' },
    G4: { spec: CONN_FIG1_G4, summary: '$G_4 \\cong K_5$ پس $\\kappa(G_4) = \\kappa\'(G_4) = \\delta(G_4) = 4$؛ گراف $4$-همبند کامل.' },
  } as const;
  const active = map[selected];

  return (
    <div className="lab-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
        <strong>کاوشگر مقایسه‌ای شکل ۱ جزوه‌ی همبندی (<MathTex tex="G_1, G_2, G_3, G_4" />)</strong>
        <div className="pill-row" style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', margin: 0 }}>
          {(['G1', 'G2', 'G3', 'G4'] as const).map((key) => (
            <button
              key={key}
              type="button"
              className={`popup-step-pill ${selected === key ? 'active' : ''}`}
              onClick={() => setSelected(key)}
            >
              <MathTex tex={key === 'G1' ? 'G_1' : key === 'G2' ? 'G_2' : key === 'G3' ? 'G_3' : 'G_4'} />
            </button>
          ))}
        </div>
      </div>
      <p style={{ margin: '0 0 0.65rem', fontSize: '0.9rem', color: 'var(--lapis)', fontWeight: 600 }}>
        <RichMathText text={active.summary} />
      </p>
      <GraphFigureCard spec={active.spec} compact />
    </div>
  );
}

/* ---------- Exercise Bank with Core (Persian) vs Bondy-Murty Advanced Filter ---------- */
function ExerciseBankPanel({
  exercises,
  solvedExercises,
  onToggleSolved,
}: {
  exercises: ExerciseSpec[];
  solvedExercises: string[];
  onToggleSolved: (id: string) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'core' | 'advanced'>('all');
  const coreCount = exercises.filter((e) => e.level !== 'advanced').length;
  const advCount = exercises.filter((e) => e.level === 'advanced').length;
  const visible = exercises.filter(
    (e) =>
      filter === 'all' ||
      (filter === 'core' ? e.level !== 'advanced' : e.level === 'advanced')
  );

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
        <button
          type="button"
          className={`btn-secondary ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          همه‌ی تمرین‌ها ({exercises.length})
        </button>
        <button
          type="button"
          className={`btn-secondary ${filter === 'core' ? 'active' : ''}`}
          onClick={() => setFilter('core')}
        >
          منبع اصلی فارسی ({coreCount})
        </button>
        <button
          type="button"
          className={`btn-secondary ${filter === 'advanced' ? 'active' : ''}`}
          onClick={() => setFilter('advanced')}
        >
          سطح پیشرفته · بوندی و مورتی ({advCount})
        </button>
      </div>
      {visible.map((ex) => (
        <ExerciseCard
          key={ex.id}
          exercise={ex}
          solved={solvedExercises.includes(ex.id)}
          onToggleSolved={onToggleSolved}
        />
      ))}
    </div>
  );
}

/* ==========================================================
   Main 15-Page Renderer (Pages 0..14)
   ========================================================== */
export function BookPageContent(props: BookPageProps) {
  const { pageId, onNavigate, onJumpToProof, visitedPages, solvedExercises, onToggleSolved } = props;
  const meta = BOOK_PAGES[pageId] ?? BOOK_PAGES[0];

  const renderBody = () => {
    switch (pageId) {
      case 0:
        return (
          <div className="prose">
            <div className="callout callout-tip">
              <div className="callout-title">
                <Sparkles size={17} color="var(--teal)" />
                چطور با این کتابِ سه‌بعدی درس بخونی تا میان‌ترم رو ۲۰ بشی؟
              </div>
              <ul>
                <li>هر شکلِ کتاب در حالت عادی یک دیاگرامِ کاغذی تمیز و سریع است؛ هر وقت رویش کلیک یا لمس کنی، مثل <strong>کتاب قصه‌های Pop-Up</strong> روی صفحه‌ی باز کتاب بلند می‌شود و سه‌بعدی می‌گردد (ابتدا ساکن است و هر وقت بخواهی با دکمه‌ی «پخش انیمیشن» حرکت می‌کند؛ حتی حین انیمیشن هم می‌توانی دوربین و خودِ رئوس را جابه‌جا کنی!).</li>
                <li>تمام <strong>۱۶ برهان مهم</strong> جزوه‌های استاد و کتاب منبع فارسی با تئاتر سه‌بعدی گام‌به‌گام، دکمه‌ی <strong>«چرا این خط درسته؟»</strong>، تمرین <strong>«خودم اثباتش کنم!»</strong> و <strong>الگوی برگه‌ی امتحان</strong> آمده‌اند؛ و تمرین‌های سطح پیشرفته‌ی <strong>بوندی و مورتی</strong> جداگانه برچسب خورده‌اند.</li>
                <li>مباحث حذفی امتحان (گراف‌های همیلتونی، افلاطونی، میانی و فاصله-متعادل) کاملاً کنار گذاشته شده‌اند.</li>
              </ul>
            </div>

            <GraphFigureCard spec={PETERSEN_GRAPH} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.8rem', marginTop: '1rem' }}>
              <button type="button" className="exercise-card" style={{ textAlign: 'right', margin: 0 }} onClick={() => onNavigate(1)}>
                <div className="badge badge-lapis" style={{ marginBottom: '0.4rem' }}>فصل اول · صفحات ۱ تا ۷</div>
                <div className="figure-title">تعاریف بنیادی و نمادگذاری‌ها</div>
                <p style={{ margin: '0.3rem 0 0', fontSize: '0.86rem' }}>مفاهیم پایه، درجه و لم دست‌دادن، یک‌ریختی، ماتریس‌ها، گذر و مسیر، دوبخشی + تمرین‌ها</p>
              </button>

              <button type="button" className="exercise-card" style={{ textAlign: 'right', margin: 0 }} onClick={() => onNavigate(8)}>
                <div className="badge badge-teal" style={{ marginBottom: '0.4rem' }}>فصل دوم · صفحات ۸ تا ۱۳</div>
                <div className="figure-title">درخت‌ها و همبندی</div>
                <p style={{ margin: '0.3rem 0 0', fontSize: '0.86rem' }}>درخت و جنگل، یال و رأس برشی، حذف و انقباض، کد پرفر و کیلی، <MathTex tex="T(n,k)" />، کیرشهف و ویتنی</p>
              </button>

              <button type="button" className="exercise-card" style={{ textAlign: 'right', margin: 0 }} onClick={() => onNavigate(LAST_PAGE)}>
                <div className="badge badge-gold" style={{ marginBottom: '0.4rem' }}>صفحه‌ی {toPersianDigits(LAST_PAGE)} · ویژه شب امتحان</div>
                <div className="figure-title">تقلب‌نامه، فلش‌کارت و آزمونک ۲۰</div>
                <p style={{ margin: '0.3rem 0 0', fontSize: '0.86rem' }}>مرور سریع همه‌ی فرمول‌ها، تله‌های امتحانی و آزمون شبیه‌ساز ({visitedPages.length}/{toPersianDigits(PAGE_COUNT)} صفحه دیده شده)</p>
              </button>
            </div>

            <div style={{ marginTop: '1.25rem' }}>
              <TheoremDependencyMap onJumpToProof={onJumpToProof} />
            </div>
          </div>
        );

      case 1:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">تعریف رسمی گراف (جزوه‌ی ۱ · کتاب ص ۱۴)</div>
              <p>
                یک گراف <MathTex tex="G" /> سه‌تایی مرتب <MathTex tex="(V(G), E(G), \psi_G)" /> است که شامل مجموعه‌ی ناتهی رئوس <MathTex tex="V(G)" />، مجموعه‌ی مجزای یال‌ها <MathTex tex="E(G)" /> و تابع وقوع <MathTex tex="\psi_G" /> است که به هر یال یک زوج نامرتب از رئوس (نه الزاماً متمایز) نسبت می‌دهد.
              </p>
            </div>
            <ul>
              <li><strong>طوقه (Loop):</strong> یالی با دو رأس انتهایی یکسان، مانند <MathTex tex="\psi_G(i) = vv" />.</li>
              <li><strong>یال پیوندی (Link):</strong> یالی با دو رأس انتهایی متمایز، مانند <MathTex tex="\psi_G(h) = vy" />.</li>
              <li><strong>یال‌های چندگانه (Multiple edges):</strong> یال‌های متمایز با زوج رئوس انتهایی یکسان (مثل <MathTex tex="e" /> و <MathTex tex="f" /> بین <MathTex tex="u" /> و <MathTex tex="v" />).</li>
              <li><strong>دو یال مجاور (Adjacent edges):</strong> دو یالی که دست‌کم یک رأس مشترک داشته باشند (مثلاً <MathTex tex="e" /> و <MathTex tex="h" /> که در رأس <MathTex tex="v" /> مشترکند).</li>
              <li><strong>گراف ساده (Simple graph):</strong> گرافی بدون طوقه و بدون یال چندگانه.</li>
              <li><strong>گراف ساده‌ی زیرین / متناظر (<MathTex tex="\underline{G}" />):</strong> با حذف تمام طوقه‌ها و نگه داشتن فقط یک یال بین هر جفت رأسِ متصل در <MathTex tex="G" /> به دست می‌آید (کتاب ص ۱۹).</li>
              <li><strong>ابرگراف (Supergraph):</strong> اگر <MathTex tex="H \subseteq G" /> باشد، می‌گوییم <MathTex tex="G" /> یک ابرگراف برای <MathTex tex="H" /> است (جزوه‌ی ۱).</li>
              <li><strong>مجاورت و همسایگی:</strong> دو رأس <MathTex tex="u, v" /> مجاورند اگر یالی بینشان باشد. مجموعه‌ی همسایه‌های <MathTex tex="u" /> را با <MathTex tex="N(u)" /> نشان می‌دهیم. تعداد رئوس <MathTex tex="|V(G)|" /> <strong>مرتبه</strong> و تعداد یال‌ها <MathTex tex="|E(G)|" /> <strong>اندازه</strong> گراف است.</li>
            </ul>

            <GraphFigureCard spec={LECTURE01_MULTIGRAPH} />
          </div>
        );

      case 2:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">درجه‌ی رأس، زوج/فرد، گراف منظم و دنباله‌ی درجات</div>
              <p>
                درجه‌ی رأس <MathTex tex="v" /> یعنی <MathTex tex="\deg_G(v)" /> برابر تعداد سرِ یال‌های واقع بر <MathTex tex="v" /> است؛ <strong>هر طوقه روی <MathTex tex="v" /> دو بار (۲ واحد) شمرده می‌شود</strong>. کمترین درجه را با <MathTex tex="\delta(G)" /> و بیشترین درجه را با <MathTex tex="\Delta(G)" /> نشان می‌دهیم. اگر <MathTex tex="\delta(G)=\Delta(G)=k" /> باشد، گراف را <strong><MathTex tex="k" />-منظم</strong> و اگر <MathTex tex="k=3" /> باشد <strong>مکعبی (کوبیک)</strong> می‌نامیم. رأس با درجه‌ی زوج را <strong>رأس زوج</strong>، درجه‌ی فرد را <strong>رأس فرد</strong> و درجه‌ی ۰ را <strong>رأس ایزوله</strong> می‌گوییم.
              </p>
            </div>

            <GraphFigureCard spec={LEC01_FIG2_DEGREE} />
            <Suspense fallback={<LabFallback />}>
              <HandshakingLab />
            </Suspense>
            <ProofTheater proof={PROOFS.handshaking} />
            <ProofTheater proof={PROOFS.evenOddVertices} />

            <h2 className="sec-h2"><Layers size={18} /> دنباله‌ی گرافی و الگوریتم هاول-حکیمی</h2>
            <p>
              دنباله‌ی غیرنزولی یا غیرصعودی <MathTex tex="d=(d_1,\dots,d_n)" /> را <strong>دنباله‌ی گرافی</strong> می‌نامیم اگر یک گراف ساده وجود داشته باشد که درجات رئوسش دقیقاً همین دنباله باشد. با الگوریتم بازگشتی زیر بدون حدس و خطا می‌توان گرافی بودن را سنجید:
            </p>
            <Suspense fallback={<LabFallback />}>
              <HavelHakimiLab />
            </Suspense>
            <ProofTheater proof={PROOFS.havelHakimi} />
          </div>
        );

      case 3:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">فرق واقعی همسانی (<MathTex tex="G = H" />) و یک‌ریختی (<MathTex tex="G \cong H" />) به زبان ساده</div>
              <p>
                تصور کنید یک شبکه‌ی دوستی بین ۵ نفر داریم:
              </p>
              <ul>
                <li><strong>همسانی (<MathTex tex="G = H" />):</strong> هم <strong>اسم رئوس</strong> و <strong>اسم یال‌ها</strong> دقیقاً یکی است و هم <strong>دقیقاً همان اسم‌ها</strong> به هم وصل‌اند (مثلاً در هر دو <MathTex tex="u" /> به <MathTex tex="v" /> وصل باشد). حتی اگر جای رسم رئوس را روی کاغذ جابه‌جا کنید، تا وقتی همان برچسب‌ها به همان برچسب‌ها وصل‌اند، گراف هنوز <em>مساوی</em> است!</li>
                <li><strong>یک‌ریختی (<MathTex tex="G \cong H" />):</strong> شکل کلی اتصال‌ها (ساختار پاپیون، ستاره یا درخت) یکی است، حتی اگر نام رئوس عوض شده باشد یا جای دو رأسِ متناظر جابه‌جا شود. کافی است یک <strong>نگاشت دوسویی (یک‌به‌یک و پوشا)</strong> <MathTex tex="f: V(G) \to V(H)" /> پیدا کنیم که مجاورت را حفظ کند: <MathTex tex="uv \in E(G) \iff f(u)f(v) \in E(H)" />.</li>
              </ul>
            </div>

            <CompareChallenge challenge={COMPARE_CHALLENGES.isoVsEq} />

            <div className="callout callout-tip">
              <div className="callout-title">تشریح مثال شکل ۱-۳ کتاب (پاپیونِ <MathTex tex="G" /> و <MathTex tex="H" />): چرا <MathTex tex="G \neq H" /> ولی <MathTex tex="G \cong H" />؟</div>
              <p>
                در گراف <MathTex tex="G" /> رأس مرکزی پاپیون <MathTex tex="w" /> است (دارای درجه‌ی ۴ و مثلث چپ <MathTex tex="zuw" /> و مثلث راست <MathTex tex="wvx" />)؛ پس در <MathTex tex="G" /> رئوس <MathTex tex="u" /> و <MathTex tex="w" /> مجاورند. اما در گراف <MathTex tex="H" /> جای برچسب‌های <MathTex tex="w" /> و <MathTex tex="x" /> عوض شده و رأس <MathTex tex="x" /> در مرکز پاپیون نشسته است:
              </p>
              <ul style={{ marginBottom: 0 }}>
                <li>چون در <MathTex tex="G" /> یال <MathTex tex="uw" /> وجود دارد ولی در <MathTex tex="H" /> نیست، پس <MathTex tex="G \neq H" /> (همسان نیستند).</li>
                <li>اما با نگاشت دوسویی <MathTex tex="f(u)=u, f(v)=v, f(z)=z, f(w)=x, f(x)=w" />، هر ۶ یالِ پاپیون دقیقاً به یال‌های متناظر تصویر می‌شوند؛ پس <MathTex tex="G \cong H" /> (یک‌ریخت‌اند).</li>
              </ul>
            </div>

            <div className="callout callout-theorem">
              <div className="callout-title">۵ ابزار کارآگاهی برای اثبات یا ردِ یک‌ریختی در امتحان</div>
              <ol style={{ margin: 0, paddingInlineStart: '1.25rem' }}>
                <li><strong>مرتبه و اندازه:</strong> حتماً باید <MathTex tex="|V(G)| = |V(H)|" /> و <MathTex tex="|E(G)| = |E(H)|" /> باشد.</li>
                <li><strong>دنباله‌ی درجات مرتب‌شده:</strong> تعداد رئوس از هر درجه باید در دو گراف برابر باشد (شرط لازم، اما <em>نه کافی</em>!).</li>
                <li><strong>انفصال و همبندی:</strong> تعداد مؤلفه‌های همبندی و اندازه‌شان باید برابر باشد.</li>
                <li><strong>زیرگراف‌های ویژه و طول دورها:</strong> وجود مثلث (<MathTex tex="C_3" />)، چهارضلعی (<MathTex tex="C_4" />)، یا طول کوتاه‌ترین/بلندترین دور باید حفظ شود.</li>
                <li><strong>کلاسِ مجاورت رئوس متناظر:</strong> اگر رأس <MathTex tex="u" /> درجه‌ی ۳ داشته باشد، درجاتِ همسایه‌های <MathTex tex="f(u)" /> هم باید دقیقاً همان چندمجموعه‌ی درجات همسایه‌های <MathTex tex="u" /> باشد.</li>
              </ol>
            </div>

            <IsomorphismMatcherPuzzle graphG={ISO_G} graphH={ISO_H} />

            <h3 style={{ marginTop: '1.1rem', marginBottom: '0.5rem' }}>مثال نقض طلایی (تمرین ۲ فصل ۱ کتاب): دنباله‌ی درجات برابر اما غیر یک‌ریخت!</h3>
            <p>
              در دو گراف ۶ رأسیِ زیر، هر دو گراف دارای ۶ رأس، ۵ یال و دنباله‌ی درجات یکسانِ <MathTex tex="(3,2,2,1,1,1)" /> هستند؛ اما در گراف راست، رأسِ درجه‌ی ۳ تنها یک همسایه‌ی درجه‌ی ۱ دارد و در گراف چپ دو همسایه‌ی درجه‌ی ۱ دارد (یا کوتاه‌تر: طول بلندترین مسیر فرق دارد). پس <MathTex tex="G_1 \not\cong G_2" />!
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0.85rem' }}>
              <GraphFigureCard spec={CH1_EX2_NONISO_LEFT} />
              <GraphFigureCard spec={CH1_EX2_NONISO_RIGHT} />
            </div>

            <h2 className="sec-h2"><Layers size={18} /> ماتریس مجاورت <MathTex tex="A(G)" /> و ماتریس وقوع <MathTex tex="M(G)" /></h2>
            <p>
              ماتریس مجاورت <MathTex tex="n \times n" /> تعداد یال‌های بین <MathTex tex="v_i" /> و <MathTex tex="v_j" /> را نگه می‌دارد (روی قطر، <strong>هر طوقه عدد ۲ می‌گذارد</strong>). ماتریس وقوع <MathTex tex="n \times m" /> در درایه‌ی <MathTex tex="(i,j)" /> تعداد وقوعِ <MathTex tex="e_j" /> بر <MathTex tex="v_i" /> را می‌گذارد (۰، ۱ یا برای طوقه ۲).
            </p>
            <GraphFigureCard spec={MATRIX_GRAPH_H} />
            <InteractiveMatrixExplorer />
          </div>
        );

      case 4:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">انواع زیرگراف‌ها و خوشه (کتاب ص ۲۰-۲۱)</div>
              <ul>
                <li><strong>زیرگراف (<MathTex tex="H \subseteq G" />):</strong> <MathTex tex="V(H)\subseteq V(G)" />، <MathTex tex="E(H)\subseteq E(G)" /> و محدودیت <MathTex tex="\psi_G" />. اگر <MathTex tex="H\neq G" /> باشد <strong>زیرگراف سره</strong> است.</li>
                <li><strong>زیرگراف فراگیر (Spanning):</strong> زیرگرافی با شرط <MathTex tex="V(H) = V(G)" />.</li>
                <li><strong>القایی رأسی <MathTex tex="G[V']" />:</strong> رئوس <MathTex tex="V'" /> به همراه <em>تمام یال‌های <MathTex tex="G" /></em> که هر دو سرشان در <MathTex tex="V'" /> است. همچنین <MathTex tex="G - V' = G[V \setminus V']" />.</li>
                <li><strong>القایی یالی <MathTex tex="G[E']" />:</strong> یال‌های <MathTex tex="E'" /> به همراه فقط رئوسِ انتهایی این یال‌ها.</li>
                <li><strong>خوشه (Clique):</strong> زیرگرافی که بین هر دو رأسش دقیقاً یک یال باشد (زیرگراف کامل)؛ اندازه‌ی بزرگ‌ترین خوشه، عدد خوشه است.</li>
              </ul>
            </div>

            <GraphFigureCard spec={SUBGRAPH_FIG_1_6} />
            <CompareChallenge challenge={COMPARE_CHALLENGES.subgraphTypes} />
          </div>
        );

      case 5:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">گشت، گذرگاه، مسیر و دور (کتاب ص ۲۲-۲۴ و جزوه‌ی ۲)</div>
              <ul>
                <li><strong>گشت (Walk):</strong> دنباله‌ی یکی‌درمیان <MathTex tex="v_0 e_1 v_1 \dots e_k v_k" /> با طول <MathTex tex="k" /> (تکرار رأس و یال آزاد است). <strong>معکوس گشت</strong> <MathTex tex="W^{-1} = v_k e_k \dots v_0" /> و <strong>الحاق دو گشت</strong> <MathTex tex="W_1 W_2" /> اگر انتهای اولی برابر ابتدای دومی باشد مجاز است.</li>
                <li><strong>گذرگاه (Trail):</strong> گشتی که همه‌ی یال‌های آن متمایزند (رأس می‌تواند تکرار شود).</li>
                <li><strong>مسیر (Path):</strong> گشتی که همه‌ی یال‌ها و همه‌ی رئوس آن متمایزند (طول <MathTex tex="k" /> یعنی <MathTex tex="k" /> یال و <MathTex tex="k+1" /> رأس).</li>
                <li><strong>دور (Cycle):</strong> مسیر بسته‌ای که فقط رأس ابتدا و انتها یکی باشند (<MathTex tex="k \ge 1" />؛ دور طول ۳ مثلث، طول ۱ طوقه و طول ۲ یال موازی است).</li>
                <li><strong>فاصله، خروج از مرکز، شعاع، قطر و مرکز:</strong> <MathTex tex="d_G(u,v)" /> طول کوتاه‌ترین <MathTex tex="(u,v)" />-مسیر (روی گراف همبند یک <strong>متریک</strong> است)، <MathTex tex="\varepsilon_G(u)=\max_v d(u,v)" />، <MathTex tex="\text{rad}=\min \varepsilon" />، <MathTex tex="\text{diam}=\max \varepsilon" /> و <strong>مرکز گراف</strong> مجموعه‌ی رئوسی است که خروج از مرکزشان برابر <MathTex tex="\text{rad}(G)" /> باشد.</li>
              </ul>
            </div>

            <GraphFigureCard spec={WALK_TRAIL_PATH_FIG} />
            <CompareChallenge challenge={COMPARE_CHALLENGES.walkTrailPath} />

            <GraphFigureCard spec={LEC02_FIG3_DISCONNECTED} />

            <GraphFigureCard spec={DISTANCE_FIG_1_8} />
            <div className="callout callout-tip">
              <div className="callout-title">نتیجه‌ی دقیق شکل ۱-۸ کتاب (<MathTex tex="\text{rad}=2" /> و <MathTex tex="\text{diam}=4" />)</div>
              <p style={{ margin: 0 }}>
                با وجود یال <MathTex tex="v_6 v_8" /> در شکل ۱-۸ کتاب (و چهارضلعی <MathTex tex="v_6 v_7 v_9 v_8" />)، خروج از مرکز رئوس میانی <MathTex tex="v_5, v_6" /> برابر <MathTex tex="2" /> است و بیشترین فاصله میان <MathTex tex="v_1" /> تا <MathTex tex="v_8" /> برابر <MathTex tex="4" /> می‌شود؛ بنابراین <MathTex tex="\text{rad}(G)=2" />، <MathTex tex="\text{diam}(G)=4" /> و رئوس <MathTex tex="v_5" /> و <MathTex tex="v_6" /> <strong>مرکز گراف</strong> هستند. همچنین تفاوت <strong>بیشینه‌تر (Maximal)</strong> و <strong>بیشینه (Maximum)</strong> مهم است: هر مسیر بیشینه الزاماً بیشینه‌تر هست ولی برعکسش همواره درست نیست!
              </p>
            </div>

            <ProofTheater proof={PROOFS.minDegreePathCycle} />
          </div>
        );

      case 6:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">خانواده‌های خاص و مکمل گراف‌ها (جزوه‌ی ۴)</div>
              <ul style={{ marginBottom: 0 }}>
                <li><strong>بدیهی <MathTex tex="K_1" />، کامل <MathTex tex="K_n" /> و تهی <MathTex tex="K_n^c" />:</strong> در <MathTex tex="K_n" /> هر دو رأس متمایز مجاورند (<MathTex tex="\binom{n}{2}" /> یال) و مکمل آن یعنی <MathTex tex="K_n^c" /> گرافی با <MathTex tex="n" /> رأس و ۰ یال است.</li>
                <li><strong>مکمل <MathTex tex="G^c" />:</strong> همان رئوس <MathTex tex="V(G)" /> را دارد ولی دو رأس در <MathTex tex="G^c" /> مجاورند <MathTex tex="\iff" /> در <MathTex tex="G" /> مجاور نباشند (درجه‌ها: <MathTex tex="\deg_{G^c}(v) = n - 1 - \deg_G(v)" />).</li>
                <li><strong><MathTex tex="r" />-منتظم، چرخ <MathTex tex="W_n" />، مسیر <MathTex tex="P_k" /> و دور <MathTex tex="C_k" />:</strong> همه رئوس درجه‌ی <MathTex tex="r" /> دارند (<MathTex tex="r|V|=2|E|" />). چرخ <MathTex tex="W_n" /> از الحاق یک رأس مرکزی به همه‌ی رئوس <MathTex tex="C_{n-1}" /> ساخته می‌شود (در جزوه‌ی ۴ برخی منابع آن را <MathTex tex="C_n + K_1" /> می‌نامند).</li>
                <li><strong>دوبخشی و دوبخشی کامل <MathTex tex="K_{m,n}" /> و ابرمکعب <MathTex tex="Q_k" />:</strong> در <MathTex tex="Q_k" /> رئوس رشته‌های <MathTex tex="k" />-بیتی‌اند، تعداد رئوس <MathTex tex="2^k" /> و اندازه <MathTex tex="k \cdot 2^{k-1}" /> است.</li>
              </ul>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.85rem' }}>
              <GraphFigureCard spec={GRAPH_K5} compact />
              <GraphFigureCard spec={GRAPH_Q3} compact />
              <GraphFigureCard spec={GRAPH_K33} compact />
              <GraphFigureCard spec={GRAPH_W4} compact />
            </div>

            <GraphFigureCard spec={LEC04_FIG2_Q1_Q2_Q3} />
            <GraphFigureCard spec={COMPLEMENT_C5} />
            <GraphFigureCard spec={PETERSEN_GRAPH} />
            <ProofTheater proof={PROOFS.complementDiam} />
            <BipartiteColoringPuzzle bipartiteGraph={GRAPH_Q3} nonBipartiteGraph={GRAPH_C5} />
            <ProofTheater proof={PROOFS.bipartiteOddCycle} />
            <ProofTheater proof={PROOFS.regularBipartite} />

            <div className="callout callout-note">
              <div className="callout-title">مرور خیلی کوتاه اعمال گراف‌ها (بخش ۱-۷ کتاب)</div>
              <p style={{ margin: 0 }}>
                فقط برای آشنایی با نمادها: اجتماع <MathTex tex="G\cup H" />، اشتراک <MathTex tex="G\cap H" />، پیوند <MathTex tex="G+H" /> (اتصال همه‌ی رئوس <MathTex tex="G" /> به همه‌ی رئوس <MathTex tex="H" />)، و ضرب دکارتی <MathTex tex="G \square H" /> (مثلاً ابرمکعب <MathTex tex="Q_n = Q_{n-1} \square K_2" />).
              </p>
            </div>
          </div>
        );

      case 7:
        return (
          <div className="prose">
            <ExerciseBankPanel
              exercises={CH1_EXERCISES}
              solvedExercises={solvedExercises}
              onToggleSolved={onToggleSolved}
            />
          </div>
        );

      case 8:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">تعریف درخت، جنگل و کرم ابریشم (Caterpillar) (جزوه‌ی ۶ · کتاب ص ۴۷-۴۹)</div>
              <ul style={{ marginBottom: 0 }}>
                <li><strong>درخت (Tree):</strong> گراف همبندِ بدون دور؛ و <strong>جنگل (Forest):</strong> گراف فاقد دور (نه لزوماً همبند). پس برای جنگل با <MathTex tex="\omega" /> مؤلفه داریم <MathTex tex="|E(F)| = |V(F)| - \omega" />.</li>
                <li><strong>درخت کرم ابریشم (Caterpillar):</strong> درختی که با حذف همه‌ی برگ‌هایش، گراف باقی‌مانده یک <strong>مسیر</strong> (ستون فقرات) باشد.</li>
              </ul>
            </div>

            <ProofTheater proof={PROOFS.treeUniquePath} />
            <ProofTheater proof={PROOFS.treeEdgesCount} />
            <ProofTheater proof={PROOFS.twoLeavesInTree} />
          </div>
        );

      case 9:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">یال برشی، رأس برشی و درخت فراگیر (قضایای ۲-۲-۵ تا ۲-۲-۹ کتاب)</div>
              <ul>
                <li><strong>یال برشی (Cut-edge / Bridge):</strong> یالی که با حذف آن <MathTex tex="\omega(G-e) > \omega(G)" /> شود.</li>
                <li><strong>رأس برشی (Cut-vertex):</strong> رأسی که با حذف آن <MathTex tex="\omega(G-v) > \omega(G)" /> شود (قضیه‌ی ۲-۲-۶: اگر <MathTex tex="v" /> در گراف همبند رأس برشی باشد، در <MathTex tex="G-v" /> حداقل دو مؤلفه‌ی همبند داریم و برعکس).</li>
                <li><strong>درخت فراگیر (Spanning tree):</strong> زیرگراف فراگیری از <MathTex tex="G" /> که درخت باشد. هر گراف همبند حداقل یک درخت فراگیر دارد (<MathTex tex="|E(G)| \ge |V(G)| - 1" />)؛ به عبارت دقیق‌تر <strong>قضیه‌ی ۲-۲-۷</strong>: <MathTex tex="G" /> همبند است اگر و تنها اگر درخت فراگیر داشته باشد، و <strong>قضیه‌ی ۲-۲-۹</strong>: در گراف همبندِ بدون دور، با افزودن هر یال جدید دقیقاً یک دور پدید می‌آید.</li>
              </ul>
            </div>

            <CompareChallenge challenge={COMPARE_CHALLENGES.cutEdgeVsVertex} />
            <CutHunterPuzzle spec={FIG_2_3_CUTS} />
            <ProofTheater proof={PROOFS.cutEdgeCycleChar} />
            <SpanningTreeBuilderPuzzle spec={SPANNING_PUZZLE_GRAPH} />
            <ProofTheater proof={PROOFS.cutVertexNonCut} />
          </div>
        );

      case 10:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">حذف یال (<MathTex tex="G - e" />) و انقباض یال (<MathTex tex="G \cdot e" />) — جزوه‌ی ۷</div>
              <p style={{ margin: 0 }}>
                گرافِ با رئوس برچسب‌گذاری‌شده‌ی <MathTex tex="1, 2, \dots, n" /> را <strong>نشان‌دار</strong> و تعداد درختان فراگیر آن را با <MathTex tex="\tau(G)" /> نشان می‌دهیم (مثلاً در <MathTex tex="K_3" /> داریم <MathTex tex="\tau(K_3) = 3" /> چون از هر ۳ یال یکی را حذف می‌کنیم). در <MathTex tex="G \cdot e" /> دو سر یال <MathTex tex="e=uv" /> بر هم منطبق و یال <MathTex tex="e" /> حذف می‌شود، اما <strong>تمام یال‌های چندگانه‌ی ایجادشده حفظ می‌شوند</strong>!
              </p>
            </div>

            <GraphFigureCard spec={LEC07_FIG3_DEL_CON} />
            <Suspense fallback={<LabFallback />}>
              <DeletionContractionLab />
            </Suspense>
            <ProofTheater proof={PROOFS.deletionContraction} />
          </div>
        );

      case 11:
        return (
          <div className="prose">
            <div className="callout callout-thm">
              <div className="callout-title">سه ابزار طلایی شمارش درختان در میان‌ترم</div>
              <ol style={{ margin: 0 }}>
                <li><strong>قضیه‌ی کیلی:</strong> <MathTex tex="\tau(K_n) = n^{n-2}" /> (از طریق کد پرفر).</li>
                <li><strong>قضیه‌ی درجه‌ی مشخص:</strong> <MathTex tex="T(n,k)=\binom{n-2}{k-1}(n-1)^{n-k-1}" /> (برای <MathTex tex="n=4, k=1" /> دقیقاً <MathTex tex="T(4,1)=\binom{2}{0}3^2 = 9" /> درخت از مجموع <MathTex tex="16" /> درخت نشان‌دارِ <MathTex tex="4" />-رأسی!).</li>
                <li><strong>قضیه‌ی ماتریس درخت کیرشهف (۱۹۴۷):</strong> <MathTex tex="\tau(G) = (-1)^{s+t}\det(Q^*)" /> برای گراف بدون طوقه.</li>
              </ol>
            </div>

            <div className="callout callout-tip">
              <div className="callout-title">پاسخ دو «چرا؟» کلیدی جزوه‌ی ۸ در اثبات کد پرفر و کیلی</div>
              <ol style={{ margin: 0 }}>
                <li><strong>چرا برای هر درخت <MathTex tex="T" /> دنباله‌ی <MathTex tex="(a_1, \dots, a_{n-2})" /> یکتاست؟</strong> چون در هر گام از الگوریتم، کوچک‌ترین برگ در درختِ باقی‌مانده منحصربه‌فرد است و پس از حذف آن و همسایه‌اش هیچ انتخابِ اختیاری وجود ندارد (دنباله‌ی برگ‌های حذف‌شده کاملاً جبری است).</li>
                <li><strong>چرا در رمزگشایی دقیقاً یک درخت فراگیر از <MathTex tex="K_n" /> ساخته می‌شود؟</strong> چون هر عددی که در دنباله‌ی پرفر نیاید دقیقاً یک بار به عنوان کمترین عضو غایب به یک یال وصل می‌شود و باقی‌مانده همیشه درجه‌ی ۱ در مرحله‌ی آخر دارد؛ مجموعاً <MathTex tex="(n-2)+1 = n-1" /> یالِ متصل بین <MathTex tex="n" /> رأس و بدون هیچ دوری تولید می‌شود (یعنی یک درختِ یکتا که خودِ الگوریتم رفت دقیقا همان کد را از آن می‌سازد!).</li>
              </ol>
            </div>

            <Suspense fallback={<LabFallback />}>
              <PruferCayleyLab />
            </Suspense>
            <ProofTheater proof={PROOFS.cayleyPrufer} />
            <Suspense fallback={<LabFallback />}>
              <DegreeCountKirchhoffLab />
            </Suspense>
            <ProofTheater proof={PROOFS.specifiedDegreeTnk} />
          </div>
        );

      case 12:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">همبندی رأسی <MathTex tex="\kappa(G)" />، همبندی یالی <MathTex tex="\kappa'(G)" /> و برش‌ها (جزوه‌ی همبندی)</div>
              <ul>
                <li><strong>برش رأسی (Vertex Cut):</strong> زیرمجموعه‌ی <MathTex tex="S \subseteq V" /> که <MathTex tex="G - S" /> ناهمبند باشد؛ <MathTex tex="S" /> را <strong><MathTex tex="xy" />-برش</strong> گوییم اگر <MathTex tex="x, y" /> در دو مؤلفه‌ی متفاوتِ <MathTex tex="G-S" /> بیفتند. کمترین اندازه‌ی برش رأسی (یا <MathTex tex="n-1" /> برای <MathTex tex="K_n" />) برابر <MathTex tex="\kappa(G)" /> است.</li>
                <li><strong>معیارهای سریع <MathTex tex="\kappa" />:</strong> <MathTex tex="\kappa(G) = 0 \iff G \cong K_1" /> یا ناهمبند است؛ <MathTex tex="\kappa(G) = 1 \iff G \cong K_2" /> یا همبند و دارای رأس برشی است؛ <MathTex tex="G" /> <strong><MathTex tex="k" />-همبند</strong> است (<MathTex tex="\kappa \ge k" />) <MathTex tex="\iff n \ge k+1" /> و برای هر <MathTex tex="S" /> با <MathTex tex="|S| \le k-1" /> گراف <MathTex tex="G-S" /> همبند بماند.</li>
                <li><strong>برش یالی و <MathTex tex="\kappa'(G)" />:</strong> کمترین تعداد یال‌ها که حذفشان <MathTex tex="G" /> را ناهمبند کند (<MathTex tex="\kappa'(K_1) = 0" /> و در گراف ساده <MathTex tex="0 \le \kappa'(G) \le \delta(G) \le n-1" />). گراف <MathTex tex="1" />-همبند یالی <MathTex tex="\iff" /> همبند؛ گراف <MathTex tex="2" />-همبند یالی <MathTex tex="\iff" /> همبند بدون یال برشی (بدون پل).</li>
                <li><strong>همبندی موضعی و کران بالای ۲-۴-۳:</strong> <MathTex tex="p(x,y)" /> بیشترین تعداد <MathTex tex="(x,y)" />-مسیرهای مجزای داخلی است، <MathTex tex="\kappa(G)=\min_{u\neq v} p(u,v)" /> و برای <MathTex tex="m \ge n-1" /> داریم <MathTex tex="\kappa(G) \le \lfloor 2m/n \rfloor" />.</li>
              </ul>
            </div>

            <ConnectivityG1ToG4Explorer />

            <div className="callout callout-note">
              <div className="callout-title">تکمله‌ی کتاب ص ۶۲–۶۶: مثال ۲-۴-۱ (<MathTex tex="\kappa'(K_n)=n-1" />)، قضیه‌ی ۲-۴-۳ و کاربرد سازمان‌ها</div>
              <ul style={{ marginBottom: 0 }}>
                <li><strong>همبندی موضعی (شکل ۲-۱۴ کتاب):</strong> در گراف <MathTex tex="K_n" /> بین هر دو رأسِ <MathTex tex="x,y" />، یک مسیر مستقیم طول ۱ و <MathTex tex="n-2" /> مسیر طول ۲ داریم؛ پس <MathTex tex="p(x,y)=n-1" /> و <MathTex tex="\kappa(K_n)=n-1" />.</li>
                <li><strong>اثبات <MathTex tex="\kappa'(K_n)=n-1" /> (مثال ۲-۴-۱):</strong> واضح است <MathTex tex="\kappa'(K_n) \le n-1" />. اگر برش یالی مینیمم <MathTex tex="E'" /> گراف را به <MathTex tex="G_1" /> (<MathTex tex="k" /> رأس) و <MathTex tex="G_2" /> (<MathTex tex="n-k" /> رأس) بشکند، همه‌ی <MathTex tex="k(n-k)" /> یالِ بینشان در <MathTex tex="E'" /> هستند؛ چون <MathTex tex="k, n-k \ge 1" /> داریم <MathTex tex="k(n-k) - (n-1) = (k-1)(n-k-1) \ge 0" /> پس <MathTex tex="\kappa'(K_n)=n-1" />!</li>
                <li><strong>قضیه‌ی ۲-۴-۳ (<MathTex tex="\kappa(G) \le \lfloor 2m/n \rfloor" />):</strong> از لم دست‌دادن <MathTex tex="\delta \le \frac{2m}{n}" />؛ پس با عددصحیح‌بودن <MathTex tex="\delta" /> و نامساوی ویتنی داریم <MathTex tex="\kappa \le \delta \le \lfloor 2m/n \rfloor" />.</li>
                <li><strong>کاربرد دو ساختمان (ص ۶۵–۶۶):</strong> اگر بخش‌های یک سازمان در دو ساختمان طوری قرار گیرند که تردد بین‌ساختمانی کمینه شود، این مینیمم دقیقاً <strong>همبندی یالی <MathTex tex="\kappa'(G)" /></strong> است.</li>
                <li><strong>مقایسه‌ی اثبات ویتنی:</strong> در جزوه‌ی تکمیلی استاد از <em>استقراء روی <MathTex tex="\kappa'=k" /></em> و افزودن یک سرِ یالِ <MathTex tex="e" /> به <MathTex tex="S" /> استفاده می‌شود؛ در کتاب (ص ۶۵) همین ایده مستقیماً با برش یالی <MathTex tex="E'" /> و ساخت <MathTex tex="U" /> ثابت شده است.</li>
              </ul>
            </div>

            <Suspense fallback={<LabFallback />}>
              <ConnectivityWhitneyLab />
            </Suspense>
            <CompareChallenge challenge={COMPARE_CHALLENGES.kappaVsKappaPrime} />
            <ProofTheater proof={PROOFS.whitneyInequality} />
          </div>
        );

      case 13:
        return (
          <div className="prose">
            <div className="callout callout-tip">
              <div className="callout-title">بانک تمرین‌های فصل ۲ (کتاب ص ۶۶-۶۷ + جزوه‌های ۶ تا ۹ + بوندی و مورتی)</div>
              <p style={{ margin: 0 }}>
                شامل مسئله‌ی ریل‌کشی شهرهای A..J، شمارش <MathTex tex="T(10,2)" />، گراف تمرین ۴، تمرین‌های تحویلی شکل ۵ و ۶ جزوه‌ی ۹، مسائل همبندی و تمرین‌های سطح پیشرفته‌ی بوندی و مورتی.
              </p>
            </div>
            <ExerciseBankPanel
              exercises={CH2_EXERCISES}
              solvedExercises={solvedExercises}
              onToggleSolved={onToggleSolved}
            />
          </div>
        );

      case LAST_PAGE:
      default:
        return (
          <ExamCramStudio
            onNavigate={onNavigate}
            onJumpToProof={onJumpToProof}
            masteredFlashcards={props.masteredFlashcards}
            onToggleMastered={props.onToggleMastered}
            flashcardSrs={props.flashcardSrs}
            onGradeFlashcard={props.onGradeFlashcard}
            onMarkSolved={props.onMarkSolved}
            onResetProgress={props.onResetProgress}
          />
        );
    }
  };

  return (
    <article className={`book-sheet ${pageId === LAST_PAGE ? 'book-sheet-cram' : ''}`} key={pageId} data-page={pageId}>
      <header className="page-header">
        <div className="page-kicker">
          {pageId === 0 ? <Compass size={14} /> : pageId === LAST_PAGE ? <Flame size={14} /> : <BookOpen size={14} />}
          <span>{meta.sectionCode}</span>
        </div>
        <h1 className="page-title">
          <RichMathText text={meta.fullTitle} />
        </h1>
        <p className="page-lead">
          {pageId === 0
            ? 'کتاب تعاملی سه‌بعدی Pop-Up · آمادگی کامل میان‌ترم (فصل ۱ و ۲ دانشگاه فردوسی)'
            : pageId === LAST_PAGE
            ? 'همه‌ی ابزارهای جمع‌بندی سریع برای کسب نمره‌ی ۲۰ میان‌ترم'
            : `صفحه‌ی ${pageId} از ${toPersianDigits(LAST_PAGE)} · هر شکل را برای دیدن مدل ۳بعدی Pop-Up لمس کنید`}
        </p>
      </header>
      {renderBody()}
    </article>
  );
}
