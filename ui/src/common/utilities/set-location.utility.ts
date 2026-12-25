import type { FilegroveLocation } from '../../types/filegrove-location.type.js';

/**
 * Returns a copy of the parameters with the open place in it. The other
 * parameters of the app stay.
 */
export function setLocation(
  parameters: URLSearchParams,
  { folderId, search, section }: FilegroveLocation,
): URLSearchParams {
  const newParameters = new URLSearchParams(parameters);

  for (const [name, value] of Object.entries({ section, folderId, search })) {
    if (value) {
      newParameters.set(name, value);
    } else {
      newParameters.delete(name);
    }
  }

  return newParameters;
}
