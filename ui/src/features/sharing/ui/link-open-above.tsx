import type { LinkAccess } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { RoleSource } from './role-source.js';

type LinkOpenAboveProps = {
  nodeId: string;
  role: NonNullable<LinkAccess['effectiveRole']>;
  sourceNodeId: string | null;
};

/** Says that the link of a folder above already opens the item. */
export function LinkOpenAbove({
  nodeId,
  role,
  sourceNodeId,
}: LinkOpenAboveProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <div>
      <p>{messages.linkOpenAbove(messages.roles[role])}</p>
      <RoleSource nodeId={nodeId} sourceNodeId={sourceNodeId} />
    </div>
  );
}
