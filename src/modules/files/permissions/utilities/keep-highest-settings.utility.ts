import type { LinkSetting } from '../types/link-setting.type.js';
import { includesRole } from './includes-role.utility.js';

/**
 * Keeps the highest setting of each node, by node id. An item can be more open
 * than its folder, never more closed.
 */
export function keepHighestSettings(
  settings: LinkSetting[],
): Map<string, LinkSetting> {
  const settingsByNodeId = new Map<string, LinkSetting>();

  for (const setting of settings) {
    const highest = settingsByNodeId.get(setting.nodeId);

    if (!highest || !includesRole(highest.role, setting.role)) {
      settingsByNodeId.set(setting.nodeId, setting);
    }
  }

  return settingsByNodeId;
}
