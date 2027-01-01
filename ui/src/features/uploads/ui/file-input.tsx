import type { ReactElement, Ref } from 'react';

type FileInputProps = {
  isFolder?: boolean;
  isMultiple?: boolean;
  onSelect: (files: File[]) => void;
  ref: Ref<HTMLInputElement>;
};

/** Opens the window of the browser that chooses files. A button clicks it. */
export function FileInput({
  isFolder = false,
  isMultiple = false,
  onSelect,
  ref,
}: FileInputProps): ReactElement {
  return (
    <input
      hidden
      multiple={isMultiple}
      onChange={({ target }) => {
        onSelect(Array.from(target.files ?? []));
        // Otherwise the same file could not be chosen again.
        target.value = '';
      }}
      ref={ref}
      type="file"
      webkitdirectory={isFolder ? '' : undefined}
    />
  );
}
