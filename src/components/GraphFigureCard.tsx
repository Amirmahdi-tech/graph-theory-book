import { Box, Eye } from 'lucide-react';
import { createContext, useContext } from 'react';
import type { GraphEdge, GraphSpec, SemanticColorGroup } from '../types/graph';
import type { ProofSpec } from '../types/proof';
import { formatMathLabel } from '../math/formatLabel';
import { RichMathText } from './RichMathText';

export interface PopUp3DContextValue {
  openGraph3D: (spec: GraphSpec, initialStep?: number) => void;
  openCompare3D: (
    left: GraphSpec,
    right: GraphSpec,
    leftLabel: string,
    rightLabel: string,
    title: string
  ) => void;
  openProofTheater3D: (proof: ProofSpec, initialStep?: number) => void;
}

export const PopUp3DContext = createContext<PopUp3DContextValue | null>(null);

export function usePopUp3D(): PopUp3DContextValue {
  const ctx = useContext(PopUp3DContext);
  if (!ctx) throw new Error('usePopUp3D must be used inside PopUp3DProvider');
  return ctx;
}

export function svgColorVar(group?: SemanticColorGroup | 'dashed'): string {
  switch (group) {
    case 'lapis':
      return 'var(--lapis)';
    case 'gold':
      return 'var(--gold)';
    case 'teal':
      return 'var(--teal)';
    case 'clay':
      return 'var(--clay)';
    case 'muted':
      return 'var(--ink-3)';
    default:
      return 'var(--ink-2)';
  }
}

interface GraphFigureCardProps {
  spec: GraphSpec;
  stepIndex?: number;
  compact?: boolean;
  caption?: string;
}

