import type { UseMutationResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

export function useCreateFolder(): UseMutationResult<
  unknown,
  Error,
  Schemas['CreateFolderDto']
> {
  return useNodeChange((api, body) => api.POST('/v1/folders', { body }));
}
