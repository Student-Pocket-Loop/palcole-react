import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Message } from '../../types/Message';
import messagesMock from '../../data/messages.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta el detalle de mensaje y permite eliminar registros reales.
 * @returns Detalle de la entidad seleccionada.
 */
export default function MessageDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const endpoint = `/messages/${id}`;

    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['messages', id, 'mock'] : ['messages', id],
        queryFn: () => getEntity<Message>(
            endpoint,
            messagesMock as Message[],
            (entity) => entity.messageId === Number(id),
            mockOnly
        ),
        enabled: Boolean(id),
        retry: false
    });

    const message = result?.data;
    const isMock = result?.source === 'mock';

    const deleteMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['messages'] });
            navigate('/messages');
        }
    });

    if (isLoading) return <p className="status-loading">Cargando detalle...</p>;
    if (isError || !message) {
        return (
            <section className="detail-page">
                <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
                <Link to="/messages" className="btn-back">← Volver</Link>
            </section>
        );
    }

    return (
        <section className="detail-page">
            {isMock && (
                <MockNotice
                    onRetry={() => {
                        if (mockOnly) navigate('/messages');
                        else void refetch();
                    }}
                    retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined}
                    isFetching={isFetching}
                />
            )}

            <h1>Detalle de Mensaje #{message.messageId}</h1>
            <ul className="detail-list">
                <li><strong>ID:</strong> {message.messageId}</li>
                <li><strong>Conversación ID:</strong> {message.conversationId}</li>
                <li><strong>Remitente ID:</strong> {message.senderId}</li>
                <li><strong>Contenido:</strong> {message.content}</li>
                <li><strong>Fecha de envío:</strong> {message.sentAt}</li>
            </ul>

            {deleteMutation.isError && (
                <div className="status-error" role="alert">Error al eliminar: {deleteMutation.error.message}</div>
            )}

            <div className="detail-actions">
                <Link to="/messages" className="btn-back">← Volver</Link>
                {!isMock && !isFetching && (
                    <Link to={`/messages/edit/${message.messageId}`} className="btn-edit">Editar</Link>
                )}
                <button
                    type="button"
                    className="btn-delete"
                    disabled={isMock || isFetching || deleteMutation.isPending}
                    onClick={() => {
                        if (!isMock && !isFetching && confirm('¿Seguro que quieres eliminar este registro?')) {
                            deleteMutation.mutate();
                        }
                    }}
                >
                    {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
                </button>
            </div>
        </section>
    );
}
