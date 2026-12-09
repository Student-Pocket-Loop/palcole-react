import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { User } from '../../types/User';
import { UserCard } from '../../components/users/UserCard';
import MockNotice from '../../components/common/MockNotice';
import usersMock from '../../data/users.json';
import { getEntities } from '../../client/entityApi';

/**
 * Lista usuarios reales o simulados si falla la conexión.
 * @returns Listado de entidades.
 */
export default function AllUsersPage() {
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['users'],
        queryFn: () => getEntities<User>('/users/', usersMock as User[]),
        retry: false
    });

    const users = result?.data;
    const isMock = result?.source === 'mock';

    if (isLoading) return <p className="status-loading">Cargando usuarios...</p>;
    if (isError) return <div className="status-error" role="alert">Error: {error.message}</div>;

    return (
        <section className="list-page">
            {isMock && <MockNotice onRetry={() => void refetch()} isFetching={isFetching} />}

            <div className="list-header">
                <h1>Listado de Usuarios</h1>
                <Link to="/users/new" className="btn-create">+ Insertar usuario</Link>
            </div>

            {users?.length === 0 ? (
                <p className="empty-state">No hay registros disponibles.</p>
            ) : (
                <div className="cards-grid">
                    {users?.map((user) => (
                        <UserCard key={user.userId} user={user} isMock={isMock} />
                    ))}
                </div>
            )}
        </section>
    );
}
