import { Link } from 'react-router-dom';
import type { FavoritePromotion } from '../../types/FavoritePromotion';

/** Propiedades de la tarjeta de promoción favorita. */
interface FavoritePromotionCardProps {
    /** Entidad que se muestra. */
    favoritePromotion: FavoritePromotion;
    /** Indica si la entidad procede del archivo JSON. */
    isMock?: boolean;
}

/**
 * Muestra un resumen de la entidad y sus acciones disponibles.
 * @param props Entidad y procedencia.
 * @returns Tarjeta de promoción favorita.
 */
export function FavoritePromotionCard({ favoritePromotion, isMock = false }: FavoritePromotionCardProps) {
    return (
        <article className="entity-card">
            <div className="card-header">
                <h3 className="card-title">{'Promoción favorita'}</h3>
                <span className="card-badge">#{favoritePromotion.userId} · #{favoritePromotion.promotionId}</span>
            </div>

            <div className="card-body">
                <p><strong>Usuario ID:</strong> {favoritePromotion.userId}</p>
                <p><strong>Promoción ID:</strong> {favoritePromotion.promotionId}</p>
            </div>

            <div className="card-actions">
                <Link to={`/favorite-promotions/${favoritePromotion.userId}/${favoritePromotion.promotionId}${isMock ? '?mock=1' : ''}`} className="card-link">
                    Ver detalle
                </Link>
            </div>
        </article>
    );
}
