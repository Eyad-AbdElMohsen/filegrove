import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { Tab, TabList, TabPanel, Tabs } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import { Dialog } from '../../../shared/ui/dialog.js';
import { ShareLinks } from '../../share-links/index.js';
import { LinkAccess } from './link-access.js';
import { People } from './people.js';
import styles from './share-dialog.module.css';

type ShareDialogProps = {
  firstTab: 'people' | 'links';
  node: NodeView;
  onClose: () => void;
};

/** Who can open an item. Every change counts at once. */
export function ShareDialog({
  firstTab,
  node,
  onClose,
}: ShareDialogProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <Dialog
      isDrawer
      isPending={false}
      onClose={onClose}
      title={messages.shareTitle(node.name)}
    >
      <Tabs className={styles.tabs} defaultSelectedKey={firstTab}>
        <TabList aria-label={messages.actions.share} className={styles.list}>
          <Tab className={styles.tab} id="people">
            {messages.people}
          </Tab>
          <Tab className={styles.tab} id="links">
            {messages.links}
          </Tab>
        </TabList>
        {/* Both stay, so changing the tab never hides a change that runs. */}
        <TabPanel className={styles.panel} shouldForceMount id="people">
          <People nodeId={node.id} />
        </TabPanel>
        <TabPanel className={styles.panel} shouldForceMount id="links">
          <LinkAccess isFolder={node.type === 'folder'} nodeId={node.id} />
          <ShareLinks nodeId={node.id} />
        </TabPanel>
      </Tabs>
      <div className={styles.actions}>
        <Button slot="close">{messages.done}</Button>
      </div>
    </Dialog>
  );
}
