import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { FavoritePromotion } from '../../types/FavoritePromotion';
import favoritePromotionsMock from '../../data/favorite-promotions.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta el detalle de promoción favorita y permite eliminar registros reales.
 * @returns Detalle de la entidad seleccionada.
 */
export default function FavoritePromotionDetailPage() {
    const { userId, promotionId } = useParams<{ userId: string; promotionId: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const endpoint = `/favorite-promotions/${userId}/${promotionId}`;

    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['favorite-promotions', userId, promotionId, 'mock'] : ['favorite-promotions', userId, promotionId],
        queryFn: () => getEntity<FavoritePromotion>(
            endpoint,
            favoritePromotionsMock as FavoritePromotion[],
            (entity) => entity.userId === Number(userId) && entity.promotionId === Number(promotionId),
            mockOnly
        ),
        enabled: Boolean(userId && promotionId),
        retry: false
    });

    const favoritePromotion = result?.data;
    const isMock = result?.source === 'mock';

    const deleteMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['favorite-promotions'] });
            navigate('/favorite-promotions');
        }
    });

    if (isLoading) return <p className="status-loading">Cargando detalle...</p>;
    if (isError || !favoritePromotion) {
        return (
            <section className="detail-page">
                <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
                <Link to="/favorite-promotions" className="btn-back">← Volver</Link>
            </section>
        );
    }

    return (
        <section className="detail-page">
            {isMock && (
                <MockNotice
                    onRetry={() => {
                        if (mockOnly) navigate('/favorite-promotions');
                        else void refetch();
                    }}
                    retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined}
                    isFetching={isFetching}
                />
            )}

            <h1>Detalle de Promoción favorita #{favoritePromotion.userId} · #{favoritePromotion.promotionId}</h1>
            <ul className="detail-list">
                <li><strong>Usuario ID:</strong> {favoritePromotion.userId}</li>
                <li><strong>Promoción ID:</strong> {favoritePromotion.promotionId}</li>
            </ul>

            {deleteMutation.isError && (
                <div className="status-error" role="alert">Error al eliminar: {deleteMutation.error.message}</div>
            )}

            <div className="detail-actions">
                <Link to="/favorite-promotions" className="btn-back">← Volver</Link>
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
