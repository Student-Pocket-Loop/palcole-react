import type { Promotion } from '../../types/Promotion';
import GetEntity from '../common/GetEntity';

/** Propiedades de la tarjeta de promoción. */
interface PromotionCardProps {

    /** Promoción mostrada. */
    promotion: Promotion;

    /** Indica si la promoción es simulada. */
    isMock?: boolean;
}

/**
 * Muestra una promoción mediante GetEntity.
 *
 * @param props Promoción y procedencia.
 * @returns Tarjeta de promoción.
 */
export function PromotionCard({
    promotion,
    isMock = false
}: PromotionCardProps) {

    return (
        <GetEntity
            title={promotion.title}
            badge={`#${promotion.promotionId}`}
            detailPath={`/promotions/${promotion.promotionId}`}
            editPath={`/promotions/edit/${promotion.promotionId}`}
            isMock={isMock}
        >

            <p>
                <strong>Precio original:</strong>{' '}
                {promotion.originalPrice} €
            </p>

            <p>
                <strong>Oferta:</strong>{' '}
                {promotion.discountPrice} €
                {' '}(-{promotion.discountPercentage}%)
            </p>

            <p>
                <strong>Código:</strong>{' '}
                {promotion.promoCode ?? 'Sin código'}
            </p>

            <p>
                <strong>Categoría ID:</strong>{' '}
                {promotion.categoryId}
            </p>

            <p>
                <strong>Validez:</strong>{' '}
                {promotion.startDate} al {promotion.endDate}
            </p>

        </GetEntity>
    );
}
