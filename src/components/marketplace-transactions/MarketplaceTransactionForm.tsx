import { FormInput } from '../common/FormFields';
import type { MarketplaceTransaction } from '../../types/MarketplaceTransaction';
import type { MarketplaceTransactionInput } from '../../types/MarketplaceTransactionInput';
import { saveEntity } from '../../client/entityApi';
import CrearEntidad from '../common/CrearEntidad';

/**
 * Convierte los campos al DTO de reserva.
 * @param formData Datos del formulario.
 * @returns Artículo y comprador de la reserva.
 */
function readInput(formData: FormData): MarketplaceTransactionInput {
    return {
        itemId: Number(formData.get('itemId')),
        buyerId: Number(formData.get('buyerId'))
    };
}

/**
 * Permite reservar un artículo disponible mediante CrearEntidad.
 * @returns Formulario de creación de reserva.
 */
export default function MarketplaceTransactionForm() {
    return (
        <>
            <p>Indica un artículo real disponible para venta y un comprador distinto de su propietario. El servidor calcula el vendedor, el importe, el estado y las fechas.</p>
            <CrearEntidad<MarketplaceTransactionInput, MarketplaceTransaction>
                readInput={readInput}
                save={input => saveEntity<MarketplaceTransaction>('/marketplace-transactions/', 'POST', input)}
                queryKeys={[[ 'marketplace-transactions' ], [ 'academic-items' ]]}
                submitLabel="Crear reserva"
                pendingLabel="Creando..."
                successMessage={result => `Reserva creada correctamente. ID: ${result.transactionId}`}
            >
                <label htmlFor="itemId">ID del artículo:</label>
                <FormInput type="number" id="itemId" name="itemId" min="1" step="1" required />
                <label htmlFor="buyerId">ID del comprador:</label>
                <FormInput type="number" id="buyerId" name="buyerId" min="1" step="1" required />
            </CrearEntidad>
        </>
    );
}
