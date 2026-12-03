import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { LECTURE01_MULTIGRAPH } from '../../data/graphs';

const engine = {
  setVerticesLocked: vi.fn(),
  resetLayout: vi.fn(),
  resetCamera: vi.fn(),
  loadGraph: vi.fn(),
  setStep: vi.fn(),
  setPlaying: vi.fn(),
  setSpeed: vi.fn(),
  setFlattenFactor: vi.fn(),
  setTheme: vi.fn(),
  replayPopUp: vi.fn(),
  resize: vi.fn(),
  dispose: vi.fn(),
  onStepChange: undefined as unknown,
};

vi.mock('../../three/Graph3DEngine', () => ({
  Graph3DEngine: vi.fn(function () {
    return engine;
  }),
}));

import { GraphFigureCard } from '../GraphFigureCard';
import { PopUp3DProvider } from '../PopUpStage3D';

describe('3D stage vertex lock', () => {
  test('vertices are locked by default; the toggle unlocks/locks and reset layout calls the engine', async () => {
    render(
      <PopUp3DProvider theme="light">
        <GraphFigureCard spec={LECTURE01_MULTIGRAPH} />
      </PopUp3DProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: /نمایش سه‌بعدی Pop-Up/ }));
    const lockBtn = await waitFor(() => screen.getByRole('button', { name: /باز کردن قفل رأس‌ها/ }));
    expect(lockBtn.getAttribute('aria-pressed')).toBe('false');
    expect(engine.setVerticesLocked).toHaveBeenLastCalledWith(true);

    act(() => {
      fireEvent.click(lockBtn);
    });
    expect(engine.setVerticesLocked).toHaveBeenLastCalledWith(false);
    const relock = screen.getByRole('button', { name: /^قفل رأس‌ها$/ });
    expect(relock.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: /بازگردانی چیدمان اولیه/ }));
    expect(engine.resetLayout).toHaveBeenCalled();

    // canvas has a text alternative
    const imgs = screen.getAllByRole('img', { name: /گراف با ۵ رأس و ۱۰ یال/ });
    expect(imgs.some((el) => el.tagName === 'CANVAS')).toBe(true);
  });

  test('lite mode opens the 2D viewer and never constructs the WebGL engine', async () => {
    const { Graph3DEngine } = await import('../../three/Graph3DEngine');
    (Graph3DEngine as unknown as ReturnType<typeof vi.fn>).mockClear();
    render(
      <PopUp3DProvider theme="light" liteMode>
        <GraphFigureCard spec={LECTURE01_MULTIGRAPH} />
      </PopUp3DProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: /نمایش مرحله‌ای/ }));
    await waitFor(() => screen.getByText('حالت سبک ۲بعدی'));
    expect(Graph3DEngine).not.toHaveBeenCalled();
  });
});
