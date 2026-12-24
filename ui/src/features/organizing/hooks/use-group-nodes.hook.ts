import type { UseMutationResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

export function useGroupNodes(): UseMutationResult<
  unknown,
  Error,
  Schemas['GroupNodesDto']
> {
  return useNodeChange({
    send: (api, body: Schemas['GroupNodesDto']) =>
      api.POST('/v1/nodes/group', { body }),
    describe: (_, folder) =>
      folder ? { action: 'group', nodeIds: [folder.id] } : null,
  });
}
