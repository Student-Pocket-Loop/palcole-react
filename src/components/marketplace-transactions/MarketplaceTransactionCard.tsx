import { Link } from 'react-router-dom';
import type { MarketplaceTransaction } from '../../types/MarketplaceTransaction';

/** Propiedades de la tarjeta de transacción. */
interface MarketplaceTransactionCardProps {
    /** Registro que se muestra. */
    transaction: MarketplaceTransaction;
    /** Indica que el registro pertenece a los datos simulados. */
    isMock?: boolean;
}

/**
 * Muestra un resumen y el enlace al detalle, conservando el origen del registro.
 * @param props Registro y procedencia.
 * @returns Tarjeta de transacción.
 */
export function MarketplaceTransactionCard({ transaction, isMock = false }: MarketplaceTransactionCardProps) {
    return (
        <article className="entity-card">
            <div className="card-header">
                <h3 className="card-title">Transacción</h3>
                <span className="card-badge">#{transaction.transactionId}</span>
            </div>
            <div className="card-body">
                <p><strong>Artículo:</strong> {transaction.itemId} | <strong>Comprador:</strong> {transaction.buyerId}</p>
                <p><strong>Vendedor:</strong> {transaction.sellerId} | <strong>Importe:</strong> {transaction.amount} €</p>
                <p><strong>Estado:</strong> {transaction.status}</p>
            </div>
            <div className="card-actions">
                <Link to={`/marketplace-transactions/${transaction.transactionId}${isMock ? '?mock=1' : ''}`} className="card-link">
                    Ver detalle
                </Link>
            </div>
        </article>
    );
}
