import { Box, CheckSquare, Eye, Lightbulb, Square } from 'lucide-react';
import { useState } from 'react';
import type { ExerciseSpec } from '../types/book';
import { GraphFigureCard, usePopUp3D } from './GraphFigureCard';
import { MathTex } from './MathTex';
import { RichMathText } from './RichMathText';

interface ExerciseCardProps {
  exercise: ExerciseSpec;
  solved: boolean;
  onToggleSolved: (id: string) => void;
}

export function ExerciseCard({ exercise, solved, onToggleSolved }: ExerciseCardProps) {
  const { openGraph3D, openCompare3D } = usePopUp3D();
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [showSolution, setShowSolution] = useState(false);
  const isAdvanced = exercise.level === 'advanced';

  return (
    <article className={`exercise-card ${isAdvanced ? 'exercise-card-advanced' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.45rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          {isAdvanced ? (
            <span className="badge badge-clay">سطح پیشرفته · بوندی و مورتی</span>
          ) : (
            <span className="badge badge-teal">منبع اصلی فارسی</span>
          )}
          <span className="badge badge-lapis">{exercise.source}</span>
          <strong>
            <RichMathText text={exercise.title} />
          </strong>
        </div>
        <button
          type="button"
          className={`btn-secondary ${solved ? 'active' : ''}`}
          style={{ minHeight: '40px', padding: '0.25rem 0.7rem', fontSize: '0.82rem' }}
          onClick={() => onToggleSolved(exercise.id)}
        >
          {solved ? <CheckSquare size={16} /> : <Square size={16} />}
          {solved ? 'حل کردم ✓' : 'علامت‌زدن حل‌شده'}
        </button>
      </div>

      <p style={{ margin: '0.35rem 0 0.6rem' }}>
        <RichMathText text={exercise.prompt} />
      </p>
      {exercise.promptTex && <MathTex tex={exercise.promptTex} block />}

      {exercise.graphSpec && exercise.secondGraphSpec ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.75rem' }}>
          <GraphFigureCard spec={exercise.graphSpec} compact />
          <GraphFigureCard spec={exercise.secondGraphSpec} compact />
        </div>
      ) : (
        exercise.graphSpec && <GraphFigureCard spec={exercise.graphSpec} compact />
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.65rem' }}>
        {hintLevel === 0 && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setHintLevel(1)}
          >
            <Lightbulb size={16} color="var(--gold)" />
            نمایش راهنمایی ۱
          </button>
        )}
        {hintLevel === 1 && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setHintLevel(2)}
          >
            <Lightbulb size={16} color="var(--gold)" />
            نمایش راهنمایی ۲ (کلیدی)
          </button>
        )}
        <button
          type="button"
          className={`btn-secondary ${showSolution ? 'active' : ''}`}
          onClick={() => setShowSolution((s) => !s)}
        >
          <Eye size={16} />
          {showSolution ? 'پنهان‌کردن پاسخ' : 'نمایش پاسخ کامل'}
        </button>

        {exercise.graphSpec && exercise.secondGraphSpec ? (
          <button
            type="button"
            className="btn-popup-3d"
            onClick={() =>
              openCompare3D(
                exercise.graphSpec!,
                exercise.secondGraphSpec!,
                'گراف اول',
                'گراف دوم',
                exercise.title
              )
            }
          >
            <Box size={16} />
            مقایسه‌ی ۳بعدی دو گراف
          </button>
        ) : (
          exercise.graphSpec && (
            <button
              type="button"
              className="btn-popup-3d"
              onClick={() => openGraph3D(exercise.graphSpec!)}
            >
              <Box size={16} />
              تجسم ۳بعدی
            </button>
          )
        )}
      </div>

      {hintLevel >= 1 && (
        <div className="hint-box">
          <strong>راهنمایی ۱:</strong> <RichMathText text={exercise.hint1} />
        </div>
      )}
      {hintLevel >= 2 && (
        <div className="hint-box">
          <strong>راهنمایی ۲ (نکته‌ی کلیدی):</strong> <RichMathText text={exercise.hint2} />
        </div>
      )}

      {showSolution && (
        <div className="solution-box">
          <strong>پاسخ تشریحی:</strong>
          <p style={{ margin: '0.35rem 0 0', whiteSpace: 'pre-line' }}>
            <RichMathText text={exercise.solutionText} />
          </p>
          {exercise.solutionTex && <MathTex tex={exercise.solutionTex} block />}
        </div>
      )}
    </article>
  );
}
