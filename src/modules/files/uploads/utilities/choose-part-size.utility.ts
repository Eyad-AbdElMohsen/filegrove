import {
  MAX_PARTS_PER_UPLOAD,
  MIN_PART_SIZE_BYTES,
  PART_SIZE_STEP_BYTES,
} from '../constants/upload.constant.js';

/** Returns the smallest part size that keeps the file within the part limit. */
export function choosePartSize(fileSizeBytes: number): number {
  const steps = Math.ceil(
    fileSizeBytes / MAX_PARTS_PER_UPLOAD / PART_SIZE_STEP_BYTES,
  );

  return Math.max(MIN_PART_SIZE_BYTES, steps * PART_SIZE_STEP_BYTES);
}
