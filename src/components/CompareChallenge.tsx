import { Box, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { useState } from 'react';
import type { CompareChallengeSpec } from '../types/book';
import { usePopUp3D } from './GraphFigureCard';
import { RichMathText } from './RichMathText';

interface CompareChallengeProps {
  challenge: CompareChallengeSpec;
}

export function CompareChallenge({ challenge }: CompareChallengeProps) {
  const { openCompare3D } = usePopUp3D();
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const isCorrect = selected === challenge.correctIndex;

  return (
    <section className="challenge-card" aria-label={challenge.title}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' }}>
        <span className="badge badge-gold">
          <Sparkles size={13} />
          اگه گفتی فرقش چیه؟
        </span>
        <strong style={{ fontSize: '0.96rem' }}>
          <RichMathText text={challenge.title} />
        </strong>
      </div>

      <p style={{ margin: '0.35rem 0 0.75rem', fontWeight: 600 }}>
        <RichMathText text={challenge.question} />
      </p>

      <div>
        {challenge.options.map((opt, idx) => {
          const cls = !answered
            ? ''
            : idx === challenge.correctIndex
            ? 'correct'
            : idx === selected
            ? 'wrong'
            : '';
          return (
            <button
              key={idx}
              type="button"
              className={`option-btn ${cls}`}
              onClick={() => setSelected(idx)}
            >
              <span>
                <RichMathText text={opt} />
              </span>
              {answered && idx === challenge.correctIndex && <CheckCircle2 size={17} />}
              {answered && idx === selected && idx !== challenge.correctIndex && <XCircle size={17} />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className={isCorrect ? 'solution-box' : 'hint-box'} style={{ marginTop: '0.75rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '0.3rem' }}>
            {isCorrect ? 'دقیقاً درسته! 🎯' : 'نزدیک بود! نکته‌ی کلیدی اینه:'}
          </div>
          <p style={{ margin: '0 0 0.65rem' }}>
            <RichMathText text={challenge.explanation} />
          </p>
          <button
            type="button"
            className="btn-popup-3d"
            onClick={() =>
              openCompare3D(
                challenge.graphLeft,
                challenge.graphRight,
                challenge.leftLabel,
                challenge.rightLabel,
                challenge.title
              )
            }
          >
            <Box size={16} />
            مقایسه‌ی انیمیشنی سه‌بعدی
          </button>
        </div>
      )}
    </section>
  );
}
