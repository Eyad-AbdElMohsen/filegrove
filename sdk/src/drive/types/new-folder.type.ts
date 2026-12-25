export interface NewFolder {
  name: string;
  /** Left out or null for the top of the drive. */
  parentId?: string | null;
}
