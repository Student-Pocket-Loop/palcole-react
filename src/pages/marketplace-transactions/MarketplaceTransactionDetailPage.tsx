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
    /** Parámetros de ruta que identifican el registro solicitado. */
    const { id } = useParams<{ id: string }>();
    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();
    /** Conserva el origen simulado al navegar, sin confundir identificadores locales y reales. */
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    /** Función de navegación de React Router para volver al detalle o al listado. */
    const navigate = useNavigate();
    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();
    /** Ruta del recurso consultado en la API de Spring Boot. */
    const endpoint = `/marketplace-transactions/${id}`;
    /** Ruta de regreso al listado correspondiente. */
    const listPath = '/marketplace-transactions';
    /** Valida los identificadores de la ruta antes de consultar el servidor. */
    const validIds = Number.isSafeInteger(Number(id)) && Number(id) > 0;
    /** Consulta del detalle con sus estados de carga, error y actualización. */
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['marketplace-transactions', id, 'mock'] : ['marketplace-transactions', id],
        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => getEntity<MarketplaceTransaction>(endpoint, transactionsMock as MarketplaceTransaction[],
            entity => entity.transactionId === Number(id), mockOnly),
        enabled: validIds,
        retry: false
    });
    /** Registro de transacción recuperado por la consulta. */
    const transaction = result?.data;
    /** Identifica los registros de solo lectura recuperados de los JSON. */
    const isMock = mockOnly || result?.source === 'mock';
    /** Indica si la transacción permanece en estado RESERVADO y admite las operaciones correspondientes. */
    const isReserved = transaction?.status === 'RESERVADO';
    /** Estado y acciones de autenticación necesarios para esta pantalla. */
    const { user } = useAuth();
    /** Comprueba si la cuenta autenticada es la vendedora de la transacción. */
    const canComplete = Boolean(user) && user?.userId === transaction?.sellerId;
    /** Comprueba si el usuario autenticado participa como comprador o vendedor. */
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
    /** Cancela una reserva real mediante DELETE, conservando el historial. */
    const cancelMutation = useMutation<void, Error>({
        /**
         * Solicita la cancelación de la reserva al servidor.
         * @returns Promesa con el resultado de la operación o su error.
         */
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        retry: false,
        onSuccess: invalidate
    });
    /** Confirma la entrega mediante la operación POST de finalización. */
    const completeMutation = useMutation<MarketplaceTransaction, Error>({
        /**
         * Solicita al backend confirmar la entrega de la reserva.
         * @returns Promesa con el resultado de la operación o su error.
         */
        mutationFn: () => apiRequest<MarketplaceTransaction>(`${endpoint}/complete`, { method: 'POST' }),
        retry: false,
        onSuccess: invalidate
    });
    /** Bloquea las escrituras mientras se consulta o modifica el registro, o si es simulado. */
    const busy = isMock || isFetching || cancelMutation.isPending || completeMutation.isPending;
    /** Indica que se ha completado una transición y evita repetirla. */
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
                {isReserved && !busy && !transitionDone && (
                    <Link to={`/marketplace-transactions/edit/${transaction.transactionId}`} className="btn-edit">Editar</Link>
                )}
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
