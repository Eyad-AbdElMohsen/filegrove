/** Long enough for the browser to start, also on a slow connection. */
const FRAME_LIFETIME_MILLISECONDS = 60_000;

/**
 * Lets the browser save the file of a signed URL. The storage says that it is
 * a download. In a hidden frame, neither that nor an error of the storage can
 * replace the page of the app.
 */
export function saveUrl(url: string): void {
  const frame = document.createElement('iframe');

  frame.hidden = true;
  // Nothing inside may run, whatever the storage answers.
  frame.setAttribute('sandbox', 'allow-downloads');
  frame.src = url;
  document.body.append(frame);
  setTimeout(() => {
    frame.remove();
  }, FRAME_LIFETIME_MILLISECONDS);
}
