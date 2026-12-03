import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { RenderScheduler } from '../renderScheduler';

describe('on-demand render scheduler', () => {
  let queue: FrameRequestCallback[] = [];
  beforeEach(() => {
    queue = [];
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      queue.push(cb);
      return queue.length;
    });
    vi.stubGlobal('cancelAnimationFrame', () => {
      queue = [];
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  const flush = (n = 1) => {
    for (let i = 0; i < n; i++) {
      const cbs = queue;
      queue = [];
      cbs.forEach((cb) => cb(performance.now() + 16));
    }
  };

  test('runs only while the tick reports activity, then goes idle until woken', () => {
    let frames = 0;
    let active = 3;
    const s = new RenderScheduler(() => {
      frames++;
      return --active > 0;
    });
    s.request();
    flush(10);
    expect(frames).toBe(3);
    expect(s.running).toBe(false);
    s.request();
    flush(1);
    expect(frames).toBe(4);
    s.dispose();
  });

  test('a wake-up requested during a tick schedules exactly one extra frame', () => {
    let frames = 0;
    const s: RenderScheduler = new RenderScheduler(() => {
      frames++;
      if (frames === 1) s.request();
      return false;
    });
    s.request();
    flush(5);
    expect(frames).toBe(2);
    s.dispose();
  });

  test('pauses while the document is hidden', () => {
    let frames = 0;
    const s = new RenderScheduler(() => {
      frames++;
      return true;
    });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
    s.request();
    flush(3);
    expect(frames).toBe(0);
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
    flush(2);
    expect(frames).toBe(2);
    s.dispose();
  });
});
