import type { Conversation } from '../../types/Conversation';
import GetEntity from '../common/GetEntity';

/** Propiedades de la tarjeta de conversación. */
interface ConversationCardProps {

    /** Conversación mostrada. */
    conversation: Conversation;

    /** Indica si la conversación es simulada. */
    isMock?: boolean;
}

/**
 * Muestra una conversación mediante GetEntity.
 *
 * @param props Conversación y procedencia.
 * @returns Tarjeta de conversación.
 */
export function ConversationCard({
    conversation,
    isMock = false
}: ConversationCardProps) {

    return (
        <GetEntity
            title="Conversación"
            badge={`#${conversation.conversationId}`}
            detailPath={`/conversations/${conversation.conversationId}`}
            editPath={`/conversations/edit/${conversation.conversationId}`}
            isMock={isMock}
        >

            <p>
                <strong>Artículo ID:</strong>{' '}
                {conversation.itemId}
            </p>

            <p>
                <strong>Comprador ID:</strong>{' '}
                {conversation.buyerId}
            </p>

            <p>
                <strong>Fecha de inicio:</strong>{' '}
                {conversation.startedAt}
            </p>

        </GetEntity>
    );
}
