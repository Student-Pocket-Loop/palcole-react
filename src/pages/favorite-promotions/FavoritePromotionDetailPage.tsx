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
    const { userId, promotionId } = useParams<{ userId: string; promotionId: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const endpoint = `/favorite-promotions/${userId}/${promotionId}`;
    const listPath = '/favorite-promotions';
    const validIds = Number.isSafeInteger(Number(userId)) && Number(userId) > 0 && Number.isSafeInteger(Number(promotionId)) && Number(promotionId) > 0;

    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['favorite-promotions', userId, promotionId, 'mock'] : ['favorite-promotions', userId, promotionId],
        queryFn: () => getEntity<FavoritePromotion>(endpoint, favoritePromotionsMock as FavoritePromotion[],
            entity => entity.userId === Number(userId) && entity.promotionId === Number(promotionId), mockOnly),
        enabled: validIds,
        retry: false
    });
    const favoritePromotion = result?.data;
    const isMock = mockOnly || result?.source === 'mock';

    const deleteMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        retry: false,
        onSuccess: () => {
            void queryClient.invalidateQueries();
            navigate(listPath);
        }
    });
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
                <button type="button" className="btn-delete" disabled={busy} onClick={() => {
                    if (!busy && confirm('¿Seguro que quieres eliminar este registro?')) deleteMutation.mutate();
                }}>
                    {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
                </button>
            </div>
        </GetEntityCard>
    );
}
