import { Box, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { computeDegrees } from '../../math/graphAlgorithms';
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

  const degrees = useMemo(() => computeDegrees(INITIAL_NODES, edges), [edges]);
  const sumDeg = Object.values(degrees).reduce((a, b) => a + b, 0);
  const oddCount = Object.values(degrees).filter((d) => d % 2 === 1).length;

  const handleNodeClick = (id: string) => {
    if (!selectedStart) {
      setSelectedStart(id);
      return;
    }
    const newId = `e${counter}`;
    const samePairCount = edges.filter(
      (e) => (e.u === selectedStart && e.v === id) || (e.u === id && e.v === selectedStart)
    ).length;
    const curve =
      selectedStart === id ? 0 : samePairCount === 0 ? 0 : samePairCount % 2 === 1 ? 0.45 : -0.45;
    setEdges((prev) => [
      ...prev,
      {
        id: newId,
        u: selectedStart,
        v: id,
        label: newId,
        isLoop: selectedStart === id,
        curve,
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
              return (
                <path
                  key={e.id}
                  d={`M ${u.x2d} ${u.y2d} C ${u.x2d - 24} ${u.y2d - 44}, ${u.x2d + 24} ${u.y2d - 44}, ${u.x2d} ${u.y2d}`}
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
            const cx = mx + (-dy / len) * (e.curve ?? 0) * 35;
            const cy = my + (dx / len) * (e.curve ?? 0) * 35;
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
              <g key={n.id} style={{ cursor: 'pointer' }} onClick={() => handleNodeClick(n.id)}>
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
                <text x={n.x2d} y={n.y2d - 19} fontSize="11.5" fontWeight="700" fill="var(--ink)" textAnchor="middle">
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.65rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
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
