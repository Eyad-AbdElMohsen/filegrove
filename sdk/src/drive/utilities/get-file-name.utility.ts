import type { FileContent } from '../types/file-options.type.js';

export function getFileName(content: FileContent, name?: string): string {
  const fileName =
    name ?? ('name' in content ? (content as File).name : undefined);

  if (!fileName) {
    throw new TypeError('Pass the name of the file, such as { name: "a.pdf" }');
  }

  return fileName;
}
