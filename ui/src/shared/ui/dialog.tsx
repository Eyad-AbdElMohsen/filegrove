import type { ReactElement, ReactNode } from 'react';
import {
  Dialog as AriaDialog,
  Heading,
  Modal,
  ModalOverlay,
} from 'react-aria-components';
import { useFocusReturn } from '../hooks/use-focus-return.js';
import styles from './dialog.module.css';

type DialogProps = {
  children: ReactNode;
  /** Keeps it open until core has answered, so a failure is always seen. */
  isPending: boolean;
  onClose: () => void;
  title: string;
};

/** Asks for something before going on. Render it only while it is open. */
export function Dialog({
  children,
  isPending,
  onClose,
  title,
}: DialogProps): ReactElement {
  useFocusReturn();

  return (
    <ModalOverlay
      className={styles.overlay}
      isDismissable={!isPending}
      isKeyboardDismissDisabled={isPending}
      isOpen
      onOpenChange={onClose}
    >
      <Modal className={styles.modal}>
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
