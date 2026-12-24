import type { TestStorage } from './test-storage.type.js';

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string;
    storage: TestStorage;
  }
}
