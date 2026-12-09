import { Link } from 'react-router-dom';
import type { Conversation } from '../../types/Conversation';

/** Propiedades de la tarjeta de conversación. */
interface ConversationCardProps {
    /** Entidad que se muestra. */
    conversation: Conversation;
    /** Indica si la entidad procede del archivo JSON. */
    isMock?: boolean;
}

/**
 * Muestra un resumen de la entidad y sus acciones disponibles.
 * @param props Entidad y procedencia.
 * @returns Tarjeta de conversación.
 */
export function ConversationCard({ conversation, isMock = false }: ConversationCardProps) {
    return (
        <article className="entity-card">
            <div className="card-header">
                <h3 className="card-title">{'Conversación'}</h3>
                <span className="card-badge">#{conversation.conversationId}</span>
            </div>

            <div className="card-body">
                <p><strong>Artículo ID:</strong> {conversation.itemId}</p>
                <p><strong>Comprador ID:</strong> {conversation.buyerId}</p>
                <p><strong>Fecha de inicio:</strong> {conversation.startedAt}</p>
            </div>

            <div className="card-actions">
                <Link to={`/conversations/${conversation.conversationId}${isMock ? '?mock=1' : ''}`} className="card-link">
                    Ver detalle
                </Link>
            </div>
        </article>
    );
}
