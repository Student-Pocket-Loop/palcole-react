import type { User } from '../../types/User';
import { UserCard } from '../../components/users/UserCard';
import PaginatedList from '../../components/common/PaginatedList';
import usePagination from '../../hooks/usePagination';
import usersMock from '../../data/users.json';

/**
 * Muestra el listado paginado de usuarios.
 * @returns Panel de administración de usuarios.
 */
export default function AllUsersPage() {

    /** Estado del listado, registros de la página y acciones de navegación obtenidos mediante usePagination. */
    const pagination = usePagination<User>(
        '/users/',
        usersMock as User[]
    );

    return (
        <PaginatedList
            title="Listado de Usuarios"
            createLabel="+ Insertar usuario"
            createPath="/users/new"
            pagination={pagination}
        >
            {pagination.data.map(user => (
                <UserCard
                    key={user.userId}
                    user={user}
                    isMock={pagination.isMock}
                />
            ))}
        </PaginatedList>
    );
}
