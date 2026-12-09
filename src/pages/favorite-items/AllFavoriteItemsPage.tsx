import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { FavoriteItem } from '../../types/FavoriteItem';
import { FavoriteItemCard } from '../../components/favorite-items/FavoriteItemCard';
import MockNotice from '../../components/common/MockNotice';
import favoriteItemsMock from '../../data/favorite-items.json';
import { getEntities } from '../../client/entityApi';

/**
 * Lista artículos favoritos reales o simulados si falla la conexión.
 * @returns Listado de entidades.
 */
export default function AllFavoriteItemsPage() {
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['favorite-items'],
        queryFn: () => getEntities<FavoriteItem>('/favorite-items/', favoriteItemsMock as FavoriteItem[]),
        retry: false
    });

    const favoriteItems = result?.data;
    const isMock = result?.source === 'mock';

    if (isLoading) return <p className="status-loading">Cargando artículos favoritos...</p>;
    if (isError) return <div className="status-error" role="alert">Error: {error.message}</div>;

    return (
        <section className="list-page">
            {isMock && <MockNotice onRetry={() => void refetch()} isFetching={isFetching} />}

            <div className="list-header">
                <h1>Listado de Artículos favoritos</h1>
                <Link to="/favorite-items/new" className="btn-create">+ Insertar artículo favorito</Link>
            </div>

            {favoriteItems?.length === 0 ? (
                <p className="empty-state">No hay registros disponibles.</p>
            ) : (
                <div className="cards-grid">
                    {favoriteItems?.map((favoriteItem) => (
                        <FavoriteItemCard key={`${favoriteItem.userId}-${favoriteItem.itemId}`} favoriteItem={favoriteItem} isMock={isMock} />
                    ))}
                </div>
            )}
        </section>
    );
}
