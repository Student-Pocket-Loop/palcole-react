import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { FavoriteItem } from '../../types/FavoriteItem';
import type { FavoriteItemUpdateInput } from '../../types/FavoriteItemUpdateInput';
import favoriteItemsMock from '../../data/favorite-items.json';
import { getEntity, saveEntity } from '../../client/entityApi';
import { MOCK_MODE } from '../../client/mockMode';
import { FormInput } from '../../components/common/FormFields';
import ValidatedForm from '../../components/common/ValidatedForm';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta y actualiza artículo favorito con el DTO autorizado por el backend.
 * Mantiene los registros simulados en solo lectura.
 * @returns Formulario de actualización o aviso si no se puede editar.
 */
export default function UpdateFavoriteItemPage() {
    /** Parámetros de ruta que identifican el registro solicitado. */
    const { userId, itemId } = useParams<{ userId: string; itemId: string }>();
    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();
    /** Función de navegación de React Router para volver al detalle o al listado. */
    const navigate = useNavigate();
    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();
    /** Conserva la procedencia mock incluso al acceder por URL directa. */
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    /** Comprueba que los identificadores de ruta son válidos. */
    const validIds = Number.isSafeInteger(Number(userId)) && Number(userId) > 0 && Number.isSafeInteger(Number(itemId)) && Number(itemId) > 0;
    /** Ruta del registro original, utilizada para GET y PUT. */
    const endpoint = `/favorite-items/${userId}/${itemId}`;
    /** Ruta del listado. */
    const listPath = '/favorite-items';

    /** Recupera los valores iniciales y separa la caché real de la simulada. */
    const { data: result, isLoading, isError, error, isFetching } = useQuery({
        queryKey: ['favorite-items', userId, itemId, 'edit', mockOnly ? 'mock' : 'api'],
        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => getEntity<FavoriteItem>(endpoint, favoriteItemsMock as FavoriteItem[],
            entity => entity.userId === Number(userId) && entity.itemId === Number(itemId), mockOnly),
        enabled: validIds,
        retry: false
    });
    /** Registro recuperado. */
    const favoriteItem = result?.data;
    /** Bloquea escrituras de datos simulados. */
    const isMock = mockOnly || result?.source === 'mock';
    /** Comprueba las restricciones de negocio antes de permitir la edición. */
    const canEdit = Boolean(favoriteItem);
    /** Mutación PUT real; el backend sigue siendo la autoridad de validación. */
    const mutation = useMutation<FavoriteItem, Error, FavoriteItemUpdateInput>({
        /**
         * Valida las condiciones de escritura y envía los datos admitidos al backend.
         * @param input Datos de entrada de la operación.
         * @returns Promesa con el resultado de la operación o su error.
         */
        mutationFn: input => {
            if (!validIds || isMock || isError || isFetching || !canEdit) {
                throw new Error('No se puede editar este registro.');
            }
            if (!Number.isSafeInteger(input.newItemId) || input.newItemId <= 0 || input.newItemId > 2147483647) {
                throw new Error('Introduce identificadores enteros positivos válidos.');
            }
            return saveEntity<FavoriteItem>(endpoint, 'PUT', input);
        },
        retry: false,
        /**
         * Actualiza las consultas afectadas y, cuando corresponde, navega al registro guardado o al listado.
         * @param updated Resultado devuelto por la operación.
         * @returns Promesa que finaliza tras actualizar la caché.
         */
        onSuccess: async updated => {
            // Marca las consultas como obsoletas sin volver a pedir una clave antigua.
            await queryClient.invalidateQueries({ queryKey: ['favorite-items'], refetchType: 'none' });
            if (updated.itemId !== Number(itemId)) {
                queryClient.removeQueries({ queryKey: ['favorite-items', userId, itemId], exact: true });
            }
            // Conserva la respuesta real bajo la identidad devuelta por el servidor.
            queryClient.setQueryData(['favorite-items', String(updated.userId), String(updated.itemId)], { data: updated, source: 'api' });
            navigate(`/favorite-items/${updated.userId}/${updated.itemId}`, { replace: true });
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
        const input: FavoriteItemUpdateInput = {
            newItemId: Number(formData.get('newItemId'))
        };
        mutation.mutate(input);
    };

    if (isLoading) return <p className="status-loading">Cargando datos...</p>;
    if (!validIds || isError || !favoriteItem) return (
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
            <h1>Editar artículo favorito</h1>
            <p>El usuario #{favoriteItem.userId} se conserva. El servidor comprueba si el nuevo destino existe y evita duplicados.</p>
            {mutation.isError && <div className="status-error" role="alert">Error al actualizar: {mutation.error.message}</div>}
            <ValidatedForm key={favoriteItem.userId + "-" + favoriteItem.itemId} onValid={submitValid} disabled={busy}>
                <label htmlFor="newItemId">Nuevo artículo ID:</label>
                <FormInput type="number" id="newItemId" name="newItemId" defaultValue={favoriteItem.itemId} min={1} max={2147483647} step={1} required />
                <button type="submit" className="btn-submit" disabled={busy}>
                    {mutation.isPending ? 'Guardando...' : 'Actualizar'}
                </button>
            </ValidatedForm>
            <Link to={endpoint} className="form-back-link">← Cancelar y volver</Link>
        </section>
    );
}
