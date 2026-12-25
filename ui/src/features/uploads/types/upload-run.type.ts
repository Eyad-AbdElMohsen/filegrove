/** An upload at work. */
export interface UploadRun {
  controller: AbortController;

  /** Never fails. */
  ended: Promise<void>;
}
