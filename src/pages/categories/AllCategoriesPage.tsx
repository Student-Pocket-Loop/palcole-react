import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { Category } from '../../types/Category';
import { CategoryCard } from '../../components/categories/CategoryCard';
import MockNotice from '../../components/common/MockNotice';
import categoriesMock from '../../data/categories.json';
import { getEntities } from '../../client/entityApi';

/**
 * Lista categorías reales o simulados si falla la conexión.
 * @returns Listado de entidades.
 */
export default function AllCategoriesPage() {
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['categories'],
        queryFn: () => getEntities<Category>('/categories/', categoriesMock as Category[]),
        retry: false
    });

    const categories = result?.data;
    const isMock = result?.source === 'mock';

    if (isLoading) return <p className="status-loading">Cargando categorías...</p>;
    if (isError) return <div className="status-error" role="alert">Error: {error.message}</div>;

    return (
        <section className="list-page">
            {isMock && <MockNotice onRetry={() => void refetch()} isFetching={isFetching} />}

            <div className="list-header">
                <h1>Listado de Categorías</h1>
                <Link to="/categories/new" className="btn-create">+ Insertar categoría</Link>
            </div>

            {categories?.length === 0 ? (
                <p className="empty-state">No hay registros disponibles.</p>
            ) : (
                <div className="cards-grid">
                    {categories?.map((category) => (
                        <CategoryCard key={category.categoryId} category={category} isMock={isMock} />
                    ))}
                </div>
            )}
        </section>
    );
}
