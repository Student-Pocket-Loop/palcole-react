import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Conversation } from '../../types/Conversation';
import conversationsMock from '../../data/conversations.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import { MOCK_MODE } from '../../client/mockMode';
import GetEntityCard from '../../components/common/GetEntityCard';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta el detalle de conversación y permite gestionar el registro real.
 * @returns Tarjeta de detalle y acciones de administración.
 */
export default function ConversationDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const endpoint = `/conversations/${id}`;
    const listPath = '/conversations';
    const validIds = Number.isSafeInteger(Number(id)) && Number(id) > 0;

    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['conversations', id, 'mock'] : ['conversations', id],
        queryFn: () => getEntity<Conversation>(endpoint, conversationsMock as Conversation[],
            entity => entity.conversationId === Number(id), mockOnly),
        enabled: validIds,
        retry: false
    });
    const conversation = result?.data;
    const isMock = mockOnly || result?.source === 'mock';

    const deleteMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        retry: false,
        onSuccess: () => {
            void queryClient.invalidateQueries();
            navigate(listPath);
        }
    });
    const busy = isMock || isFetching || deleteMutation.isPending || deleteMutation.isSuccess;

    if (isLoading) return <p className="status-loading">Cargando detalle...</p>;
    if (!validIds || isError || !conversation) return (
        <section className="detail-page">
            <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
            <Link to={listPath} className="btn-back">← Volver</Link>
        </section>
    );

    return (
        <GetEntityCard
            title={`Detalle de Conversación #${conversation.conversationId}`}
            notice={isMock && <MockNotice onRetry={() => {
                if (mockOnly) navigate(listPath);
                else void refetch();
            }} retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined} isFetching={isFetching} />}
            fields={[
                { label: 'ID', value: conversation.conversationId },
                { label: 'Artículo ID', value: conversation.itemId },
                { label: 'Comprador ID', value: conversation.buyerId },
                { label: 'Fecha de inicio', value: conversation.startedAt },
            ]}
        >
            {deleteMutation.isError && <div className="status-error" role="alert">Error al eliminar: {deleteMutation.error.message}</div>}
            <div className="detail-actions">
                <Link to={listPath} className="btn-back">← Volver</Link>
                <button type="button" className="btn-delete" disabled={busy} onClick={() => {
                    if (!busy && confirm('¿Seguro que quieres eliminar este registro?')) deleteMutation.mutate();
                }}>
                    {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
                </button>
            </div>
        </GetEntityCard>
    );
}
