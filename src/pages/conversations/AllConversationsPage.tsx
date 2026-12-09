import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { Conversation } from '../../types/Conversation';
import { ConversationCard } from '../../components/conversations/ConversationCard';
import MockNotice from '../../components/common/MockNotice';
import conversationsMock from '../../data/conversations.json';
import { getEntities } from '../../client/entityApi';

/**
 * Lista conversaciones reales o simulados si falla la conexión.
 * @returns Listado de entidades.
 */
export default function AllConversationsPage() {
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['conversations'],
        queryFn: () => getEntities<Conversation>('/conversations/', conversationsMock as Conversation[]),
        retry: false
    });

    const conversations = result?.data;
    const isMock = result?.source === 'mock';

    if (isLoading) return <p className="status-loading">Cargando conversaciones...</p>;
    if (isError) return <div className="status-error" role="alert">Error: {error.message}</div>;

    return (
        <section className="list-page">
            {isMock && <MockNotice onRetry={() => void refetch()} isFetching={isFetching} />}

            <div className="list-header">
                <h1>Listado de Conversaciones</h1>
                <Link to="/conversations/new" className="btn-create">+ Insertar conversación</Link>
            </div>

            {conversations?.length === 0 ? (
                <p className="empty-state">No hay registros disponibles.</p>
            ) : (
                <div className="cards-grid">
                    {conversations?.map((conversation) => (
                        <ConversationCard key={conversation.conversationId} conversation={conversation} isMock={isMock} />
                    ))}
                </div>
            )}
        </section>
    );
}
