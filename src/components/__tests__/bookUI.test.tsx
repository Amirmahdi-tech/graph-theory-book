import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProofTheater } from '../ProofTheater';
import { PopUp3DContext } from '../GraphFigureCard';
import { HandshakingLab } from '../labs/HandshakingLab';
import { PROOFS } from '../../data/proofs';

describe('ProofTheater & Book UI', () => {
  it('switches tabs (Step-by-step / Practice / Exam Sheet) and opens Why drawer', () => {
    render(
      <PopUp3DContext.Provider
        value={{
          openGraph3D: () => {},
          openCompare3D: () => {},
          openProofTheater3D: () => {},
        }}
      >
        <ProofTheater proof={PROOFS.bipartiteOddCycle} />
      </PopUp3DContext.Provider>
    );

    expect(screen.getByText(/ایده‌ی طلایی شروع در امتحان/i)).toBeTruthy();

    // Open Why drawer on step 1
    const whyBtns = screen.getAllByRole('button', { name: /چرا این خط درسته؟/i });
    fireEvent.click(whyBtns[0]);
    expect(screen.getByText(/گره‌گشای شهودی:/i)).toBeTruthy();

    // Switch to Practice tab
    fireEvent.click(screen.getByRole('tab', { name: /خودم اثباتش کنم/i }));
    expect(screen.getByText(/پازل ترتیب گام‌های برهان/i)).toBeTruthy();

    // Switch to Exam Sheet tab
    fireEvent.click(screen.getByRole('tab', { name: /الگوی برگه‌ی امتحان/i }));
    expect(screen.getByText(/متن رسمیِ استاندارد برای نوشتن روی برگه‌ی امتحان/i)).toBeTruthy();
  });

  it('HandshakingLab dynamically updates sum of degrees when removing an edge', () => {
    render(
      <PopUp3DContext.Provider
        value={{
          openGraph3D: () => {},
          openCompare3D: () => {},
          openProofTheater3D: () => {},
        }}
      >
        <HandshakingLab />
      </PopUp3DContext.Provider>
    );

    expect(screen.getAllByText(/2\\times 6|12/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /حذف آخرین یال/i }));
    expect(screen.getAllByText(/10/).length).toBeGreaterThan(0);
  });
});
