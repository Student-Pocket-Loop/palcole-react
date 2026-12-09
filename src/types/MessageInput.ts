import type { Message } from './Message';

/** Datos necesarios para enviar un mensaje. */
export type MessageInput =
    Omit<Message, 'messageId' | 'sentAt'>;
