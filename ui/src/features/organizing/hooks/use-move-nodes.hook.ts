import type { UseMutationResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

export function useMoveNodes(): UseMutationResult<
  unknown,
  Error,
  Schemas['MoveNodesDto']
> {
  return useNodeChange({
    send: (api, body: Schemas['MoveNodesDto']) =>
      api.POST('/v1/nodes/move', { body }),
    describe: ({ nodeIds }) => ({ action: 'move', nodeIds }),
  });
}
