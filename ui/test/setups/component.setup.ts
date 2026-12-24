import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { mockCore } from '../mocks/mock-core.js';
import { MockIntersectionObserver } from '../mocks/mock-intersection-observer.js';
import { MockResizeObserver } from '../mocks/mock-resize-observer.js';

vi.stubGlobal('ResizeObserver', MockResizeObserver);
vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);

beforeAll(() => {
  mockCore.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  cleanup();
  mockCore.resetHandlers();
});

afterAll(() => {
  mockCore.close();
});
