import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { FavoritePromotion } from '../../types/FavoritePromotion';
import favoritePromotionsMock from '../../data/favorite-promotions.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import { MOCK_MODE } from '../../client/mockMode';
import GetEntityCard from '../../components/common/GetEntityCard';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta el detalle de promoción favorita y permite gestionar el registro real.
 * @returns Tarjeta de detalle y acciones de administración.
 */
export default function FavoritePromotionDetailPage() {
    /** Parámetros de ruta que identifican el registro solicitado. */
    const { userId, promotionId } = useParams<{ userId: string; promotionId: string }>();
    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();
    /** Conserva el origen simulado al navegar, sin confundir identificadores locales y reales. */
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    /** Función de navegación de React Router para volver al detalle o al listado. */
    const navigate = useNavigate();
    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();
    /** Ruta del recurso consultado en la API de Spring Boot. */
    const endpoint = `/favorite-promotions/${userId}/${promotionId}`;
    /** Ruta de regreso al listado correspondiente. */
    const listPath = '/favorite-promotions';
    /** Valida los identificadores de la ruta antes de consultar el servidor. */
    const validIds = Number.isSafeInteger(Number(userId)) && Number(userId) > 0 && Number.isSafeInteger(Number(promotionId)) && Number(promotionId) > 0;

    /** Consulta del detalle con sus estados de carga, error y actualización. */
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['favorite-promotions', userId, promotionId, 'mock'] : ['favorite-promotions', userId, promotionId],
        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => getEntity<FavoritePromotion>(endpoint, favoritePromotionsMock as FavoritePromotion[],
            entity => entity.userId === Number(userId) && entity.promotionId === Number(promotionId), mockOnly),
        enabled: validIds,
        retry: false
    });
    /** Registro de promoción favorita recuperado por la consulta. */
    const favoritePromotion = result?.data;
    /** Identifica los registros de solo lectura recuperados de los JSON. */
    const isMock = mockOnly || result?.source === 'mock';

    /** Mutación DELETE que elimina el registro real e invalida las consultas relacionadas. */
    const deleteMutation = useMutation<void, Error>({
        /**
         * Solicita la eliminación del registro al backend.
         * @returns Promesa con el resultado de la operación o su error.
         */
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        retry: false,
        /**
         * Actualiza las consultas afectadas y, cuando corresponde, navega al registro guardado o al listado.
         * @returns No devuelve ningún valor.
         */
        onSuccess: () => {
            void queryClient.invalidateQueries();
            navigate(listPath);
        }
    });
    /** Bloquea las escrituras mientras se consulta o modifica el registro, o si es simulado. */
    const busy = isMock || isFetching || deleteMutation.isPending || deleteMutation.isSuccess;

    if (isLoading) return <p className="status-loading">Cargando detalle...</p>;
    if (!validIds || isError || !favoritePromotion) return (
        <section className="detail-page">
            <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
            <Link to={listPath} className="btn-back">← Volver</Link>
        </section>
    );

    return (
        <GetEntityCard
            title={`Detalle de Promoción favorita #${favoritePromotion.userId} · #{favoritePromotion.promotionId}`}
            notice={isMock && <MockNotice onRetry={() => {
                if (mockOnly) navigate(listPath);
                else void refetch();
            }} retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined} isFetching={isFetching} />}
            fields={[
                { label: 'Usuario ID', value: favoritePromotion.userId },
                { label: 'Promoción ID', value: favoritePromotion.promotionId },
            ]}
        >
            {deleteMutation.isError && <div className="status-error" role="alert">Error al eliminar: {deleteMutation.error.message}</div>}
            <div className="detail-actions">
                <Link to={listPath} className="btn-back">← Volver</Link>
                {!busy && (
                    <Link to={`/favorite-promotions/edit/${favoritePromotion.userId}/${favoritePromotion.promotionId}`} className="btn-edit">Editar</Link>
                )}
                <button type="button" className="btn-delete" disabled={busy} onClick={() => {
                    if (!busy && confirm('¿Seguro que quieres eliminar este registro?')) deleteMutation.mutate();
                }}>
                    {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
                </button>
            </div>
        </GetEntityCard>
    );
}
