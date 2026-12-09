import { Link } from 'react-router-dom';
import type { FavoriteItem } from '../../types/FavoriteItem';

/** Propiedades de la tarjeta de artículo favorito. */
interface FavoriteItemCardProps {
    /** Entidad que se muestra. */
    favoriteItem: FavoriteItem;
    /** Indica si la entidad procede del archivo JSON. */
    isMock?: boolean;
}

/**
 * Muestra un resumen de la entidad y sus acciones disponibles.
 * @param props Entidad y procedencia.
 * @returns Tarjeta de artículo favorito.
 */
export function FavoriteItemCard({ favoriteItem, isMock = false }: FavoriteItemCardProps) {
    return (
        <article className="entity-card">
            <div className="card-header">
                <h3 className="card-title">{'Recurso favorito'}</h3>
                <span className="card-badge">#{favoriteItem.userId} · #{favoriteItem.itemId}</span>
            </div>

            <div className="card-body">
                <p><strong>Usuario ID:</strong> {favoriteItem.userId}</p>
                <p><strong>Artículo ID:</strong> {favoriteItem.itemId}</p>
            </div>

            <div className="card-actions">
                <Link to={`/favorite-items/${favoriteItem.userId}/${favoriteItem.itemId}${isMock ? '?mock=1' : ''}`} className="card-link">
                    Ver detalle
                </Link>
            </div>
        </article>
    );
}
