import type { FavoriteItem } from '../../types/FavoriteItem';
import { FavoriteItemCard } from '../../components/favorite-items/FavoriteItemCard';
import PaginatedList from '../../components/common/PaginatedList';
import usePagination from '../../hooks/usePagination';
import favoriteItemsMock from '../../data/favorite-items.json';

/**
 * Muestra el listado paginado de artículos favoritos.
 * @returns Panel de administración de artículos favoritos.
 */
export default function AllFavoriteItemsPage() {

    /** Estado del listado, registros de la página y acciones de navegación obtenidos mediante usePagination. */
    const pagination = usePagination<FavoriteItem>(
        '/favorite-items/',
        favoriteItemsMock as FavoriteItem[]
    );

    return (
        <PaginatedList
            title="Listado de Artículos favoritos"
            createLabel="+ Insertar artículo favorito"
            createPath="/favorite-items/new"
            pagination={pagination}
        >
            {pagination.data.map(favoriteItem => (
                <FavoriteItemCard
                    key={`${favoriteItem.userId}-${favoriteItem.itemId}`}
                    favoriteItem={favoriteItem}
                    isMock={pagination.isMock}
                />
            ))}
        </PaginatedList>
    );
}
