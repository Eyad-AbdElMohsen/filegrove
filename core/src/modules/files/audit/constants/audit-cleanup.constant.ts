export const AUDIT_QUEUE = 'audit';

export const AUDIT_CLEANUP_JOB = 'audit-cleanup';

/** Every day at 04:00 UTC, an hour after the trash. */
export const AUDIT_CLEANUP_SCHEDULE = '0 4 * * *';

/** Small enough to keep each transaction short. */
export const AUDIT_CLEANUP_BATCH_SIZE = 1000;
