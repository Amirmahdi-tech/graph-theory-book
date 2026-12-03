import { Box, Calculator } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  countSpanningTreesKirchhoff,
  specifiedDegreeTrees,
} from '../../math/graphAlgorithms';
import type { GraphEdge, GraphNode, GraphSpec } from '../../types/graph';
import { usePopUp3D } from '../GraphFigureCard';
import { MathTex } from '../MathTex';
import { RichMathText } from '../RichMathText';

interface KirchhoffPreset {
  id: string;
  label: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

const KIRCHHOFF_PRESETS: KirchhoffPreset[] = [
  {
    id: 'fig212',
    label: 'مثال کتاب شکل ۲-۱۲ ($\\tau = 864$)',
    nodes: [
      { id: 'v1', label: 'v1', x2d: 180, y2d: 180, x3d: 0, y3d: -1.2, z3d: 0 },
      { id: 'v2', label: 'v2', x2d: 90, y2d: 135, x3d: -1.4, y3d: -0.4, z3d: 0.7 },
      { id: 'v3', label: 'v3', x2d: 270, y2d: 135, x3d: 1.4, y3d: -0.4, z3d: -0.7 },
      { id: 'v4', label: 'v4', x2d: 90, y2d: 75, x3d: -1.4, y3d: 0.5, z3d: -0.7 },
      { id: 'v5', label: 'v5', x2d: 270, y2d: 75, x3d: 1.4, y3d: 0.5, z3d: 0.7 },
      { id: 'v6', label: 'v6', x2d: 180, y2d: 32, x3d: 0, y3d: 1.4, z3d: 0 },
      { id: 'v7', label: 'v7', x2d: 280, y2d: 180, x3d: 1.6, y3d: -1.3, z3d: 0.2 },
      { id: 'v8', label: 'v8', x2d: 280, y2d: 32, x3d: 1.6, y3d: 1.4, z3d: 0.2 },
    ],
    edges: [
      ['v1', 'v2'], ['v1', 'v3'], ['v1', 'v5'], ['v1', 'v6'], ['v1', 'v7'],
      ['v2', 'v3'], ['v2', 'v4'], ['v2', 'v5'], ['v2', 'v6'],
      ['v3', 'v4'], ['v3', 'v5'], ['v3', 'v6'],
      ['v4', 'v5'], ['v4', 'v6'], ['v5', 'v6'], ['v6', 'v8'],
    ].map(([u, v], i) => ({ id: `k${i}`, u, v })),
  },
  {
    id: 'k4',
    label: 'گراف کامل $K_4$ ($\\tau = 16$)',
    nodes: [
      { id: '1', label: '1', x2d: 115, y2d: 50, x3d: -1.1, y3d: 1, z3d: 0.8 },
      { id: '2', label: '2', x2d: 245, y2d: 50, x3d: 1.1, y3d: 1, z3d: -0.8 },
      { id: '3', label: '3', x2d: 245, y2d: 170, x3d: 1.1, y3d: -0.8, z3d: 0.8 },
      { id: '4', label: '4', x2d: 115, y2d: 170, x3d: -1.1, y3d: -0.8, z3d: -0.8 },
    ],
    edges: [
      ['1', '2'], ['1', '3'], ['1', '4'], ['2', '3'], ['2', '4'], ['3', '4'],
    ].map(([u, v], i) => ({ id: `e${i}`, u, v })),
  },
];

export function DegreeCountKirchhoffLab() {
  const { openGraph3D } = usePopUp3D();
  const [nVal, setNVal] = useState(4);
  const [kVal, setKVal] = useState(1);

  const [presetIdx, setPresetIdx] = useState(0);
  const [delRow, setDelRow] = useState(7);
  const [delCol, setDelCol] = useState(7);

  const safeK = Math.min(kVal, nVal - 1);
  const tnkValue = useMemo(() => specifiedDegreeTrees(nVal, safeK), [nVal, safeK]);

  const preset = KIRCHHOFF_PRESETS[presetIdx];
  const rIdx = Math.min(delRow, preset.nodes.length - 1);
  const cIdx = Math.min(delCol, preset.nodes.length - 1);

  const kirchhoff = useMemo(
    () => countSpanningTreesKirchhoff(preset.nodes, preset.edges, rIdx, cIdx),
    [preset, rIdx, cIdx]
  );

  const spec3D: GraphSpec = {
    id: `kirchhoff-${preset.id}`,
    title: preset.label,
    subtitle: `تعداد درختان فراگیر از قضیه‌ی ماتریس کیرشهف $= ${kirchhoff.tau}$`,
    nodes: preset.nodes,
    edges: preset.edges,
  };

  return (
    <div className="lab-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Calculator size={16} color="var(--teal)" />
          <span>آزمایشگاه اثبات ۴ · شمارش <MathTex tex="T(n, k)" /> و قضیه‌ی ماتریس کیرشهف</span>
        </strong>
      </div>

      {/* Part A: T(n, k) Calculator */}
      <div className="callout callout-note" style={{ marginTop: 0 }}>
        <div className="callout-title">بخش الف · ماشین‌حساب زنده‌ی قضیه‌ی ۲-۳-۶: <MathTex tex="T(n, k)" /></div>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', margin: '0.5rem 0' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <span><MathTex tex="n" /> (تعداد رئوس): <strong>{nVal}</strong></span>
            <input
              type="range"
              min={3}
              max={10}
              value={nVal}
              onChange={(e) => setNVal(Number(e.target.value))}
            />
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <span><MathTex tex="k" /> (درجه رأس مشخص): <strong>{safeK}</strong></span>
            <input
              type="range"
              min={1}
              max={nVal - 1}
              value={safeK}
              onChange={(e) => setKVal(Number(e.target.value))}
            />
          </label>
        </div>
        <MathTex
          tex={`T(${nVal}, ${safeK}) = \\binom{${nVal - 2}}{${safeK - 1}} (${nVal - 1})^{${nVal - safeK - 1}} = ${tnkValue.toLocaleString('en-US')}`}
          block
        />
      </div>

      {/* Part B: Interactive Kirchhoff Matrix Q* */}
      <div style={{ marginTop: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <strong>بخش ب · ماتریس لاپلاسین <MathTex tex="Q" /> و حذف سطر و ستون دلخواه</strong>
          <div className="tab-strip" style={{ margin: 0 }}>
            {KIRCHHOFF_PRESETS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                className={`tab-btn ${presetIdx === idx ? 'active' : ''}`}
                style={{ minWidth: '130px' }}
                onClick={() => {
                  setPresetIdx(idx);
                  setDelRow(p.nodes.length - 1);
                  setDelCol(p.nodes.length - 1);
                }}
              >
                <RichMathText text={p.label} />
              </button>
            ))}
          </div>
        </div>

        <p style={{ margin: '0 0 0.5rem', fontSize: '0.86rem', color: 'var(--ink-2)' }}>
          روی هر درایه‌ی ماتریس <MathTex tex="Q" /> کلیک کنید تا سطر <MathTex tex="s" /> و ستون <MathTex tex="t" /> خط بخورد و ببینید دترمینان <MathTex tex="(-1)^{s+t}\det(Q^*)" /> همیشه عدد ثابتی می‌دهد:
        </p>

        <div style={{ overflowX: 'auto' }}>
          <table className="math-matrix-table">
            <thead>
              <tr>
                <th>Q</th>
                {preset.nodes.map((n, ci) => (
                  <th key={n.id} className={ci === cIdx ? 'hl' : ''}>
                    {n.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {kirchhoff.Q.map((row, ri) => (
                <tr key={ri}>
                  <th className={ri === rIdx ? 'hl' : ''}>{preset.nodes[ri].label}</th>
                  {row.map((val, ci) => {
                    const crossed = ri === rIdx || ci === cIdx;
                    return (
                      <td
                        key={ci}
                        className={crossed ? 'hl' : ''}
                        style={crossed ? { opacity: 0.45, textDecoration: 'line-through' } : undefined}
                        onClick={() => {
                          setDelRow(ri);
                          setDelCol(ci);
                        }}
                      >
                        {val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.65rem' }}>
          <MathTex
            tex={`(-1)^{${rIdx + 1}+${cIdx + 1}} \\det(Q^*) = ${((rIdx + cIdx) % 2 === 0 ? 1 : -1)} \\times (${kirchhoff.rawDet}) = ${kirchhoff.tau}`}
          />
          <button type="button" className="btn-popup-3d" onClick={() => openGraph3D(spec3D)}>
            <Box size={16} />
            مشاهده گراف در ۳بعدی
          </button>
        </div>
      </div>
    </div>
  );
}
