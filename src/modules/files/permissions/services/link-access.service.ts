import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { LinkSettingsQuery } from '../queries/link-settings.query.js';
import type { LinkSetting } from '../types/link-setting.type.js';
import { keepHighestSettings } from '../utilities/keep-highest-settings.utility.js';
import { SharersService } from './sharers.service.js';

/** Decides what anyone with the link of a node may do. */
@Injectable()
export class LinkAccessService {
  constructor(
    private readonly linkSettingsQuery: LinkSettingsQuery,
    private readonly sharersService: SharersService,
  ) {}

  /**
   * Returns the settings that work now, the node's own setting first. A
   * setting stops when whoever turned it on may no longer share the item.
   */
  async findSettings(
    manager: EntityManager,
    nodeIds: string[],
  ): Promise<LinkSetting[]> {
    const settings = await this.linkSettingsQuery.execute(manager, nodeIds);

    return this.sharersService.keepEntitled(
      manager,
      settings,
      ({ sourceNodeId, setById }) => ({
        nodeId: sourceNodeId,
        userId: setById,
      }),
    );
  }

  /** Returns the highest setting of each node that has one. */
  async findEffective(
    manager: EntityManager,
    nodeIds: string[],
  ): Promise<Map<string, LinkSetting>> {
    return keepHighestSettings(await this.findSettings(manager, nodeIds));
  }
}
