import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { FavoritePromotion } from '../../types/FavoritePromotion';
import type { FavoritePromotionUpdateInput } from '../../types/FavoritePromotionUpdateInput';
import favoritePromotionsMock from '../../data/favorite-promotions.json';
import { getEntity, saveEntity } from '../../client/entityApi';
import { MOCK_MODE } from '../../client/mockMode';
import { FormInput } from '../../components/common/FormFields';
import ValidatedForm from '../../components/common/ValidatedForm';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta y actualiza promoción favorita con el DTO autorizado por el backend.
 * Mantiene los registros simulados en solo lectura.
 * @returns Formulario de actualización o aviso si no se puede editar.
 */
export default function UpdateFavoritePromotionPage() {
    /** Parámetros de ruta que identifican el registro solicitado. */
    const { userId, promotionId } = useParams<{ userId: string; promotionId: string }>();
    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();
    /** Función de navegación de React Router para volver al detalle o al listado. */
    const navigate = useNavigate();
    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();
    /** Conserva la procedencia mock incluso al acceder por URL directa. */
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    /** Comprueba que los identificadores de ruta son válidos. */
    const validIds = Number.isSafeInteger(Number(userId)) && Number(userId) > 0 && Number.isSafeInteger(Number(promotionId)) && Number(promotionId) > 0;
    /** Ruta del registro original, utilizada para GET y PUT. */
    const endpoint = `/favorite-promotions/${userId}/${promotionId}`;
    /** Ruta del listado. */
    const listPath = '/favorite-promotions';

    /** Recupera los valores iniciales y separa la caché real de la simulada. */
    const { data: result, isLoading, isError, error, isFetching } = useQuery({
        queryKey: ['favorite-promotions', userId, promotionId, 'edit', mockOnly ? 'mock' : 'api'],
        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => getEntity<FavoritePromotion>(endpoint, favoritePromotionsMock as FavoritePromotion[],
            entity => entity.userId === Number(userId) && entity.promotionId === Number(promotionId), mockOnly),
        enabled: validIds,
        retry: false
    });
    /** Registro recuperado. */
    const favoritePromotion = result?.data;
    /** Bloquea escrituras de datos simulados. */
    const isMock = mockOnly || result?.source === 'mock';
    /** Comprueba las restricciones de negocio antes de permitir la edición. */
    const canEdit = Boolean(favoritePromotion);
    /** Mutación PUT real; el backend sigue siendo la autoridad de validación. */
    const mutation = useMutation<FavoritePromotion, Error, FavoritePromotionUpdateInput>({
        /**
         * Valida las condiciones de escritura y envía los datos admitidos al backend.
         * @param input Datos de entrada de la operación.
         * @returns Promesa con el resultado de la operación o su error.
         */
        mutationFn: input => {
            if (!validIds || isMock || isError || isFetching || !canEdit) {
                throw new Error('No se puede editar este registro.');
            }
            if (!Number.isSafeInteger(input.newPromotionId) || input.newPromotionId <= 0 || input.newPromotionId > 2147483647) {
                throw new Error('Introduce identificadores enteros positivos válidos.');
            }
            return saveEntity<FavoritePromotion>(endpoint, 'PUT', input);
        },
        retry: false,
        /**
         * Actualiza las consultas afectadas y, cuando corresponde, navega al registro guardado o al listado.
         * @param updated Resultado devuelto por la operación.
         * @returns Promesa que finaliza tras actualizar la caché.
         */
        onSuccess: async updated => {
            // Marca las consultas como obsoletas sin volver a pedir una clave antigua.
            await queryClient.invalidateQueries({ queryKey: ['favorite-promotions'], refetchType: 'none' });
            if (updated.promotionId !== Number(promotionId)) {
                queryClient.removeQueries({ queryKey: ['favorite-promotions', userId, promotionId], exact: true });
            }
            // Conserva la respuesta real bajo la identidad devuelta por el servidor.
            queryClient.setQueryData(['favorite-promotions', String(updated.userId), String(updated.promotionId)], { data: updated, source: 'api' });
            navigate(`/favorite-promotions/${updated.userId}/${updated.promotionId}`, { replace: true });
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
        const input: FavoritePromotionUpdateInput = {
            newPromotionId: Number(formData.get('newPromotionId'))
        };
        mutation.mutate(input);
    };

    if (isLoading) return <p className="status-loading">Cargando datos...</p>;
    if (!validIds || isError || !favoritePromotion) return (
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

    return (
        <section className="form-page">
            <h1>Editar promoción favorita</h1>
            <p>El usuario #{favoritePromotion.userId} se conserva. El servidor comprueba si el nuevo destino existe y evita duplicados.</p>
            {mutation.isError && <div className="status-error" role="alert">Error al actualizar: {mutation.error.message}</div>}
            <ValidatedForm key={favoritePromotion.userId + "-" + favoritePromotion.promotionId} onValid={submitValid} disabled={busy}>
                <label htmlFor="newPromotionId">Nueva promoción ID:</label>
                <FormInput type="number" id="newPromotionId" name="newPromotionId" defaultValue={favoritePromotion.promotionId} min={1} max={2147483647} step={1} required />
                <button type="submit" className="btn-submit" disabled={busy}>
                    {mutation.isPending ? 'Guardando...' : 'Actualizar'}
                </button>
            </ValidatedForm>
            <Link to={endpoint} className="form-back-link">← Cancelar y volver</Link>
        </section>
    );
}
