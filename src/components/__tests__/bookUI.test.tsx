import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PROOFS } from '../../data/proofs';
import { PopUp3DContext } from '../GraphFigureCard';
import { HardcoverBookCover } from '../HardcoverBookCover';
import { ProofTheater } from '../ProofTheater';
import { RichMathText, truncateMathSafe } from '../RichMathText';
import { TheoremDependencyMap } from '../TheoremDependencyMap';
import { HandshakingLab } from '../labs/HandshakingLab';
import { HavelHakimiLab } from '../labs/HavelHakimiLab';

describe('ProofTheater & Book UI', () => {
  it('switches tabs (Step-by-step / Practice / Exam Sheet), steps smoothly, and opens Why drawer', () => {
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

    // Step forward/backward inline
    expect(screen.getByText(/گام 1 از 4/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /گام بعد/i }));
    expect(screen.getByText(/گام 2 از 4/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /گام قبل/i }));
    expect(screen.getByText(/گام 1 از 4/i)).toBeTruthy();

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

  it('RichMathText renders KaTeX spans without .katex-error and truncateMathSafe preserves $ delimiters', () => {
    const sample = 'در هر درخت غیربدیهی، $|E(T)| = |V(T)| - 1$ و مجموع درجات برابر $2|E(T)|$ است.';
    const { container } = render(<RichMathText text={sample} />);
    expect(container.querySelectorAll('.katex').length).toBe(2);
    expect(container.querySelectorAll('.katex-error').length).toBe(0);

    const truncated = truncateMathSafe(sample, 24);
    const dollarCount = (truncated.match(/\$/g) ?? []).length;
    expect(dollarCount % 2).toBe(0);
  });

  it('HardcoverBookCover triggers book opening animation and callback', () => {
    vi.useFakeTimers();
    const onOpenBook = vi.fn();
    const onOpenStudyMode = vi.fn();

    render(
      <HardcoverBookCover
        currentPage={0}
        visitedCount={1}
        theme="light"
        onToggleTheme={() => {}}
        onOpenBook={onOpenBook}
        onOpenStudyMode={onOpenStudyMode}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /ورود با نمای مطالعه‌ی سریع/i }));
    expect(onOpenStudyMode).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /باز کردن کتاب نظریه گراف ۳بعدی/i }));
    vi.advanceTimersByTime(700);
    expect(onOpenBook).toHaveBeenCalledWith(0);
    vi.useRealTimers();
  });

  it('TheoremDependencyMap selects theorem nodes and jumps to proof or 3D theater', () => {
    const onJumpToProof = vi.fn();
    const openProofTheater3D = vi.fn();

    render(
      <PopUp3DContext.Provider
        value={{
          openGraph3D: () => {},
          openCompare3D: () => {},
          openProofTheater3D,
        }}
      >
        <TheoremDependencyMap onJumpToProof={onJumpToProof} />
      </PopUp3DContext.Provider>
    );

    // Click Whitney inequality node inside SVG
    fireEvent.click(screen.getByText('۱۵. نامساوی ویتنی'));
    expect(screen.getByText(/صفحه‌ی 12/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /رفتن به صفحه و برهان/i }));
    expect(onJumpToProof).toHaveBeenCalledWith(12, 'proof-whitney-inequality');

    fireEvent.click(screen.getByRole('button', { name: /تئاتر سه‌بعدی مستقیم/i }));
    expect(openProofTheater3D).toHaveBeenCalledWith(PROOFS.whitneyInequality, 0);
  });

  it('HavelHakimiLab reduces graphic & non-graphic sequences interactively', () => {
    const openGraph3D = vi.fn();
    render(
      <PopUp3DContext.Provider
        value={{
          openGraph3D,
          openCompare3D: () => {},
          openProofTheater3D: () => {},
        }}
      >
        <HavelHakimiLab />
      </PopUp3DContext.Provider>
    );

    expect(screen.getByText(/گرافی است ✓/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /بوندی و مورتی/i }));
    expect(screen.getByText(/گرافی نیست ✗/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /مثال ۱-۲-۶ کتاب/i }));
    fireEvent.click(screen.getByRole('button', { name: /۳بعدی|نمایش سه‌بعدی/i }));
    expect(openGraph3D).toHaveBeenCalled();
  });
});
