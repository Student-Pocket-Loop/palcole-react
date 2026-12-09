import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { Message } from '../../types/Message';
import { MessageCard } from '../../components/messages/MessageCard';
import MockNotice from '../../components/common/MockNotice';
import messagesMock from '../../data/messages.json';
import { getEntities } from '../../client/entityApi';

/**
 * Lista mensajes reales o simulados si falla la conexión.
 * @returns Listado de entidades.
 */
export default function AllMessagesPage() {
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['messages'],
        queryFn: () => getEntities<Message>('/messages/', messagesMock as Message[]),
        retry: false
    });

    const messages = result?.data;
    const isMock = result?.source === 'mock';

    if (isLoading) return <p className="status-loading">Cargando mensajes...</p>;
    if (isError) return <div className="status-error" role="alert">Error: {error.message}</div>;

    return (
        <section className="list-page">
            {isMock && <MockNotice onRetry={() => void refetch()} isFetching={isFetching} />}

            <div className="list-header">
                <h1>Listado de Mensajes</h1>
                <Link to="/messages/new" className="btn-create">+ Insertar mensaje</Link>
            </div>

            {messages?.length === 0 ? (
                <p className="empty-state">No hay registros disponibles.</p>
            ) : (
                <div className="cards-grid">
                    {messages?.map((message) => (
                        <MessageCard key={message.messageId} message={message} isMock={isMock} />
                    ))}
                </div>
            )}
        </section>
    );
}
