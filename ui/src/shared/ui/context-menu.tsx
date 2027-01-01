import type { ReactElement, RefObject } from 'react';
import { Popover, useLocale } from 'react-aria-components';
import type { Point } from '../types.js';
import { getMenuPlacement } from '../utils/get-menu-placement.js';
import { remToPixels } from '../utils/rem-to-pixels.js';
import { ActionItems } from './action-items.js';
import type { ActionItem } from './action-items.js';
import styles from './action-menu.module.css';

type ContextMenuProps = {
  actions: ActionItem[];
  /** The element that was clicked with the right button. */
  areaRef: RefObject<Element | null>;
  label: string;
  onClose: () => void;
  point: Point;
};

/** A little more than the longest action needs. */
const MENU_WIDTH_REM = 17;

/** A menu of things to do, where the pointer is. */
export function ContextMenu({
  actions,
  areaRef,
  label,
  onClose,
  point,
}: ContextMenuProps): ReactElement {
  const { direction } = useLocale();
  const placement = getMenuPlacement({
    isRightToLeft: direction === 'rtl',
    menuWidth: remToPixels(MENU_WIDTH_REM),
    pointX: point.x,
    windowWidth: window.innerWidth,
  });

  return (
    <Popover
      aria-label={label}
      className={styles.popover}
      getTargetRect={() => new DOMRect(point.x, point.y)}
      isOpen
      offset={0}
      onOpenChange={onClose}
      placement={placement}
      triggerRef={areaRef}
    >
      <ActionItems actions={actions} label={label} onClose={onClose} />
    </Popover>
  );
}
