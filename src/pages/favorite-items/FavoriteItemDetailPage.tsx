import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { FavoriteItem } from '../../types/FavoriteItem';
import favoriteItemsMock from '../../data/favorite-items.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta el detalle de artículo favorito y permite eliminar registros reales.
 * @returns Detalle de la entidad seleccionada.
 */
export default function FavoriteItemDetailPage() {
    const { userId, itemId } = useParams<{ userId: string; itemId: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const endpoint = `/favorite-items/${userId}/${itemId}`;

    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['favorite-items', userId, itemId, 'mock'] : ['favorite-items', userId, itemId],
        queryFn: () => getEntity<FavoriteItem>(
            endpoint,
            favoriteItemsMock as FavoriteItem[],
            (entity) => entity.userId === Number(userId) && entity.itemId === Number(itemId),
            mockOnly
        ),
        enabled: Boolean(userId && itemId),
        retry: false
    });

    const favoriteItem = result?.data;
    const isMock = result?.source === 'mock';

    const deleteMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['favorite-items'] });
            navigate('/favorite-items');
        }
    });

    if (isLoading) return <p className="status-loading">Cargando detalle...</p>;
    if (isError || !favoriteItem) {
        return (
            <section className="detail-page">
                <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
                <Link to="/favorite-items" className="btn-back">← Volver</Link>
            </section>
        );
    }

    return (
        <section className="detail-page">
            {isMock && (
                <MockNotice
                    onRetry={() => {
                        if (mockOnly) navigate('/favorite-items');
                        else void refetch();
                    }}
                    retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined}
                    isFetching={isFetching}
                />
            )}

            <h1>Detalle de Artículo favorito #{favoriteItem.userId} · #{favoriteItem.itemId}</h1>
            <ul className="detail-list">
                <li><strong>Usuario ID:</strong> {favoriteItem.userId}</li>
                <li><strong>Artículo ID:</strong> {favoriteItem.itemId}</li>
            </ul>

            {deleteMutation.isError && (
                <div className="status-error" role="alert">Error al eliminar: {deleteMutation.error.message}</div>
            )}

            <div className="detail-actions">
                <Link to="/favorite-items" className="btn-back">← Volver</Link>
                <button
                    type="button"
                    className="btn-delete"
                    disabled={isMock || isFetching || deleteMutation.isPending}
                    onClick={() => {
                        if (!isMock && !isFetching && confirm('¿Seguro que quieres eliminar este registro?')) {
                            deleteMutation.mutate();
                        }
                    }}
                >
                    {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
                </button>
            </div>
        </section>
    );
}
