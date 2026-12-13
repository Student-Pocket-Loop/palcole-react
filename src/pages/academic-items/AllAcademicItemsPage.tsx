import type { AcademicItem } from '../../types/AcademicItem';
import { AcademicItemCard } from '../../components/academic-items/AcademicItemCard';
import PaginatedList from '../../components/common/PaginatedList';
import usePagination from '../../hooks/usePagination';
import academicItemsMock from '../../data/academic-items.json';

/**
 * Muestra el listado paginado de artículos académicos.
 * @returns Panel de administración de artículos.
 */
export default function AllAcademicItemsPage() {

    /** Estado del listado, registros de la página y acciones de navegación obtenidos mediante usePagination. */
    const pagination = usePagination<AcademicItem>(
        '/academic-items/',
        academicItemsMock as AcademicItem[]
    );

    return (
        <PaginatedList
            title="Listado de Artículos académicos"
            createLabel="+ Insertar artículo académico"
            createPath="/academic-items/new"
            pagination={pagination}
        >
            {pagination.data.map(item => (
                <AcademicItemCard
                    key={item.itemId}
                    item={item}
                    isMock={pagination.isMock}
                />
            ))}
        </PaginatedList>
    );
}
