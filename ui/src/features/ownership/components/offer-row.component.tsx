import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Button } from '../../../common/components/button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useFocusKeeper } from '../../../common/hooks/use-focus-keeper.hook.js';
import { NodeIcon } from '../../drive/components/node-icon.component.js';
import { NodeProperty } from '../../drive/components/node-property.component.js';
import type { OfferAnswer } from '../types/offer-answer.type.js';
import type { OfferDirection } from '../types/offer-direction.type.js';
import styles from './offer-row.module.css';

export function OfferRow({
  direction,
  offer: { from, id, node, to },
  onAnswer,
}: {
  direction: OfferDirection;
  offer: Schemas['InvitationResponseDto'];
  onAnswer: (answer: OfferAnswer) => void;
}): ReactElement {
  const { messages } = useFilegrove();
  const focusKeeperRef = useFocusKeeper<HTMLLIElement>();
  const answers: OfferAnswer['answer'][] =
    direction === 'received' ? ['decline', 'accept'] : ['cancel'];

  return (
    <li className={styles.row} ref={focusKeeperRef}>
      <NodeIcon mimeType={node.mimeType} type={node.type} />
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
