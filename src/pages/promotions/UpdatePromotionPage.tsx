import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Promotion } from '../../types/Promotion';
import type { PromotionInput } from '../../types/PromotionInput';
import promotionsMock from '../../data/promotions.json';
import { getEntity, saveEntity } from '../../client/entityApi';
import MockNotice from '../../components/common/MockNotice';

/**
 * Edita los atributos admitidos por el backend para promoción.
 * @returns Formulario de actualización de registros reales.
 */
export default function UpdatePromotionPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    /** Endpoint real utilizado para consultar y actualizar el registro. */
    const endpoint = `/promotions/${id}`;

    /** Consulta del registro que proporciona los valores iniciales del formulario. */
    const { data: result, isLoading, isError, error, isFetching } = useQuery({
        queryKey: ['promotions', id],
        queryFn: () => getEntity<Promotion>(endpoint, promotionsMock as Promotion[], (entity) => entity.promotionId === Number(id)),
        enabled: Boolean(id),
        retry: false
    });

    const promotion = result?.data;
    /** Identifica si el registro recuperado pertenece al respaldo simulado. */
    const isMock = result?.source === 'mock';

    /** Mutación que envía únicamente los campos editables y actualiza la caché. */
    const mutation = useMutation<Promotion, Error, PromotionInput>({
        mutationFn: (updatedEntity) => saveEntity<Promotion>(endpoint, 'PUT', updatedEntity),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['promotions'] });
            navigate(`/promotions/${id}`);
        }
    });

    /**
     * Envía únicamente los atributos editables al servidor.
     * @param event Evento de envío del formulario.
     * @returns No devuelve ningún valor.
     */
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isMock || isFetching || mutation.isPending || !promotion) return;
        const formData = new FormData(event.currentTarget);
        const updatedEntity: PromotionInput = {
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
        mutation.mutate(updatedEntity);
    };

    if (isLoading) return <p className="status-loading">Cargando datos...</p>;
    if (isError || !promotion) {
        return (
            <section className="form-page">
                <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
                <Link to="/promotions" className="form-back-link">← Volver al listado</Link>
            </section>
        );
    }

    if (isMock) {
        return (
            <section className="form-page">
                <MockNotice
                    onRetry={() => navigate('/promotions')}
                    retryLabel="Volver al listado y reintentar"
                    isFetching={isFetching}
                />
                <p>No se pueden editar datos simulados.</p>
                <Link to="/promotions" className="form-back-link">← Volver al listado</Link>
            </section>
        );
    }

    return (
        <section className="form-page">
            <h1>Editar promoción #{promotion.promotionId}</h1>

            {mutation.isError && (
                <div className="status-error" role="alert">Error al actualizar: {mutation.error.message}</div>
            )}

            <form key={promotion.promotionId} onSubmit={handleSubmit} className="entity-form">
                <label htmlFor="categoryId">Categoría ID:</label>
                <input type="number" id="categoryId" name="categoryId" defaultValue={promotion.categoryId} min={1} required />

                <label htmlFor="title">Título:</label>
                <input type="text" id="title" name="title" defaultValue={promotion.title} maxLength={150} required />

                <label htmlFor="description">Descripción:</label>
                <textarea id="description" name="description" defaultValue={promotion.description ?? ''} rows={3} />

                <label htmlFor="originalPrice">Precio original (€):</label>
                <input type="number" id="originalPrice" name="originalPrice" defaultValue={promotion.originalPrice} step="0.01" min={0} required />

                <label htmlFor="discountPrice">Precio con descuento (€):</label>
                <input type="number" id="discountPrice" name="discountPrice" defaultValue={promotion.discountPrice} step="0.01" min={0} required />

                <label htmlFor="discountPercentage">Descuento (%):</label>
                <input type="number" id="discountPercentage" name="discountPercentage" defaultValue={promotion.discountPercentage} min={0} max={100} required />

                <label htmlFor="promoCode">Código promocional:</label>
                <input type="text" id="promoCode" name="promoCode" defaultValue={promotion.promoCode ?? ''} maxLength={50} />

                <label htmlFor="startDate">Fecha de inicio:</label>
                <input type="date" id="startDate" name="startDate" defaultValue={promotion.startDate} required />

                <label htmlFor="endDate">Fecha de finalización:</label>
                <input type="date" id="endDate" name="endDate" defaultValue={promotion.endDate} required />

                <button type="submit" className="btn-submit" disabled={isFetching || mutation.isPending}>
                    {mutation.isPending ? 'Guardando...' : 'Actualizar'}
                </button>
            </form>

            <Link to={`/promotions/${id}`} className="form-back-link">← Cancelar y volver</Link>
        </section>
    );
}
