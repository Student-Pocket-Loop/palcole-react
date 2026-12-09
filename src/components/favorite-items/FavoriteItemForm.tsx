import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { FavoriteItem } from '../../types/FavoriteItem';
import type { FavoriteItemInput } from '../../types/FavoriteItemInput';
import { saveEntity } from '../../client/entityApi';

/**
 * Formulario para crear artículo favorito en el backend.
 * @returns Formulario y estado de la operación.
 */
export default function FavoriteItemForm() {
    const queryClient = useQueryClient();
    const mutation = useMutation<FavoriteItem, Error, FavoriteItemInput>({
        mutationFn: (newEntity) => saveEntity<FavoriteItem>('/favorite-items/', 'POST', newEntity),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['favorite-items'] });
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
        const newEntity: FavoriteItemInput = {
            userId: Number(formData.get('userId')),
            itemId: Number(formData.get('itemId')),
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
                <label htmlFor="userId">Usuario ID:</label>
                <input type="number" id="userId" name="userId" min={1} required />

                <label htmlFor="itemId">Artículo ID:</label>
                <input type="number" id="itemId" name="itemId" min={1} required />

                <button type="submit" className="btn-submit" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Enviando...' : 'Insertar'}
                </button>
            </form>
            )}
        </>
    );
}
