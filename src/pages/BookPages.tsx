import {
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  Compass,
  Flame,
  Layers,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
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
import { ConnectivityWhitneyLab } from '../components/labs/ConnectivityWhitneyLab';
import { DegreeCountKirchhoffLab } from '../components/labs/DegreeCountKirchhoffLab';
import { DeletionContractionLab } from '../components/labs/DeletionContractionLab';
import { HandshakingLab } from '../components/labs/HandshakingLab';
import { PruferCayleyLab } from '../components/labs/PruferCayleyLab';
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
  COMPLEMENT_C5,
  DISTANCE_FIG_1_8,
  FIG_2_3_CUTS,
  GRAPH_C5,
  GRAPH_K33,
  GRAPH_K5,
  GRAPH_Q3,
  GRAPH_W4,
  ISO_G,
  ISO_H,
  LECTURE01_MULTIGRAPH,
  MATRIX_GRAPH_H,
  PETERSEN_GRAPH,
  SPANNING_PUZZLE_GRAPH,
  SUBGRAPH_FIG_1_6,
  WALK_TRAIL_PATH_FIG,
} from '../data/graphs';
import { PROOFS } from '../data/proofs';
import { buildAdjacencyMatrix, buildIncidenceMatrix } from '../math/graphAlgorithms';

