/** Representa una conversación entre usuarios. */
export interface Conversation {

    /** Identificador de la conversación. */
    conversationId: number;

    /** Identificador del artículo. */
    itemId: number;

    /** Identificador del comprador. */
    buyerId: number;

    /** Fecha y hora de inicio. */
    startedAt: string;
}
