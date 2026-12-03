import { Box, GitBranch, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  contractEdge,
  countSpanningTreesRecursive,
  deleteEdge,
  spanningTreeRecursionTooLarge,
} from '../../math/graphAlgorithms';
import type { GraphEdge, GraphNode, GraphSpec } from '../../types/graph';
import { usePopUp3D } from '../GraphFigureCard';
import { MathTex } from '../MathTex';
import { RichMathText } from '../RichMathText';

interface Preset {
  id: string;
  label: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  defaultEdgeId: string;
}

const PRESETS: Preset[] = [
  {
    id: 'paw',
    label: 'مثال جزوه‌ی ۷ (شکل ۴)',
    defaultEdgeId: 'e_tr',
    nodes: [
      { id: '1', label: '1', x2d: 180, y2d: 35, x3d: 0, y3d: 1.5, z3d: 0 },
      { id: '2', label: '2', x2d: 180, y2d: 95, x3d: 0, y3d: 0.4, z3d: 0 },
      { id: '3', label: '3', x2d: 115, y2d: 175, x3d: -1.1, y3d: -0.9, z3d: 0.3 },
      { id: '4', label: '4', x2d: 245, y2d: 175, x3d: 1.1, y3d: -0.9, z3d: -0.3 },
    ],
    edges: [
      { id: 'e_top', u: '1', v: '2', label: 'a' },
      { id: 'e_tr', u: '2', v: '4', label: 'e' },
      { id: 'e_tl', u: '2', v: '3', label: 'b' },
      { id: 'e_base', u: '3', v: '4', label: 'c' },
    ],
  },
  {
    id: 'k4',
    label: 'گراف کامل $K_4$ ($\\tau = 16$)',
    defaultEdgeId: 'e12',
    nodes: [
      { id: '1', label: '1', x2d: 115, y2d: 55, x3d: -1.1, y3d: 1.0, z3d: 0.8 },
      { id: '2', label: '2', x2d: 245, y2d: 55, x3d: 1.1, y3d: 1.0, z3d: -0.8 },
      { id: '3', label: '3', x2d: 245, y2d: 165, x3d: 1.1, y3d: -0.8, z3d: 0.8 },
      { id: '4', label: '4', x2d: 115, y2d: 165, x3d: -1.1, y3d: -0.8, z3d: -0.8 },
    ],
    edges: [
      { id: 'e12', u: '1', v: '2', label: 'e' },
      { id: 'e23', u: '2', v: '3' },
      { id: 'e34', u: '3', v: '4' },
      { id: 'e41', u: '4', v: '1' },
      { id: 'e13', u: '1', v: '3' },
      { id: 'e24', u: '2', v: '4' },
    ],
  },
];

