import type { FavoriteItem } from '../../types/FavoriteItem';
import GetEntity from '../common/GetEntity';

/** Propiedades de la tarjeta de artículo favorito. */
interface FavoriteItemCardProps {

    /** Artículo favorito mostrado. */
    favoriteItem: FavoriteItem;

    /** Indica si el registro es simulado. */
    isMock?: boolean;
}

/**
 * Muestra un artículo favorito mediante GetEntity.
 *
 * @param props Artículo favorito y procedencia.
 * @returns Tarjeta de artículo favorito.
 */
export function FavoriteItemCard({
    favoriteItem,
    isMock = false
}: FavoriteItemCardProps) {

    return (
        <GetEntity
            title="Recurso favorito"
            badge={`#${favoriteItem.userId} · #${favoriteItem.itemId}`}
            detailPath={`/favorite-items/${favoriteItem.userId}/${favoriteItem.itemId}`}
            editPath={`/favorite-items/edit/${favoriteItem.userId}/${favoriteItem.itemId}`}
            isMock={isMock}
        >

            <p>
                <strong>Usuario ID:</strong>{' '}
                {favoriteItem.userId}
            </p>

            <p>
                <strong>Artículo ID:</strong>{' '}
                {favoriteItem.itemId}
            </p>

        </GetEntity>
    );
}
