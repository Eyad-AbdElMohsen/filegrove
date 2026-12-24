import { useState } from 'react';
import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';

const FIRST_LOCATION: FilegroveLocation = { section: 'myFiles' };

/** The place on screen. The app can own it, or leave it to the drive. */
export function useLocation(
  appLocation: FilegroveLocation | undefined,
  onLocationChange: ((location: FilegroveLocation) => void) | undefined,
): {
  location: FilegroveLocation;
  navigate: (location: FilegroveLocation) => void;
} {
  const [ownLocation, setOwnLocation] = useState(FIRST_LOCATION);

  return {
    location: appLocation ?? ownLocation,
    navigate: (location) => {
      setOwnLocation(location);
      onLocationChange?.(location);
    },
  };
}
