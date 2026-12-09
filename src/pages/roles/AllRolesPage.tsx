import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { Role } from '../../types/Role';
import { RoleCard } from '../../components/roles/RoleCard';
import MockNotice from '../../components/common/MockNotice';
import rolesMock from '../../data/roles.json';
import { getEntities } from '../../client/entityApi';

/**
 * Lista roles reales o simulados si falla la conexión.
 * @returns Listado de entidades.
 */
export default function AllRolesPage() {
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['roles'],
        queryFn: () => getEntities<Role>('/roles/', rolesMock as Role[]),
        retry: false
    });

    const roles = result?.data;
    const isMock = result?.source === 'mock';

    if (isLoading) return <p className="status-loading">Cargando roles...</p>;
    if (isError) return <div className="status-error" role="alert">Error: {error.message}</div>;

    return (
        <section className="list-page">
            {isMock && <MockNotice onRetry={() => void refetch()} isFetching={isFetching} />}

            <div className="list-header">
                <h1>Listado de Roles</h1>
                <Link to="/roles/new" className="btn-create">+ Insertar rol</Link>
            </div>

            {roles?.length === 0 ? (
                <p className="empty-state">No hay registros disponibles.</p>
            ) : (
                <div className="cards-grid">
                    {roles?.map((role) => (
                        <RoleCard key={role.roleId} role={role} isMock={isMock} />
                    ))}
                </div>
            )}
        </section>
    );
}
