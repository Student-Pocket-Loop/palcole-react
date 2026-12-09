import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { MarketplaceTransaction } from '../../types/MarketplaceTransaction';
import transactionsMock from '../../data/marketplace-transactions.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import { MOCK_MODE } from '../../client/mockMode';
import GetEntityCard from '../../components/common/GetEntityCard';
import MockNotice from '../../components/common/MockNotice';
import { useAuth } from '../../hooks/useAuth';

/**
 * Consulta una transacción y mantiene sus cambios de estado autorizados.
 * @returns Tarjeta de detalle y acciones de cancelación o entrega.
 */
export default function MarketplaceTransactionDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const endpoint = `/marketplace-transactions/${id}`;
    const listPath = '/marketplace-transactions';
    const validIds = Number.isSafeInteger(Number(id)) && Number(id) > 0;
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['marketplace-transactions', id, 'mock'] : ['marketplace-transactions', id],
        queryFn: () => getEntity<MarketplaceTransaction>(endpoint, transactionsMock as MarketplaceTransaction[],
            entity => entity.transactionId === Number(id), mockOnly),
        enabled: validIds,
        retry: false
    });
    const transaction = result?.data;
    const isMock = mockOnly || result?.source === 'mock';
    const isReserved = transaction?.status === 'RESERVADO';
    const { user } = useAuth();
    const canComplete = Boolean(user) && user?.userId === transaction?.sellerId;
    const canReview = Boolean(user) && (user?.userId === transaction?.buyerId || user?.userId === transaction?.sellerId);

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
        retry: false,
        onSuccess: invalidate
    });
    const completeMutation = useMutation<MarketplaceTransaction, Error>({
        mutationFn: () => apiRequest<MarketplaceTransaction>(`${endpoint}/complete`, { method: 'POST' }),
        retry: false,
        onSuccess: invalidate
    });
    const busy = isMock || isFetching || cancelMutation.isPending || completeMutation.isPending;
    const transitionDone = cancelMutation.isSuccess || completeMutation.isSuccess;

    if (isLoading) return <p className="status-loading">Cargando transacción...</p>;
    if (!validIds || isError || !transaction) return (
        <section className="detail-page">
            <div className="status-error" role="alert">{error?.message ?? 'Transacción no encontrada'}</div>
            <Link to={listPath} className="btn-back">← Volver</Link>
        </section>
    );

    return (
        <GetEntityCard
            title={`Detalle de transacción #${transaction.transactionId}`}
            notice={isMock && <MockNotice onRetry={() => {
                if (mockOnly) navigate(listPath);
                else void refetch();
            }} retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined} isFetching={isFetching} />}
            fields={[
                { label: 'ID', value: transaction.transactionId },
                { label: 'Artículo', value: <Link to={`/academic-items/${transaction.itemId}${isMock ? '?mock=1' : ''}`}>#{transaction.itemId}</Link> },
                { label: 'Comprador', value: <Link to={`/users/${transaction.buyerId}${isMock ? '?mock=1' : ''}`}>#{transaction.buyerId}</Link> },
                { label: 'Vendedor', value: <Link to={`/users/${transaction.sellerId}${isMock ? '?mock=1' : ''}`}>#{transaction.sellerId}</Link> },
                { label: 'Importe', value: `${transaction.amount} €` },
                { label: 'Estado', value: transaction.status },
                { label: 'Creación', value: transaction.createdAt },
                { label: 'Entrega', value: transaction.completedAt ?? 'Sin completar' },
                { label: 'Cancelación', value: transaction.cancelledAt ?? 'Sin cancelar' },
            ]}
        >
            {cancelMutation.isError && <div className="status-error" role="alert">{cancelMutation.error.message}</div>}
            {completeMutation.isError && <div className="status-error" role="alert">{completeMutation.error.message}</div>}
            {cancelMutation.isSuccess && <div className="status-success" role="status">Reserva cancelada. Se conserva el historial.</div>}
            {completeMutation.isSuccess && <div className="status-success" role="status">Entrega confirmada.</div>}
            {isReserved && !isMock && !canComplete && <p>Solo el vendedor autenticado puede confirmar la entrega.</p>}
            <div className="detail-actions">
                <Link to={listPath} className="btn-back">← Volver</Link>
                {isReserved && !isMock && canComplete && (
                    <button type="button" className="btn-edit" disabled={busy || transitionDone} onClick={() => {
                        if (!busy && !transitionDone && canComplete && confirm('¿Confirmar la entrega del artículo?')) completeMutation.mutate();
                    }}>
                        {completeMutation.isPending ? 'Confirmando...' : 'Confirmar entrega'}
                    </button>
                )}
                {isReserved && (
                    <button type="button" className="btn-delete" disabled={busy || transitionDone} onClick={() => {
                        if (!busy && !transitionDone && confirm('¿Cancelar esta reserva? Se conservará su historial.')) cancelMutation.mutate();
                    }}>
                        {cancelMutation.isPending ? 'Cancelando...' : 'Cancelar reserva'}
                    </button>
                )}
                {transaction.status === 'COMPLETADO' && !busy && canReview && (
                    <Link to={`/reviews/new?transactionId=${transaction.transactionId}`} className="btn-edit">Crear valoración</Link>
                )}
            </div>
        </GetEntityCard>
    );
}
