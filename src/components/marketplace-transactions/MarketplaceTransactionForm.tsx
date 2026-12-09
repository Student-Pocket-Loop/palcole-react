import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MarketplaceTransaction } from '../../types/MarketplaceTransaction';
import type { MarketplaceTransactionInput } from '../../types/MarketplaceTransactionInput';
import { saveEntity } from '../../client/entityApi';

/**
 * Permite al administrador crear una reserva sobre un artículo real disponible para venta.
 * @returns Formulario y estado de la operación.
 */
export default function MarketplaceTransactionForm() {
    const queryClient = useQueryClient();
    const mutation = useMutation<MarketplaceTransaction, Error, MarketplaceTransactionInput>({
        mutationFn: (input) => saveEntity<MarketplaceTransaction>('/marketplace-transactions/', 'POST', input),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['marketplace-transactions'] });
            void queryClient.invalidateQueries({ queryKey: ['academic-items'] });
        }
    });

    /**
     * Recoge exclusivamente los campos del InsertMarketplaceTransactionDTO.
     * @param event Evento de envío del formulario.
     */
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (mutation.isPending) return;
        const formData = new FormData(event.currentTarget);
        mutation.mutate({
            itemId: Number(formData.get('itemId')),
            buyerId: Number(formData.get('buyerId'))
        });
    };

    return (
        <>
            <p>Indica un artículo real disponible para venta y un comprador distinto de su propietario. El servidor calcula el vendedor, el importe, el estado y las fechas.</p>
            {mutation.isError && <div className="status-error" role="alert">{mutation.error.message}</div>}
            {mutation.isSuccess ? (
                <div className="status-success" role="status">Reserva creada correctamente. ID: {mutation.data.transactionId}</div>
            ) : (
                <form onSubmit={handleSubmit} className="entity-form">
                    <label htmlFor="itemId">ID del artículo:</label>
                    <input type="number" id="itemId" name="itemId" min="1" step="1" required />
                    <label htmlFor="buyerId">ID del comprador:</label>
                    <input type="number" id="buyerId" name="buyerId" min="1" step="1" required />
                    <button type="submit" className="btn-submit" disabled={mutation.isPending}>
                        {mutation.isPending ? 'Creando...' : 'Crear reserva'}
                    </button>
                </form>
            )}
        </>
    );
}
