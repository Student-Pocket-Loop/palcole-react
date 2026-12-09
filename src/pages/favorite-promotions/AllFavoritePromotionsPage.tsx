import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { FavoritePromotion } from '../../types/FavoritePromotion';
import { FavoritePromotionCard } from '../../components/favorite-promotions/FavoritePromotionCard';
import MockNotice from '../../components/common/MockNotice';
import favoritePromotionsMock from '../../data/favorite-promotions.json';
import { getEntities } from '../../client/entityApi';

/**
 * Lista promociones favoritas reales o simulados si falla la conexión.
 * @returns Listado de entidades.
 */
export default function AllFavoritePromotionsPage() {
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['favorite-promotions'],
        queryFn: () => getEntities<FavoritePromotion>('/favorite-promotions/', favoritePromotionsMock as FavoritePromotion[]),
        retry: false
    });

    const favoritePromotions = result?.data;
    const isMock = result?.source === 'mock';

    if (isLoading) return <p className="status-loading">Cargando promociones favoritas...</p>;
    if (isError) return <div className="status-error" role="alert">Error: {error.message}</div>;

    return (
        <section className="list-page">
            {isMock && <MockNotice onRetry={() => void refetch()} isFetching={isFetching} />}

            <div className="list-header">
                <h1>Listado de Promociones favoritas</h1>
                <Link to="/favorite-promotions/new" className="btn-create">+ Insertar promoción favorita</Link>
            </div>

            {favoritePromotions?.length === 0 ? (
                <p className="empty-state">No hay registros disponibles.</p>
            ) : (
                <div className="cards-grid">
                    {favoritePromotions?.map((favoritePromotion) => (
                        <FavoritePromotionCard key={`${favoritePromotion.userId}-${favoritePromotion.promotionId}`} favoritePromotion={favoritePromotion} isMock={isMock} />
                    ))}
                </div>
            )}
        </section>
    );
}
