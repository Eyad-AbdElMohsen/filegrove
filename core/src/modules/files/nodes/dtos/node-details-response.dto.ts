import type { NodeDetails } from '../types/node-view.type.js';
import { AncestorResponseDto } from './ancestor-response.dto.js';
import { NodeViewResponseDto } from './node-view-response.dto.js';

export class NodeDetailsResponseDto extends NodeViewResponseDto {
  /** The folders above that you may see, the highest first. */
  ancestors: AncestorResponseDto[];

  static fromDetails({ view, ancestors }: NodeDetails): NodeDetailsResponseDto {
    return Object.assign(NodeViewResponseDto.fromView(view), {
      ancestors: ancestors.map(({ id, name }) => ({ id, name })),
    });
  }
}
