import type { Review } from '../../types/Review';
import GetEntity from '../common/GetEntity';

/** Propiedades de la tarjeta de valoración. */
interface ReviewCardProps {

    /** Valoración mostrada. */
    review: Review;

    /** Indica si la valoración es simulada. */
    isMock?: boolean;
}

/**
 * Muestra una valoración mediante GetEntity.
 *
 * Incluye el artículo asociado y respeta el borrado
 * lógico realizado por el backend.
 *
 * @param props Valoración y procedencia.
 * @returns Tarjeta de valoración.
 */
export function ReviewCard({
    review,
    isMock = false
}: ReviewCardProps) {

    return (
        <GetEntity
            title="Valoración"
            badge={`#${review.reviewId}`}
            detailPath={`/reviews/${review.reviewId}`}
            editPath={!review.deletedAt ? `/reviews/edit/${review.reviewId}` : undefined}
            isMock={isMock}
            canDelete={!review.deletedAt}
            confirmationMessage="¿Seguro que quieres eliminar esta valoración?"
            successMessage="Valoración eliminada lógicamente."
        >

            <p>
                <strong>Artículo:</strong>{' '}
                {review.itemId ?? 'No disponible'}
            </p>

            <p>
                <strong>Transacción:</strong>{' '}
                {review.transactionId}
                {' | '}
                <strong>Puntuación:</strong>{' '}
                {review.rating}/5
            </p>

            <p>
                <strong>Autor:</strong>{' '}
                {review.reviewerId}
                {' | '}
                <strong>Usuario valorado:</strong>{' '}
                {review.revieweeId}
            </p>

            <p>
                <strong>Comentario:</strong>{' '}
                {review.comment}
            </p>

            <p>
                <strong>Estado:</strong>{' '}
                {review.deletedAt
                    ? 'Eliminada'
                    : 'Visible'}
            </p>

        </GetEntity>
    );
}
