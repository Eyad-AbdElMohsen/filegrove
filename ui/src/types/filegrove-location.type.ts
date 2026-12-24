export type Section =
  'myFiles' | 'recent' | 'sharedWithMe' | 'starred' | 'trash' | 'storage';

/** A place in the drive. Every value is a string, so it fits in an address. */
export interface FilegroveLocation {
  section: Section;

  /** An open folder. Its section is the first step of the path above it. */
  folderId?: string;

  /** Shows what has this text in its name, instead of the section or folder. */
  search?: string;
}
