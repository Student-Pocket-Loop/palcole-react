import type { Promotion } from '../../types/Promotion';
import { PromotionCard } from '../../components/promotions/PromotionCard';
import PaginatedList from '../../components/common/PaginatedList';
import usePagination from '../../hooks/usePagination';
import promotionsMock from '../../data/promotions.json';

/**
 * Muestra el listado paginado de promociones.
 * @returns Panel de administración de promociones.
 */
export default function AllPromotionsPage() {

    /** Estado del listado, registros de la página y acciones de navegación obtenidos mediante usePagination. */
    const pagination = usePagination<Promotion>(
        '/promotions/',
        promotionsMock as Promotion[]
    );

    return (
        <PaginatedList
            title="Listado de Promociones"
            createLabel="+ Insertar promoción"
            createPath="/promotions/new"
            pagination={pagination}
        >
            {pagination.data.map(promotion => (
                <PromotionCard
                    key={promotion.promotionId}
                    promotion={promotion}
                    isMock={pagination.isMock}
                />
            ))}
        </PaginatedList>
    );
}
