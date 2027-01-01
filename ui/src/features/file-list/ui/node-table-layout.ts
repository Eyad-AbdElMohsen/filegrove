import { Rect, TableLayout } from 'react-aria-components';
import type { LayoutInfo } from 'react-aria-components';

/**
 * React Aria also renders the focused row when it is out of view, but it skips
 * rows that it has not measured yet. The focus would get lost when Control+End
 * jumps far down, so this measures all rows before such a jump.
 */
export class NodeTableLayout<Item> extends TableLayout<Item> {
  override getVisibleLayoutInfos(rect: Rect): LayoutInfo[] {
    const focusedKeys = [...(this.virtualizer?.persistedKeys ?? [])];

    if (focusedKeys.some((key) => !this.layoutNodes.has(key))) {
      const { width, height } = this.getContentSize();

      this.layoutIfNeeded(new Rect(0, 0, width, height));
    }

    return super.getVisibleLayoutInfos(rect);
  }
}
