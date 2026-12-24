export const STORAGE_CLEANUP_QUEUE = 'storage-cleanup';

export const STORAGE_CLEANUP_JOB = 'storage-cleanup';

/** Every 10 minutes. */
export const STORAGE_CLEANUP_SCHEDULE = '*/10 * * * *';

/** Also the number of requests that go to storage at the same time. */
export const STORAGE_CLEANUP_BATCH_SIZE = 100;