export function GraphFigureCard({
  spec,
  stepIndex,
  compact = false,
  caption,
}: GraphFigureCardProps) {
  const { openGraph3D } = usePopUp3D();
  const activeStepIdx = stepIndex ?? spec.defaultStep ?? 0;
  const step = spec.steps?.[activeStepIdx];

  const hiddenNodes = new Set(step?.hiddenNodes ?? []);
  const hiddenEdges = new Set(step?.hiddenEdges ?? []);
  const activeNodes = new Set(step?.activeNodes ?? []);
  const activeEdges = new Set(step?.activeEdges ?? []);

  const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]));

  const renderEdgePath = (e: GraphEdge) => {
    if (hiddenEdges.has(e.id)) return null;
    const u = nodeMap.get(e.u);
    const v = nodeMap.get(e.v);
    if (!u || !v) return null;

    const isAct = activeEdges.has(e.id);
    const styleGroup = step?.edgeColors?.[e.id] ?? e.style;
    const stroke =
      styleGroup && styleGroup !== 'dashed'
        ? svgColorVar(styleGroup)
        : isAct
        ? 'var(--lapis)'
        : 'var(--ink-2)';
    const strokeWidth = isAct ? 3.5 : 2.1;
    const dash = styleGroup === 'dashed' ? '5 4' : undefined;
    const opacity = styleGroup === 'dashed' ? 0.45 : 1;

    if (e.isLoop || e.u === e.v) {
      const ang = e.loopAngle ?? -Math.PI / 2;
      const ux = Math.cos(ang);
      const uy = Math.sin(ang);
      const px = -uy;
      const py = ux;
      const c1x = u.x2d + ux * 46 + px * 26;
      const c1y = u.y2d + uy * 46 + py * 26;
      const c2x = u.x2d + ux * 46 - px * 26;
      const c2y = u.y2d + uy * 46 - py * 26;
      const d = `M ${u.x2d} ${u.y2d} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${u.x2d} ${u.y2d}`;
      return (
        <g key={e.id} opacity={opacity}>
          <path
            d={d}
            fill="none"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={dash}
            strokeLinecap="round"
          />
          {e.label && (
            <text
              x={u.x2d + ux * 43}
              y={u.y2d + uy * 43}
              fontSize="11"
              fontWeight="700"
              fill={stroke}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {formatMathLabel(e.label)}
            </text>
          )}
        </g>
      );
    }

    const mx = (u.x2d + v.x2d) / 2;
    const my = (u.y2d + v.y2d) / 2;
    const dx = v.x2d - u.x2d;
    const dy = v.y2d - u.y2d;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;
    const offset = (e.curve ?? 0) * Math.max(24, len * 0.28);
    const cx = mx + nx * offset;
    const cy = my + ny * offset;

    const d = `M ${u.x2d} ${u.y2d} Q ${cx} ${cy} ${v.x2d} ${v.y2d}`;
    // Point on quadratic Bezier at t = 0.5
    const lx = 0.25 * u.x2d + 0.5 * cx + 0.25 * v.x2d;
    const ly = 0.25 * u.y2d + 0.5 * cy + 0.25 * v.y2d;
    const rawLabel = e.weight !== undefined ? String(e.weight) : e.label;
    const labelText = rawLabel ? formatMathLabel(rawLabel) : undefined;
    const pillW = labelText ? Math.max(22, labelText.length * 7.8 + 10) : 22;

    return (
      <g key={e.id} opacity={opacity}>
        <path
          d={d}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={dash}
          strokeLinecap="round"
        />
        {labelText && (
          <g>
            <rect
              x={lx - pillW / 2}
              y={ly - 9}
              width={pillW}
              height={18}
              rx={5}
              fill="var(--paper-hi)"
              stroke="var(--line)"
              strokeWidth={1}
            />
            <text
              x={lx}
              y={ly + 1}
              fontSize="10.5"
              fontWeight="700"
              fill={stroke}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {labelText}
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <figure className="figure-card">
      <div className="figure-top">
        <div>
          <div className="figure-title">
            <RichMathText text={spec.title} />
          </div>
          {spec.subtitle && (
            <div className="figure-subtitle">
              <RichMathText text={spec.subtitle} />
            </div>
          )}
        </div>
        <span className="badge badge-lapis">
          <Eye size={13} />
          لمس برای ۳بعدی
        </span>
      </div>

      <div
        className="figure-svg-wrap"
        role="button"
        tabIndex={0}
        aria-label={`بازکردن نمای سه‌بعدی برای ${spec.title}`}
        onClick={() => openGraph3D(spec, activeStepIdx)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openGraph3D(spec, activeStepIdx);
          }
        }}
      >
        <svg
          className="figure-svg"
          viewBox="0 0 360 220"
          style={compact ? { maxHeight: '210px' } : undefined}
        >
          {spec.edges.map(renderEdgePath)}
          {spec.nodes.map((n) => {
            if (hiddenNodes.has(n.id)) return null;
            const isAct = activeNodes.has(n.id);
            const group = step?.nodeColors?.[n.id] ?? n.group ?? 'lapis';
            const fill = svgColorVar(group);
            return (
              <g key={n.id}>
                {isAct && (
                  <circle
                    cx={n.x2d}
                    cy={n.y2d}
                    r={17}
                    fill="none"
                    stroke={fill}
                    strokeWidth={2}
                    strokeOpacity={0.45}
                  />
                )}
                <circle
                  cx={n.x2d}
                  cy={n.y2d}
                  r={isAct ? 12.5 : 10.5}
                  fill={fill}
                  stroke="var(--paper-hi)"
                  strokeWidth={2.4}
                />
                <text
                  x={n.x2d}
                  y={n.y2d - 16}
                  fontSize="12"
                  fontWeight="700"
                  fill="var(--ink)"
                  textAnchor="middle"
                  style={{ fontFamily: "'Yekan Bakh', sans-serif" }}
                >
                  {formatMathLabel(n.label)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="figure-actions">
        <span className="figure-subtitle">
          <RichMathText text={caption ?? step?.caption ?? 'روی شکل بزنید تا به صورت کتاب Pop-Up سه‌بعدی شود'} />
        </span>
        <button
          type="button"
          className="btn-popup-3d"
          onClick={() => openGraph3D(spec, activeStepIdx)}
        >
          <Box size={16} />
          نمایش سه‌بعدی Pop-Up
        </button>
      </div>
    </figure>
  );
}
