import type { Review } from '../../types/Review';
import { ReviewCard } from '../../components/reviews/ReviewCard';
import PaginatedList from '../../components/common/PaginatedList';
import usePagination from '../../hooks/usePagination';
import reviewsMock from '../../data/reviews.json';

/**
 * Muestra el listado paginado de valoraciones.
 * @returns Panel de administración de valoraciones.
 */
export default function AllReviewsPage() {

    /** Estado del listado, registros de la página y acciones de navegación obtenidos mediante usePagination. */
    const pagination = usePagination<Review>(
        '/reviews/',
        reviewsMock as Review[]
    );

    return (
        <PaginatedList
            title="Valoraciones"
            createLabel="+ Crear valoración"
            createPath="/reviews/new"
            pagination={pagination}
        >
            {pagination.data.map(review => (
                <ReviewCard
                    key={review.reviewId}
                    review={review}
                    isMock={pagination.isMock}
                />
            ))}
        </PaginatedList>
    );
}
