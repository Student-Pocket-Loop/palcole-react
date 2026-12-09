import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Review } from '../../types/Review';
import reviewsMock from '../../data/reviews.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import { MOCK_MODE } from '../../client/mockMode';
import GetEntityCard from '../../components/common/GetEntityCard';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta una valoración, incluidas las eliminadas, y permite su borrado lógico.
 * @returns Tarjeta de detalle de la valoración.
 */
export default function ReviewDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    /** Conserva el origen simulado al navegar, sin confundir identificadores locales y reales. */
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    /** Ruta del recurso consultado en la API de Spring Boot. */
    const endpoint = `/reviews/${id}`;
    /** Ruta de regreso al listado correspondiente. */
    const listPath = '/reviews';
    /** Valida los identificadores de la ruta antes de consultar el servidor. */
    const validIds = Number.isSafeInteger(Number(id)) && Number(id) > 0;
    /** Consulta del detalle con sus estados de carga, error y actualización. */
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['reviews', id, 'mock'] : ['reviews', id],
        queryFn: () => getEntity<Review>(endpoint, reviewsMock,
            entity => entity.reviewId === Number(id), mockOnly),
        enabled: validIds,
        retry: false
    });
    const review = result?.data;
    /** Identifica los registros de solo lectura recuperados de los JSON. */
    const isMock = mockOnly || result?.source === 'mock';
    /** Mutación DELETE que realiza el borrado lógico y actualiza la caché de valoraciones. */
    const deleteMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        retry: false,
        onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['reviews'] }); }
    });
    /** Bloquea las escrituras mientras se consulta o modifica el registro, o si es simulado. */
    const busy = isMock || isFetching || deleteMutation.isPending || deleteMutation.isSuccess;

    if (isLoading) return <p className="status-loading">Cargando valoración...</p>;
    if (!validIds || isError || !review) return (
        <section className="detail-page">
            <div className="status-error" role="alert">{error?.message ?? 'Valoración no encontrada'}</div>
            <Link to={listPath} className="btn-back">← Volver</Link>
        </section>
    );

    return (
        <GetEntityCard
            title={`Detalle de valoración #${review.reviewId}`}
            notice={isMock && <MockNotice onRetry={() => {
                if (mockOnly) navigate(listPath);
                else void refetch();
            }} retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined} isFetching={isFetching} />}
            fields={[
                { label: 'ID', value: review.reviewId },
                { label: 'Transacción', value: <Link to={`/marketplace-transactions/${review.transactionId}${isMock ? '?mock=1' : ''}`}>#{review.transactionId}</Link> },
                { label: 'Autor', value: <Link to={`/users/${review.reviewerId}${isMock ? '?mock=1' : ''}`}>#{review.reviewerId}</Link> },
                { label: 'Usuario valorado', value: <Link to={`/users/${review.revieweeId}${isMock ? '?mock=1' : ''}`}>#{review.revieweeId}</Link> },
                { label: 'Puntuación', value: `${review.rating}/5` },
                { label: 'Comentario', value: review.comment },
                { label: 'Fecha de creación', value: review.createdAt },
                { label: 'Fecha de eliminación', value: review.deletedAt ?? 'No eliminada' },
                { label: 'Estado', value: review.deletedAt ? 'Eliminada' : 'Visible' },
            ]}
        >
            {deleteMutation.isError && <div className="status-error" role="alert">{deleteMutation.error.message}</div>}
            {deleteMutation.isSuccess && <div className="status-success" role="status">Valoración eliminada lógicamente. Se conserva el historial.</div>}
            {!review.deletedAt && (
                <div className="detail-actions">
                    <Link to={listPath} className="btn-back">← Volver</Link>
                    <button type="button" className="btn-delete" disabled={busy} onClick={() => {
                        if (!busy && confirm('¿Eliminar esta valoración? Se conservará su historial.')) deleteMutation.mutate();
                    }}>
                        {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar valoración'}
                    </button>
                </div>
            )}
            {review.deletedAt && <div className="detail-actions"><Link to={listPath} className="btn-back">← Volver</Link></div>}
        </GetEntityCard>
    );
}
