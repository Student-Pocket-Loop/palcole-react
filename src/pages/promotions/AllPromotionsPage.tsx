import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { Promotion } from '../../types/Promotion';
import { PromotionCard } from '../../components/promotions/PromotionCard';
import MockNotice from '../../components/common/MockNotice';
import promotionsMock from '../../data/promotions.json';
import { getEntities } from '../../client/entityApi';

/**
 * Lista promociones reales o simulados si falla la conexión.
 * @returns Listado de entidades.
 */
export default function AllPromotionsPage() {
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['promotions'],
        queryFn: () => getEntities<Promotion>('/promotions/', promotionsMock as Promotion[]),
        retry: false
    });

    const promotions = result?.data;
    const isMock = result?.source === 'mock';

    if (isLoading) return <p className="status-loading">Cargando promociones...</p>;
    if (isError) return <div className="status-error" role="alert">Error: {error.message}</div>;

    return (
        <section className="list-page">
            {isMock && <MockNotice onRetry={() => void refetch()} isFetching={isFetching} />}

            <div className="list-header">
                <h1>Listado de Promociones</h1>
                <Link to="/promotions/new" className="btn-create">+ Insertar promoción</Link>
            </div>

            {promotions?.length === 0 ? (
                <p className="empty-state">No hay registros disponibles.</p>
            ) : (
                <div className="cards-grid">
                    {promotions?.map((promotion) => (
                        <PromotionCard key={promotion.promotionId} promotion={promotion} isMock={isMock} />
                    ))}
                </div>
            )}
        </section>
    );
}
