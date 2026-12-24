import type { StorageUsage } from '../types/storage-usage.type.js';
import { getRemainingBytes } from '../utilities/get-remaining-bytes.utility.js';

export class StorageUsageResponseDto {
  limitBytes: number;

  /** Every file you own, also in trash and in the folders of others. */
  usedBytes: number;

  /** Held for uploads that are not complete yet. */
  reservedBytes: number;

  remainingBytes: number;

  static fromUsage(usage: StorageUsage): StorageUsageResponseDto {
    return {
      limitBytes: usage.limitBytes,
      usedBytes: usage.usedBytes,
      reservedBytes: usage.reservedBytes,
      remainingBytes: getRemainingBytes(usage),
    };
  }
}
