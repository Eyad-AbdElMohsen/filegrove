import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { mockCore } from '../mocks/mock-core.js';
import { MockIntersectionObserver } from '../mocks/mock-intersection-observer.js';
import { MockResizeObserver } from '../mocks/mock-resize-observer.js';

vi.stubGlobal('ResizeObserver', MockResizeObserver);
vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);

// A busy computer needs more than the usual second for a whole drive.
configure({ asyncUtilTimeout: 5000 });

// jsdom does not have folders to choose from.
Object.defineProperty(File.prototype, 'webkitRelativePath', { value: '' });

beforeAll(() => {
  mockCore.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  cleanup();
  mockCore.resetHandlers();
  // The choices of one test must not change the next.
  if (typeof localStorage !== 'undefined') {
    localStorage.clear();
  }
});

afterAll(() => {
  mockCore.close();
});
