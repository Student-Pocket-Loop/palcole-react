import type { Role } from '../../types/Role';
import { RoleCard } from '../../components/roles/RoleCard';
import PaginatedList from '../../components/common/PaginatedList';
import usePagination from '../../hooks/usePagination';
import rolesMock from '../../data/roles.json';

/**
 * Muestra el listado paginado de roles.
 * @returns Panel de administración de roles.
 */
export default function AllRolesPage() {

    /** Estado del listado, registros de la página y acciones de navegación obtenidos mediante usePagination. */
    const pagination = usePagination<Role>(
        '/roles/',
        rolesMock as Role[]
    );

    return (
        <PaginatedList
            title="Listado de Roles"
            createLabel="+ Insertar rol"
            createPath="/roles/new"
            pagination={pagination}
        >
            {pagination.data.map(role => (
                <RoleCard
                    key={role.roleId}
                    role={role}
                    isMock={pagination.isMock}
                />
            ))}
        </PaginatedList>
    );
}
