import { describe, expect, it } from 'vitest';
import { NodeEnvironment } from './node-environment.enum.js';
import { validateEnvironment } from './validate-environment.utility.js';

const DATABASE_URL = 'postgresql://user:hidden-password@localhost:5432/app';

describe('validateEnvironment', () => {
  it('converts the port to a number', () => {
    const environment = validateEnvironment({ DATABASE_URL, PORT: '4000' });

    expect(environment.PORT).toBe(4000);
  });

  it('uses safe defaults for optional settings', () => {
    const environment = validateEnvironment({ DATABASE_URL });

    expect(environment.PORT).toBe(3000);
    expect(environment.NODE_ENV).toBe(NodeEnvironment.Production);
  });

  it('accepts a single-word database host such as a Compose service', () => {
    const databaseUrl = 'postgresql://user:password@database:5432/app';

    const environment = validateEnvironment({ DATABASE_URL: databaseUrl });

    expect(environment.DATABASE_URL).toBe(databaseUrl);
  });

  it('rejects a missing database URL', () => {
    expect(() => validateEnvironment({})).toThrow(/DATABASE_URL/);
  });

  it.each(['0', '65536', 'abc', '80.5'])('rejects port %s', (port) => {
    expect(() => validateEnvironment({ DATABASE_URL, PORT: port })).toThrow(
      /PORT/,
    );
  });

  it('does not leak a rejected value', () => {
    const databaseUrl = 'mysql://user:hidden-password@localhost/app';

    expect(() => validateEnvironment({ DATABASE_URL: databaseUrl })).toThrow(
      /^(?!.*hidden-password).*DATABASE_URL/,
    );
  });
});
