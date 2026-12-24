import type { StorageUsage } from '../types/storage-usage.type.js';

/** Never negative, although the host app can set a limit below the usage. */
export function getRemainingBytes({
  limitBytes,
  usedBytes,
  reservedBytes,
}: StorageUsage): number {
  return Math.max(0, limitBytes - usedBytes - reservedBytes);
}
