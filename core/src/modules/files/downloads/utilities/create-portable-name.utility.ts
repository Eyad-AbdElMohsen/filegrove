const FORBIDDEN_CHARACTERS = /[<>:"|?*]/g;

const TRAILING_DOTS_AND_SPACES = /[. ]+$/;

/** Windows keeps these names for devices, with any extension. */
const DEVICE_NAME = /^(?:con|prn|aux|nul|com\d|lpt\d)(?=\.|$)/i;

/** Changes a name as little as needed, so that Windows can unpack it too. */
export function createPortableName(name: string): string {
  return name
    .replace(FORBIDDEN_CHARACTERS, '_')
    .replace(TRAILING_DOTS_AND_SPACES, '_')
    .replace(DEVICE_NAME, '_$&');
}
