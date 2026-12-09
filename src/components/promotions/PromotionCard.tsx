import { Link } from 'react-router-dom';
import type { Promotion } from '../../types/Promotion';

/** Propiedades de la tarjeta de promoción. */
interface PromotionCardProps {
    /** Entidad que se muestra. */
    promotion: Promotion;
    /** Indica si la entidad procede del archivo JSON. */
    isMock?: boolean;
}

/**
 * Muestra un resumen de la entidad y sus acciones disponibles.
 * @param props Entidad y procedencia.
 * @returns Tarjeta de promoción.
 */
export function PromotionCard({ promotion, isMock = false }: PromotionCardProps) {
    return (
        <article className="entity-card">
            <div className="card-header">
                <h3 className="card-title">{promotion.title}</h3>
                <span className="card-badge">#{promotion.promotionId}</span>
            </div>

            <div className="card-body">
                <p><strong>Precio original:</strong> {`${promotion.originalPrice} €`}</p>
                <p><strong>Oferta:</strong> {`${promotion.discountPrice} € (-${promotion.discountPercentage}%)`}</p>
                <p><strong>Código:</strong> {promotion.promoCode ?? 'Sin código'}</p>
                <p><strong>Categoría ID:</strong> {promotion.categoryId}</p>
                <p><strong>Validez:</strong> {`${promotion.startDate} al ${promotion.endDate}`}</p>
            </div>

            <div className="card-actions">
                <Link to={`/promotions/${promotion.promotionId}${isMock ? '?mock=1' : ''}`} className="card-link">
                    Ver detalle
                </Link>
                {!isMock && (
                    <Link to={`/promotions/edit/${promotion.promotionId}`} className="card-link">Editar</Link>
                )}
            </div>
        </article>
    );
}
