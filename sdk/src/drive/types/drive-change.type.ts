/** What a client changed. It has ids only, no names, passwords or links. */
export interface DriveChange {
  /**
   * `share` is any change of people, roles or links. `offer` asks someone to
   * become the owner, or ends such an offer, and `takeOver` accepts it. `leave`
   * gives up the access to an item, and `remove` sends items of others out of
   * the own drive.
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

  /** For `group`, this is the new folder. Can be empty for `offer` and `share`. */
  nodeIds: string[];
}

export type ChangeListener = (change: DriveChange) => void;
