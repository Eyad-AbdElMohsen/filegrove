/** Reads the ids that `useRowDrag` put into a drag. */
export function readDroppedIds(
  items: { getText: (type: string) => Promise<string> }[],
  dragType: string,
): Promise<string[]> {
  return Promise.all(items.map((item) => item.getText(dragType)));
}
