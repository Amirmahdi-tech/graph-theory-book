import { ArrowLeft, Box, GitFork, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PROOFS } from '../data/proofs';
import { THEOREM_MAP_NODES } from '../data/theoremMap';
import { usePopUp3D } from './GraphFigureCard';
import { MathTex } from './MathTex';
import { RichMathText } from './RichMathText';

interface TheoremDependencyMapProps {
  onJumpToProof: (pageId: number, proofId: string) => void;
}

export function TheoremDependencyMap({ onJumpToProof }: TheoremDependencyMapProps) {
  const { openProofTheater3D } = usePopUp3D();
  const [selectedKey, setSelectedKey] = useState<string>('handshaking');

  const nodeByKey = useMemo(
    () => new Map(THEOREM_MAP_NODES.map((n) => [n.proofKey, n])),
    []
  );

  const selectedNode = nodeByKey.get(selectedKey) ?? THEOREM_MAP_NODES[0];
  const selectedProof = PROOFS[selectedNode.proofKey];

  const prereqs = useMemo(() => new Set(selectedNode.dependsOn), [selectedNode]);
  const dependents = useMemo(
    () =>
      new Set(
        THEOREM_MAP_NODES.filter((n) => n.dependsOn.includes(selectedNode.proofKey)).map(
          (n) => n.proofKey
        )
      ),
    [selectedNode]
  );

  const nodeW = 114;
  const nodeH = 44;

  return (
    <section className="dep-map-card" aria-label="نقشه‌ی تعاملی وابستگی قضیه‌ها">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.55rem' }}>
        <div className="callout-title" style={{ margin: 0 }}>
          <GitFork size={17} color="var(--lapis)" />
          نقشه‌ی تعاملی وابستگی ۱۵ برهان میان‌ترم
        </div>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', fontSize: '0.76rem' }}>
          <span className="badge badge-gold">انتخاب‌شده</span>
          <span className="badge badge-lapis">پیش‌نیاز</span>
          <span className="badge badge-teal">نتیجه‌ی مستقیم</span>
        </div>
      </div>

      <p style={{ margin: '0 0 0.65rem', fontSize: '0.86rem', color: 'var(--ink-2)' }}>
        روی هر قضیه بزنید تا ببینید به کدام برهان‌ها تکیه دارد و چه نتایجی از آن زاده می‌شوند؛ سپس مستقیم به صفحه‌ی برهان یا تئاتر ۳بعدی‌اش بپرید!
      </p>

      <div className="dep-map-scroll">
        <svg viewBox="0 0 720 392" className="dep-map-svg" role="img" aria-label="گراف وابستگی ۱۵ برهان">
          <defs>
            <marker id="dep-arrow-muted" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M 0 0.8 L 6 3.5 L 0 6.2 z" fill="var(--ink-3)" />
            </marker>
            <marker id="dep-arrow-lapis" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M 0 0.8 L 6 3.5 L 0 6.2 z" fill="var(--lapis)" />
            </marker>
            <marker id="dep-arrow-teal" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M 0 0.8 L 6 3.5 L 0 6.2 z" fill="var(--teal)" />
            </marker>
          </defs>

          {/* Dependency arrows: prerequisite -> dependent */}
          {THEOREM_MAP_NODES.flatMap((child) =>
            child.dependsOn.map((parentKey) => {
              const parent = nodeByKey.get(parentKey);
              if (!parent) return null;

              const isIncoming = child.proofKey === selectedNode.proofKey;
              const isOutgoing = parent.proofKey === selectedNode.proofKey;
              const isActive = isIncoming || isOutgoing;

              const sx = parent.x;
              const sy = parent.y + nodeH / 2;
              const ex = child.x;
              const ey = child.y - nodeH / 2 - 3;
              const my = (sy + ey) / 2;
              const d = `M ${sx} ${sy} C ${sx} ${my}, ${ex} ${my}, ${ex} ${ey}`;

              const stroke = isIncoming
                ? 'var(--lapis)'
                : isOutgoing
                ? 'var(--teal)'
                : 'var(--line-2)';
              const marker = isIncoming
                ? 'url(#dep-arrow-lapis)'
                : isOutgoing
                ? 'url(#dep-arrow-teal)'
                : 'url(#dep-arrow-muted)';

              return (
                <path
                  key={`${parentKey}->${child.proofKey}`}
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={isActive ? 2.6 : 1.35}
                  opacity={isActive ? 1 : 0.45}
                  markerEnd={marker}
                />
              );
            })
          )}

          {/* Theorem nodes */}
          {THEOREM_MAP_NODES.map((node) => {
            const isSelected = node.proofKey === selectedNode.proofKey;
            const isPrereq = prereqs.has(node.proofKey);
            const isDep = dependents.has(node.proofKey);
            const isRelated = isSelected || isPrereq || isDep;

            const fill = isSelected
              ? 'var(--gold-soft)'
              : isPrereq
              ? 'var(--lapis-soft)'
              : isDep
              ? 'var(--teal-soft)'
              : 'var(--paper-hi)';
            const stroke = isSelected
              ? 'var(--gold)'
              : isPrereq
              ? 'var(--lapis)'
              : isDep
              ? 'var(--teal)'
              : 'var(--line-2)';

            return (
              <g
                key={node.proofKey}
                style={{ cursor: 'pointer' }}
                opacity={isRelated ? 1 : 0.62}
                onClick={() => setSelectedKey(node.proofKey)}
              >
                <rect
                  x={node.x - nodeW / 2}
                  y={node.y - nodeH / 2}
                  width={nodeW}
                  height={nodeH}
                  rx={10}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isSelected ? 2.6 : isRelated ? 2 : 1.2}
                />
                <text
                  x={node.x}
                  y={node.y + 1}
                  fontSize="10.8"
                  fontWeight={isSelected ? '700' : '600'}
                  fill="var(--ink)"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{ fontFamily: "'Yekan Bakh', sans-serif" }}
                >
                  {node.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Theorem Detail Panel */}
      {selectedProof && (
        <div className="dep-detail-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <strong style={{ color: 'var(--lapis)', fontSize: '0.98rem' }}>
              <RichMathText text={selectedProof.title} />
            </strong>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              <span className="badge badge-lapis">صفحه‌ی {selectedNode.pageId}</span>
              <span className="badge badge-gold">
                <RichMathText text={selectedProof.techniqueTag} />
              </span>
            </div>
          </div>

          <p style={{ margin: '0.2rem 0 0.45rem', fontSize: '0.9rem', color: 'var(--ink-2)' }}>
            <RichMathText text={selectedProof.statementText} />{' '}
            {selectedProof.statementTex && <MathTex tex={selectedProof.statementTex} />}
          </p>

          <div style={{ fontSize: '0.86rem', color: 'var(--ink-2)', marginBottom: '0.6rem' }}>
            <Sparkles size={14} color="var(--gold)" style={{ verticalAlign: 'middle', marginLeft: 4 }} />
            <strong>ایده‌ی کلیدی:</strong> <RichMathText text={selectedProof.goldenIdea} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.55rem' }}>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'center', fontSize: '0.8rem' }}>
              {selectedNode.dependsOn.length > 0 && (
                <>
                  <span style={{ color: 'var(--ink-3)' }}>پیش‌نیازها:</span>
                  {selectedNode.dependsOn.map((pk) => {
                    const pn = nodeByKey.get(pk);
                    if (!pn) return null;
                    return (
                      <button
                        key={pk}
                        type="button"
                        className="btn-secondary"
                        style={{ minHeight: '32px', padding: '0.15rem 0.55rem', fontSize: '0.78rem' }}
                        onClick={() => setSelectedKey(pk)}
                      >
                        {pn.shortLabel}
                      </button>
                    );
                  })}
                </>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onJumpToProof(selectedNode.pageId, selectedNode.proofId)}
              >
                <ArrowLeft size={15} />
                رفتن به صفحه و برهان
              </button>
              <button
                type="button"
                className="btn-popup-3d"
                onClick={() => openProofTheater3D(selectedProof, 0)}
              >
                <Box size={16} />
                تئاتر سه‌بعدی مستقیم
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
