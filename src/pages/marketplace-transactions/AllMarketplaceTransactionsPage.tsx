import type { MarketplaceTransaction } from '../../types/MarketplaceTransaction';
import { MarketplaceTransactionCard } from '../../components/marketplace-transactions/MarketplaceTransactionCard';
import PaginatedList from '../../components/common/PaginatedList';
import usePagination from '../../hooks/usePagination';
import transactionsMock from '../../data/marketplace-transactions.json';

/**
 * Muestra el listado paginado de transacciones.
 * @returns Panel de administración del marketplace.
 */
export default function AllMarketplaceTransactionsPage() {

    /** Estado del listado, registros de la página y acciones de navegación obtenidos mediante usePagination. */
    const pagination = usePagination<MarketplaceTransaction>(
        '/marketplace-transactions/',
        transactionsMock as MarketplaceTransaction[]
    );

    return (
        <PaginatedList
            title="Transacciones del marketplace"
            createLabel="+ Crear reserva"
            createPath="/marketplace-transactions/new"
            pagination={pagination}
        >
            {pagination.data.map(transaction => (
                <MarketplaceTransactionCard
                    key={transaction.transactionId}
                    transaction={transaction}
                    isMock={pagination.isMock}
                />
            ))}
        </PaginatedList>
    );
}
