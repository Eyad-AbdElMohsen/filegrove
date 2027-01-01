import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useLocale } from 'react-aria-components';
import type { OpenPreview, PreviewFile } from '../types.js';

type PreviewSteps = {
  changeFileByKey: (event: KeyboardEvent) => void;

  /** Undefined when the first file is not one of the files. */
  file: PreviewFile | undefined;
  showNextFile: () => void;
  showPreviousFile: () => void;
};

/** Goes from file to file, with the arrow keys in the direction of the text. */
export function usePreviewSteps(
  { files, firstFileId }: OpenPreview,
  /** What the last file left on screen can go. */
  onStep: () => void,
): PreviewSteps {
  const isLeftToRight = useLocale().direction === 'ltr';
  const [index, setIndex] = useState(() =>
    files.findIndex(({ id }) => id === firstFileId),
  );

  /** Starts again after the last one, so no button has to go away. */
  function showFile(newIndex: number): void {
    onStep();
    setIndex((newIndex + files.length) % files.length);
  }

  function showNextFile(): void {
    showFile(index + 1);
  }

  function showPreviousFile(): void {
    showFile(index - 1);
  }

  return {
    changeFileByKey: ({ key, target }) => {
      // Videos and sound use the arrow keys themselves.
      if (target instanceof HTMLMediaElement) {
        return;
      }

      if (key === (isLeftToRight ? 'ArrowRight' : 'ArrowLeft')) {
        showNextFile();
      } else if (key === (isLeftToRight ? 'ArrowLeft' : 'ArrowRight')) {
        showPreviousFile();
      }
    },
    file: files[index],
    showNextFile,
    showPreviousFile,
  };
}
