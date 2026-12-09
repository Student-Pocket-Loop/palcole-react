import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { MarketplaceTransaction } from '../../types/MarketplaceTransaction';
import { MarketplaceTransactionCard } from '../../components/marketplace-transactions/MarketplaceTransactionCard';
import MockNotice from '../../components/common/MockNotice';
import transactionsMock from '../../data/marketplace-transactions.json';
import { getEntities } from '../../client/entityApi';

/**
 * Consulta el listado de transacciones del marketplace reales o simuladas.
 * @returns Listado y estados de carga y error.
 */
export default function AllMarketplaceTransactionsPage() {
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['marketplace-transactions'],
        queryFn: () => getEntities<MarketplaceTransaction>('/marketplace-transactions/', transactionsMock as MarketplaceTransaction[]),
        retry: false
    });
    const transactions = result?.data ?? [];
    const isMock = result?.source === 'mock';

    if (isLoading) return <p className="status-loading">Cargando transacciones del marketplace...</p>;
    if (isError) return (
        <section className="list-page">
            <div className="status-error" role="alert">Error: {error.message}</div>
            <button className="btn-back" type="button" onClick={() => void refetch()}>Reintentar</button>
        </section>
    );

    return (
        <section className="list-page">
            {isMock && <MockNotice onRetry={() => void refetch()} isFetching={isFetching} />}
            <div className="list-header">
                <h1>Transacciones del marketplace</h1>
                <Link to="/marketplace-transactions/new" className="btn-create">+ Crear reserva</Link>
            </div>
            {transactions.length === 0 ? (
                <p className="empty-state">No hay registros disponibles.</p>
            ) : (
                <div className="cards-grid">
                    {transactions.map((transaction) => (
                        <MarketplaceTransactionCard key={transaction.transactionId} transaction={transaction} isMock={isMock} />
                    ))}
                </div>
            )}
        </section>
    );
}
