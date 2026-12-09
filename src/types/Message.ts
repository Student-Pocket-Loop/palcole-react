/** Representa un mensaje de una conversación. */
export interface Message {

    /** Identificador del mensaje. */
    messageId: number;

    /** Identificador de la conversación. */
    conversationId: number;

    /** Identificador del remitente. */
    senderId: number;

    /** Contenido del mensaje. */
    content: string;

    /** Fecha y hora de envío. */
    sentAt: string;
}
