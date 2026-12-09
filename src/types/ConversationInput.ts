import type { Conversation } from './Conversation';

/** Datos necesarios para crear una conversación. */
export type ConversationInput =
    Omit<Conversation, 'conversationId' | 'startedAt'>;
