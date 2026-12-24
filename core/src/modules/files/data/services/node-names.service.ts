import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { SiblingNamesQuery } from '../queries/sibling-names.query.js';
import type { ContainedNode } from '../types/contained-node.type.js';
import { findAvailableName } from '../utilities/find-available-name.utility.js';

@Injectable()
export class NodeNamesService {
  constructor(private readonly siblingNamesQuery: SiblingNamesQuery) {}

  /**
   * Returns a free name for each node, in the same order. The caller must hold
   * the drive locks, or another request could take a name first. The excluded
   * node is the one being renamed, whose own name counts as free.
   */
  async findAvailableNames(
    manager: EntityManager,
    nodes: ContainedNode[],
    excludedNodeId: string | null = null,
  ): Promise<string[]> {
    const siblings = await this.siblingNamesQuery.execute(
      manager,
      nodes,
      excludedNodeId,
    );
    const takenNames = new Map<string, Set<string>>();

    for (const node of [...siblings, ...nodes]) {
      takenNames.set(this.getNamespace(node), new Set());
    }

    for (const sibling of siblings) {
      takenNames.get(this.getNamespace(sibling))?.add(sibling.name);
    }

    return nodes.map((node) => {
      const names = takenNames.get(this.getNamespace(node)) ?? new Set();
      const name = findAvailableName(node, names);
      names.add(name);

      return name;
    });
  }

  /** Names are unique per container and type. */
  private getNamespace({ containerId, type }: ContainedNode): string {
    return `${containerId}/${type}`;
  }
}
