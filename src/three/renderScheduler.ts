/**
 * On-demand render loop: a requestAnimationFrame loop that runs only while
 * something is moving (pop-up, playback, camera damping, dragging, lerps) and
 * pauses completely while the tab is hidden or the canvas is scrolled offscreen.
 */
export class RenderScheduler {
  private rafId: number | null = null;
  private lastTime = 0;
  private disposed = false;
  private pageHidden = false;
  private offscreen = false;
  private io: IntersectionObserver | null = null;
  private inTick = false;
  private wakeDuringTick = false;
  private readonly onVisibility = () => {
    this.pageHidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
    if (this.pageHidden) this.cancel();
    else this.request();
  };

  /**
   * @param tick called once per frame with dt (s); return true to keep the loop alive
   */
  constructor(
    private readonly tick: (dt: number, now: number) => boolean,
    target?: Element
  ) {
    if (typeof document !== 'undefined') {
      this.pageHidden = document.visibilityState === 'hidden';
      document.addEventListener('visibilitychange', this.onVisibility);
    }
    if (target && typeof IntersectionObserver !== 'undefined') {
      this.io = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        this.offscreen = !entry.isIntersecting;
        if (this.offscreen) this.cancel();
        else this.request();
      });
      this.io.observe(target);
    }
  }

  get running(): boolean {
    return this.rafId !== null;
  }

  /** Wake the loop (no-op when already running, hidden or offscreen). */
  request(): void {
    if (this.inTick) {
      this.wakeDuringTick = true;
      return;
    }
    if (this.disposed || this.rafId !== null || this.pageHidden || this.offscreen) return;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.frame);
  }

  private readonly frame = (now: number) => {
    this.rafId = null;
    if (this.disposed || this.pageHidden || this.offscreen) return;
    const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.inTick = true;
    this.wakeDuringTick = false;
    let keepGoing = false;
    try {
      keepGoing = this.tick(dt, now);
    } finally {
      this.inTick = false;
    }
    if ((keepGoing || this.wakeDuringTick) && !this.disposed) {
      this.rafId = requestAnimationFrame(this.frame);
    }
  };

  private cancel(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  dispose(): void {
    this.disposed = true;
    this.cancel();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibility);
    }
    this.io?.disconnect();
    this.io = null;
  }
}
