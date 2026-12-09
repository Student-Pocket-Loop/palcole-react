import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Review } from '../../types/Review';
import reviewsMock from '../../data/reviews.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta una valoración, incluidas las eliminadas, y permite su borrado lógico.
 * @returns Detalle de la valoración.
 */
export default function ReviewDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const endpoint = `/reviews/${id}`;
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['reviews', id, 'mock'] : ['reviews', id],
        queryFn: () => getEntity<Review>(endpoint, reviewsMock,
            entity => entity.reviewId === Number(id), mockOnly),
        enabled: Boolean(id),
        retry: false
    });
    const review = result?.data;
    const isMock = result?.source === 'mock';
    const deleteMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['reviews'] });
        }
    });

    if (isLoading) return <p className="status-loading">Cargando valoración...</p>;
    if (isError || !review) return (
        <section className="detail-page">
            <div className="status-error" role="alert">{error?.message ?? 'Valoración no encontrada'}</div>
            <Link to="/reviews" className="btn-back">← Volver</Link>
        </section>
    );

    const busy = isMock || isFetching || deleteMutation.isPending;
    return (
        <section className="detail-page">
            {isMock && <MockNotice onRetry={() => {
                if (mockOnly) navigate('/reviews');
                else void refetch();
            }} retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined} isFetching={isFetching} />}
            <h1>Detalle de valoración #{review.reviewId}</h1>
            <ul className="detail-list">
                <li><strong>ID:</strong> {review.reviewId}</li>
                <li><strong>Transacción:</strong> <Link to={`/marketplace-transactions/${review.transactionId}${isMock ? '?mock=1' : ''}`}>#{review.transactionId}</Link></li>
                <li><strong>Autor:</strong> <Link to={`/users/${review.reviewerId}${isMock ? '?mock=1' : ''}`}>#{review.reviewerId}</Link></li>
                <li><strong>Usuario valorado:</strong> <Link to={`/users/${review.revieweeId}${isMock ? '?mock=1' : ''}`}>#{review.revieweeId}</Link></li>
                <li><strong>Puntuación:</strong> {review.rating}/5</li>
                <li><strong>Comentario:</strong> {review.comment}</li>
                <li><strong>Fecha de creación:</strong> {review.createdAt}</li>
                <li><strong>Fecha de eliminación:</strong> {review.deletedAt ?? 'No eliminada'}</li>
                <li><strong>Estado:</strong> {review.deletedAt ? 'Eliminada' : 'Visible'}</li>
            </ul>
            {deleteMutation.isError && <div className="status-error" role="alert">{deleteMutation.error.message}</div>}
            {deleteMutation.isSuccess && <div className="status-success" role="status">Valoración eliminada lógicamente. Se conserva el historial.</div>}
            <div className="detail-actions">
                <Link to="/reviews" className="btn-back">← Volver</Link>
                {!review.deletedAt && (
                    <button type="button" className="btn-delete" disabled={busy}
                        onClick={() => {
                            if (!busy && confirm('¿Eliminar esta valoración? Se conservará su historial.')) deleteMutation.mutate();
                        }}>
                        {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar valoración'}
                    </button>
                )}
            </div>
        </section>
    );
}
