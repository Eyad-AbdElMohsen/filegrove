/** What the user chose or dropped, with the folders on their computer. */
export interface ChosenFiles {
  files: ChosenFile[];

  /** Folders without anything inside. The others come with their files. */
  emptyFolderPaths: string[][];
}

export interface ChosenFile {
  file: File;

  /** Names of the folders above it, from the top. */
  folderPath: string[];
}
