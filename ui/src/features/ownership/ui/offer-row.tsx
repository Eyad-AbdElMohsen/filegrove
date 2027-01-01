import type { Invitation } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useFocusKeeper } from '../../../shared/hooks/use-focus-keeper.js';
import { Button } from '../../../shared/ui/button.js';
import { NodeIcon, NodeProperty } from '../../items/index.js';
import type { OfferAnswer, OfferDirection } from '../types.js';
import styles from './offer-row.module.css';

type OfferRowProps = {
  direction: OfferDirection;
  offer: Invitation;
  onAnswer: (answer: OfferAnswer) => void;
};

export function OfferRow({
  direction,
  offer: { from, id, node, to },
  onAnswer,
}: OfferRowProps): ReactElement {
  const { messages } = useFilegrove();
  const focusKeeperRef = useFocusKeeper<HTMLLIElement>();
  const answers: OfferAnswer['answer'][] =
    direction === 'received' ? ['decline', 'accept'] : ['cancel'];

  return (
    <li className={styles.row} ref={focusKeeperRef}>
      <NodeIcon mimeType={node.mimeType} name={node.name} type={node.type} />
      <div className={styles.lines}>
        <bdi className={styles.name}>{node.name}</bdi>
        <span className={styles.details}>
          <bdi>{direction === 'received' ? from.name : to.name}</bdi>
          <NodeProperty column="updatedAt" node={node} />
          {node.type === 'file' && <NodeProperty column="size" node={node} />}
        </span>
      </div>
      <div className={styles.answers}>
        {answers.map((answer) => (
          <Button
            aria-label={`${messages.offerAnswers[answer]}: ${node.name}`}
            key={answer}
            onPress={() => {
              onAnswer({ answer, offerId: id });
            }}
            variant={answer === 'accept' ? 'primary' : 'plain'}
          >
            {messages.offerAnswers[answer]}
          </Button>
        ))}
      </div>
    </li>
  );
}
