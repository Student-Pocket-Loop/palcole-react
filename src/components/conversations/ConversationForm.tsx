import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Conversation } from '../../types/Conversation';
import type { ConversationInput } from '../../types/ConversationInput';
import { saveEntity } from '../../client/entityApi';

/**
 * Formulario para crear conversación en el backend.
 * @returns Formulario y estado de la operación.
 */
export default function ConversationForm() {
    const queryClient = useQueryClient();
    const mutation = useMutation<Conversation, Error, ConversationInput>({
        mutationFn: (newEntity) => saveEntity<Conversation>('/conversations/', 'POST', newEntity),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['conversations'] });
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
        const newEntity: ConversationInput = {
            itemId: Number(formData.get('itemId')),
            buyerId: Number(formData.get('buyerId')),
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
                <label htmlFor="itemId">Artículo ID:</label>
                <input type="number" id="itemId" name="itemId" min={1} required />

                <label htmlFor="buyerId">Comprador ID:</label>
                <input type="number" id="buyerId" name="buyerId" min={1} required />

                <button type="submit" className="btn-submit" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Enviando...' : 'Insertar'}
                </button>
            </form>
            )}
        </>
    );
}
