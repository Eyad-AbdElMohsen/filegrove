/**
 * For sizes that lists calculate with, so rows grow together with the text when
 * someone chose larger letters in their browser.
 */
export function remToPixels(rem: number): number {
  const { fontSize } = getComputedStyle(document.documentElement);

  // Test environments have no font size.
  return rem * (parseFloat(fontSize) || 16);
}
