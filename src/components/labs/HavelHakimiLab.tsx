import { Box, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  buildGraphFromGraphicSequence,
  havelHakimiTrace,
} from '../../math/graphAlgorithms';
import type { GraphSpec } from '../../types/graph';
import { usePopUp3D } from '../GraphFigureCard';
import { MathTex } from '../MathTex';
import { HavelHakimiSelfRun, SelfRunToggle } from './SelfRunPanels';

const HH_PRESETS = [
  { id: 'ex126', label: 'مثال ۱-۲-۶ کتاب: (5,3,3,3,2,2,1,1)', seq: '5,3,3,3,2,2,1,1' },
  { id: 'bm156', label: 'بوندی و مورتی: (6,6,5,4,3,3,1)', seq: '6,6,5,4,3,3,1' },
  { id: 'ex14', label: 'ساده: (3,3,2,2,2)', seq: '3,3,2,2,2' },
];

export function HavelHakimiLab() {
  const { openGraph3D } = usePopUp3D();
  const [seqText, setSeqText] = useState('5,3,3,3,2,2,1,1');
  const [selfRun, setSelfRun] = useState(false);

  const parsed = useMemo(() => {
    const raw = seqText
      .split(/[,،\s-]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (raw.length === 0) {
      return { validInput: false as const, error: 'یک دنباله از اعداد صحیح وارد کنید (مثلاً 5,3,3,3,2,2,1,1).' };
    }
    const nums = raw.map((s) => Number(s));
    if (nums.some((x) => !Number.isInteger(x)) || nums.length > 12) {
      return { validInput: false as const, error: 'لطفاً بین ۱ تا ۱۲ عدد صحیح وارد کنید.' };
    }
    const trace = havelHakimiTrace(nums);
    const built = trace.graphic ? buildGraphFromGraphicSequence(nums) : null;
    const spec: GraphSpec | null = built
      ? {
          id: `hh-built-${nums.join('-')}`,
          title: `گراف ساده‌ی متناظر با دنباله‌ی $(${nums.join(', ')})$`,
          subtitle: 'ساخته‌شده با الگوریتم هاول-حکیمی (هر رأس به بزرگ‌ترین درجات باقی‌مانده وصل شد)',
          nodes: built.nodes,
          edges: built.edges,
        }
      : null;

    return { validInput: true as const, nums, trace, built, spec };
  }, [seqText]);

  return (
    <div className="lab-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.55rem' }}>
        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Sparkles size={16} color="var(--gold)" />
          آزمایشگاه هاول-حکیمی · آیا این دنباله «گرافی» است؟
        </strong>
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
          {HH_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="btn-secondary"
              style={{ minHeight: '34px', padding: '0.15rem 0.6rem', fontSize: '0.78rem' }}
              onClick={() => setSeqText(p.seq)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <p style={{ margin: '0 0 0.6rem', fontSize: '0.88rem', color: 'var(--ink-2)' }}>
        هر گام: دنباله را <strong>نزولی مرتب</strong> می‌کنیم، بزرگ‌ترین عدد (<MathTex tex="d_1" />) را برمی‌داریم و از{' '}
        <MathTex tex="d_1" /> عدد بعدی هر کدام <strong>۱ واحد کم</strong> می‌کنیم تا یا به تمام صفر برسیم (گرافی) یا به عدد منفی بخوریم (غیرگرافی):
      </p>

      <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
        <label style={{ fontSize: '0.88rem', fontWeight: 600 }}>دنباله‌ی درجات:</label>
        <input
          type="text"
          dir="ltr"
          value={seqText}
          onChange={(e) => setSeqText(e.target.value)}
          style={{
            minHeight: '42px',
            padding: '0.35rem 0.7rem',
            borderRadius: '10px',
            border: '1px solid var(--line-2)',
            background: 'var(--paper-hi)',
            fontSize: '0.94rem',
            width: '230px',
          }}
        />
        {parsed.validInput && !selfRun && (
          <span className={`badge ${parsed.trace.graphic ? 'badge-teal' : 'badge-clay'}`}>
            {parsed.trace.graphic ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
            {parsed.trace.graphic ? 'گرافی است ✓' : 'گرافی نیست ✗'}
          </span>
        )}
      </div>

      <SelfRunToggle selfRun={selfRun} onChange={setSelfRun} />

      {!parsed.validInput ? (
        <div className="callout callout-warn">{parsed.error}</div>
      ) : selfRun ? (
        <HavelHakimiSelfRun start={parsed.nums} />
      ) : (
        <div>
          {parsed.trace.steps.length > 0 && (
            <div className="callout callout-note" style={{ marginTop: 0 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                ردپای کاهش مرحله‌به‌مرحله:
              </div>
              <ol style={{ margin: 0, paddingRight: '1.25rem', fontSize: '0.88rem' }}>
                {parsed.trace.steps.map((st, idx) => (
                  <li key={idx} style={{ marginBottom: '0.25rem' }}>
                    <span dir="ltr" style={{ display: 'inline-block', fontFamily: 'monospace' }}>
                      ({st.before.join(', ')})
                    </span>
                    {' ← '}
                    حذف <MathTex tex={String(st.removed)} /> و کسر ۱ از {st.removed} عدد بعدی
                    {' ← '}
                    <span dir="ltr" style={{ display: 'inline-block', fontFamily: 'monospace', fontWeight: 700, color: st.valid ? 'var(--teal)' : 'var(--clay)' }}>
                      ({st.after.join(', ')})
                    </span>
                    {st.reason ? ` (${st.reason})` : ''}
                  </li>
                ))}
              </ol>
            </div>
          )}

          <p style={{ margin: '0.4rem 0 0.65rem', fontSize: '0.88rem', color: parsed.trace.graphic ? 'var(--teal)' : 'var(--clay)', fontWeight: 600 }}>
            {parsed.trace.reason}
          </p>

          {parsed.built && parsed.spec && (
            <div>
              <div className="figure-svg-wrap" style={{ cursor: 'default' }}>
                <svg viewBox="0 0 360 220" className="figure-svg" style={{ maxHeight: '205px' }}>
                  {parsed.built.edges.map((e) => {
                    const u = parsed.built!.nodes.find((n) => n.id === e.u)!;
                    const v = parsed.built!.nodes.find((n) => n.id === e.v)!;
                    return (
                      <line
                        key={e.id}
                        x1={u.x2d}
                        y1={u.y2d}
                        x2={v.x2d}
                        y2={v.y2d}
                        stroke="var(--ink-2)"
                        strokeWidth={2}
                      />
                    );
                  })}
                  {parsed.built.nodes.map((n, i) => (
                    <g key={n.id}>
                      <circle
                        cx={n.x2d}
                        cy={n.y2d}
                        r={10.5}
                        fill={i === 0 ? 'var(--gold)' : 'var(--lapis)'}
                        stroke="var(--paper-hi)"
                        strokeWidth={2.2}
                      />
                      <text x={n.x2d} y={n.y2d - 15} fontSize="11" fontWeight="700" fill="var(--ink)" textAnchor="middle">
                        {n.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.6rem' }}>
                <button
                  type="button"
                  className="btn-popup-3d"
                  onClick={() => openGraph3D(parsed.spec!)}
                >
                  <Box size={16} />
                  مشاهده‌ی گراف ساخته‌شده در ۳بعدی
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
