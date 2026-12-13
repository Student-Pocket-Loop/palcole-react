import { FormInput, FormTextarea } from '../common/FormFields';
import type { Message } from '../../types/Message';
import type { MessageInput } from '../../types/MessageInput';
import { saveEntity } from '../../client/entityApi';
import CrearEntidad from '../common/CrearEntidad';

/**
 * Convierte los campos al DTO de creación de mensaje.
 * @param formData Datos del formulario.
 * @returns Datos que acepta la API.
 */
function readInput(formData: FormData): MessageInput {
    /** Contenido del mensaje sin espacios iniciales ni finales. */
    const content = String(formData.get('content') ?? '').trim();
    if (!content) throw new Error('El mensaje no puede estar vacío.');
    return {
        conversationId: Number(formData.get('conversationId')),
        senderId: Number(formData.get('senderId')),
        content
    };
}

/**
 * Presenta los campos de mensaje y delega la escritura en CrearEntidad.
 * @returns Formulario de creación.
 */
export default function MessageForm() {
    return (
        <CrearEntidad<MessageInput, Message>
            readInput={readInput}
            save={input => saveEntity<Message>('/messages/', 'POST', input)}
            queryKeys={[['messages']]}
        >
            <label htmlFor="conversationId">Conversación ID:</label>
            <FormInput type="number" id="conversationId" name="conversationId" min={1} required />

            <label htmlFor="senderId">Remitente ID:</label>
            <FormInput type="number" id="senderId" name="senderId" min={1} required />

            <label htmlFor="content">Contenido del mensaje:</label>
            <FormTextarea id="content" name="content" rows={4} required />
        </CrearEntidad>
    );
}
