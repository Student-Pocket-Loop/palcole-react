import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Review } from '../../types/Review';
import type { ReviewUpdateInput } from '../../types/ReviewUpdateInput';
import reviewsMock from '../../data/reviews.json';
import { getEntity, saveEntity } from '../../client/entityApi';
import { MOCK_MODE } from '../../client/mockMode';
import { FormSelect, FormTextarea } from '../../components/common/FormFields';
import ValidatedForm from '../../components/common/ValidatedForm';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta y actualiza valoración con el DTO autorizado por el backend.
 * Mantiene los registros simulados en solo lectura.
 * @returns Formulario de actualización o aviso si no se puede editar.
 */
export default function UpdateReviewPage() {
    /** Parámetros de ruta que identifican el registro solicitado. */
    const { id } = useParams<{ id: string }>();
    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();
    /** Función de navegación de React Router para volver al detalle o al listado. */
    const navigate = useNavigate();
    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();
    /** Conserva la procedencia mock incluso al acceder por URL directa. */
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    /** Comprueba que los identificadores de ruta son válidos. */
    const validIds = Number.isSafeInteger(Number(id)) && Number(id) > 0;
    /** Ruta del registro original, utilizada para GET y PUT. */
    const endpoint = `/reviews/${id}`;
    /** Ruta del listado. */
    const listPath = '/reviews';

    /** Recupera los valores iniciales y separa la caché real de la simulada. */
    const { data: result, isLoading, isError, error, isFetching } = useQuery({
        queryKey: ['reviews', id, 'edit', mockOnly ? 'mock' : 'api'],
        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => getEntity<Review>(endpoint, reviewsMock as Review[],
            entity => entity.reviewId === Number(id), mockOnly),
        enabled: validIds,
        retry: false
    });
    /** Registro recuperado. */
    const review = result?.data;
    /** Bloquea escrituras de datos simulados. */
    const isMock = mockOnly || result?.source === 'mock';
    /** Comprueba las restricciones de negocio antes de permitir la edición. */
    const canEdit = Boolean(review) && (!review?.deletedAt);
    /** Mutación PUT real; el backend sigue siendo la autoridad de validación. */
    const mutation = useMutation<Review, Error, ReviewUpdateInput>({
        /**
         * Valida las condiciones de escritura y envía los datos admitidos al backend.
         * @param input Datos de entrada de la operación.
         * @returns Promesa con el resultado de la operación o su error.
         */
        mutationFn: input => {
            if (!validIds || isMock || isError || isFetching || !canEdit) {
                throw new Error('No se puede editar este registro.');
            }
            if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5 || !input.comment || input.comment.length > 2000) {
                throw new Error('La puntuación debe estar entre 1 y 5 y el comentario debe tener entre 1 y 2000 caracteres.');
            }
            return saveEntity<Review>(endpoint, 'PUT', input);
        },
        retry: false,
        /**
         * Actualiza las consultas afectadas y, cuando corresponde, navega al registro guardado o al listado.
         * @param updated Resultado devuelto por la operación.
         * @returns Promesa que finaliza tras actualizar la caché.
         */
        onSuccess: async updated => {
            // Marca las consultas como obsoletas sin volver a pedir una clave antigua.
            await queryClient.invalidateQueries({ queryKey: ['reviews'], refetchType: 'none' });
            // Conserva la respuesta real bajo la identidad devuelta por el servidor.
            queryClient.setQueryData(['reviews', String(updated.reviewId)], { data: updated, source: 'api' });
            navigate(`/reviews/${updated.reviewId}`, { replace: true });
        }
    });
    /** Impide envíos durante consultas o después de guardar. */
    const busy = isMock || isError || isFetching || !canEdit || mutation.isPending || mutation.isSuccess;

    /**
     * Convierte los campos validados de React Hook Form al DTO de actualización.
     * @param formData Valores validados del formulario.
     * @returns No devuelve ningún valor.
     */
    const submitValid = (formData: FormData): void => {
        if (busy || !validIds) return;
        /** DTO construido a partir de los campos ya validados. */
        const input: ReviewUpdateInput = {
            rating: Number(formData.get('rating')),
            comment: String(formData.get('comment') ?? '').trim()
        };
        mutation.mutate(input);
    };

    if (isLoading) return <p className="status-loading">Cargando datos...</p>;
    if (!validIds || isError || !review) return (
        <section className="form-page">
            <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
            <Link to={listPath} className="form-back-link">← Volver al listado</Link>
        </section>
    );
    if (isMock) return (
        <section className="form-page">
            <MockNotice onRetry={() => navigate(listPath)} retryLabel="Volver al listado y reintentar" isFetching={isFetching} />
            <p>No se pueden editar datos simulados.</p>
            <Link to={listPath} className="form-back-link">← Volver al listado</Link>
        </section>
    );
    if (!canEdit) return (
        <section className="form-page">
            <div className="status-error" role="alert">No se pueden editar valoraciones eliminadas.</div>
            <Link to={endpoint} className="form-back-link">← Volver al detalle</Link>
        </section>
    );

    return (
        <section className="form-page">
            <h1>Editar valoración</h1>
            <p>Solo se modifican la puntuación y el comentario; se conservan el artículo, la transacción, los usuarios y las fechas.</p>
            {mutation.isError && <div className="status-error" role="alert">Error al actualizar: {mutation.error.message}</div>}
            <ValidatedForm key={review.reviewId} onValid={submitValid} disabled={busy}>
                <label htmlFor="rating">Puntuación:</label>
                <FormSelect id="rating" name="rating" defaultValue={String(review.rating)} required>
                    <option value="1">1 estrella</option>
                    <option value="2">2 estrellas</option>
                    <option value="3">3 estrellas</option>
                    <option value="4">4 estrellas</option>
                    <option value="5">5 estrellas</option>
                </FormSelect>
                <label htmlFor="comment">Comentario:</label>
                <FormTextarea id="comment" name="comment" defaultValue={review.comment} maxLength={2000} rows={5} required />
                <button type="submit" className="btn-submit" disabled={busy}>
                    {mutation.isPending ? 'Guardando...' : 'Actualizar'}
                </button>
            </ValidatedForm>
            <Link to={endpoint} className="form-back-link">← Cancelar y volver</Link>
        </section>
    );
}
