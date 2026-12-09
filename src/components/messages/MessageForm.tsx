import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Message } from '../../types/Message';
import type { MessageInput } from '../../types/MessageInput';
import { saveEntity } from '../../client/entityApi';

/**
 * Formulario para crear mensaje en el backend.
 * @returns Formulario y estado de la operación.
 */
export default function MessageForm() {
    const queryClient = useQueryClient();
    const mutation = useMutation<Message, Error, MessageInput>({
        mutationFn: (newEntity) => saveEntity<Message>('/messages/', 'POST', newEntity),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['messages'] });
        }
    });

    /**
     * Recoge los datos del formulario y solicita la creación real.
     * @param event Evento de envío del formulario.
     */
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (mutation.isPending) return;
        const formData = new FormData(event.currentTarget);
        const newEntity: MessageInput = {
            conversationId: Number(formData.get('conversationId')),
            senderId: Number(formData.get('senderId')),
            content: String(formData.get('content') ?? '').trim(),
        };
        mutation.mutate(newEntity);
    };

    return (
        <>
            {mutation.isError && (
                <div className="status-error" role="alert">Error al insertar: {mutation.error.message}</div>
            )}
            {mutation.isSuccess ? (
                <div className="status-success" role="status">Registro insertado correctamente en la base de datos.</div>
            ) : (
            <form onSubmit={handleSubmit} className="entity-form">
                <label htmlFor="conversationId">Conversación ID:</label>
                <input type="number" id="conversationId" name="conversationId" min={1} required />

                <label htmlFor="senderId">Remitente ID:</label>
                <input type="number" id="senderId" name="senderId" min={1} required />

                <label htmlFor="content">Contenido del mensaje:</label>
                <textarea id="content" name="content" rows={4} required />

                <button type="submit" className="btn-submit" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Enviando...' : 'Insertar'}
                </button>
            </form>
            )}
        </>
    );
}
