import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { NodeType } from '../../data/enums/node-type.enum.js';
import { SiblingNamesQuery } from '../../data/queries/sibling-names.query.js';
import type { NamedNode } from '../../data/types/named-node.type.js';
import type { NodeLocation } from '../../data/types/node-location.type.js';
import { findAvailableName } from '../utilities/find-available-name.utility.js';

@Injectable()
export class NodeNamesService {
  constructor(private readonly siblingNamesQuery: SiblingNamesQuery) {}

  /**
   * Returns a free name for each node, in the same order. The caller must hold
   * the drive lock, or another request could take a name first. The excluded
   * node is the one being renamed, whose own name counts as free.
   */
  async findAvailableNames(
    manager: EntityManager,
    location: NodeLocation,
    nodes: NamedNode[],
    excludedNodeId: string | null = null,
  ): Promise<string[]> {
    // The full list can be long, so it is loaded only when a name is taken.
    const hasTakenName = await this.siblingNamesQuery.hasAny(
      manager,
      location,
      nodes,
    );
    const siblings = hasTakenName
      ? await this.siblingNamesQuery.findAll(manager, location, excludedNodeId)
      : [];

    const takenNames = {
      [NodeType.Folder]: this.collectNames(siblings, NodeType.Folder),
      [NodeType.File]: this.collectNames(siblings, NodeType.File),
    };

    return nodes.map((node) => {
      const name = findAvailableName(node, takenNames[node.type]);
      takenNames[node.type].add(name);

      return name;
    });
  }

  private collectNames(nodes: NamedNode[], type: NodeType): Set<string> {
    return new Set(
      nodes.filter((node) => node.type === type).map(({ name }) => name),
    );
  }
}
