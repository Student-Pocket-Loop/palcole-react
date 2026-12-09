import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AcademicItem } from '../../types/AcademicItem';
import type { AcademicItemUpdateInput } from '../../types/AcademicItemUpdateInput';
import academicItemsMock from '../../data/academic-items.json';
import { getEntity, saveEntity } from '../../client/entityApi';
import MockNotice from '../../components/common/MockNotice';

/**
 * Edita los atributos admitidos por el backend para artículo académico.
 * @returns Formulario de actualización de registros reales.
 */
export default function UpdateAcademicItemPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    /** Endpoint real utilizado para consultar y actualizar el registro. */
    const endpoint = `/academic-items/${id}`;

    /** Consulta del registro que proporciona los valores iniciales del formulario. */
    const { data: result, isLoading, isError, error, isFetching } = useQuery({
        queryKey: ['academic-items', id],
        queryFn: () => getEntity<AcademicItem>(endpoint, academicItemsMock as AcademicItem[], (entity) => entity.itemId === Number(id)),
        enabled: Boolean(id),
        retry: false
    });

    const item = result?.data;
    /** Identifica si el registro recuperado pertenece al respaldo simulado. */
    const isMock = result?.source === 'mock';

    /** Mutación que envía únicamente los campos editables y actualiza la caché. */
    const mutation = useMutation<AcademicItem, Error, AcademicItemUpdateInput>({
        mutationFn: (updatedEntity) => saveEntity<AcademicItem>(endpoint, 'PUT', updatedEntity),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['academic-items'] });
            navigate(`/academic-items/${id}`);
        }
    });

    /**
     * Envía únicamente los atributos editables al servidor.
     * @param event Evento de envío del formulario.
     * @returns No devuelve ningún valor.
     */
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isMock || isFetching || mutation.isPending || !item) return;
        const formData = new FormData(event.currentTarget);
        const updatedEntity: AcademicItemUpdateInput = {
            categoryId: Number(formData.get('categoryId')),
            title: String(formData.get('title') ?? '').trim(),
            description: String(formData.get('description') ?? '').trim(),
            price: formData.get('price') === '' ? null : Number(formData.get('price')),
            itemCondition: String(formData.get('itemCondition') ?? '') as AcademicItemUpdateInput['itemCondition'],
            listingType: String(formData.get('listingType') ?? '') as AcademicItemUpdateInput['listingType'],
            saleStatus: String(formData.get('saleStatus') ?? '') as AcademicItemUpdateInput['saleStatus'],
        };
        mutation.mutate(updatedEntity);
    };

    if (isLoading) return <p className="status-loading">Cargando datos...</p>;
    if (isError || !item) {
        return (
            <section className="form-page">
                <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
                <Link to="/academic-items" className="form-back-link">← Volver al listado</Link>
            </section>
        );
    }

    if (isMock) {
        return (
            <section className="form-page">
                <MockNotice
                    onRetry={() => navigate('/academic-items')}
                    retryLabel="Volver al listado y reintentar"
                    isFetching={isFetching}
                />
                <p>No se pueden editar datos simulados.</p>
                <Link to="/academic-items" className="form-back-link">← Volver al listado</Link>
            </section>
        );
    }

    return (
        <section className="form-page">
            <h1>Editar artículo académico #{item.itemId}</h1>

            {mutation.isError && (
                <div className="status-error" role="alert">Error al actualizar: {mutation.error.message}</div>
            )}

            <form key={item.itemId} onSubmit={handleSubmit} className="entity-form">
                <label htmlFor="categoryId">Categoría ID:</label>
                <input type="number" id="categoryId" name="categoryId" defaultValue={item.categoryId} min={1} required />

                <label htmlFor="title">Título:</label>
                <input type="text" id="title" name="title" defaultValue={item.title} maxLength={150} required />

                <label htmlFor="description">Descripción:</label>
                <textarea id="description" name="description" defaultValue={item.description ?? ''} rows={3} required />

                <label htmlFor="price">Precio (€):</label>
                <input type="number" id="price" name="price" defaultValue={item.price ?? ''} step="0.01" min={0} />

                <label htmlFor="itemCondition">Condición:</label>
                <select id="itemCondition" name="itemCondition" defaultValue={item.itemCondition} required>
                    <option value="NUEVO">Nuevo</option>
                    <option value="COMO_NUEVO">Como nuevo</option>
                    <option value="USADO">Usado</option>
                    <option value="DETERIORADO">Deteriorado</option>
                </select>

                <label htmlFor="listingType">Tipo de anuncio:</label>
                <select id="listingType" name="listingType" defaultValue={item.listingType} required>
                    <option value="VENTA">Venta</option>
                    <option value="INTERCAMBIO">Intercambio</option>
                    <option value="REGALO">Regalo</option>
                </select>

                <label htmlFor="saleStatus">Estado de venta:</label>
                <select id="saleStatus" name="saleStatus" defaultValue={item.saleStatus} required>
                    <option value="DISPONIBLE">Disponible</option>
                    <option value="RESERVADO">Reservado</option>
                    <option value="ENTREGADO">Entregado</option>
                </select>

                <button type="submit" className="btn-submit" disabled={isFetching || mutation.isPending}>
                    {mutation.isPending ? 'Guardando...' : 'Actualizar'}
                </button>
            </form>

            <Link to={`/academic-items/${id}`} className="form-back-link">← Cancelar y volver</Link>
        </section>
    );
}
