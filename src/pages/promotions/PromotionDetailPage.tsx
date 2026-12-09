import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Promotion } from '../../types/Promotion';
import promotionsMock from '../../data/promotions.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta el detalle de promoción y permite eliminar registros reales.
 * @returns Detalle de la entidad seleccionada.
 */
export default function PromotionDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const endpoint = `/promotions/${id}`;

    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['promotions', id, 'mock'] : ['promotions', id],
        queryFn: () => getEntity<Promotion>(
            endpoint,
            promotionsMock as Promotion[],
            (entity) => entity.promotionId === Number(id),
            mockOnly
        ),
        enabled: Boolean(id),
        retry: false
    });

    const promotion = result?.data;
    const isMock = result?.source === 'mock';

    const deleteMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['promotions'] });
            navigate('/promotions');
        }
    });

    if (isLoading) return <p className="status-loading">Cargando detalle...</p>;
    if (isError || !promotion) {
        return (
            <section className="detail-page">
                <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
                <Link to="/promotions" className="btn-back">← Volver</Link>
            </section>
        );
    }

    return (
        <section className="detail-page">
            {isMock && (
                <MockNotice
                    onRetry={() => {
                        if (mockOnly) navigate('/promotions');
                        else void refetch();
                    }}
                    retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined}
                    isFetching={isFetching}
                />
            )}

            <h1>Detalle de Promoción #{promotion.promotionId}</h1>
            <ul className="detail-list">
                <li><strong>ID:</strong> {promotion.promotionId}</li>
                <li><strong>Categoría ID:</strong> {promotion.categoryId}</li>
                <li><strong>Título:</strong> {promotion.title}</li>
                <li><strong>Descripción:</strong> {promotion.description ?? 'Sin descripción'}</li>
                <li><strong>Precio original:</strong> {`${promotion.originalPrice} €`}</li>
                <li><strong>Precio con descuento:</strong> {`${promotion.discountPrice} €`}</li>
                <li><strong>Descuento:</strong> {`${promotion.discountPercentage}%`}</li>
                <li><strong>Código promocional:</strong> {promotion.promoCode ?? 'Sin código'}</li>
                <li><strong>Fecha de inicio:</strong> {promotion.startDate}</li>
                <li><strong>Fecha de finalización:</strong> {promotion.endDate}</li>
            </ul>

            {deleteMutation.isError && (
                <div className="status-error" role="alert">Error al eliminar: {deleteMutation.error.message}</div>
            )}

            <div className="detail-actions">
                <Link to="/promotions" className="btn-back">← Volver</Link>
                {!isMock && !isFetching && (
                    <Link to={`/promotions/edit/${promotion.promotionId}`} className="btn-edit">Editar</Link>
                )}
                <button
                    type="button"
                    className="btn-delete"
                    disabled={isMock || isFetching || deleteMutation.isPending}
                    onClick={() => {
                        if (!isMock && !isFetching && confirm('¿Seguro que quieres eliminar este registro?')) {
                            deleteMutation.mutate();
                        }
                    }}
                >
                    {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
                </button>
            </div>
        </section>
    );
}
