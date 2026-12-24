/** Packs the sort values of the last item on a page into an opaque string. */
export function encodeCursor(sortValues: string[]): string {
  return Buffer.from(JSON.stringify(sortValues)).toString('base64url');
}
