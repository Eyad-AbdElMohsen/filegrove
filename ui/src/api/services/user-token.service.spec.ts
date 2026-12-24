import { describe, expect, it, vi } from 'vitest';
import { UserTokenService } from './user-token.service.js';

describe('UserTokenService', () => {
  it('loads one token for many requests', async () => {
    const loadToken = vi.fn(() => Promise.resolve('first'));
    const service = new UserTokenService(loadToken);

    expect(await Promise.all([service.get(), service.get()])).toEqual([
      'first',
      'first',
    ]);
    expect(loadToken).toHaveBeenCalledOnce();
  });

  it('replaces a rejected token once for all requests', async () => {
    const loadToken = vi
      .fn<() => Promise<string>>()
      .mockResolvedValueOnce('first')
      .mockResolvedValueOnce('second');
    const service = new UserTokenService(loadToken);
    const rejected = await service.get();

    const tokens = await Promise.all([
      service.replace(rejected),
      service.replace(rejected),
    ]);
    const lateToken = await service.replace(rejected);

    expect([...tokens, lateToken]).toEqual(['second', 'second', 'second']);
    expect(loadToken).toHaveBeenCalledTimes(2);
  });

  it('asks again after a loader that throws at once', async () => {
    const loadToken = vi
      .fn<() => Promise<string>>()
      .mockImplementationOnce(() => {
        throw new Error('No session');
      })
      .mockResolvedValueOnce('second');
    const service = new UserTokenService(loadToken);

    await expect(service.get()).rejects.toMatchObject({ code: 'TOKEN_FAILED' });
    expect(await service.get()).toBe('second');
  });

  it('asks again after a failure', async () => {
    const loadToken = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('No session'))
      .mockResolvedValueOnce('second');
    const service = new UserTokenService(loadToken);

    await expect(service.get()).rejects.toMatchObject({
      code: 'TOKEN_FAILED',
      status: null,
    });
    expect(await service.get()).toBe('second');
  });
});
