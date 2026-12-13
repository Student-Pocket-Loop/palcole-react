import type { Message } from '../../types/Message';
import { MessageCard } from '../../components/messages/MessageCard';
import PaginatedList from '../../components/common/PaginatedList';
import usePagination from '../../hooks/usePagination';
import messagesMock from '../../data/messages.json';

/**
 * Muestra el listado paginado de mensajes.
 * @returns Panel de administración de mensajes.
 */
export default function AllMessagesPage() {

    /** Estado del listado, registros de la página y acciones de navegación obtenidos mediante usePagination. */
    const pagination = usePagination<Message>(
        '/messages/',
        messagesMock as Message[]
    );

    return (
        <PaginatedList
            title="Listado de Mensajes"
            createLabel="+ Insertar mensaje"
            createPath="/messages/new"
            pagination={pagination}
        >
            {pagination.data.map(message => (
                <MessageCard
                    key={message.messageId}
                    message={message}
                    isMock={pagination.isMock}
                />
            ))}
        </PaginatedList>
    );
}
