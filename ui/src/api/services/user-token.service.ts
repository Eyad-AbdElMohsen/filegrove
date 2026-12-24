import { FilegroveApiError } from '../errors/filegrove-api.error.js';

/** Keeps one token for all requests, in memory only. */
export class UserTokenService {
  private token: Promise<string> | null = null;

  constructor(private readonly loadToken: () => Promise<string>) {}

  get(): Promise<string> {
    this.token ??= this.load();

    return this.token;
  }

  /** Many requests can fail together. The first one gets a token for all. */
  async replace(rejectedToken: string): Promise<string> {
    const token = this.get();

    // The check after the wait keeps a second caller from loading again.
    if ((await token) === rejectedToken && this.token === token) {
      this.token = this.load();
    }

    return this.get();
  }

  private async load(): Promise<string> {
    try {
      // Starts later, so a loader that throws at once fails like any other.
      return await Promise.resolve().then(this.loadToken);
    } catch (error) {
      // The next request asks again.
      this.token = null;

      throw new FilegroveApiError('TOKEN_FAILED', null, [], { cause: error });
    }
  }
}
