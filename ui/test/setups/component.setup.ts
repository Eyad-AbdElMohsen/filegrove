import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { mockCore } from '../mocks/mock-core.js';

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
