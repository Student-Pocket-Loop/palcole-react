import { Link } from 'react-router-dom';
import type { Message } from '../../types/Message';

/** Propiedades de la tarjeta de mensaje. */
interface MessageCardProps {
    /** Entidad que se muestra. */
    message: Message;
    /** Indica si la entidad procede del archivo JSON. */
    isMock?: boolean;
}

/**
 * Muestra un resumen de la entidad y sus acciones disponibles.
 * @param props Entidad y procedencia.
 * @returns Tarjeta de mensaje.
 */
export function MessageCard({ message, isMock = false }: MessageCardProps) {
    return (
        <article className="entity-card">
            <div className="card-header">
                <h3 className="card-title">{'Mensaje'}</h3>
                <span className="card-badge">#{message.messageId}</span>
            </div>

            <div className="card-body">
                <p><strong>Conversación ID:</strong> {message.conversationId}</p>
                <p><strong>Remitente ID:</strong> {message.senderId}</p>
                <p><strong>Contenido:</strong> {message.content}</p>
                <p><strong>Fecha de envío:</strong> {message.sentAt}</p>
            </div>

            <div className="card-actions">
                <Link to={`/messages/${message.messageId}${isMock ? '?mock=1' : ''}`} className="card-link">
                    Ver detalle
                </Link>
                {!isMock && (
                    <Link to={`/messages/edit/${message.messageId}`} className="card-link">Editar</Link>
                )}
            </div>
        </article>
    );
}
