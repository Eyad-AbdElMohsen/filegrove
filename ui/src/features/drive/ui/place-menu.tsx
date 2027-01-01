import type { NodeView } from '@filegrove/sdk';
import { ClipboardPaste, File, Folder, FolderPlus } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { ActionItem } from '../../../shared/ui/action-items.js';
import type { Paste } from '../../clipboard/index.js';
import { NewFolderDialog } from '../../create-folder/index.js';
import { NodeContextMenu } from '../../file-list/index.js';
import { UploadInputs } from '../../uploads/index.js';
import type { LocationViewState } from '../hooks/use-location-view.js';

type PlaceMenuProps = {
  /** The items. */
  children: ReactNode;
  /** Null adds new items to the top of the user's own drive. */
  folderId: string | null;
  nodes: NodeView[];
  view: Pick<
    LocationViewState,
    'canAddItems' | 'pasting' | 'runAction' | 'selection'
  >;
};

/** The menus of the right button, which can also add items to the open place. */
export function PlaceMenu({
  children,
  folderId,
  nodes,
  view: { canAddItems, pasting, runAction, selection },
}: PlaceMenuProps): ReactElement {
  const { messages } = useFilegrove();
  const [isNamingFolder, setIsNamingFolder] = useState(false);
  const filesRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);
  const addActions = [
    {
      icon: FolderPlus,
      label: messages.newFolder,
      onAction: () => {
        setIsNamingFolder(true);
      },
    },
    {
      icon: File,
      label: messages.uploadFilesHere,
      onAction: () => filesRef.current?.click(),
    },
    {
      icon: Folder,
      label: messages.uploadFolderHere,
      onAction: () => folderRef.current?.click(),
    },
    ...createPasteActions(pasting, messages.paste),
  ];

  return (
    <NodeContextMenu
      addActions={canAddItems ? addActions : []}
      nodes={nodes}
      onAction={runAction}
      selection={selection}
    >
      {children}
      <UploadInputs {...{ filesRef, folderId, folderRef }} />
      {isNamingFolder && (
        <NewFolderDialog
          onClose={() => {
            setIsNamingFolder(false);
          }}
          parentId={folderId}
        />
      )}
    </NodeContextMenu>
  );
}

function createPasteActions(
  { canPaste, paste }: Paste,
  label: string,
): ActionItem[] {
  return canPaste ? [{ icon: ClipboardPaste, label, onAction: paste }] : [];
}
