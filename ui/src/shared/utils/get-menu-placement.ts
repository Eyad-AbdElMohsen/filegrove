type MenuPlacementOptions = {
  isRightToLeft: boolean;
  /** Where the menu starts, from the left of the window. */
  pointX: number;
  /** The widest that a menu usually gets. */
  menuWidth: number;
  windowWidth: number;
};

/**
 * The corner of a menu that stands at the pointer. It opens in the direction of
 * reading, and the other way when there is no room. React Aria would push it
 * back too little, because it forgets how far the drive is from the window.
 */
export function getMenuPlacement({
  isRightToLeft,
  menuWidth,
  pointX,
  windowWidth,
}: MenuPlacementOptions): 'bottom left' | 'bottom right' {
  const roomOnLeft = pointX;
  const roomOnRight = windowWidth - pointX;

  if (isRightToLeft) {
    return roomOnLeft >= menuWidth || roomOnLeft >= roomOnRight
      ? 'bottom right'
      : 'bottom left';
  }

  return roomOnRight >= menuWidth || roomOnRight >= roomOnLeft
    ? 'bottom left'
    : 'bottom right';
}
