import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { MarketplaceTransaction } from '../../types/MarketplaceTransaction';
import transactionsMock from '../../data/marketplace-transactions.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import MockNotice from '../../components/common/MockNotice';

/** Parte de la respuesta de /auth/me necesaria para comprobar el vendedor. */
interface CurrentUser {
    /** Identificador de la cuenta autenticada. */
    userId: number;
}

/**
 * Consulta una transacción y permite las transiciones autorizadas por el backend.
 * @returns Detalle y acciones de cancelación o entrega.
 */
export default function MarketplaceTransactionDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const endpoint = `/marketplace-transactions/${id}`;
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['marketplace-transactions', id, 'mock'] : ['marketplace-transactions', id],
        queryFn: () => getEntity<MarketplaceTransaction>(endpoint, transactionsMock as MarketplaceTransaction[],
            entity => entity.transactionId === Number(id), mockOnly),
        enabled: Boolean(id),
        retry: false
    });
    const transaction = result?.data;
    const isMock = result?.source === 'mock';
    const isReserved = transaction?.status === 'RESERVADO';

    // Consulta limitada a este caso; el contexto de autenticación se incorporará en el siguiente paso.
    const currentUser = useQuery({
        queryKey: ['marketplace-transactions', 'current-user'],
        queryFn: () => apiRequest<CurrentUser>('/auth/me'),
        enabled: Boolean(transaction) && !isMock && (isReserved || transaction?.status === 'COMPLETADO'),
        retry: false
    });
    const canComplete = currentUser.isSuccess && !currentUser.isFetching &&
        currentUser.data?.userId === transaction?.sellerId;
    const canReview = currentUser.isSuccess && !currentUser.isFetching &&
        (currentUser.data?.userId === transaction?.buyerId || currentUser.data?.userId === transaction?.sellerId);

    /**
     * Actualiza transacciones y artículos tras un cambio de estado real.
     * @returns Promesa de invalidación de caché.
     */
    const invalidate = async () => {
        await Promise.all([
            queryClient.invalidateQueries({ queryKey: ['marketplace-transactions'] }),
            queryClient.invalidateQueries({ queryKey: ['academic-items'] })
        ]);
    };

    const cancelMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        onSuccess: invalidate
    });
    const completeMutation = useMutation<MarketplaceTransaction, Error>({
        mutationFn: () => apiRequest<MarketplaceTransaction>(`${endpoint}/complete`, { method: 'POST' }),
        onSuccess: invalidate
    });
    const busy = isMock || isFetching || cancelMutation.isPending || completeMutation.isPending;

    if (isLoading) return <p className="status-loading">Cargando transacción...</p>;
    if (isError || !transaction) return (
        <section className="detail-page">
            <div className="status-error" role="alert">{error?.message ?? 'Transacción no encontrada'}</div>
            <Link to="/marketplace-transactions" className="btn-back">← Volver</Link>
        </section>
    );

    return (
        <section className="detail-page">
            {isMock && <MockNotice onRetry={() => {
                if (mockOnly) navigate('/marketplace-transactions');
                else void refetch();
            }} retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined} isFetching={isFetching} />}
            <h1>Detalle de transacción #{transaction.transactionId}</h1>
            <ul className="detail-list">
                <li><strong>ID:</strong> {transaction.transactionId}</li>
                <li><strong>Artículo:</strong> <Link to={`/academic-items/${transaction.itemId}${isMock ? '?mock=1' : ''}`}>#{transaction.itemId}</Link></li>
                <li><strong>Comprador:</strong> <Link to={`/users/${transaction.buyerId}${isMock ? '?mock=1' : ''}`}>#{transaction.buyerId}</Link></li>
                <li><strong>Vendedor:</strong> <Link to={`/users/${transaction.sellerId}${isMock ? '?mock=1' : ''}`}>#{transaction.sellerId}</Link></li>
                <li><strong>Importe:</strong> {transaction.amount} €</li>
                <li><strong>Estado:</strong> {transaction.status}</li>
                <li><strong>Creación:</strong> {transaction.createdAt}</li>
                <li><strong>Entrega:</strong> {transaction.completedAt ?? 'Sin completar'}</li>
                <li><strong>Cancelación:</strong> {transaction.cancelledAt ?? 'Sin cancelar'}</li>
            </ul>
            {cancelMutation.isError && <div className="status-error" role="alert">{cancelMutation.error.message}</div>}
            {completeMutation.isError && <div className="status-error" role="alert">{completeMutation.error.message}</div>}
            {cancelMutation.isSuccess && <div className="status-success" role="status">Reserva cancelada. Se conserva el historial.</div>}
            {completeMutation.isSuccess && <div className="status-success" role="status">Entrega confirmada.</div>}
            {isReserved && !isMock && !canComplete && <p>Solo el vendedor autenticado puede confirmar la entrega.</p>}
            <div className="detail-actions">
                <Link to="/marketplace-transactions" className="btn-back">← Volver</Link>
                {isReserved && !isMock && canComplete && (
                    <button type="button" className="btn-edit" disabled={busy}
                        onClick={() => {
                            if (!busy && canComplete && confirm('¿Confirmar la entrega del artículo?')) completeMutation.mutate();
                        }}>
                        {completeMutation.isPending ? 'Confirmando...' : 'Confirmar entrega'}
                    </button>
                )}
                {isReserved && (
                    <button type="button" className="btn-delete" disabled={busy}
                        onClick={() => {
                            if (!busy && confirm('¿Cancelar esta reserva? Se conservará su historial.')) cancelMutation.mutate();
                        }}>
                        {cancelMutation.isPending ? 'Cancelando...' : 'Cancelar reserva'}
                    </button>
                )}
                {transaction.status === 'COMPLETADO' && !isMock && !isFetching && canReview && (
                    <Link to={`/reviews/new?transactionId=${transaction.transactionId}`} className="btn-edit">Crear valoración</Link>
                )}
            </div>
        </section>
    );
}
