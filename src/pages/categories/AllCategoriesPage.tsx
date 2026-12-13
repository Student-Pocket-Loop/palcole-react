import type { Category } from '../../types/Category';
import { CategoryCard } from '../../components/categories/CategoryCard';
import PaginatedList from '../../components/common/PaginatedList';
import usePagination from '../../hooks/usePagination';
import categoriesMock from '../../data/categories.json';

/**
 * Muestra el listado paginado de categorías.
 * @returns Panel de administración de categorías.
 */
export default function AllCategoriesPage() {

    /** Estado del listado, registros de la página y acciones de navegación obtenidos mediante usePagination. */
    const pagination = usePagination<Category>(
        '/categories/',
        categoriesMock as Category[]
    );

    return (
        <PaginatedList
            title="Listado de Categorías"
            createLabel="+ Insertar categoría"
            createPath="/categories/new"
            pagination={pagination}
        >
            {pagination.data.map(category => (
                <CategoryCard
                    key={category.categoryId}
                    category={category}
                    isMock={pagination.isMock}
                />
            ))}
        </PaginatedList>
    );
}