export interface BookPageProps {
  pageId: number;
  onNavigate: (pageId: number) => void;
  onJumpToProof: (pageId: number, proofId: string) => void;
  visitedPages: number[];
  solvedExercises: string[];
  onToggleSolved: (id: string) => void;
  masteredFlashcards: string[];
  onToggleMastered: (id: string) => void;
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
  onResetProgress,
}: {
  onNavigate: (id: number) => void;
  onJumpToProof: (pageId: number, proofId: string) => void;
  masteredFlashcards: string[];
  onToggleMastered: (id: string) => void;
  onResetProgress: () => void;
}) {
  const [tab, setTab] = useState<'cheat' | 'map' | 'flash' | 'traps' | 'quiz'>('cheat');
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
          نقشه‌ی قضیه‌ها (۱۵ برهان)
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
      </div>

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
                <li>هر شکلِ کتاب در حالت عادی یک دیاگرامِ کاغذی تمیز و سریع است؛ هر وقت رویش کلیک یا لمس کنی، مثل <strong>کتاب قصه‌های Pop-Up</strong> سه‌بعدی و متحرک می‌شود.</li>
                <li>تمام <strong>۱۵ برهان مهم</strong> جزوه‌های استاد و کتاب منبع با تئاتر سه‌بعدی گام‌به‌گام، دکمه‌ی <strong>«چرا این خط درسته؟»</strong>، تمرین <strong>«خودم اثباتش کنم!»</strong> و <strong>الگوی برگه‌ی امتحان</strong> آمده‌اند.</li>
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

              <button type="button" className="exercise-card" style={{ textAlign: 'right', margin: 0 }} onClick={() => onNavigate(14)}>
                <div className="badge badge-gold" style={{ marginBottom: '0.4rem' }}>صفحه‌ی ۱۴ · ویژه شب امتحان</div>
                <div className="figure-title">تقلب‌نامه، فلش‌کارت و آزمونک ۲۰</div>
                <p style={{ margin: '0.3rem 0 0', fontSize: '0.86rem' }}>مرور سریع همه‌ی فرمول‌ها، تله‌های امتحانی و آزمون شبیه‌ساز ({visitedPages.length}/۱۵ صفحه دیده شده)</p>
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
              <li><strong>گراف ساده (Simple graph):</strong> گرافی بدون طوقه و بدون یال چندگانه.</li>
              <li><strong>مجاورت و همسایگی:</strong> دو رأس <MathTex tex="u, v" /> مجاورند اگر یالی بینشان باشد. مجموعه‌ی همسایه‌های <MathTex tex="u" /> را با <MathTex tex="N(u)" /> نشان می‌دهیم. تعداد رئوس <MathTex tex="|V(G)|" /> <strong>مرتبه</strong> و تعداد یال‌ها <MathTex tex="|E(G)|" /> <strong>اندازه</strong> گراف است.</li>
            </ul>

            <GraphFigureCard spec={LECTURE01_MULTIGRAPH} />
          </div>
        );

      case 2:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">درجه‌ی رأس، مینیمم و ماکسیمم درجه</div>
              <p>
                درجه‌ی رأس <MathTex tex="v" /> یعنی <MathTex tex="\deg_G(v)" /> برابر تعداد سرِ یال‌های واقع بر <MathTex tex="v" /> است؛ <strong>هر طوقه روی <MathTex tex="v" /> دو بار (۲ واحد) شمرده می‌شود</strong>. کمترین درجه را با <MathTex tex="\delta(G)" /> و بیشترین درجه را با <MathTex tex="\Delta(G)" /> نشان می‌دهیم.
              </p>
            </div>

            <HandshakingLab />
            <ProofTheater proof={PROOFS.handshaking} />
            <ProofTheater proof={PROOFS.evenOddVertices} />
          </div>
        );

      case 3:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">همسانی (<MathTex tex="G = H" />) در برابر یک‌ریختی (<MathTex tex="G \cong H" />)</div>
              <p>
                دو گراف همسان‌اند (<MathTex tex="G=H" />) اگر <MathTex tex="V(G)=V(H)" />، <MathTex tex="E(G)=E(H)" /> و <MathTex tex="\psi_G=\psi_H" />. اما یک‌ریخت‌اند (<MathTex tex="G \cong H" />) اگر نگاشت دوسویی <MathTex tex="f: V(G)\to V(H)" /> باشد که <MathTex tex="uv \in E(G) \iff f(u)f(v) \in E(H)" />.
              </p>
            </div>

            <CompareChallenge challenge={COMPARE_CHALLENGES.isoVsEq} />
            <IsomorphismMatcherPuzzle graphG={ISO_G} graphH={ISO_H} />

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
              <div className="callout-title">گشت، گذرگاه، مسیر و دور (کتاب ص ۲۲-۲۴)</div>
              <ul>
                <li><strong>گشت (Walk):</strong> دنباله‌ی یکی‌درمیان <MathTex tex="v_0 e_1 v_1 \dots e_k v_k" /> با طول <MathTex tex="k" /> (تکرار رأس و یال آزاد است).</li>
                <li><strong>گذرگاه (Trail):</strong> گشتی که همه‌ی یال‌های آن متمایزند (رأس می‌تواند تکرار شود).</li>
                <li><strong>مسیر (Path):</strong> گشتی که همه‌ی یال‌ها و همه‌ی رئوس آن متمایزند.</li>
                <li><strong>دور (Cycle):</strong> مسیر بسته‌ای که فقط رأس ابتدا و انتها یکی باشند (<MathTex tex="k \ge 1" />).</li>
                <li><strong>فاصله، خروج از مرکز، شعاع و قطر:</strong> <MathTex tex="d_G(u,v)" /> طول کوتاه‌ترین <MathTex tex="(u,v)" />-مسیر، <MathTex tex="\varepsilon_G(u)=\max_v d(u,v)" />، <MathTex tex="\text{rad}=\min \varepsilon" /> و <MathTex tex="\text{diam}=\max \varepsilon" />.</li>
              </ul>
            </div>

            <GraphFigureCard spec={WALK_TRAIL_PATH_FIG} />
            <CompareChallenge challenge={COMPARE_CHALLENGES.walkTrailPath} />

            <GraphFigureCard spec={DISTANCE_FIG_1_8} />
            <div className="callout callout-tip">
              <div className="callout-title">نکته‌ی دقیق امتحانی در شکل ۱-۸ کتاب!</div>
              <p style={{ margin: 0 }}>
                در رسمِ شکل ۱-۸ کتاب، بین <MathTex tex="v_6" /> و <MathTex tex="v_8" /> یال مستقیم نیست، پس در خود شکل <MathTex tex="d(v_1, v_8)=5" />، <MathTex tex="\text{rad}=3" /> و <MathTex tex="\text{diam}=5" /> می‌شود (در متن کتاب عددها ۲ و ۴ چاپ شده که مربوط به وجود یال یا چهارضلعی کوتاه‌تر بوده است). همیشه کوتاه‌ترین مسیر را روی خود شکل بشمارید!
              </p>
            </div>

            <ProofTheater proof={PROOFS.minDegreePathCycle} />
          </div>
        );

      case 6:
        return (
          <div className="prose">
            <p>
              خانواده‌های مهم امتحانی: گراف بدیهی (<MathTex tex="K_1" />)، کامل (<MathTex tex="K_n" />)، تهی (<MathTex tex="K_n^c" />)، دور (<MathTex tex="C_n" />)، مسیر (<MathTex tex="P_n" />)، چرخ (<MathTex tex="W_n" />)، <MathTex tex="r" />-منتظم، پترسن، ابرمکعب (<MathTex tex="Q_k" />) و دوبخشی (<MathTex tex="K_{m,n}" />).
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.85rem' }}>
              <GraphFigureCard spec={GRAPH_K5} compact />
              <GraphFigureCard spec={GRAPH_Q3} compact />
              <GraphFigureCard spec={GRAPH_K33} compact />
              <GraphFigureCard spec={GRAPH_W4} compact />
            </div>

            <GraphFigureCard spec={COMPLEMENT_C5} />
            <ProofTheater proof={PROOFS.complementDiam} />
            <BipartiteColoringPuzzle bipartiteGraph={GRAPH_Q3} nonBipartiteGraph={GRAPH_C5} />
            <ProofTheater proof={PROOFS.bipartiteOddCycle} />
            <ProofTheater proof={PROOFS.regularBipartite} />

            <div className="callout callout-note">
              <div className="callout-title">آشنایی خیلی کوتاه با اعمال گراف‌ها (§۱-۷ — خارج از حذفیات سنگین امتحان)</div>
              <p style={{ margin: 0 }}>
                فقط برای آشنایی با نمادها: اجتماع <MathTex tex="G\cup H" /> (اجتماع رئوس و یال‌ها)، اشتراک <MathTex tex="G\cap H" />، پیوند <MathTex tex="G+H" /> (اتصال همه‌ی رئوس <MathTex tex="G" /> به همه‌ی رئوس <MathTex tex="H" />)، و ضرب دکارتی <MathTex tex="G\times H" /> (یال بین <MathTex tex="(g_1,h_1)" /> و <MathTex tex="(g_2,h_2)" /> وقتی یکی مساوی و دیگری مجاور باشد).
              </p>
            </div>
          </div>
        );

      case 7:
        return (
          <div className="prose">
            <div className="callout callout-tip">
              <div className="callout-title">روش کار با بانک تمرین‌های فصل ۱</div>
              <p style={{ margin: 0 }}>
                ابتدا روی کاغذ فکر کن؛ اگر گیر کردی <strong>راهنمایی ۱</strong> را باز کن، بعد <strong>راهنمایی ۲</strong> و در پایان پاسخ کامل تشریحی را ببین و تیک «حل کردم» را بزن!
              </p>
            </div>
            {CH1_EXERCISES.map((ex) => (
              <ExerciseCard
                key={ex.id}
                exercise={ex}
                solved={solvedExercises.includes(ex.id)}
                onToggleSolved={onToggleSolved}
              />
            ))}
          </div>
        );

      case 8:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">تعریف درخت و جنگل (جزوه‌ی ۶ · کتاب ص ۴۷)</div>
              <p style={{ margin: 0 }}>
                گراف همبندِ بدون دور را <strong>درخت (Tree)</strong> و گراف فاقد دور (نه لزوماً همبند) را <strong>جنگل (Forest)</strong> می‌نامیم. یعنی جنگل گرافی است که هر مؤلفه‌ی آن یک درخت است؛ پس برای جنگل با <MathTex tex="\omega" /> مؤلفه داریم <MathTex tex="|E(F)| = |V(F)| - \omega" />.
              </p>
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
              <div className="callout-title">یال برشی، رأس برشی و درخت فراگیر</div>
              <ul>
                <li><strong>یال برشی (Cut-edge / Bridge):</strong> یالی که با حذف آن <MathTex tex="\omega(G-e) > \omega(G)" /> شود.</li>
                <li><strong>رأس برشی (Cut-vertex):</strong> رأسی که با حذف آن <MathTex tex="\omega(G-v) > \omega(G)" /> شود.</li>
                <li><strong>درخت فراگیر (Spanning tree):</strong> زیرگراف فراگیری از <MathTex tex="G" /> که درخت باشد. هر گراف همبند حداقل یک درخت فراگیر دارد؛ پس <MathTex tex="|E(G)| \ge |V(G)| - 1" />.</li>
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
                گرافِ با رئوس برچسب‌گذاری‌شده‌ی <MathTex tex="1, 2, \dots, n" /> را <strong>نشان‌دار</strong> و تعداد درختان فراگیر آن را با <MathTex tex="\tau(G)" /> نشان می‌دهیم. در <MathTex tex="G \cdot e" /> دو سر یال <MathTex tex="e=uv" /> بر هم منطبق و یال <MathTex tex="e" /> حذف می‌شود، اما <strong>تمام یال‌های چندگانه‌ی ایجادشده حفظ می‌شوند</strong>!
              </p>
            </div>

            <DeletionContractionLab />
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
                <li><strong>قضیه‌ی درجه‌ی مشخص:</strong> <MathTex tex="T(n,k)=\binom{n-2}{k-1}(n-1)^{n-k-1}" />.</li>
                <li><strong>قضیه‌ی ماتریس درخت کیرشهف (۱۹۴۷):</strong> <MathTex tex="\tau(G) = (-1)^{s+t}\det(Q^*)" /> برای گراف بدون طوقه.</li>
              </ol>
            </div>

            <PruferCayleyLab />
            <ProofTheater proof={PROOFS.cayleyPrufer} />
            <DegreeCountKirchhoffLab />
            <ProofTheater proof={PROOFS.specifiedDegreeTnk} />
          </div>
        );

      case 12:
        return (
          <div className="prose">
            <div className="callout callout-def">
              <div className="callout-title">همبندی رأسی <MathTex tex="\kappa(G)" />، همبندی یالی <MathTex tex="\kappa'(G)" /> و همبندی موضعی</div>
              <ul>
                <li><MathTex tex="\kappa(G)" /> کمترین تعداد رئوسی است که حذف آن‌ها گراف را ناهمبند یا بدیهی (<MathTex tex="K_1" />) کند. برای گراف کامل <MathTex tex="\kappa(K_n) = n - 1" />.</li>
                <li>همبندی موضعی <MathTex tex="p(x,y)" /> بیشترین تعداد <MathTex tex="(x,y)" />-مسیرهای مجزای داخلی است و <MathTex tex="\kappa(G)=\min_{u\neq v} p(u,v)" />.</li>
                <li>گراف <MathTex tex="k" />-همبند است هرگاه <MathTex tex="\kappa(G) \ge k" />، و <MathTex tex="k" />-همبند یالی است هرگاه <MathTex tex="\kappa'(G) \ge k" />.</li>
                <li><strong>کران بالای قضیه‌ی ۲-۴-۳:</strong> اگر <MathTex tex="m \ge n-1" /> باشد، <MathTex tex="\kappa(G) \le \lfloor 2m/n \rfloor" />.</li>
              </ul>
            </div>

            <ConnectivityWhitneyLab />
            <CompareChallenge challenge={COMPARE_CHALLENGES.kappaVsKappaPrime} />
            <ProofTheater proof={PROOFS.whitneyInequality} />
          </div>
        );

      case 13:
        return (
          <div className="prose">
            <div className="callout callout-tip">
              <div className="callout-title">بانک تمرین‌های فصل ۲ (کتاب ص ۶۶-۶۷ + تمرین‌های تحویلی جزوه‌های ۶ تا ۹)</div>
              <p style={{ margin: 0 }}>
                شامل مسئله‌ی ریل‌کشی شهرهای A..J، شمارش <MathTex tex="T(10,2)" />، گراف تمرین ۴، تمرین‌های تحویلی شکل ۵ و ۶ جزوه‌ی ۹، و مسائل همبندی.
              </p>
            </div>
            {CH2_EXERCISES.map((ex) => (
              <ExerciseCard
                key={ex.id}
                exercise={ex}
                solved={solvedExercises.includes(ex.id)}
                onToggleSolved={onToggleSolved}
              />
            ))}
          </div>
        );

      case 14:
      default:
        return (
          <ExamCramStudio
            onNavigate={onNavigate}
            onJumpToProof={onJumpToProof}
            masteredFlashcards={props.masteredFlashcards}
            onToggleMastered={props.onToggleMastered}
            onResetProgress={props.onResetProgress}
          />
        );
    }
  };

  return (
    <article className="book-sheet" key={pageId}>
      <header className="page-header">
        <div className="page-kicker">
          {pageId === 0 ? <Compass size={14} /> : pageId === 14 ? <Flame size={14} /> : <BookOpen size={14} />}
          <span>{meta.sectionCode}</span>
        </div>
        <h1 className="page-title">
          <RichMathText text={meta.fullTitle} />
        </h1>
        <p className="page-lead">
          {pageId === 0
            ? 'کتاب تعاملی سه‌بعدی Pop-Up · آمادگی کامل میان‌ترم (فصل ۱ و ۲ دانشگاه فردوسی)'
            : pageId === 14
            ? 'همه‌ی ابزارهای جمع‌بندی سریع برای کسب نمره‌ی ۲۰ میان‌ترم'
            : `صفحه‌ی ${pageId} از ۱۴ · هر شکل را برای دیدن مدل ۳بعدی Pop-Up لمس کنید`}
        </p>
      </header>
      {renderBody()}
    </article>
  );
}
