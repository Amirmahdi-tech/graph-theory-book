import { Box, Eye } from 'lucide-react';
import { createContext, useContext, useMemo } from 'react';
import type { GraphSpec, SemanticColorGroup } from '../types/graph';
import {
  computeFigureGeometry2D,
  computeVertexLabels2D,
  type EdgeGeometry2D,
} from '../math/figureGeometry2d';
import type { ProofSpec } from '../types/proof';
import { describeGraphForScreenReader, plainMathText } from '../math/describeGraph';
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
  /** Lite / 2D mode: 3D disabled, viewers fall back to the 2D SVG figures */
  liteMode?: boolean;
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

interface GraphSvgProps {
  spec: GraphSpec;
  stepIndex?: number;
  compact?: boolean;
}

/** Pure 2D SVG rendering of a figure (also used by the lite / 2D mode viewer). */
export function GraphSvg({ spec, stepIndex, compact = false }: GraphSvgProps) {
  const activeStepIdx = stepIndex ?? spec.defaultStep ?? 0;
  const step = spec.steps?.[activeStepIdx];

  const hiddenNodes = new Set(step?.hiddenNodes ?? []);
  const hiddenEdges = new Set(step?.hiddenEdges ?? []);
  const activeNodes = new Set(step?.activeNodes ?? []);
  const activeEdges = new Set(step?.activeEdges ?? []);

  const { geometry, vertexLabels } = useMemo(() => {
    const vl = computeVertexLabels2D(spec.nodes, spec.edges, hiddenNodes, hiddenEdges);
    return {
      vertexLabels: vl,
      geometry: computeFigureGeometry2D(spec.nodes, spec.edges, hiddenNodes, hiddenEdges, { vertexLabels: vl }),
    };
  }, [spec, activeStepIdx]);
  const edgeById = new Map(spec.edges.map((e) => [e.id, e]));

  const renderEdgePath = (g: EdgeGeometry2D) => {
    const e = edgeById.get(g.id);
    if (!e) return null;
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

    return (
      <g key={e.id} opacity={opacity}>
        <path
          d={g.d}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={dash}
          strokeLinecap="round"
        />
        {g.labelText &&
          (g.isLoop ? (
            <text
              x={g.labelX}
              y={g.labelY}
              fontSize="11"
              fontWeight="700"
              fill={stroke}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {g.labelText}
            </text>
          ) : (
            <g>
              <rect
                x={g.labelX - g.pillW / 2}
                y={g.labelY - 9}
                width={g.pillW}
                height={18}
                rx={5}
                fill="var(--paper-hi)"
                stroke="var(--line)"
                strokeWidth={1}
              />
              <text
                x={g.labelX}
                y={g.labelY + 1}
                fontSize="10.5"
                fontWeight="700"
                fill={stroke}
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {g.labelText}
              </text>
            </g>
          ))}
      </g>
    );
  };

  return (
    <svg
      className="figure-svg"
      viewBox="0 0 360 220"
      style={compact ? { maxHeight: '210px' } : undefined}
      role="img"
      aria-label={describeGraphForScreenReader(spec, activeStepIdx)}
    >
      {geometry.map(renderEdgePath)}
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
              x={vertexLabels.get(n.id)?.x ?? n.x2d}
              y={vertexLabels.get(n.id)?.y ?? n.y2d - 20}
              fontSize="12"
              fontWeight="700"
              fill="var(--ink)"
              textAnchor="middle"
              dominantBaseline="central"
              style={{ fontFamily: "'Yekan Bakh', sans-serif" }}
            >
              {formatMathLabel(n.label)}
            </text>
          </g>
        );
      })}
    </svg>
  );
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
  const { openGraph3D, liteMode } = usePopUp3D();
  const activeStepIdx = stepIndex ?? spec.defaultStep ?? 0;
  const step = spec.steps?.[activeStepIdx];
  const plainTitle = plainMathText(spec.title);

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
          {liteMode ? 'لمس برای نمای مرحله‌ای' : 'لمس برای ۳بعدی'}
        </span>
      </div>

      <div
        className="figure-svg-wrap"
        role="button"
        tabIndex={0}
        aria-label={liteMode ? `بازکردن نمای مرحله‌ای برای ${plainTitle}` : `بازکردن نمای سه‌بعدی برای ${plainTitle}`}
        onClick={() => openGraph3D(spec, activeStepIdx)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openGraph3D(spec, activeStepIdx);
          }
        }}
      >
        <GraphSvg spec={spec} stepIndex={activeStepIdx} compact={compact} />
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
          {liteMode ? 'نمایش مرحله‌ای (۲بعدی)' : 'نمایش سه‌بعدی Pop-Up'}
        </button>
      </div>
    </figure>
  );
}
