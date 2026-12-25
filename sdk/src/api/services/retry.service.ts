import { RETRY_DELAYS_MILLISECONDS } from '../constants/request.constant.js';
import { isTemporaryFailure } from '../utilities/is-temporary-failure.utility.js';
import { wait } from './wait.service.js';

/** Tries again after a while, as long as the failure can pass by itself. */
export async function retry<Result>(
  work: () => Promise<Result>,
  signal: AbortSignal,
  [delay, ...laterDelays]: number[] = RETRY_DELAYS_MILLISECONDS,
): Promise<Result> {
  try {
    return await work();
  } catch (error) {
    if (delay === undefined || !isTemporaryFailure(error)) {
      throw error;
    }
  }

  // Clients that failed together do not come back together.
  await wait(delay * (1 + Math.random() / 2), signal);

  return retry(work, signal, laterDelays);
}
