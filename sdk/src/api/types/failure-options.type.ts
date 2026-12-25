export interface FailureOptions extends ErrorOptions {
  status?: number | null;
  details?: readonly string[];
  /** Says more than the code, for the developer who reads the log. */
  message?: string;
}
