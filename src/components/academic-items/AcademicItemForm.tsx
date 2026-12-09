import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AcademicItem } from '../../types/AcademicItem';
import type { AcademicItemInput } from '../../types/AcademicItemInput';
import { saveEntity } from '../../client/entityApi';

/**
 * Formulario para crear artículo académico en el backend.
 * @returns Formulario y estado de la operación.
 */
export default function AcademicItemForm() {
    const queryClient = useQueryClient();
    const mutation = useMutation<AcademicItem, Error, AcademicItemInput>({
        mutationFn: (newEntity) => saveEntity<AcademicItem>('/academic-items/', 'POST', newEntity),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['academic-items'] });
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
        const newEntity: AcademicItemInput = {
            studentId: Number(formData.get('studentId')),
            categoryId: Number(formData.get('categoryId')),
            title: String(formData.get('title') ?? '').trim(),
            description: String(formData.get('description') ?? '').trim(),
            price: formData.get('price') === '' ? null : Number(formData.get('price')),
            itemCondition: String(formData.get('itemCondition') ?? '') as AcademicItemInput['itemCondition'],
            listingType: String(formData.get('listingType') ?? '') as AcademicItemInput['listingType'],
            saleStatus: String(formData.get('saleStatus') ?? '') as AcademicItemInput['saleStatus'],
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
                <label htmlFor="studentId">Estudiante ID:</label>
                <input type="number" id="studentId" name="studentId" min={1} required />

                <label htmlFor="categoryId">Categoría ID:</label>
                <input type="number" id="categoryId" name="categoryId" min={1} required />

                <label htmlFor="title">Título:</label>
                <input type="text" id="title" name="title" maxLength={150} required />

                <label htmlFor="description">Descripción:</label>
                <textarea id="description" name="description" rows={3} required />

                <label htmlFor="price">Precio (€):</label>
                <input type="number" id="price" name="price" step="0.01" min={0} />

                <label htmlFor="itemCondition">Condición:</label>
                <select id="itemCondition" name="itemCondition" required>
                    <option value="NUEVO">Nuevo</option>
                    <option value="COMO_NUEVO">Como nuevo</option>
                    <option value="USADO">Usado</option>
                    <option value="DETERIORADO">Deteriorado</option>
                </select>

                <label htmlFor="listingType">Tipo de anuncio:</label>
                <select id="listingType" name="listingType" required>
                    <option value="VENTA">Venta</option>
                    <option value="INTERCAMBIO">Intercambio</option>
                    <option value="REGALO">Regalo</option>
                </select>

                <label htmlFor="saleStatus">Estado de venta:</label>
                <select id="saleStatus" name="saleStatus" required>
                    <option value="DISPONIBLE">Disponible</option>
                    <option value="RESERVADO">Reservado</option>
                    <option value="ENTREGADO">Entregado</option>
                </select>

                <button type="submit" className="btn-submit" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Enviando...' : 'Insertar'}
                </button>
            </form>
            )}
        </>
    );
}
