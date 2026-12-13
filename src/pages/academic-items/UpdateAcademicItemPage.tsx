import { FormInput, FormSelect, FormTextarea } from '../../components/common/FormFields';
import ValidatedForm from '../../components/common/ValidatedForm';
import { MOCK_MODE } from '../../client/mockMode';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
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
    const endpoint = `/academic-items/${id}`;

    /** Consulta del registro que proporciona los valores iniciales del formulario. */
    const { data: result, isLoading, isError, error, isFetching } = useQuery({
        queryKey: ['academic-items', id, 'edit', mockOnly ? 'mock' : 'api'],
        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => getEntity<AcademicItem>(endpoint, academicItemsMock as AcademicItem[], (entity) => entity.itemId === Number(id), mockOnly),
        enabled: validId,
        retry: false
    });

    /** Registro de artículo académico recuperado por la consulta. */
    const item = result?.data;
    /** Identifica si el registro recuperado pertenece al respaldo simulado. */
    const isMock = mockOnly || result?.source === 'mock';

    /** Mutación que envía únicamente los campos editables y actualiza la caché. */
    const mutation = useMutation<AcademicItem, Error, AcademicItemUpdateInput>({
        /**
         * Valida las condiciones de escritura y envía los datos admitidos al backend.
         * @param updatedEntity Datos de entrada de la operación.
         * @returns Promesa con el resultado de la operación o su error.
         */
        mutationFn: (updatedEntity) => {
            if (isMock || isFetching || !validId || !item) throw new Error('No se puede editar este registro.');
            return saveEntity<AcademicItem>(endpoint, 'PUT', updatedEntity);
        },
        retry: false,
        /**
         * Actualiza las consultas afectadas y, cuando corresponde, navega al registro guardado o al listado.
         * @returns No devuelve ningún valor.
         */
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['academic-items'] });
            navigate(`/academic-items/${id}`);
        }
    });

    /**
     * Envía únicamente los atributos editables al servidor.
     * @param formData Datos validados por React Hook Form.
     * @returns No devuelve ningún valor.
     */
    const submitValid = (formData: FormData) => {
        if (!validId || isMock || isFetching || mutation.isPending || !item) return;
        /** DTO con los atributos editables que se enviarán al servidor. */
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
    if (!validId || isError || !item) {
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

            <ValidatedForm key={item.itemId} onValid={submitValid} disabled={isFetching || mutation.isPending}>
                <label htmlFor="categoryId">Categoría ID:</label>
                <FormInput type="number" id="categoryId" name="categoryId" defaultValue={item.categoryId} min={1} required />

                <label htmlFor="title">Título:</label>
                <FormInput type="text" id="title" name="title" defaultValue={item.title} maxLength={150} required />

                <label htmlFor="description">Descripción:</label>
                <FormTextarea id="description" name="description" defaultValue={item.description ?? ''} rows={3} required />

                <label htmlFor="price">Precio (€):</label>
                <FormInput type="number" id="price" name="price" defaultValue={item.price ?? ''} step="0.01" min={0} />

                <label htmlFor="itemCondition">Condición:</label>
                <FormSelect id="itemCondition" name="itemCondition" defaultValue={item.itemCondition} required>
                    <option value="NUEVO">Nuevo</option>
                    <option value="COMO_NUEVO">Como nuevo</option>
                    <option value="USADO">Usado</option>
                    <option value="DETERIORADO">Deteriorado</option>
                </FormSelect>

                <label htmlFor="listingType">Tipo de anuncio:</label>
                <FormSelect id="listingType" name="listingType" defaultValue={item.listingType} required>
                    <option value="VENTA">Venta</option>
                    <option value="INTERCAMBIO">Intercambio</option>
                    <option value="REGALO">Regalo</option>
                </FormSelect>

                <label htmlFor="saleStatus">Estado de venta:</label>
                <FormSelect id="saleStatus" name="saleStatus" defaultValue={item.saleStatus} required>
                    <option value="DISPONIBLE">Disponible</option>
                    <option value="RESERVADO">Reservado</option>
                    <option value="ENTREGADO">Entregado</option>
                </FormSelect>

                <button type="submit" className="btn-submit" disabled={isFetching || mutation.isPending}>
                    {mutation.isPending ? 'Guardando...' : 'Actualizar'}
                </button>
            </ValidatedForm>

            <Link to={`/academic-items/${id}`} className="form-back-link">← Cancelar y volver</Link>
        </section>
    );
}