function MiniSvg({ nodes, edges, highlightId }: { nodes: GraphNode[]; edges: GraphEdge[]; highlightId?: string }) {
  const pairSeen = new Map<string, number>();
  const loopSeen = new Map<string, number>();
  return (
    <svg viewBox="0 0 360 210" className="figure-svg" style={{ maxHeight: '165px' }}>
      {edges.map((e) => {
        const u = nodes.find((n) => n.id === e.u);
        const v = nodes.find((n) => n.id === e.v);
        if (!u || !v) return null;
        if (u.id === v.id) {
          // Several loops on one vertex (e.g. after contracting parallel edges) are nested, not stacked
          const li = loopSeen.get(u.id) ?? 0;
          loopSeen.set(u.id, li + 1);
          const spread = 22 + li * 7;
          const reach = 42 + li * 14;
          return (
            <path
              key={e.id}
              d={`M ${u.x2d} ${u.y2d} C ${u.x2d - spread} ${u.y2d - reach}, ${u.x2d + spread} ${u.y2d - reach}, ${u.x2d} ${u.y2d}`}
              fill="none"
              stroke="var(--clay)"
              strokeWidth={2.2}
            />
          );
        }
        const key = u.id < v.id ? `${u.id}|${v.id}` : `${v.id}|${u.id}`;
        const idx = pairSeen.get(key) ?? 0;
        pairSeen.set(key, idx + 1);
        // 0, +0.45, -0.45, +0.9, -0.9 … so a 4th/5th parallel edge never hides behind the 2nd/3rd
        // Sign is relative to the canonical (sorted) direction so reversed parallels don't coincide.
        const orient = u.id < v.id ? 1 : -1;
        const curve = idx === 0 ? 0 : orient * (idx % 2 === 1 ? 1 : -1) * 0.45 * Math.ceil(idx / 2);
        const mx = (u.x2d + v.x2d) / 2;
        const my = (u.y2d + v.y2d) / 2;
        const dx = v.x2d - u.x2d;
        const dy = v.y2d - u.y2d;
        const len = Math.max(1, Math.hypot(dx, dy));
        const cx = mx + (-dy / len) * curve * 42;
        const cy = my + (dx / len) * curve * 42;
        const isHl = e.id === highlightId;
        return (
          <path
            key={e.id}
            d={`M ${u.x2d} ${u.y2d} Q ${cx} ${cy} ${v.x2d} ${v.y2d}`}
            fill="none"
            stroke={isHl ? 'var(--gold)' : 'var(--ink-2)'}
            strokeWidth={isHl ? 3.8 : 2.2}
          />
        );
      })}
      {nodes.map((n) => (
        <g key={n.id}>
          <circle cx={n.x2d} cy={n.y2d} r={10} fill="var(--lapis)" stroke="var(--paper-hi)" strokeWidth={2} />
          <text x={n.x2d} y={n.y2d - 15} fontSize="11" fontWeight="700" fill="var(--ink)" textAnchor="middle">
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function DeletionContractionLab() {
  const { openGraph3D } = usePopUp3D();
  const [presetIdx, setPresetIdx] = useState(0);
  const preset = PRESETS[presetIdx];
  const [chosenEdgeId, setChosenEdgeId] = useState(preset.defaultEdgeId);

  const split = useMemo(() => {
    const e = preset.edges.find((x) => x.id === chosenEdgeId) ?? preset.edges[0];
    const gMinus = deleteEdge(preset.nodes, preset.edges, e.id);
    const gContract = contractEdge(preset.nodes, preset.edges, e.id);

    // Reposition merged node at midpoint for clean visual
    const uNode = preset.nodes.find((n) => n.id === e.u)!;
    const vNode = preset.nodes.find((n) => n.id === e.v)!;
    const contractNodes = gContract.nodes.map((n) =>
      n.id === e.u
        ? {
            ...n,
            label: `${uNode.label},${vNode.label}`,
            x2d: (uNode.x2d + vNode.x2d) / 2,
            y2d: (uNode.y2d + vNode.y2d) / 2,
          }
        : n
    );

    const tauG = countSpanningTreesRecursive(preset.nodes, preset.edges);
    const tauDel = countSpanningTreesRecursive(gMinus.nodes, gMinus.edges);
    const tauCon = countSpanningTreesRecursive(gContract.nodes, gContract.edges);

    return { e, gMinus, contractNodes, contractEdges: gContract.edges, tauG, tauDel, tauCon };
  }, [preset, chosenEdgeId]);

  const animatedSpec: GraphSpec = {
    id: `del-con-${preset.id}-${split.e.id}`,
    title: `انیمیشن سه‌بعدی حذف و انقباض یال $${split.e.label ?? split.e.id}$`,
    nodes: preset.nodes,
    edges: preset.edges,
    steps: [
      {
        title: '۱. گراف اولیه $G$ و انتخاب یال پیوندی $e$',
        caption: `یال $${split.e.label ?? split.e.id}$ انتخاب شده است. $\\tau(G) = ${split.tauG}$`,
        activeEdges: [split.e.id],
        edgeColors: { [split.e.id]: 'gold' },
      },
      {
        title: '۲. شاخه‌ی حذف: $G - e$ (درخت‌های بدون یال $e$)',
        caption: `با حذف یال $e$ بدون حذف رئوس، $${split.tauDel}$ درخت فراگیر داریم.`,
        hiddenEdges: [split.e.id],
        cutFlashEdges: [split.e.id],
      },
      {
        title: '۳. شاخه‌ی انقباض: $G \\cdot e$ (ادغام دو سرِ یال $e$)',
        caption: `دو سرِ یال $e$ روی هم منطبق می‌شوند (با حفظ یال‌های چندگانه!) و $${split.tauCon}$ درخت فراگیر به دست می‌آید.`,
        hiddenEdges: [split.e.id],
        contractEdge: { edgeId: split.e.id, keepNode: split.e.u, mergeNode: split.e.v },
        activeNodes: [split.e.u],
      },
    ],
  };

  return (
    <div className="lab-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <GitBranch size={16} color="var(--teal)" />
          آزمایشگاه اثبات ۲ · تجزیه‌ی زنده با حذف و انقباض یال
        </strong>
        <div className="tab-strip" style={{ margin: 0 }}>
          {PRESETS.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              className={`tab-btn ${presetIdx === idx ? 'active' : ''}`}
              style={{ minWidth: '120px' }}
              onClick={() => {
                setPresetIdx(idx);
                setChosenEdgeId(p.defaultEdgeId);
              }}
            >
              <RichMathText text={p.label} />
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '0.86rem' }}>انتخاب یالِ <MathTex tex="e" />:</span>
        {preset.edges.map((e) => (
          <button
            key={e.id}
            type="button"
            className={`icon-btn ${split.e.id === e.id ? 'active' : ''}`}
            style={{ minHeight: '38px', fontSize: '0.82rem' }}
            onClick={() => setChosenEdgeId(e.id)}
          >
            {e.label ?? `${e.u}-${e.v}`}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.7rem' }}>
        <div className="figure-svg-wrap" style={{ cursor: 'default' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, textAlign: 'center' }}>
            <MathTex tex={`G \\quad (\\tau = ${split.tauG})`} />
          </div>
          <MiniSvg nodes={preset.nodes} edges={preset.edges} highlightId={split.e.id} />
        </div>
        <div className="figure-svg-wrap" style={{ cursor: 'default' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, textAlign: 'center', color: 'var(--lapis)' }}>
            <MathTex tex={`G - e \\quad (\\tau = ${split.tauDel})`} />
          </div>
          <MiniSvg nodes={split.gMinus.nodes} edges={split.gMinus.edges} />
        </div>
        <div className="figure-svg-wrap" style={{ cursor: 'default' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, textAlign: 'center', color: 'var(--teal)' }}>
            <MathTex tex={`G \\cdot e \\quad (\\tau = ${split.tauCon})`} />
          </div>
          <MiniSvg nodes={split.contractNodes} edges={split.contractEdges} />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
        <span aria-live="polite">
          <MathTex tex={`\\tau(G) = \\tau(G - e) + \\tau(G \\cdot e) = ${split.tauDel} + ${split.tauCon} = ${split.tauG}`} />
        </span>
        {spanningTreeRecursionTooLarge(preset.nodes, preset.edges) && (
          <p className="badge badge-clay" role="status">
            گراف برای تجزیه‌ی بازگشتی کامل بزرگ است؛ برای جلوگیری از هنگ‌کردن، مقدار τ با قضیه‌ی ماتریس-درخت کیرشهف محاسبه شد.
          </p>
        )}
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button type="button" className="btn-secondary" onClick={() => setChosenEdgeId(preset.defaultEdgeId)}>
            <RotateCcw size={15} />
            یال پیش‌فرض
          </button>
          <button type="button" className="btn-popup-3d" onClick={() => openGraph3D(animatedSpec)}>
            <Box size={16} />
            انیمیشن انقباض در ۳بعدی
          </button>
        </div>
      </div>
    </div>
  );
}
