const WIDE_WIDTH = 1200;

/** jsdom has no layout. This says that every element is wide. */
export class MockResizeObserver implements ResizeObserver {
  constructor(private readonly callback: ResizeObserverCallback) {}

  observe(): void {
    const entry = { contentRect: { width: WIDE_WIDTH } } as ResizeObserverEntry;

    // Like a browser, after the current work.
    queueMicrotask(() => {
      this.callback([entry], this);
    });
  }

  unobserve(): void {
    // Nothing changes size.
  }

  disconnect(): void {
    // Nothing changes size.
  }
}
