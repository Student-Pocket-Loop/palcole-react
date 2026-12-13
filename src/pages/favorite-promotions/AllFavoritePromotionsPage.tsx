import type { FavoritePromotion } from '../../types/FavoritePromotion';
import { FavoritePromotionCard } from '../../components/favorite-promotions/FavoritePromotionCard';
import PaginatedList from '../../components/common/PaginatedList';
import usePagination from '../../hooks/usePagination';
import favoritePromotionsMock from '../../data/favorite-promotions.json';

/**
 * Muestra el listado paginado de promociones favoritas.
 * @returns Panel de administración de promociones favoritas.
 */
export default function AllFavoritePromotionsPage() {

    /** Estado del listado, registros de la página y acciones de navegación obtenidos mediante usePagination. */
    const pagination = usePagination<FavoritePromotion>(
        '/favorite-promotions/',
        favoritePromotionsMock as FavoritePromotion[]
    );

    return (
        <PaginatedList
            title="Listado de Promociones favoritas"
            createLabel="+ Insertar promoción favorita"
            createPath="/favorite-promotions/new"
            pagination={pagination}
        >
            {pagination.data.map(favoritePromotion => (
                <FavoritePromotionCard
                    key={`${favoritePromotion.userId}-${favoritePromotion.promotionId}`}
                    favoritePromotion={favoritePromotion}
                    isMock={pagination.isMock}
                />
            ))}
        </PaginatedList>
    );
}
