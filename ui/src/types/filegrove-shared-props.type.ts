import type { FilegroveProps } from './filegrove-props.type.js';

export interface FilegroveSharedProps extends Pick<
  FilegroveProps,
  'locale' | 'messages' | 'onError' | 'theme'
> {
  /** Address of Filegrove core, such as `https://files.example.com`. */
  apiUrl: string;

  /**
   * For visitors who are signed in to your app. Show `Filegrove` with this
   * folder, where they can edit when the link allows it. Without it, the page
   * has no button for that.
   */
  onOpenFolder?: (folderId: string) => void;
}
