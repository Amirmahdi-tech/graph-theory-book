import { Box, CheckCircle2, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  checkBipartite,
  findConnectedComponents,
  findCutEdges,
  findCutVertices,
  isSpanningTree,
} from '../math/graphAlgorithms';
import type { GraphSpec } from '../types/graph';
import { computeFigureGeometry2D, computeVertexLabels2D, vertexLabelAt } from '../math/figureGeometry2d';
import { usePopUp3D } from './GraphFigureCard';
import { MathTex } from './MathTex';

/* ============================================================
   1. Isomorphism Vertex Matcher Puzzle (Page 3)
   ============================================================ */
export function IsomorphismMatcherPuzzle({
  graphG,
  graphH,
}: {
  graphG: GraphSpec;
  graphH: GraphSpec;
}) {
  const { openCompare3D } = usePopUp3D();
  const [selectedG, setSelectedG] = useState<string | null>(null);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const vlG = useMemo(() => computeVertexLabels2D(graphG.nodes, graphG.edges), [graphG]);
  const vlH = useMemo(() => computeVertexLabels2D(graphH.nodes, graphH.edges), [graphH]);

  const matchedCount = Object.keys(mapping).length;
  const allMapped = matchedCount === graphG.nodes.length;

  const preservedEdges = useMemo(() => {
    if (!allMapped) return { ok: false, count: 0, total: graphG.edges.length };
    const hAdj = new Set(
      graphH.edges.flatMap((e) => [`${e.u}|${e.v}`, `${e.v}|${e.u}`])
    );
    let okCount = 0;
    for (const e of graphG.edges) {
      const fu = mapping[e.u];
      const fv = mapping[e.v];
      if (fu && fv && hAdj.has(`${fu}|${fv}`)) okCount++;
    }
    return {
      ok: okCount === graphG.edges.length,
      count: okCount,
      total: graphG.edges.length,
    };
  }, [allMapped, mapping, graphG, graphH]);

  const pickH = (hId: string) => {
    if (!selectedG) return;
    setMapping((prev) => {
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (v !== hId) next[k] = v;
      }
      next[selectedG] = hId;
      return next;
    });
    setSelectedG(null);
  };

  const pairColors = ['#2E4E7E', '#A8792A', '#2C7A70', '#A9502C', '#4E6B3C'];

  return (
    <div className="lab-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <strong>پازل لمسی ۱ · تناظر دوسویی یک‌ریختی بسازید</strong>
        <button
          type="button"
          className="btn-secondary"
          style={{ minHeight: '38px' }}
          onClick={() => {
            setMapping({});
            setSelectedG(null);
          }}
        >
          <RotateCcw size={14} />
          شروع مجدد
        </button>
      </div>
      <p style={{ margin: '0 0 0.65rem', fontSize: '0.88rem', color: 'var(--ink-2)' }}>
        ابتدا یک رأس از گراف سمت راست (<MathTex tex="G" />) را لمس کنید، سپس رأس متناظرش در گراف سمت چپ (<MathTex tex="H" />) را بزنید:
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
        <div className="figure-svg-wrap" style={{ cursor: 'default' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, textAlign: 'center' }}>گراف <MathTex tex="G" /></div>
          <svg viewBox="0 0 360 220" className="figure-svg">
            {graphG.edges.map((e) => {
              const u = graphG.nodes.find((n) => n.id === e.u)!;
              const v = graphG.nodes.find((n) => n.id === e.v)!;
              return (
                <line key={e.id} x1={u.x2d} y1={u.y2d} x2={v.x2d} y2={v.y2d} stroke="var(--ink-3)" strokeWidth={2.2} />
              );
            })}
            {graphG.nodes.map((n, idx) => {
              const isSel = selectedG === n.id;
              const isMapped = mapping[n.id] !== undefined;
              const fill = isMapped ? pairColors[idx % pairColors.length] : isSel ? 'var(--gold)' : 'var(--lapis)';
              return (
                <g key={n.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedG(n.id)}>
                  <circle className="svg-hit" cx={n.x2d} cy={n.y2d} r={24} fill="transparent" />

                  {isSel && <circle cx={n.x2d} cy={n.y2d} r={19} fill="none" stroke="var(--gold)" strokeWidth={3} />}
                  <circle cx={n.x2d} cy={n.y2d} r={13} fill={fill} stroke="var(--paper-hi)" strokeWidth={2.5} />
                  <text x={vertexLabelAt(vlG, n).x} y={vertexLabelAt(vlG, n).y} dominantBaseline="central" fontSize="13" fontWeight="700" fill="var(--ink)" textAnchor="middle">
                    {n.label}
                    {isMapped ? ` → ${mapping[n.id]}` : ''}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="figure-svg-wrap" style={{ cursor: 'default' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, textAlign: 'center' }}>گراف <MathTex tex="H" /></div>
          <svg viewBox="0 0 360 220" className="figure-svg">
            {graphH.edges.map((e) => {
              const u = graphH.nodes.find((n) => n.id === e.u)!;
              const v = graphH.nodes.find((n) => n.id === e.v)!;
              return (
                <line key={e.id} x1={u.x2d} y1={u.y2d} x2={v.x2d} y2={v.y2d} stroke="var(--ink-3)" strokeWidth={2.2} />
              );
            })}
            {graphH.nodes.map((n) => {
              const gEntry = Object.entries(mapping).find(([, hv]) => hv === n.id);
              const gIdx = gEntry ? graphG.nodes.findIndex((gn) => gn.id === gEntry[0]) : -1;
              const fill = gIdx >= 0 ? pairColors[gIdx % pairColors.length] : 'var(--ink-3)';
              return (
                <g key={n.id} style={{ cursor: 'pointer' }} onClick={() => pickH(n.id)}>
                  <circle className="svg-hit" cx={n.x2d} cy={n.y2d} r={24} fill="transparent" />

                  <circle cx={n.x2d} cy={n.y2d} r={13} fill={fill} stroke="var(--paper-hi)" strokeWidth={2.5} />
                  <text x={vertexLabelAt(vlH, n).x} y={vertexLabelAt(vlH, n).y} dominantBaseline="central" fontSize="13" fontWeight="700" fill="var(--ink)" textAnchor="middle">
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div style={{ marginTop: '0.65rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        {allMapped ? (
          preservedEdges.ok ? (
            <span className="badge badge-teal">
              <CheckCircle2 size={14} />
              آفرین! تمام {preservedEdges.total} یال حفظ شدند و یک‌ریختی ثابت شد.
            </span>
          ) : (
            <span className="badge badge-clay">
              تنها {preservedEdges.count} از {preservedEdges.total} یال حفظ شدند — نگاشت یک‌ریختی نیست! (درجه رئوس متناظر را چک کنید)
            </span>
          )
        ) : (
          <span style={{ fontSize: '0.84rem', color: 'var(--ink-3)' }}>
            رأس انتخاب‌شده: {selectedG ? `${selectedG} (حالا همتایش را در H بزنید)` : 'هیچ — یک رأس از G بزنید'}
          </span>
        )}
        <button
          type="button"
          className="btn-popup-3d"
          onClick={() => openCompare3D(graphG, graphH, 'گراف $G$', 'گراف $H$ (یک‌ریخت)', 'مقایسه‌ی یک‌ریختی سه‌بعدی')}
        >
          <Box size={16} />
          مشاهده در ۳بعدی
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   2. Bipartite 2-Coloring / Odd-Cycle Detector Puzzle (Page 6)
   ============================================================ */
export function BipartiteColoringPuzzle({
  bipartiteGraph,
  nonBipartiteGraph,
}: {
  bipartiteGraph: GraphSpec;
  nonBipartiteGraph: GraphSpec;
}) {
  const { openGraph3D } = usePopUp3D();
  const [mode, setMode] = useState<'bip' | 'nonbip'>('bip');
  const [colors, setColors] = useState<Record<string, 0 | 1>>({});

  const spec = mode === 'bip' ? bipartiteGraph : nonBipartiteGraph;
  const result = useMemo(() => checkBipartite(spec.nodes, spec.edges), [spec]);
  const vlBip = useMemo(() => computeVertexLabels2D(spec.nodes, spec.edges), [spec]);

  const conflicts = useMemo(() => {
    return spec.edges.filter(
      (e) => colors[e.u] !== undefined && colors[e.u] === colors[e.v]
    );
  }, [spec, colors]);

  const allColored = spec.nodes.every((n) => colors[n.id] !== undefined);
  const solvedBip = allColored && conflicts.length === 0 && result.isBipartite;

  const cycleColor = (id: string) => {
    setColors((prev) => {
      const cur = prev[id];
      if (cur === undefined) return { ...prev, [id]: 0 };
      if (cur === 0) return { ...prev, [id]: 1 };
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  return (
    <div className="lab-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <strong>پازل لمسی ۲ · بازی ۲-رنگ‌آمیزی و شکار دور فرد</strong>
        <div className="tab-strip" style={{ margin: 0 }}>
          <button
            type="button"
            className={`tab-btn ${mode === 'bip' ? 'active' : ''}`}
            style={{ minWidth: '100px' }}
            onClick={() => {
              setMode('bip');
              setColors({});
            }}
          >
            گراف ۱ (امتحانی)
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'nonbip' ? 'active' : ''}`}
            style={{ minWidth: '100px' }}
            onClick={() => {
              setMode('nonbip');
              setColors({});
            }}
          >
            گراف ۲ (چالشی)
          </button>
        </div>
      </div>

      <p style={{ margin: '0 0 0.6rem', fontSize: '0.88rem', color: 'var(--ink-2)' }}>
        روی هر رأس کلیک کنید تا رنگش بین <strong>لاجوردی (بخش <MathTex tex="X" />)</strong> و <strong>طلایی (بخش <MathTex tex="Y" />)</strong> بچرخد. آیا می‌توان بدون برخورد هم‌رنگ تمام رئوس را رنگ کرد؟
      </p>

      <div className="figure-svg-wrap" style={{ cursor: 'default' }}>
        <svg viewBox="0 0 360 220" className="figure-svg">
          {spec.edges.map((e) => {
            const u = spec.nodes.find((n) => n.id === e.u)!;
            const v = spec.nodes.find((n) => n.id === e.v)!;
            const isConflict = conflicts.some((c) => c.id === e.id);
            return (
              <line
                key={e.id}
                x1={u.x2d}
                y1={u.y2d}
                x2={v.x2d}
                y2={v.y2d}
                stroke={isConflict ? 'var(--clay)' : 'var(--ink-3)'}
                strokeWidth={isConflict ? 4.2 : 2.2}
              />
            );
          })}
          {spec.nodes.map((n) => {
            const c = colors[n.id];
            const fill = c === 0 ? 'var(--lapis)' : c === 1 ? 'var(--gold)' : 'var(--paper-lo)';
            return (
              <g key={n.id} style={{ cursor: 'pointer' }} onClick={() => cycleColor(n.id)}>
                  <circle className="svg-hit" cx={n.x2d} cy={n.y2d} r={24} fill="transparent" />

                <circle cx={n.x2d} cy={n.y2d} r={13} fill={fill} stroke="var(--ink)" strokeWidth={2} />
                <text x={vertexLabelAt(vlBip, n).x} y={vertexLabelAt(vlBip, n).y} dominantBaseline="central" fontSize="12" fontWeight="700" fill="var(--ink)" textAnchor="middle">
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.6rem' }}>
        {solvedBip ? (
          <span className="badge badge-teal">
            <CheckCircle2 size={14} />
            عالی! گراف بدون هیچ دور فردی ۲-رنگ شد پس دوبخشی است.
          </span>
        ) : conflicts.length > 0 && !result.isBipartite ? (
          <span className="badge badge-clay">
            برخورد رنگ! این گراف یک دور فرد دارد ({result.oddCycle?.join(' - ')}) پس دوبخشی نیست.
          </span>
        ) : conflicts.length > 0 ? (
          <span className="badge badge-clay">دو سرِ یال قرمز هم‌رنگ شده‌اند؛ رنگ یکی را عوض کنید.</span>
        ) : (
          <span style={{ fontSize: '0.84rem', color: 'var(--ink-3)' }}>
            رئوس رنگ‌شده: {Object.keys(colors).length} از {spec.nodes.length}
          </span>
        )}
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button type="button" className="btn-secondary" onClick={() => setColors({})}>
            <RotateCcw size={15} />
            پاک‌کردن
          </button>
          <button type="button" className="btn-popup-3d" onClick={() => openGraph3D(spec)}>
            <Box size={16} />
            جواب ۳بعدی
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   3. Cut-Edge & Cut-Vertex Hunter Puzzle (Page 9)
   ============================================================ */
export function CutHunterPuzzle({ spec }: { spec: GraphSpec }) {
  const { openGraph3D } = usePopUp3D();
  const [targetType, setTargetType] = useState<'edge' | 'vertex'>('edge');
  const [pickedEdges, setPickedEdges] = useState<string[]>([]);
  const [pickedVertices, setPickedVertices] = useState<string[]>([]);

  const trueCutEdges = useMemo(() => findCutEdges(spec.nodes, spec.edges), [spec]);
  const trueCutVertices = useMemo(() => findCutVertices(spec.nodes, spec.edges), [spec]);
  const cutGeometry = useMemo(() => computeFigureGeometry2D(spec.nodes, spec.edges), [spec]);
  const vlCut = useMemo(() => computeVertexLabels2D(spec.nodes, spec.edges), [spec]);

  const toggleEdge = (id: string) => {
    if (targetType !== 'edge') return;
    setPickedEdges((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleVertex = (id: string) => {
    if (targetType !== 'vertex') return;
    setPickedVertices((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const solvedEdges =
    pickedEdges.length === trueCutEdges.length &&
    trueCutEdges.every((id) => pickedEdges.includes(id));
  const solvedVerts =
    pickedVertices.length === trueCutVertices.length &&
    trueCutVertices.every((id) => pickedVertices.includes(id));

  // Component count after removing picked items
  const liveComps = useMemo(() => {
    if (targetType === 'edge') {
      return findConnectedComponents(
        spec.nodes,
        spec.edges.filter((e) => !pickedEdges.includes(e.id))
      ).length;
    }
    return findConnectedComponents(
      spec.nodes.filter((n) => !pickedVertices.includes(n.id)),
      spec.edges.filter((e) => !pickedVertices.includes(e.u) && !pickedVertices.includes(e.v))
    ).length;
  }, [spec, targetType, pickedEdges, pickedVertices]);

  return (
    <div className="lab-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <strong>پازل لمسی ۳ · شکار یال‌های برشی و رئوس برشی (شکل ۲-۳ کتاب)</strong>
        <div className="tab-strip" style={{ margin: 0 }}>
          <button
            type="button"
            className={`tab-btn ${targetType === 'edge' ? 'active' : ''}`}
            style={{ minWidth: '115px' }}
            onClick={() => setTargetType('edge')}
          >
            شکار یال برشی
          </button>
          <button
            type="button"
            className={`tab-btn ${targetType === 'vertex' ? 'active' : ''}`}
            style={{ minWidth: '115px' }}
            onClick={() => setTargetType('vertex')}
          >
            شکار رأس برشی
          </button>
        </div>
      </div>

      <p style={{ margin: '0 0 0.6rem', fontSize: '0.88rem', color: 'var(--ink-2)' }}>
        {targetType === 'edge'
          ? 'روی تمام یال‌های برشی کلیک کنید (یال‌هایی که روی هیچ دوری نیستند):'
          : 'روی تمام رئوس برشی کلیک کنید (رئوسی که با حذفشان گراف ناهمبند می‌شود):'}
      </p>

      <div className="figure-svg-wrap" style={{ cursor: 'default' }}>
        <svg viewBox="0 0 360 220" className="figure-svg">
          {cutGeometry.map((g) => {
            const e = spec.edges.find((x) => x.id === g.id)!;
            const picked = pickedEdges.includes(e.id);
            const isCorrect = trueCutEdges.includes(e.id);
            const stroke = picked
              ? isCorrect
                ? 'var(--teal)'
                : 'var(--clay)'
              : 'var(--ink-2)';
            return (
              <g
                key={e.id}
                style={{ cursor: targetType === 'edge' ? 'pointer' : 'default' }}
                onClick={() => toggleEdge(e.id)}
                role={targetType === 'edge' ? 'button' : undefined}
                aria-label={targetType === 'edge' ? `یال ${e.label ?? `${e.u}${e.v}`}` : undefined}
              >
                <path d={g.d} fill="none" stroke="transparent" strokeWidth={16} />
                <path
                  d={g.d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={picked ? 4 : 2.4}
                  strokeDasharray={picked ? '6 4' : undefined}
                />
                {g.labelText && (
                  <text
                    x={g.labelX}
                    y={g.labelY}
                    fontSize="10.5"
                    fontWeight="700"
                    fill={stroke}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{ paintOrder: 'stroke', stroke: 'var(--paper-hi)', strokeWidth: 3 }}
                  >
                    {g.labelText}
                  </text>
                )}
              </g>
            );
          })}
          {spec.nodes.map((n) => {
            const picked = pickedVertices.includes(n.id);
            const isCorrect = trueCutVertices.includes(n.id);
            const fill = picked
              ? isCorrect
                ? 'var(--teal)'
                : 'var(--clay)'
              : 'var(--lapis)';
            return (
              <g
                key={n.id}
                style={{ cursor: targetType === 'vertex' ? 'pointer' : 'default' }}
                onClick={() => toggleVertex(n.id)}
              >
                <circle cx={n.x2d} cy={n.y2d} r={11.5} fill={fill} stroke="var(--paper-hi)" strokeWidth={2.4} />
                <text x={vertexLabelAt(vlCut, n).x} y={vertexLabelAt(vlCut, n).y} dominantBaseline="central" fontSize="11.5" fontWeight="700" fill="var(--ink)" textAnchor="middle">
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.6rem' }}>
        <span className={`badge ${(targetType === 'edge' ? solvedEdges : solvedVerts) ? 'badge-teal' : 'badge-lapis'}`}>
          {targetType === 'edge'
            ? solvedEdges
              ? '✓ آفرین! هر دو یال برشی (e4, e5) پیدا شدند.'
              : `تعداد مؤلفه با حذف انتخاب‌ها: ${liveComps}`
            : solvedVerts
            ? '✓ دقیقاً درسته! هر سه رأس برشی (v2, v3, v5) شناسایی شدند.'
            : `تعداد مؤلفه با حذف انتخاب‌ها: ${liveComps}`}
        </span>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setPickedEdges([]);
              setPickedVertices([]);
            }}
          >
            <RotateCcw size={15} />
            ریست
          </button>
          <button type="button" className="btn-popup-3d" onClick={() => openGraph3D(spec)}>
            <Box size={16} />
            انفجار مؤلفه‌ها در ۳بعدی
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   4. Spanning Tree Builder Puzzle (Page 9)
   ============================================================ */
export function SpanningTreeBuilderPuzzle({ spec }: { spec: GraphSpec }) {
  const { openGraph3D } = usePopUp3D();
  const [chosen, setChosen] = useState<string[]>([]);
  const vlSpan = useMemo(() => computeVertexLabels2D(spec.nodes, spec.edges), [spec]);

  const check = useMemo(
    () => isSpanningTree(spec.nodes, spec.edges, chosen),
    [spec, chosen]
  );

  const toggle = (id: string) => {
    setChosen((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="lab-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <strong>پازل لمسی ۴ · یک درخت فراگیر بسازید</strong>
        <span className="badge badge-gold">
          هدف: {spec.nodes.length - 1} یال، همبند، بدون دور
        </span>
      </div>
      <p style={{ margin: '0 0 0.6rem', fontSize: '0.88rem', color: 'var(--ink-2)' }}>
        روی یال‌ها کلیک کنید تا انتخاب شوند ({chosen.length} از {spec.nodes.length - 1} یال انتخاب‌شده):
      </p>

      <div className="figure-svg-wrap" style={{ cursor: 'default' }}>
        <svg viewBox="0 0 360 220" className="figure-svg">
          {spec.edges.map((e) => {
            const u = spec.nodes.find((n) => n.id === e.u)!;
            const v = spec.nodes.find((n) => n.id === e.v)!;
            const on = chosen.includes(e.id);
            return (
              <g key={e.id} style={{ cursor: 'pointer' }} onClick={() => toggle(e.id)}>
                <line x1={u.x2d} y1={u.y2d} x2={v.x2d} y2={v.y2d} stroke="transparent" strokeWidth={16} />
                <line
                  x1={u.x2d}
                  y1={u.y2d}
                  x2={v.x2d}
                  y2={v.y2d}
                  stroke={on ? 'var(--teal)' : 'var(--line-2)'}
                  strokeWidth={on ? 4.2 : 2.2}
                  strokeDasharray={on ? undefined : '5 4'}
                />
              </g>
            );
          })}
          {spec.nodes.map((n) => (
            <g key={n.id}>
              <circle cx={n.x2d} cy={n.y2d} r={11.5} fill="var(--lapis)" stroke="var(--paper-hi)" strokeWidth={2.4} />
              <text x={vertexLabelAt(vlSpan, n).x} y={vertexLabelAt(vlSpan, n).y} dominantBaseline="central" fontSize="11.5" fontWeight="700" fill="var(--ink)" textAnchor="middle">
                {n.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.6rem' }}>
        {check.valid ? (
          <span className="badge badge-teal">
            <CheckCircle2 size={14} />
            عالی! این زیرگراف فراگیر همبند و بدون دور است (درخت فراگیر).
          </span>
        ) : check.reason === 'cycle' ? (
          <span className="badge badge-clay">تعداد یال‌ها بیشتر از <MathTex tex="n-1" /> شد و دور ساخته شد!</span>
        ) : (
          <span style={{ fontSize: '0.84rem', color: 'var(--ink-3)' }}>
            همه‌ی {spec.nodes.length} رأس را با دقیقاً {spec.nodes.length - 1} یال به هم وصل کنید.
          </span>
        )}
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button type="button" className="btn-secondary" onClick={() => setChosen([])}>
            <RotateCcw size={15} />
            پاک‌کردن
          </button>
          <button type="button" className="btn-popup-3d" onClick={() => openGraph3D(spec)}>
            <Box size={16} />
            نمایش ۳بعدی
          </button>
        </div>
      </div>
    </div>
  );
}
