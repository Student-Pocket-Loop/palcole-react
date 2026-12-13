import { FormInput, FormTextarea } from '../../components/common/FormFields';
import ValidatedForm from '../../components/common/ValidatedForm';
import { MOCK_MODE } from '../../client/mockMode';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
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
    /** Parámetros de ruta que identifican el registro solicitado. */
    const { id } = useParams<{ id: string }>();
    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();
    /** Mantiene los registros mock separados de los reales. */
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    /** Identificador entero positivo. */
    const validId = Number.isSafeInteger(Number(id)) && Number(id) > 0;
    /** Función de navegación de React Router para volver al detalle o al listado. */
    const navigate = useNavigate();
    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();
    /** Endpoint real utilizado para consultar y actualizar el registro. */
    const endpoint = `/promotions/${id}`;

    /** Consulta del registro que proporciona los valores iniciales del formulario. */
    const { data: result, isLoading, isError, error, isFetching } = useQuery({
        queryKey: ['promotions', id, 'edit', mockOnly ? 'mock' : 'api'],
        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => getEntity<Promotion>(endpoint, promotionsMock as Promotion[], (entity) => entity.promotionId === Number(id), mockOnly),
        enabled: validId,
        retry: false
    });

    /** Registro de promoción recuperado por la consulta. */
    const promotion = result?.data;
    /** Identifica si el registro recuperado pertenece al respaldo simulado. */
    const isMock = mockOnly || result?.source === 'mock';

    /** Mutación que envía únicamente los campos editables y actualiza la caché. */
    const mutation = useMutation<Promotion, Error, PromotionInput>({
        /**
         * Valida las condiciones de escritura y envía los datos admitidos al backend.
         * @param updatedEntity Datos de entrada de la operación.
         * @returns Promesa con el resultado de la operación o su error.
         */
        mutationFn: (updatedEntity) => {
            if (isMock || isFetching || !validId || !promotion) throw new Error('No se puede editar este registro.');
            return saveEntity<Promotion>(endpoint, 'PUT', updatedEntity);
        },
        retry: false,
        /**
         * Actualiza las consultas afectadas y, cuando corresponde, navega al registro guardado o al listado.
         * @returns No devuelve ningún valor.
         */
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['promotions'] });
            navigate(`/promotions/${id}`);
        }
    });

    /**
     * Envía únicamente los atributos editables al servidor.
     * @param formData Datos validados por React Hook Form.
     * @returns No devuelve ningún valor.
     */
    const submitValid = (formData: FormData) => {
        if (!validId || isMock || isFetching || mutation.isPending || !promotion) return;
        /** DTO con los atributos editables que se enviarán al servidor. */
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
    if (!validId || isError || !promotion) {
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

            <ValidatedForm key={promotion.promotionId} onValid={submitValid} disabled={isFetching || mutation.isPending}>
                <label htmlFor="categoryId">Categoría ID:</label>
                <FormInput type="number" id="categoryId" name="categoryId" defaultValue={promotion.categoryId} min={1} required />

                <label htmlFor="title">Título:</label>
                <FormInput type="text" id="title" name="title" defaultValue={promotion.title} maxLength={150} required />

                <label htmlFor="description">Descripción:</label>
                <FormTextarea id="description" name="description" defaultValue={promotion.description ?? ''} rows={3} />

                <label htmlFor="originalPrice">Precio original (€):</label>
                <FormInput type="number" id="originalPrice" name="originalPrice" defaultValue={promotion.originalPrice} step="0.01" min={0} required />

                <label htmlFor="discountPrice">Precio con descuento (€):</label>
                <FormInput type="number" id="discountPrice" name="discountPrice" defaultValue={promotion.discountPrice} step="0.01" min={0} required />

                <label htmlFor="discountPercentage">Descuento (%):</label>
                <FormInput type="number" id="discountPercentage" name="discountPercentage" defaultValue={promotion.discountPercentage} min={0} max={100} required />

                <label htmlFor="promoCode">Código promocional:</label>
                <FormInput type="text" id="promoCode" name="promoCode" defaultValue={promotion.promoCode ?? ''} maxLength={50} />

                <label htmlFor="startDate">Fecha de inicio:</label>
                <FormInput type="date" id="startDate" name="startDate" defaultValue={promotion.startDate} required />

                <label htmlFor="endDate">Fecha de finalización:</label>
                <FormInput type="date" id="endDate" name="endDate" defaultValue={promotion.endDate} required rules={{ validate: (value, values) =>
                    !values.startDate || String(value) >= String(values.startDate) || 'La fecha de fin debe ser posterior o igual a la de inicio.' }} />

                <button type="submit" className="btn-submit" disabled={isFetching || mutation.isPending}>
                    {mutation.isPending ? 'Guardando...' : 'Actualizar'}
                </button>
            </ValidatedForm>

            <Link to={`/promotions/${id}`} className="form-back-link">← Cancelar y volver</Link>
        </section>
    );
}
