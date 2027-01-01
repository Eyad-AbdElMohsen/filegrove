import type { ReactElement, ReactNode } from 'react';
import {
  Dialog as AriaDialog,
  Heading,
  Modal,
  ModalOverlay,
} from 'react-aria-components';
import { useAnimatedClose } from '../hooks/use-animated-close.js';
import { useFocusReturn } from '../hooks/use-focus-return.js';
import styles from './dialog.module.css';

type DialogProps = {
  children: ReactNode;
  /** Keeps it open until core has answered, so a failure is always seen. */
  isPending: boolean;
  onClose: () => void;
  title: string;
  /** A drawer stands at the side and is as high as the page. */
  isDrawer?: boolean;
};

/** Asks for something before going on. Render it only while it is open. */
export function Dialog({
  children,
  isPending,
  onClose,
  title,
  isDrawer = false,
}: DialogProps): ReactElement {
  useFocusReturn();
  // A drawer slides away before it goes. Others have nothing to wait for.
  const { panelRef, isClosing, close } =
    useAnimatedClose<HTMLDivElement>(onClose);

  return (
    <ModalOverlay
      className={styles.overlay}
      data-drawer={isDrawer || undefined}
      isDismissable={!isPending}
      isKeyboardDismissDisabled={isPending}
      data-closing={isClosing || undefined}
      isOpen
      onOpenChange={close}
    >
      <Modal className={styles.modal} ref={panelRef}>
        <AriaDialog className={styles.dialog}>
          <Heading className={styles.title} slot="title">
            {title}
          </Heading>
          {children}
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  );
}
