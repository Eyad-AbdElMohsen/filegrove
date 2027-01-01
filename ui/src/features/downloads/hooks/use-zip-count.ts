import { useIsMutating } from '@tanstack/react-query';
import { ZIP_KEY } from '../constants.js';

/** How many zips core is still building. */
export function useZipCount(): number {
  return useIsMutating({ mutationKey: ZIP_KEY });
}
