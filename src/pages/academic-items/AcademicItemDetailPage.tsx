import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AcademicItem } from '../../types/AcademicItem';
import academicItemsMock from '../../data/academic-items.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta el detalle de artículo académico y permite eliminar registros reales.
 * @returns Detalle de la entidad seleccionada.
 */
export default function AcademicItemDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const endpoint = `/academic-items/${id}`;

    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['academic-items', id, 'mock'] : ['academic-items', id],
        queryFn: () => getEntity<AcademicItem>(
            endpoint,
            academicItemsMock as AcademicItem[],
            (entity) => entity.itemId === Number(id),
            mockOnly
        ),
        enabled: Boolean(id),
        retry: false
    });

    const item = result?.data;
    const isMock = result?.source === 'mock';

    const deleteMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['academic-items'] });
            void queryClient.invalidateQueries({ queryKey: ['academic-item-images', Number(id)] });
            navigate('/academic-items');
        }
    });

    if (isLoading) return <p className="status-loading">Cargando detalle...</p>;
    if (isError || !item) {
        return (
            <section className="detail-page">
                <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
                <Link to="/academic-items" className="btn-back">← Volver</Link>
            </section>
        );
    }

    return (
        <section className="detail-page">
            {isMock && (
                <MockNotice
                    onRetry={() => {
                        if (mockOnly) navigate('/academic-items');
                        else void refetch();
                    }}
                    retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined}
                    isFetching={isFetching}
                />
            )}

            <h1>Detalle de Artículo académico #{item.itemId}</h1>
            <ul className="detail-list">
                <li><strong>ID:</strong> {item.itemId}</li>
                <li><strong>Estudiante ID:</strong> {item.studentId}</li>
                <li><strong>Categoría ID:</strong> {item.categoryId}</li>
                <li><strong>Título:</strong> {item.title}</li>
                <li><strong>Descripción:</strong> {item.description}</li>
                <li><strong>Precio:</strong> {item.price == null ? 'Sin precio' : `${item.price} €`}</li>
                <li><strong>Condición:</strong> {item.itemCondition}</li>
                <li><strong>Tipo de anuncio:</strong> {item.listingType}</li>
                <li><strong>Estado:</strong> {item.saleStatus}</li>
                <li><strong>Fecha de publicación:</strong> {item.publishedAt}</li>
                <li>
                    <strong>Imágenes:</strong>
                    {item.images?.length ? (
                        <div>
                            {item.images.map((image) => (
                                <div key={image.imageId}>
                                    <img src={image.imageUrl} alt={item.title} width={150} />
                                    <p>ID: {image.imageId} · Artículo: {image.itemId} · Posición: {image.position}</p>
                                    <a href={image.imageUrl} target="_blank" rel="noreferrer">Ver imagen</a>
                                </div>
                            ))}
                        </div>
                    ) : ' Sin imágenes'}
                </li>
            </ul>

            {deleteMutation.isError && (
                <div className="status-error" role="alert">Error al eliminar: {deleteMutation.error.message}</div>
            )}

            <div className="detail-actions">
                <Link to="/academic-items" className="btn-back">← Volver</Link>
                <Link to={`/academic-item-images?itemId=${item.itemId}${isMock ? '&mock=1' : ''}`} className="btn-edit">Gestionar imágenes</Link>
                {!isMock && !isFetching && (
                    <Link to={`/academic-items/edit/${item.itemId}`} className="btn-edit">Editar</Link>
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
