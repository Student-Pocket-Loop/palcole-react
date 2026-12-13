import type { MarketplaceTransaction } from '../../types/MarketplaceTransaction';
import GetEntity from '../common/GetEntity';

/** Propiedades de la tarjeta de transacción. */
interface MarketplaceTransactionCardProps {

    /** Transacción mostrada. */
    transaction: MarketplaceTransaction;

    /** Indica si la transacción es simulada. */
    isMock?: boolean;
}

/**
 * Muestra una transacción mediante GetEntity.
 *
 * Solo permite cancelar transacciones reservadas.
 *
 * @param props Transacción y procedencia.
 * @returns Tarjeta de transacción.
 */
export function MarketplaceTransactionCard({
    transaction,
    isMock = false
}: MarketplaceTransactionCardProps) {

    return (
        <GetEntity
            title="Transacción"
            badge={`#${transaction.transactionId}`}
            detailPath={`/marketplace-transactions/${transaction.transactionId}`}
            editPath={transaction.status === 'RESERVADO' ? `/marketplace-transactions/edit/${transaction.transactionId}` : undefined}
            isMock={isMock}
            canDelete={transaction.status === 'RESERVADO'}
            deleteLabel="Cancelar reserva"
            confirmationMessage="¿Seguro que quieres cancelar esta reserva? Se conservará su historial."
            successMessage="Reserva cancelada correctamente."
        >

            <p>
                <strong>Artículo:</strong>{' '}
                {transaction.itemId}
                {' | '}
                <strong>Comprador:</strong>{' '}
                {transaction.buyerId}
            </p>

            <p>
                <strong>Vendedor:</strong>{' '}
                {transaction.sellerId}
                {' | '}
                <strong>Importe:</strong>{' '}
                {transaction.amount} €
            </p>

            <p>
                <strong>Estado:</strong>{' '}
                {transaction.status}
            </p>

        </GetEntity>
    );
}
