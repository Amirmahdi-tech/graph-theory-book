import { Box, RotateCcw, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  BRUTE_FORCE_TOO_LARGE_MESSAGE,
  computeConnectivityMetrics,
  findConnectedComponents,
} from '../../math/graphAlgorithms';
import { computeVertexLabels2D, vertexLabelAt } from '../../math/figureGeometry2d';
import type { GraphEdge, GraphNode, GraphSpec } from '../../types/graph';
import { usePopUp3D } from '../GraphFigureCard';
import { MathTex } from '../MathTex';
import { RichMathText } from '../RichMathText';

interface ConnPreset {
  id: string;
  label: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

const CONN_PRESETS: ConnPreset[] = [
  {
    id: 'strict',
    label: 'نامساوی اکید ($\\kappa=1, \\kappa\'=3$)',
    nodes: [
      { id: 'c', label: 'c', x2d: 180, y2d: 110, x3d: 0, y3d: 0.3, z3d: 0 },
      { id: 'a1', label: 'a1', x2d: 75, y2d: 48, x3d: -1.8, y3d: 1.0, z3d: -0.6 },
      { id: 'a2', label: 'a2', x2d: 45, y2d: 110, x3d: -2.2, y3d: 0, z3d: 0.7 },
      { id: 'a3', label: 'a3', x2d: 75, y2d: 172, x3d: -1.6, y3d: -0.9, z3d: -0.4 },
      { id: 'b1', label: 'b1', x2d: 285, y2d: 48, x3d: 1.8, y3d: 1.0, z3d: 0.6 },
      { id: 'b2', label: 'b2', x2d: 315, y2d: 110, x3d: 2.2, y3d: 0, z3d: -0.7 },
      { id: 'b3', label: 'b3', x2d: 285, y2d: 172, x3d: 1.6, y3d: -0.9, z3d: 0.4 },
    ],
    edges: [
      ['c', 'a1'], ['c', 'a2'], ['c', 'a3'], ['a1', 'a2'], ['a2', 'a3'], ['a1', 'a3'],
      ['c', 'b1'], ['c', 'b2'], ['c', 'b3'], ['b1', 'b2'], ['b2', 'b3'], ['b1', 'b3'],
    ].map(([u, v], i) => ({ id: `s${i}`, u, v })),
  },
  {
    id: 'g3',
    label: 'شکل ۲-۱۳ ($G_3$: همبندی $3$)',
    nodes: [
      { id: 'c', label: 'c', x2d: 180, y2d: 110, x3d: 0, y3d: 1.2, z3d: 0 },
      { id: '1', label: 'v1', x2d: 105, y2d: 45, x3d: -1.4, y3d: 0, z3d: -1.1 },
      { id: '2', label: 'v2', x2d: 255, y2d: 45, x3d: 1.4, y3d: 0, z3d: -1.1 },
      { id: '3', label: 'v3', x2d: 255, y2d: 175, x3d: 1.4, y3d: 0, z3d: 1.1 },
      { id: '4', label: 'v4', x2d: 105, y2d: 175, x3d: -1.4, y3d: 0, z3d: 1.1 },
    ],
    edges: [
      ['1', '2'], ['2', '3'], ['3', '4'], ['4', '1'],
      ['c', '1'], ['c', '2'], ['c', '3'], ['c', '4'],
    ].map(([u, v], i) => ({ id: `g${i}`, u, v })),
  },
];

export function ConnectivityWhitneyLab() {
  const { openGraph3D } = usePopUp3D();
  const [presetIdx, setPresetIdx] = useState(0);
  const [mode, setMode] = useState<'vertex' | 'edge'>('vertex');
  const [removedVertices, setRemovedVertices] = useState<string[]>([]);
  const [removedEdges, setRemovedEdges] = useState<string[]>([]);

  const preset = CONN_PRESETS[presetIdx];
  const vl = useMemo(() => computeVertexLabels2D(preset.nodes, preset.edges), [preset.nodes, preset.edges]);
  const metrics = useMemo(
    () => computeConnectivityMetrics(preset.nodes, preset.edges),
    [preset]
  );

  const remNodes = preset.nodes.filter((n) => !removedVertices.includes(n.id));
  const remEdges = preset.edges.filter(
    (e) =>
      !removedEdges.includes(e.id) &&
      !removedVertices.includes(e.u) &&
      !removedVertices.includes(e.v)
  );
  const comps = findConnectedComponents(remNodes, remEdges);
  const isDisconnected = comps.length > 1 || remNodes.length <= 1;

  const spec3D: GraphSpec = {
    id: `whitney-${preset.id}`,
    title: preset.label,
    nodes: preset.nodes,
    edges: preset.edges,
    steps: [
      {
        title: '۱. گراف اولیه و کمینه‌درجه $\\delta$',
        caption: `کمینه‌درجه $\\delta=${metrics.delta}$، همبندی یالی $\\kappa'=${metrics.kappaPrime}$، همبندی رأسی $\\kappa=${metrics.kappa}$.`,
      },
      {
        title: '۲. برش رأسی مینیمم (حذف کمترین رأس)',
        caption: `با حذف برش رأسی $\\{${metrics.minVertexCut.join(', ')}\\}$ گراف به چند مؤلفه‌ی جداگانه می‌شکند.`,
        hiddenNodes: metrics.minVertexCut,
        hiddenEdges: preset.edges
          .filter((e) => metrics.minVertexCut.includes(e.u) || metrics.minVertexCut.includes(e.v))
          .map((e) => e.id),
      },
      {
        title: '۳. برش یالی مینیمم (حذف کمترین یال)',
        caption: `حذف یال‌های برش یالی مینیمم (به اندازه‌ی $\\kappa'=${metrics.kappaPrime}$) گراف را ناهمبند می‌کند.`,
        activeEdges: metrics.minEdgeCut,
        edgeColors: Object.fromEntries(metrics.minEdgeCut.map((id) => [id, 'clay' as const])),
      },
    ],
  };

  return (
    <div className="lab-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <ShieldAlert size={16} color="var(--clay)" />
          آزمایشگاه اثبات ۵ · شبیه‌ساز تخریب و نامساوی ویتنی
        </strong>
        <div className="tab-strip" style={{ margin: 0, width: '100%' }}>
          {CONN_PRESETS.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              className={`tab-btn ${presetIdx === idx ? 'active' : ''}`}
              style={{ minWidth: '0', flex: '1 1 155px', fontSize: '0.82rem', padding: '0.42rem 0.6rem' }}
              onClick={() => {
                setPresetIdx(idx);
                setRemovedVertices([]);
                setRemovedEdges([]);
              }}
            >
              <RichMathText text={p.label} />
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.6rem' }}>
        <button
          type="button"
          className={`btn-secondary ${mode === 'vertex' ? 'active' : ''}`}
          onClick={() => {
            setMode('vertex');
            setRemovedEdges([]);
          }}
        >
          <span>حذف رأس (تست <MathTex tex="\kappa" />)</span>
        </button>
        <button
          type="button"
          className={`btn-secondary ${mode === 'edge' ? 'active' : ''}`}
          onClick={() => {
            setMode('edge');
            setRemovedVertices([]);
          }}
        >
          <span>حذف یال (تست <MathTex tex="\kappa'" />)</span>
        </button>
        {metrics.tooLarge ? (
          <span className="badge badge-clay" role="status">{BRUTE_FORCE_TOO_LARGE_MESSAGE}</span>
        ) : (
          <MathTex tex={`\\kappa=${metrics.kappa} \\le \\kappa'=${metrics.kappaPrime} \\le \\delta=${metrics.delta}`} />
        )}
      </div>

      <div className="figure-svg-wrap" style={{ cursor: 'default' }}>
        <svg viewBox="0 0 360 220" className="figure-svg">
          {preset.edges.map((e) => {
            const u = preset.nodes.find((n) => n.id === e.u)!;
            const v = preset.nodes.find((n) => n.id === e.v)!;
            const dead =
              removedEdges.includes(e.id) ||
              removedVertices.includes(e.u) ||
              removedVertices.includes(e.v);
            return (
              <g
                key={e.id}
                style={{ cursor: mode === 'edge' ? 'pointer' : 'default' }}
                role={mode === 'edge' ? 'button' : undefined}
                aria-label={mode === 'edge' ? `${dead ? 'بازگرداندن' : 'حذف'} یال ${u.label}${v.label}` : undefined}
                onClick={() => {
                  if (mode !== 'edge') return;
                  setRemovedEdges((p) => (p.includes(e.id) ? p.filter((x) => x !== e.id) : [...p, e.id]));
                }}
              >
                <line x1={u.x2d} y1={u.y2d} x2={v.x2d} y2={v.y2d} stroke="transparent" strokeWidth={24} />
                <line
                  x1={u.x2d}
                  y1={u.y2d}
                  x2={v.x2d}
                  y2={v.y2d}
                  stroke={dead ? 'var(--clay)' : 'var(--ink-2)'}
                  strokeWidth={dead ? 1.6 : 2.5}
                  strokeDasharray={dead ? '5 4' : undefined}
                  opacity={dead ? 0.3 : 1}
                />
              </g>
            );
          })}
          {preset.nodes.map((n) => {
            const dead = removedVertices.includes(n.id);
            return (
              <g
                key={n.id}
                style={{ cursor: mode === 'vertex' ? 'pointer' : 'default' }}
                role={mode === 'vertex' ? 'button' : undefined}
                aria-label={mode === 'vertex' ? `${dead ? 'بازگرداندن' : 'حذف'} رأس ${n.label}` : undefined}
                opacity={dead ? 0.3 : 1}
                onClick={() => {
                  if (mode !== 'vertex') return;
                  setRemovedVertices((p) => (p.includes(n.id) ? p.filter((x) => x !== n.id) : [...p, n.id]));
                }}
              >
                <circle className="svg-hit" cx={n.x2d} cy={n.y2d} r={24} fill="transparent" />
                <circle
                  cx={n.x2d}
                  cy={n.y2d}
                  r={12}
                  fill={dead ? 'var(--clay)' : 'var(--lapis)'}
                  stroke="var(--paper-hi)"
                  strokeWidth={2.4}
                />
                <text x={vertexLabelAt(vl, n).x} y={vertexLabelAt(vl, n).y} dominantBaseline="central" fontSize="11.5" fontWeight="700" fill="var(--ink)" textAnchor="middle">
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.6rem' }}>
        <span className={`badge ${isDisconnected ? 'badge-clay' : 'badge-teal'}`} role="status" aria-live="polite">
          {isDisconnected
            ? `گراف گسسته شد! (${comps.length} مؤلفه) · تعداد حذف: ${mode === 'vertex' ? removedVertices.length : removedEdges.length}`
            : `هنوز همبند است (۱ مؤلفه) · تعداد حذف: ${mode === 'vertex' ? removedVertices.length : removedEdges.length}`}
        </span>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setRemovedVertices([]);
              setRemovedEdges([]);
            }}
          >
            <RotateCcw size={15} />
            بازسازی گراف
          </button>
          <button type="button" className="btn-popup-3d" onClick={() => openGraph3D(spec3D)}>
            <Box size={16} />
            مشاهده برش در ۳بعدی
          </button>
        </div>
      </div>
    </div>
  );
}
