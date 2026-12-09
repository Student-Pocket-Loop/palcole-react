import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { AcademicItem } from '../../types/AcademicItem';
import { AcademicItemCard } from '../../components/academic-items/AcademicItemCard';
import MockNotice from '../../components/common/MockNotice';
import academicItemsMock from '../../data/academic-items.json';
import { getEntities } from '../../client/entityApi';

/**
 * Lista artículos académicos reales o simulados si falla la conexión.
 * @returns Listado de entidades.
 */
export default function AllAcademicItemsPage() {
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['academic-items'],
        queryFn: () => getEntities<AcademicItem>('/academic-items/', academicItemsMock as AcademicItem[]),
        retry: false
    });

    const items = result?.data;
    const isMock = result?.source === 'mock';

    if (isLoading) return <p className="status-loading">Cargando artículos académicos...</p>;
    if (isError) return <div className="status-error" role="alert">Error: {error.message}</div>;

    return (
        <section className="list-page">
            {isMock && <MockNotice onRetry={() => void refetch()} isFetching={isFetching} />}

            <div className="list-header">
                <h1>Listado de Artículos académicos</h1>
                <Link to="/academic-items/new" className="btn-create">+ Insertar artículo académico</Link>
            </div>

            {items?.length === 0 ? (
                <p className="empty-state">No hay registros disponibles.</p>
            ) : (
                <div className="cards-grid">
                    {items?.map((item) => (
                        <AcademicItemCard key={item.itemId} item={item} isMock={isMock} />
                    ))}
                </div>
            )}
        </section>
    );
}
