import type { EntityManager } from 'typeorm';
import type { TimePosition } from '../../../../common/types/time-position.type.js';
import type { ListedNode } from './listed-node.type.js';

/** Lists one section of a user, newest first. */
export interface SectionPageQuery {
  execute(
    manager: EntityManager,
    userId: string,
    after: TimePosition | undefined,
    limit: number,
  ): Promise<ListedNode[]>;
}
