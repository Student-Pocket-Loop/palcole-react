import { Link } from 'react-router-dom';
import MarketplaceTransactionForm from '../../components/marketplace-transactions/MarketplaceTransactionForm';

/**
 * Presenta el formulario de creación de transacción.
 * @returns Página de creación.
 */
export default function InsertMarketplaceTransactionPage() {
    return (
        <section className="form-page">
            <h1>Crear reserva</h1>
            <MarketplaceTransactionForm />
            <Link to="/marketplace-transactions" className="form-back-link">← Volver al listado</Link>
        </section>
    );
}
