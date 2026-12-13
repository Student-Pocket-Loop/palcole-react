import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { FavoriteItem } from '../../types/FavoriteItem';
import favoriteItemsMock from '../../data/favorite-items.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import { MOCK_MODE } from '../../client/mockMode';
import GetEntityCard from '../../components/common/GetEntityCard';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta el detalle de artículo favorito y permite gestionar el registro real.
 * @returns Tarjeta de detalle y acciones de administración.
 */
export default function FavoriteItemDetailPage() {
    const { userId, itemId } = useParams<{ userId: string; itemId: string }>();
    const [searchParams] = useSearchParams();
    /** Conserva el origen simulado al navegar, sin confundir identificadores locales y reales. */
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    /** Ruta del recurso consultado en la API de Spring Boot. */
    const endpoint = `/favorite-items/${userId}/${itemId}`;
    /** Ruta de regreso al listado correspondiente. */
    const listPath = '/favorite-items';
    /** Valida los identificadores de la ruta antes de consultar el servidor. */
    const validIds = Number.isSafeInteger(Number(userId)) && Number(userId) > 0 && Number.isSafeInteger(Number(itemId)) && Number(itemId) > 0;

    /** Consulta del detalle con sus estados de carga, error y actualización. */
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['favorite-items', userId, itemId, 'mock'] : ['favorite-items', userId, itemId],
        queryFn: () => getEntity<FavoriteItem>(endpoint, favoriteItemsMock as FavoriteItem[],
            entity => entity.userId === Number(userId) && entity.itemId === Number(itemId), mockOnly),
        enabled: validIds,
        retry: false
    });
    const favoriteItem = result?.data;
    /** Identifica los registros de solo lectura recuperados de los JSON. */
    const isMock = mockOnly || result?.source === 'mock';

    /** Mutación DELETE que elimina el registro real e invalida las consultas relacionadas. */
    const deleteMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        retry: false,
        onSuccess: () => {
            void queryClient.invalidateQueries();
            navigate(listPath);
        }
    });
    /** Bloquea las escrituras mientras se consulta o modifica el registro, o si es simulado. */
    const busy = isMock || isFetching || deleteMutation.isPending || deleteMutation.isSuccess;

    if (isLoading) return <p className="status-loading">Cargando detalle...</p>;
    if (!validIds || isError || !favoriteItem) return (
        <section className="detail-page">
            <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
            <Link to={listPath} className="btn-back">← Volver</Link>
        </section>
    );

    return (
        <GetEntityCard
            title={`Detalle de Artículo favorito #${favoriteItem.userId} · #{favoriteItem.itemId}`}
            notice={isMock && <MockNotice onRetry={() => {
                if (mockOnly) navigate(listPath);
                else void refetch();
            }} retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined} isFetching={isFetching} />}
            fields={[
                { label: 'Usuario ID', value: favoriteItem.userId },
                { label: 'Artículo ID', value: favoriteItem.itemId },
            ]}
        >
            {deleteMutation.isError && <div className="status-error" role="alert">Error al eliminar: {deleteMutation.error.message}</div>}
            <div className="detail-actions">
                <Link to={listPath} className="btn-back">← Volver</Link>
                {!busy && (
                    <Link to={`/favorite-items/edit/${favoriteItem.userId}/${favoriteItem.itemId}`} className="btn-edit">Editar</Link>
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
