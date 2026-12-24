export const TRASH_RETENTION_DAYS = 30;

export const TRASH_QUEUE = 'trash';

export const TRASH_CLEANUP_JOB = 'trash-cleanup';

/** Every day at 03:00 UTC. */
export const TRASH_CLEANUP_SCHEDULE = '0 3 * * *';

/** Small enough to keep each transaction, and the locks it holds, short. */
export const TRASH_CLEANUP_BATCH_SIZE = 100;
