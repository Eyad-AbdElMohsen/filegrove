import type { ReactElement } from 'react';
import { Tab, TabList, TabPanel, Tabs } from 'react-aria-components';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Button } from '../../../common/components/button.component.js';
import { Dialog } from '../../../common/components/dialog.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { LinkAccess } from './link-access.component.js';
import { People } from './people.component.js';
import styles from './share-dialog.module.css';
import { ShareLinks } from './share-links.component.js';

/** Who can open an item. Every change counts at once. */
export function ShareDialog({
  node,
  onClose,
}: {
  node: Schemas['NodeViewResponseDto'];
  onClose: () => void;
}): ReactElement {
  const { messages } = useFilegrove();

  return (
    <Dialog
      isPending={false}
      onClose={onClose}
      title={messages.shareTitle(node.name)}
    >
      <Tabs className={styles.tabs} defaultSelectedKey="people">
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
        <Button onPress={onClose}>{messages.done}</Button>
      </div>
    </Dialog>
  );
}
