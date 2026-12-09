import type { Message } from './Message';

/** Datos editables de un mensaje. */
export type MessageUpdateInput =
    Pick<Message, 'content'>;
