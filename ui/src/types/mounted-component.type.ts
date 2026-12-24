/** A component of Filegrove on a page without React. */
export interface MountedComponent<Options> {
  /** Replaces all options, such as after `onLocationChange`. */
  update: (options: Options) => void;

  /** Takes it off the page, and ends what it still does. */
  unmount: () => void;
}
