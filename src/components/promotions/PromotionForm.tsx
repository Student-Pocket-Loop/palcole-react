import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Promotion } from '../../types/Promotion';
import type { PromotionInput } from '../../types/PromotionInput';
import { saveEntity } from '../../client/entityApi';

/**
 * Formulario para crear promoción en el backend.
 * @returns Formulario y estado de la operación.
 */
export default function PromotionForm() {
    const queryClient = useQueryClient();
    const mutation = useMutation<Promotion, Error, PromotionInput>({
        mutationFn: (newEntity) => saveEntity<Promotion>('/promotions/', 'POST', newEntity),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['promotions'] });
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
        const newEntity: PromotionInput = {
            categoryId: Number(formData.get('categoryId')),
            title: String(formData.get('title') ?? '').trim(),
            description: String(formData.get('description') ?? '').trim() || null,
            originalPrice: Number(formData.get('originalPrice')),
            discountPrice: Number(formData.get('discountPrice')),
            discountPercentage: Number(formData.get('discountPercentage')),
            promoCode: String(formData.get('promoCode') ?? '').trim() || null,
            startDate: String(formData.get('startDate') ?? '').trim(),
            endDate: String(formData.get('endDate') ?? '').trim(),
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
                <label htmlFor="categoryId">Categoría ID:</label>
                <input type="number" id="categoryId" name="categoryId" min={1} required />

                <label htmlFor="title">Título:</label>
                <input type="text" id="title" name="title" maxLength={150} required />

                <label htmlFor="description">Descripción:</label>
                <textarea id="description" name="description" rows={3} />

                <label htmlFor="originalPrice">Precio original (€):</label>
                <input type="number" id="originalPrice" name="originalPrice" step="0.01" min={0} required />

                <label htmlFor="discountPrice">Precio con descuento (€):</label>
                <input type="number" id="discountPrice" name="discountPrice" step="0.01" min={0} required />

                <label htmlFor="discountPercentage">Descuento (%):</label>
                <input type="number" id="discountPercentage" name="discountPercentage" min={0} max={100} required />

                <label htmlFor="promoCode">Código promocional:</label>
                <input type="text" id="promoCode" name="promoCode" maxLength={50} />

                <label htmlFor="startDate">Fecha de inicio:</label>
                <input type="date" id="startDate" name="startDate" required />

                <label htmlFor="endDate">Fecha de finalización:</label>
                <input type="date" id="endDate" name="endDate" required />

                <button type="submit" className="btn-submit" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Enviando...' : 'Insertar'}
                </button>
            </form>
            )}
        </>
    );
}
