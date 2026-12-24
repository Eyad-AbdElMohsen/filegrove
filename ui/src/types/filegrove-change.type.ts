/** What the user changed. It has ids only, no names, passwords or links. */
export interface FilegroveChange {
  /**
   * `share` is any change of people, roles or links. `offer` asks someone to
   * become the owner, and `takeOver` accepts such an offer. `leave` gives up the
   * access to an item, and `remove` sends items of others out of the own drive.
   */
  action:
    | 'createFolder'
    | 'delete'
    | 'group'
    | 'leave'
    | 'move'
    | 'offer'
    | 'remove'
    | 'rename'
    | 'replaceContent'
    | 'restore'
    | 'share'
    | 'takeOver'
    | 'trash'
    | 'upload';

  /**
   * Ids in core. For `group`, this is the new folder. For `move`, it also has
   * items that were already in the folder.
   */
  nodeIds: string[];
}
