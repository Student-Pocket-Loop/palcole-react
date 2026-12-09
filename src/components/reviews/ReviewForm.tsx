import type { FormEvent } from 'react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Review } from '../../types/Review';
import type { ReviewInput } from '../../types/ReviewInput';
import { saveEntity } from '../../client/entityApi';

/**
 * Crea una valoración como participante autenticado de un pedido entregado.
 * @returns Formulario y estado de la creación.
 */
export default function ReviewForm() {
    const queryClient = useQueryClient();
    const [searchParams] = useSearchParams();
    const transactionId = Number(searchParams.get('transactionId'));
    const [validationError, setValidationError] = useState('');
    const mutation = useMutation<Review, Error, ReviewInput>({
        mutationFn: (input) => saveEntity<Review>('/reviews/', 'POST', input),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['reviews'] });
        }
    });

    /**
     * Comprueba la puntuación y el comentario, y envía el CreateReviewDTO.
     * @param event Evento de envío del formulario.
     */
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (mutation.isPending) return;
        setValidationError('');
        const formData = new FormData(event.currentTarget);
        const comment = String(formData.get('comment') ?? '').trim();
        if (!comment) {
            setValidationError('El comentario no puede estar vacío.');
            return;
        }
        mutation.mutate({
            transactionId: Number(formData.get('transactionId')),
            rating: Number(formData.get('rating')),
            comment
        });
    };

    return (
        <>
            <p>Solo el comprador o el vendedor autenticado puede valorar al otro participante de una transacción completada, una vez por persona.</p>
            {validationError && <div className="status-error" role="alert">{validationError}</div>}
            {mutation.isError && <div className="status-error" role="alert">{mutation.error.message}</div>}
            {mutation.isSuccess ? (
                <div className="status-success" role="status">Valoración creada correctamente. ID: {mutation.data.reviewId}</div>
            ) : (
                <form onSubmit={handleSubmit} className="entity-form">
                    <label htmlFor="transactionId">ID de la transacción completada:</label>
                    <input type="number" id="transactionId" name="transactionId" min="1" step="1" defaultValue={Number.isSafeInteger(transactionId) && transactionId > 0 ? transactionId : undefined} required />
                    <label htmlFor="rating">Puntuación:</label>
                    <select id="rating" name="rating" defaultValue="5" required>
                        <option value="1">1 estrella</option>
                        <option value="2">2 estrellas</option>
                        <option value="3">3 estrellas</option>
                        <option value="4">4 estrellas</option>
                        <option value="5">5 estrellas</option>
                    </select>
                    <label htmlFor="comment">Comentario:</label>
                    <textarea id="comment" name="comment" rows={5} maxLength={2000} required />
                    <button type="submit" className="btn-submit" disabled={mutation.isPending}>
                        {mutation.isPending ? 'Enviando...' : 'Crear valoración'}
                    </button>
                </form>
            )}
        </>
    );
}
