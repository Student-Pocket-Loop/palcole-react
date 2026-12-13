import type { Conversation } from '../../types/Conversation';
import { ConversationCard } from '../../components/conversations/ConversationCard';
import PaginatedList from '../../components/common/PaginatedList';
import usePagination from '../../hooks/usePagination';
import conversationsMock from '../../data/conversations.json';

/**
 * Muestra el listado paginado de conversaciones.
 * @returns Panel de administración de conversaciones.
 */
export default function AllConversationsPage() {

    /** Estado del listado, registros de la página y acciones de navegación obtenidos mediante usePagination. */
    const pagination = usePagination<Conversation>(
        '/conversations/',
        conversationsMock as Conversation[]
    );

    return (
        <PaginatedList
            title="Listado de Conversaciones"
            createLabel="+ Insertar conversación"
            createPath="/conversations/new"
            pagination={pagination}
        >
            {pagination.data.map(conversation => (
                <ConversationCard
                    key={conversation.conversationId}
                    conversation={conversation}
                    isMock={pagination.isMock}
                />
            ))}
        </PaginatedList>
    );
}
