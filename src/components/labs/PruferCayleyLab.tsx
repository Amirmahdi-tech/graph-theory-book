import { Box, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { pruferDecode, pruferEncode } from '../../math/graphAlgorithms';
import type { GraphSpec } from '../../types/graph';
import { usePopUp3D } from '../GraphFigureCard';
import { MathTex } from '../MathTex';
import { RichMathText } from '../RichMathText';
import { PruferDecodeSelfRun, PruferEncodeSelfRun, SelfRunToggle } from './SelfRunPanels';

export function PruferCayleyLab() {
  const { openGraph3D } = usePopUp3D();
  const [seqInput, setSeqInput] = useState('1,1,8,8,1,2');
  const [stepIdx, setStepIdx] = useState(0);
  const [selfRun, setSelfRun] = useState(false);
  const [selfDir, setSelfDir] = useState<'decode' | 'encode'>('decode');

  const parsed = useMemo(() => {
    const tokens = seqInput
      .split(/[,،\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const nums = tokens.map((s) => Number(s));
    // Reject (instead of silently dropping) tokens such as 0, 1.5 or letters
    if (nums.some((x) => !Number.isInteger(x) || x < 1)) {
      return { valid: false as const, error: 'فقط اعداد صحیح مثبت (۱، ۲، ۳، …) جدا شده با ویرگول وارد کنید.' };
    }
    if (nums.length < 1 || nums.length > 7) {
      return { valid: false as const, error: 'طول دنباله باید بین ۱ تا ۷ عدد (برای درخت ۳ تا ۹ رأسی) باشد.' };
    }
    const n = nums.length + 2;
    if (nums.some((x) => x > n)) {
      return {
        valid: false as const,
        error: `برای دنباله‌ای با ${nums.length} عضو، هر عدد باید بین ۱ تا $n=${n}$ باشد.`,
      };
    }
    const decoded = pruferDecode(nums);
    const encoded = pruferEncode(n, decoded.edges);
    return { valid: true as const, code: nums, n, decoded, encoded };
  }, [seqInput]);

  const layoutTree = useMemo(() => {
    if (!parsed.valid) return null;
    const { n, decoded, encoded } = parsed;
    const nodes = Array.from({ length: n }, (_, i) => {
      const idNum = i + 1;
      const angle = ((2 * Math.PI) / n) * i - Math.PI / 2;
      const rx = 125;
      const ry = 80;
      return {
        id: String(idNum),
        label: String(idNum),
        x2d: 180 + Math.cos(angle) * rx,
        y2d: 112 + Math.sin(angle) * ry,
        x3d: Math.cos(angle) * 2.2,
        y3d: Math.sin(angle * 1.5) * 0.65,
        z3d: Math.sin(angle) * 1.8,
      };
    });

    const edges = decoded.edges.map(([u, v], idx) => ({
      id: `pe${idx}`,
      u: String(u),
      v: String(v),
    }));

    const steps = encoded.steps.map((st, idx) => {
      const removedSoFar = encoded.steps.slice(0, idx).map((x) => String(x.leaf));
      const hiddenEdges = edges
        .filter((e) => removedSoFar.includes(e.u) || removedSoFar.includes(e.v))
        .map((e) => e.id);
      return {
        title: `مرحله ${idx + 1}: حذف کوچک‌ترین برگ ($${st.leaf}$)`,
        caption: `کوچک‌ترین برگِ باقی‌مانده $s_{${idx + 1}}=${st.leaf}$ و همسایه‌اش $t_{${idx + 1}}=${st.neighbor}$ است ← حذف رأس $${st.leaf}$ و ثبت $${st.neighbor}$ در دنباله.`,
        hiddenNodes: removedSoFar,
        hiddenEdges,
        activeNodes: [String(st.leaf), String(st.neighbor)],
        nodeColors: { [String(st.leaf)]: 'clay' as const, [String(st.neighbor)]: 'gold' as const },
      };
    });

    const spec: GraphSpec = {
      id: `prufer-${parsed.code.join('-')}`,
      title: `درخت متناظر با کد پرفر $(${parsed.code.join(', ')})$`,
      subtitle: `$n = ${n}$ · تعداد کل درختان نشان‌دار $= ${n}^{${n - 2}} = ${Math.pow(n, n - 2)}$`,
      nodes,
      edges,
      steps,
    };

    return { spec, nodes, edges };
  }, [parsed]);

  const currentDecodeSteps = parsed.valid ? parsed.decoded.steps : [];
  const activeStep = Math.min(stepIdx, Math.max(0, currentDecodeSteps.length - 1));

  return (
    <div className="lab-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Sparkles size={16} color="var(--gold)" />
          آزمایشگاه اثبات ۳ · کارگاه دوطرفه‌ی کد پرفر و قضیه‌ی کیلی
        </strong>
        <button
          type="button"
          className="btn-secondary"
          style={{ minHeight: '38px' }}
          onClick={() => {
            setSeqInput('1,1,8,8,1,2');
            setStepIdx(0);
          }}
        >
          مثال جزوه‌ی ۸: (1,1,8,8,1,2)
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.7rem' }}>
        <label style={{ fontSize: '0.88rem', fontWeight: 600 }}>
          دنباله‌ی <MathTex tex="(n-2)" />-تایی پرفر:
        </label>
        <input
          type="text"
          dir="ltr"
          value={seqInput}
          onChange={(e) => {
            setSeqInput(e.target.value);
            setStepIdx(0);
          }}
          style={{
            minHeight: '44px',
            padding: '0.4rem 0.75rem',
            borderRadius: '10px',
            border: '1px solid var(--line-2)',
            background: 'var(--paper-hi)',
            fontSize: '0.95rem',
            width: '210px',
          }}
        />
        {parsed.valid && (
          <MathTex tex={`n = ${parsed.n},\\quad \\tau(K_{${parsed.n}}) = ${parsed.n}^{${parsed.n - 2}} = ${Math.pow(parsed.n, parsed.n - 2)}`} />
        )}
      </div>

      <SelfRunToggle selfRun={selfRun} onChange={setSelfRun} />

      {!parsed.valid ? (
        <div className="callout callout-warn" role="alert">
          <RichMathText text={parsed.error} />
        </div>
      ) : selfRun ? (
        <div>
          <div className="selfrun-toggle" role="radiogroup" aria-label="جهت">
            <button type="button" role="radio" aria-checked={selfDir === 'decode'} className={`btn-secondary ${selfDir === 'decode' ? 'active' : ''}`} onClick={() => setSelfDir('decode')}>
              دنباله ← درخت
            </button>
            <button type="button" role="radio" aria-checked={selfDir === 'encode'} className={`btn-secondary ${selfDir === 'encode' ? 'active' : ''}`} onClick={() => setSelfDir('encode')}>
              درخت ← دنباله
            </button>
          </div>
          {selfDir === 'decode' ? (
            <PruferDecodeSelfRun code={parsed.code} />
          ) : (
            <PruferEncodeSelfRun n={parsed.n} edges={parsed.decoded.edges} code={parsed.code} />
          )}
        </div>
      ) : (
        layoutTree && (
          <div>
            <div className="figure-svg-wrap" style={{ cursor: 'default' }}>
              <svg viewBox="0 0 360 220" className="figure-svg">
                {layoutTree.edges.map((e, idx) => {
                  const u = layoutTree.nodes.find((n) => n.id === e.u)!;
                  const v = layoutTree.nodes.find((n) => n.id === e.v)!;
                  const visible = idx <= activeStep;
                  const isCurrent = idx === activeStep;
                  return (
                    <line
                      key={e.id}
                      x1={u.x2d}
                      y1={u.y2d}
                      x2={v.x2d}
                      y2={v.y2d}
                      stroke={isCurrent ? 'var(--gold)' : visible ? 'var(--teal)' : 'var(--line)'}
                      strokeWidth={isCurrent ? 3.8 : visible ? 2.6 : 1.3}
                      strokeDasharray={visible ? undefined : '4 4'}
                    />
                  );
                })}
                {layoutTree.nodes.map((n) => {
                  const st = currentDecodeSteps[activeStep];
                  const isEndpoint = st && (String(st.s) === n.id || String(st.t) === n.id);
                  return (
                    <g key={n.id}>
                      <circle
                        cx={n.x2d}
                        cy={n.y2d}
                        r={isEndpoint ? 13 : 11}
                        fill={isEndpoint ? 'var(--gold)' : 'var(--lapis)'}
                        stroke="var(--paper-hi)"
                        strokeWidth={2.2}
                      />
                      <text x={n.x2d} y={n.y2d + 1} fontSize="11" fontWeight="700" fill="#fff" textAnchor="middle" dominantBaseline="middle">
                        {n.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {currentDecodeSteps[activeStep] && (
              <div className="hint-box" style={{ marginTop: '0.6rem' }}>
                <strong>گام {activeStep + 1} از {currentDecodeSteps.length} (ساخت درخت از دنباله):</strong>{' '}
                {activeStep < parsed.code.length ? (
                  <span>
                    کوچک‌ترین عدد از <MathTex tex="N" /> که در باقی‌مانده‌ی دنباله نیست{' '}
                    <MathTex tex={`s_{${activeStep + 1}} = ${currentDecodeSteps[activeStep].s}`} /> است؛ آن را به{' '}
                    <MathTex tex={`t_{${activeStep + 1}} = ${currentDecodeSteps[activeStep].t}`} /> وصل می‌کنیم.
                  </span>
                ) : (
                  <span>
                    دو عضو باقی‌مانده در <MathTex tex="N" /> یعنی{' '}
                    <MathTex tex={`(${currentDecodeSteps[activeStep].s}, ${currentDecodeSteps[activeStep].t})`} />{' '}
                    با آخرین یال به هم وصل می‌شوند!
                  </span>
                )}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.65rem' }}>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={activeStep === 0}
                  onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                >
                  <ChevronRight size={16} />
                  گام قبل
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={activeStep >= currentDecodeSteps.length - 1}
                  onClick={() => setStepIdx((s) => Math.min(currentDecodeSteps.length - 1, s + 1))}
                >
                  گام بعد
                  <ChevronLeft size={16} />
                </button>
              </div>
              <button
                type="button"
                className="btn-popup-3d"
                onClick={() => openGraph3D(layoutTree.spec)}
              >
                <Box size={16} />
                هرس برگ‌به‌برگ در ۳بعدی
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}
