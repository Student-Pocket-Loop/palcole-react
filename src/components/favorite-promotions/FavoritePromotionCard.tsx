import type { FavoritePromotion } from '../../types/FavoritePromotion';
import GetEntity from '../common/GetEntity';

/** Propiedades de la tarjeta de promoción favorita. */
interface FavoritePromotionCardProps {

    /** Promoción favorita mostrada. */
    favoritePromotion: FavoritePromotion;

    /** Indica si el registro es simulado. */
    isMock?: boolean;
}

/**
 * Muestra una promoción favorita mediante GetEntity.
 *
 * @param props Promoción favorita y procedencia.
 * @returns Tarjeta de promoción favorita.
 */
export function FavoritePromotionCard({
    favoritePromotion,
    isMock = false
}: FavoritePromotionCardProps) {

    return (
        <GetEntity
            title="Promoción favorita"
            badge={`#${favoritePromotion.userId} · #${favoritePromotion.promotionId}`}
            detailPath={`/favorite-promotions/${favoritePromotion.userId}/${favoritePromotion.promotionId}`}
            editPath={`/favorite-promotions/edit/${favoritePromotion.userId}/${favoritePromotion.promotionId}`}
            isMock={isMock}
        >

            <p>
                <strong>Usuario ID:</strong>{' '}
                {favoritePromotion.userId}
            </p>

            <p>
                <strong>Promoción ID:</strong>{' '}
                {favoritePromotion.promotionId}
            </p>

        </GetEntity>
    );
}
