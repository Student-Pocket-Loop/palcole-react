import { Link } from 'react-router-dom';
import type { Review } from '../../types/Review';

/** Propiedades de la tarjeta de valoración. */
interface ReviewCardProps {
    /** Registro que se muestra. */
    review: Review;
    /** Indica que el registro pertenece a los datos simulados. */
    isMock?: boolean;
}

/**
 * Muestra un resumen y el enlace al detalle, conservando el origen del registro.
 * @param props Registro y procedencia.
 * @returns Tarjeta de valoración.
 */
export function ReviewCard({ review, isMock = false }: ReviewCardProps) {
    return (
        <article className="entity-card">
            <div className="card-header">
                <h3 className="card-title">Valoración</h3>
                <span className="card-badge">#{review.reviewId}</span>
            </div>
            <div className="card-body">
                <p><strong>Transacción:</strong> {review.transactionId} | <strong>Puntuación:</strong> {review.rating}/5</p>
                <p><strong>Autor:</strong> {review.reviewerId} | <strong>Usuario valorado:</strong> {review.revieweeId}</p>
                <p><strong>Comentario:</strong> {review.comment}</p>
                <p><strong>Estado:</strong> {review.deletedAt ? 'Eliminada' : 'Visible'}</p>
            </div>
            <div className="card-actions">
                <Link to={`/reviews/${review.reviewId}${isMock ? '?mock=1' : ''}`} className="card-link">
                    Ver detalle
                </Link>
            </div>
        </article>
    );
}
