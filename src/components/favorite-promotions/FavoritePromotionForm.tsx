import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { FavoritePromotion } from '../../types/FavoritePromotion';
import type { FavoritePromotionInput } from '../../types/FavoritePromotionInput';
import { saveEntity } from '../../client/entityApi';

/**
 * Formulario para crear promoción favorita en el backend.
 * @returns Formulario y estado de la operación.
 */
export default function FavoritePromotionForm() {
    const queryClient = useQueryClient();
    const mutation = useMutation<FavoritePromotion, Error, FavoritePromotionInput>({
        mutationFn: (newEntity) => saveEntity<FavoritePromotion>('/favorite-promotions/', 'POST', newEntity),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['favorite-promotions'] });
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
        const newEntity: FavoritePromotionInput = {
            userId: Number(formData.get('userId')),
            promotionId: Number(formData.get('promotionId')),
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

                <label htmlFor="promotionId">Promoción ID:</label>
                <input type="number" id="promotionId" name="promotionId" min={1} required />

                <button type="submit" className="btn-submit" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Enviando...' : 'Insertar'}
                </button>
            </form>
            )}
        </>
    );
}
