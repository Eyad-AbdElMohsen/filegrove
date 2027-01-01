import { useState } from 'react';
import type {
  FilegroveLocation,
  FilegroveProps,
} from '../../../shared/types.js';
import { getPlace } from '../utils/get-place.js';
import { useLocation } from './use-location.js';

export type DriveNavigation = {
  /** The new place has taken the focus. */
  forgetFocus: () => void;
  location: FilegroveLocation;

  /**
   * For rows and breadcrumbs, which go away together with the focus. The app may
   * decide against the new place, so only that place takes the focus.
   */
  navigateFromInside: (location: FilegroveLocation) => void;

  /** For the sidebar and the search box, which stay and keep the focus. */
  navigateFromOutside: (location: FilegroveLocation) => void;

  /** The same text for the same location. */
  place: string;
  takesFocus: boolean;
};

/** Goes from place to place, and knows when the new one takes the focus. */
export function useDriveNavigation({
  location: appLocation,
  onLocationChange,
}: Pick<FilegroveProps, 'location' | 'onLocationChange'>): DriveNavigation {
  const { location, navigate } = useLocation(appLocation, onLocationChange);
  const [focusedPlace, setFocusedPlace] = useState<string | null>(null);
  const place = getPlace(location);

  return {
    forgetFocus: () => {
      setFocusedPlace(null);
    },
    location,
    navigateFromInside: (newLocation) => {
      setFocusedPlace(getPlace(newLocation));
      navigate(newLocation);
    },
    navigateFromOutside: (newLocation) => {
      setFocusedPlace(null);
      navigate(newLocation);
    },
    place,
    takesFocus: focusedPlace === place,
  };
}
