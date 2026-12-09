import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { Review } from '../../types/Review';
import { ReviewCard } from '../../components/reviews/ReviewCard';
import MockNotice from '../../components/common/MockNotice';
import reviewsMock from '../../data/reviews.json';
import { getEntities } from '../../client/entityApi';

/**
 * Consulta el listado de valoraciones reales o simuladas.
 * @returns Listado y estados de carga y error.
 */
export default function AllReviewsPage() {
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['reviews'],
        queryFn: () => getEntities<Review>('/reviews/', reviewsMock as Review[]),
        retry: false
    });
    const reviews = result?.data ?? [];
    const isMock = result?.source === 'mock';

    if (isLoading) return <p className="status-loading">Cargando valoraciones...</p>;
    if (isError) return (
        <section className="list-page">
            <div className="status-error" role="alert">Error: {error.message}</div>
            <button className="btn-back" type="button" onClick={() => void refetch()}>Reintentar</button>
        </section>
    );

    return (
        <section className="list-page">
            {isMock && <MockNotice onRetry={() => void refetch()} isFetching={isFetching} />}
            <div className="list-header">
                <h1>Valoraciones</h1>
                <Link to="/reviews/new" className="btn-create">+ Crear valoración</Link>
            </div>
            {reviews.length === 0 ? (
                <p className="empty-state">No hay registros disponibles.</p>
            ) : (
                <div className="cards-grid">
                    {reviews.map((review) => (
                        <ReviewCard key={review.reviewId} review={review} isMock={isMock} />
                    ))}
                </div>
            )}
        </section>
    );
}
