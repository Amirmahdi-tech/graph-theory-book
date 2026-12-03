import { Box, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { computeDegrees } from '../../math/graphAlgorithms';
import { computeVertexLabels2D, vertexLabelAt } from '../../math/figureGeometry2d';
import type { GraphEdge, GraphNode, GraphSpec } from '../../types/graph';
import { usePopUp3D } from '../GraphFigureCard';
import { MathTex } from '../MathTex';

const INITIAL_NODES: GraphNode[] = [
  { id: 'u', label: 'u', x2d: 85, y2d: 55, x3d: -1.6, y3d: 0.9, z3d: -0.7 },
  { id: 'v', label: 'v', x2d: 265, y2d: 55, x3d: 1.6, y3d: 0.9, z3d: -0.7 },
  { id: 'w', label: 'w', x2d: 180, y2d: 115, x3d: 0, y3d: 0.2, z3d: 0.6 },
  { id: 'x', label: 'x', x2d: 85, y2d: 175, x3d: -1.6, y3d: -0.5, z3d: 1.0 },
  { id: 'z', label: 'z', x2d: 265, y2d: 175, x3d: 1.6, y3d: -0.5, z3d: 1.0 },
];

const LOOP_FAN = [-Math.PI / 2, -Math.PI / 2 - 0.95, -Math.PI / 2 + 0.95, Math.PI / 2, Math.PI, 0];

const INITIAL_EDGES: GraphEdge[] = [
  { id: 'e1', u: 'u', v: 'v', label: 'e1' },
  { id: 'e2', u: 'u', v: 'w', label: 'e2' },
  { id: 'e3', u: 'v', v: 'w', label: 'e3' },
  { id: 'e4', u: 'w', v: 'x', label: 'e4' },
  { id: 'e5', u: 'w', v: 'z', label: 'e5' },
  { id: 'e6', u: 'x', v: 'z', label: 'e6' },
];

export function HandshakingLab() {
  const { openGraph3D } = usePopUp3D();
  const [edges, setEdges] = useState<GraphEdge[]>(INITIAL_EDGES);
  const [selectedStart, setSelectedStart] = useState<string | null>(null);
  const [counter, setCounter] = useState(7);
  const vl = useMemo(() => computeVertexLabels2D(INITIAL_NODES, edges), [INITIAL_NODES, edges]);

  const degrees = useMemo(() => computeDegrees(INITIAL_NODES, edges), [edges]);
  const sumDeg = Object.values(degrees).reduce((a, b) => a + b, 0);
  const oddCount = Object.values(degrees).filter((d) => d % 2 === 1).length;

  const handleNodeClick = (id: string) => {
    if (!selectedStart) {
      setSelectedStart(id);
      return;
    }
    const newId = `e${counter}`;
    const isLoop = selectedStart === id;
    const samePairCount = edges.filter(
      (e) => (e.u === selectedStart && e.v === id) || (e.u === id && e.v === selectedStart)
    ).length;
    // Parallel edges alternate sides and grow (0, +, −, ++, −−…), measured in the
    // canonical direction so u→v and v→u copies never land on top of each other.
    const orient = selectedStart < id ? 1 : -1;
    const curve =
      isLoop || samePairCount === 0
        ? 0
        : orient * (samePairCount % 2 === 1 ? 1 : -1) * 0.45 * Math.ceil(samePairCount / 2);
    // Several loops on one vertex fan out instead of being drawn on top of each other
    const loopCount = isLoop ? edges.filter((e) => e.u === id && e.v === id).length : 0;
    const loopAngle = isLoop ? LOOP_FAN[loopCount % LOOP_FAN.length] : undefined;
    setEdges((prev) => [
      ...prev,
      {
        id: newId,
        u: selectedStart,
        v: id,
        label: newId,
        isLoop,
        curve,
        ...(loopAngle !== undefined ? { loopAngle } : {}),
      },
    ]);
    setCounter((c) => c + 1);
    setSelectedStart(null);
  };

  const removeLastEdge = () => {
    if (edges.length === 0) return;
    setEdges((prev) => prev.slice(0, -1));
  };

  const liveSpec: GraphSpec = {
    id: 'handshaking-live',
    title: 'آزمایشگاه زنده‌ی لم دست‌دادن',
    subtitle: `${edges.length} یال · مجموع درجات = ${sumDeg}`,
    nodes: INITIAL_NODES.map((n) => ({
      ...n,
      label: `${n.label} (${degrees[n.id]})`,
      group: degrees[n.id] % 2 === 1 ? 'gold' : 'teal',
    })),
    edges,
  };

  return (
    <div className="lab-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <strong>آزمایشگاه اثبات ۱ · لم دست‌دادن زنده</strong>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary" onClick={removeLastEdge} disabled={edges.length === 0}>
            <Trash2 size={15} />
            حذف آخرین یال
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setEdges(INITIAL_EDGES);
              setSelectedStart(null);
              setCounter(7);
            }}
          >
            <RotateCcw size={15} />
            ریست
          </button>
        </div>
      </div>

      <p style={{ margin: '0 0 0.6rem', fontSize: '0.88rem', color: 'var(--ink-2)' }}>
        دو رأس را به هم وصل کنید (یا یک رأس را دو بار بزنید تا <strong>طوقه</strong> بسازید!) و ببینید که حتی با طوقه (+۲) و یال چندگانه، تعداد رئوس فرد (طلایی) همیشه <strong>زوج</strong> می‌ماند:
      </p>

      <div className="figure-svg-wrap" style={{ cursor: 'default' }}>
        <svg viewBox="0 0 360 220" className="figure-svg">
          {edges.map((e) => {
            const u = INITIAL_NODES.find((n) => n.id === e.u)!;
            const v = INITIAL_NODES.find((n) => n.id === e.v)!;
            if (e.isLoop || e.u === e.v) {
              const ang = e.loopAngle ?? -Math.PI / 2;
              const ux = Math.cos(ang);
              const uy = Math.sin(ang);
              const c1x = u.x2d + ux * 44 - uy * 24;
              const c1y = u.y2d + uy * 44 + ux * 24;
              const c2x = u.x2d + ux * 44 + uy * 24;
              const c2y = u.y2d + uy * 44 - ux * 24;
              return (
                <path
                  key={e.id}
                  d={`M ${u.x2d} ${u.y2d} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${u.x2d} ${u.y2d}`}
                  fill="none"
                  stroke="var(--clay)"
                  strokeWidth={2.4}
                />
              );
            }
            const mx = (u.x2d + v.x2d) / 2;
            const my = (u.y2d + v.y2d) / 2;
            const dx = v.x2d - u.x2d;
            const dy = v.y2d - u.y2d;
            const len = Math.max(1, Math.hypot(dx, dy));
            const cx = mx + (-dy / len) * (e.curve ?? 0) * Math.max(24, len * 0.28);
            const cy = my + (dx / len) * (e.curve ?? 0) * Math.max(24, len * 0.28);
            return (
              <path
                key={e.id}
                d={`M ${u.x2d} ${u.y2d} Q ${cx} ${cy} ${v.x2d} ${v.y2d}`}
                fill="none"
                stroke="var(--lapis)"
                strokeWidth={2.4}
              />
            );
          })}
          {INITIAL_NODES.map((n) => {
            const d = degrees[n.id];
            const isOdd = d % 2 === 1;
            const isSel = selectedStart === n.id;
            return (
              <g
                key={n.id}
                style={{ cursor: 'pointer' }}
                role="button"
                tabIndex={0}
                aria-pressed={isSel}
                aria-label={`رأس ${n.label} با درجه‌ی ${d}${isSel ? ' (انتخاب‌شده؛ رأس دوم را بزنید)' : ''}`}
                onClick={() => handleNodeClick(n.id)}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    handleNodeClick(n.id);
                  }
                }}
              >
                <circle className="svg-hit" cx={n.x2d} cy={n.y2d} r={24} fill="transparent" />
                {isSel && <circle cx={n.x2d} cy={n.y2d} r={19} fill="none" stroke="var(--clay)" strokeWidth={2.5} />}
                <circle
                  cx={n.x2d}
                  cy={n.y2d}
                  r={13}
                  fill={isOdd ? 'var(--gold)' : 'var(--teal)'}
                  stroke="var(--paper-hi)"
                  strokeWidth={2.5}
                />
                <text x={n.x2d} y={n.y2d + 1} fontSize="11.5" fontWeight="700" fill="#fff" textAnchor="middle" dominantBaseline="middle">
                  {d}
                </text>
                <text x={vertexLabelAt(vl, n).x} y={vertexLabelAt(vl, n).y} dominantBaseline="central" fontSize="11.5" fontWeight="700" fill="var(--ink)" textAnchor="middle">
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.65rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }} aria-live="polite">
          <MathTex tex={`\\sum \\deg(v) = ${sumDeg} = 2\\times ${edges.length}`} />
          <span className="badge badge-gold">
            <Plus size={12} />
            تعداد رئوس فرد: {oddCount} (همیشه زوج!)
          </span>
        </div>
        <button type="button" className="btn-popup-3d" onClick={() => openGraph3D(liveSpec)}>
          <Box size={16} />
          نمایش گراف فعلی در ۳بعدی
        </button>
      </div>
    </div>
  );
}
