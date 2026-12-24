import type { ChosenFiles } from '../types/chosen-files.type.js';

/** Reads the files of an input. With a folder, each file knows its path. */
export function readSelectedFiles(files: Iterable<File>): ChosenFiles {
  return {
    files: Array.from(files, (file) => ({
      file,
      folderPath: file.webkitRelativePath.split('/').slice(0, -1),
    })),
    // Browsers leave them out.
    emptyFolderPaths: [],
  };
}
