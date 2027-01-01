/** A mistake in the app shows in the console, and Filegrove goes on. */
export function callApp(callback: () => void): void {
  try {
    callback();
  } catch (appError) {
    reportError(appError);
  }
}
