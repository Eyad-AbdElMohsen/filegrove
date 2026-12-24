/** The parts of a dropped item of React Aria that we use. */
export type DroppedItem =
  | { kind: 'file'; getFile: () => Promise<File> }
  | {
      kind: 'directory';
      name: string;
      getEntries: () => AsyncIterable<DroppedItem>;
    }
  | { kind: 'text' };
