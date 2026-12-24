import { describe, expect, it } from 'vitest';
import { NodeEnvironment } from './node-environment.enum.js';
import { validateEnvironment } from './validate-environment.utility.js';

const SECRET = 'a-secret-that-is-long-enough-to-pass';

const VALID_VARIABLES = {
  DATABASE_URL: 'postgresql://user:hidden-password@localhost:5432/app',
  API_KEY: SECRET,
  USER_TOKEN_SECRET: SECRET,
  SHARE_LINK_SECRET: SECRET,
  STORAGE_BUCKET: 'files',
};

describe('validateEnvironment', () => {
  it('converts the port to a number', () => {
    const environment = validateEnvironment({
      ...VALID_VARIABLES,
      PORT: '4000',
    });

    expect(environment.PORT).toBe(4000);
  });

  it('uses safe defaults for optional settings', () => {
    const environment = validateEnvironment(VALID_VARIABLES);

    expect(environment.PORT).toBe(3000);
    expect(environment.NODE_ENV).toBe(NodeEnvironment.Production);
  });

  it('accepts a single-word database host such as a Compose service', () => {
    const databaseUrl = 'postgresql://user:password@database:5432/app';

    const environment = validateEnvironment({
      ...VALID_VARIABLES,
      DATABASE_URL: databaseUrl,
    });

    expect(environment.DATABASE_URL).toBe(databaseUrl);
  });

  it('rejects a missing database URL', () => {
    expect(() => validateEnvironment({})).toThrow(/DATABASE_URL/);
  });

  it.each(['0', '65536', 'abc', '80.5'])('rejects port %s', (port) => {
    expect(() =>
      validateEnvironment({ ...VALID_VARIABLES, PORT: port }),
    ).toThrow(/PORT/);
  });

  it.each(['API_KEY', 'USER_TOKEN_SECRET', 'SHARE_LINK_SECRET'])(
    'rejects a short %s',
    (name) => {
      expect(() =>
        validateEnvironment({ ...VALID_VARIABLES, [name]: 'too-short' }),
      ).toThrow(new RegExp(name));
    },
  );

  it('rejects an API key that an HTTP header would change', () => {
    expect(() =>
      validateEnvironment({ ...VALID_VARIABLES, API_KEY: ` ${SECRET}` }),
    ).toThrow(/API_KEY/);
  });

  it('reads a list of allowed origins', () => {
    const environment = validateEnvironment({
      ...VALID_VARIABLES,
      ALLOWED_ORIGINS: 'https://a.example.com, http://localhost:5173',
    });

    expect(environment.ALLOWED_ORIGINS).toEqual([
      'https://a.example.com',
      'http://localhost:5173',
    ]);
  });

  it.each(['*', 'app.example.com', 'https://app.example.com/'])(
    'rejects origin %s',
    (origin) => {
      expect(() =>
        validateEnvironment({ ...VALID_VARIABLES, ALLOWED_ORIGINS: origin }),
      ).toThrow(/ALLOWED_ORIGINS/);
    },
  );

  it('reads the upload rules, and allows everything by default', () => {
    const defaults = validateEnvironment(VALID_VARIABLES);
    const environment = validateEnvironment({
      ...VALID_VARIABLES,
      UPLOAD_MAX_FILE_SIZE_BYTES: '1000',
      UPLOAD_ALLOWED_MIME_TYPES: 'image/*, application/pdf',
    });

    expect(defaults.UPLOAD_ALLOWED_MIME_TYPES).toEqual([]);
    expect(defaults.TRASH_RETENTION_DAYS).toBe(30);
    expect(environment.UPLOAD_MAX_FILE_SIZE_BYTES).toBe(1000);
    expect(environment.UPLOAD_ALLOWED_MIME_TYPES).toEqual([
      'image/*',
      'application/pdf',
    ]);
  });

  it.each([
    ['UPLOAD_MAX_FILE_SIZE_BYTES', '0'],
    ['UPLOAD_MAX_FILE_SIZE_BYTES', '10MB'],
    ['UPLOAD_ALLOWED_MIME_TYPES', 'pdf'],
    ['UPLOAD_ALLOWED_MIME_TYPES', '*/*'],
    ['TRASH_RETENTION_DAYS', '0'],
  ])('rejects %s=%s', (name, value) => {
    expect(() =>
      validateEnvironment({ ...VALID_VARIABLES, [name]: value }),
    ).toThrow(new RegExp(name));
  });

  it('allows no origin by default', () => {
    expect(validateEnvironment(VALID_VARIABLES).ALLOWED_ORIGINS).toEqual([]);
  });

  it('does not leak a rejected value', () => {
    const databaseUrl = 'mysql://user:hidden-password@localhost/app';

    expect(() =>
      validateEnvironment({
        ...VALID_VARIABLES,
        DATABASE_URL: databaseUrl,
      }),
    ).toThrow(/^(?!.*hidden-password).*DATABASE_URL/);
  });

  it.each(['STORAGE_ACCESS_KEY_ID', 'STORAGE_SECRET_ACCESS_KEY'])(
    'refuses %s without the other key',
    (name) => {
      expect(() =>
        validateEnvironment({ ...VALID_VARIABLES, [name]: 'key' }),
      ).toThrow(/STORAGE_(ACCESS_KEY_ID|SECRET_ACCESS_KEY)/);
    },
  );
});
