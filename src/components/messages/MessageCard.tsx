import type { Message } from '../../types/Message';
import GetEntity from '../common/GetEntity';

/** Propiedades de la tarjeta de mensaje. */
interface MessageCardProps {

    /** Mensaje mostrado. */
    message: Message;

    /** Indica si el mensaje es simulado. */
    isMock?: boolean;
}

/**
 * Muestra un mensaje mediante GetEntity.
 *
 * @param props Mensaje y procedencia.
 * @returns Tarjeta de mensaje.
 */
export function MessageCard({
    message,
    isMock = false
}: MessageCardProps) {

    return (
        <GetEntity
            title="Mensaje"
            badge={`#${message.messageId}`}
            detailPath={`/messages/${message.messageId}`}
            editPath={`/messages/edit/${message.messageId}`}
            isMock={isMock}
        >

            <p>
                <strong>Conversación ID:</strong>{' '}
                {message.conversationId}
            </p>

            <p>
                <strong>Remitente ID:</strong>{' '}
                {message.senderId}
            </p>

            <p>
                <strong>Contenido:</strong>{' '}
                {message.content}
            </p>

            <p>
                <strong>Fecha de envío:</strong>{' '}
                {message.sentAt}
            </p>

        </GetEntity>
    );
}
