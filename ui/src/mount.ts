import { createElement } from 'react';
import type { FunctionComponent } from 'react';
import { createRoot } from 'react-dom/client';
import { FilegroveShared } from './filegrove-shared.js';
import { Filegrove } from './filegrove.js';
import type { FilegroveProps, FilegroveSharedProps } from './shared/types.js';

export type * from './public-types.js';

/** A component of Filegrove on a page without React. */
export type MountedComponent<Options> = {
  /** Replaces all options, such as after `onLocationChange`. */
  update: (options: Options) => void;

  /** Takes it off the page, and ends what it still does. */
  unmount: () => void;
};

/** Puts the drive into an element of an app without React. */
export function mountFilegrove(
  element: Element,
  options: FilegroveProps = {},
): MountedComponent<FilegroveProps> {
  return mount(Filegrove, element, options);
}

/** Puts the page for links into an element of an app without React. */
export function mountFilegroveShared(
  element: Element,
  options: FilegroveSharedProps,
): MountedComponent<FilegroveSharedProps> {
  return mount(FilegroveShared, element, options);
}

function mount<Options extends object>(
  component: FunctionComponent<Options>,
  element: Element,
  options: Options,
): MountedComponent<Options> {
  const root = createRoot(element);

  function update(newOptions: Options): void {
    root.render(createElement(component, newOptions));
  }

  update(options);

  return {
    update,
    unmount: () => {
      root.unmount();
    },
  };
}
