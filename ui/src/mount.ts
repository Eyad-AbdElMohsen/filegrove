import { createElement } from 'react';
import type { FunctionComponent } from 'react';
import { createRoot } from 'react-dom/client';
import { FilegroveShared } from './filegrove-shared.component.js';
import { Filegrove } from './filegrove.component.js';
import type { FilegroveProps } from './types/filegrove-props.type.js';
import type { FilegroveSharedProps } from './types/filegrove-shared-props.type.js';
import type { MountedComponent } from './types/mounted-component.type.js';

export type * from './types/public.type.js';
export type { MountedComponent } from './types/mounted-component.type.js';

/**
 * Puts the drive into an element of an app without React. For another user,
 * unmount it and mount it again.
 */
export function mountFilegrove(
  element: Element,
  options: FilegroveProps,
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
