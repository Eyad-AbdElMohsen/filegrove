/** jsdom has no layout. This says that every element is in view. */
export class MockIntersectionObserver {
  constructor(private readonly callback: IntersectionObserverCallback) {}

  observe(target: Element): void {
    const entry = { isIntersecting: true, target } as IntersectionObserverEntry;

    queueMicrotask(() => {
      this.callback([entry], this as unknown as IntersectionObserver);
    });
  }

  unobserve(): void {
    // Nothing leaves the view.
  }

  disconnect(): void {
    // Nothing leaves the view.
  }
}
