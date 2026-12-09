import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Category } from '../../types/Category';
import categoriesMock from '../../data/categories.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta el detalle de categoría y permite eliminar registros reales.
 * @returns Detalle de la entidad seleccionada.
 */
export default function CategoryDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const endpoint = `/categories/${id}`;

    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['categories', id, 'mock'] : ['categories', id],
        queryFn: () => getEntity<Category>(
            endpoint,
            categoriesMock as Category[],
            (entity) => entity.categoryId === Number(id),
            mockOnly
        ),
        enabled: Boolean(id),
        retry: false
    });

    const category = result?.data;
    const isMock = result?.source === 'mock';

    const deleteMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['categories'] });
            navigate('/categories');
        }
    });

    if (isLoading) return <p className="status-loading">Cargando detalle...</p>;
    if (isError || !category) {
        return (
            <section className="detail-page">
                <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
                <Link to="/categories" className="btn-back">← Volver</Link>
            </section>
        );
    }

    return (
        <section className="detail-page">
            {isMock && (
                <MockNotice
                    onRetry={() => {
                        if (mockOnly) navigate('/categories');
                        else void refetch();
                    }}
                    retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined}
                    isFetching={isFetching}
                />
            )}

            <h1>Detalle de Categoría #{category.categoryId}</h1>
            <ul className="detail-list">
                <li><strong>ID:</strong> {category.categoryId}</li>
                <li><strong>Nombre:</strong> {category.name}</li>
            </ul>

            {deleteMutation.isError && (
                <div className="status-error" role="alert">Error al eliminar: {deleteMutation.error.message}</div>
            )}

            <div className="detail-actions">
                <Link to="/categories" className="btn-back">← Volver</Link>
                {!isMock && !isFetching && (
                    <Link to={`/categories/edit/${category.categoryId}`} className="btn-edit">Editar</Link>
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
