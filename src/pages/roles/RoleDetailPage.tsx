import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Role } from '../../types/Role';
import rolesMock from '../../data/roles.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta el detalle de rol y permite eliminar registros reales.
 * @returns Detalle de la entidad seleccionada.
 */
export default function RoleDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const endpoint = `/roles/${id}`;

    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['roles', id, 'mock'] : ['roles', id],
        queryFn: () => getEntity<Role>(
            endpoint,
            rolesMock as Role[],
            (entity) => entity.roleId === Number(id),
            mockOnly
        ),
        enabled: Boolean(id),
        retry: false
    });

    const role = result?.data;
    const isMock = result?.source === 'mock';

    const deleteMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['roles'] });
            navigate('/roles');
        }
    });

    if (isLoading) return <p className="status-loading">Cargando detalle...</p>;
    if (isError || !role) {
        return (
            <section className="detail-page">
                <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
                <Link to="/roles" className="btn-back">← Volver</Link>
            </section>
        );
    }

    return (
        <section className="detail-page">
            {isMock && (
                <MockNotice
                    onRetry={() => {
                        if (mockOnly) navigate('/roles');
                        else void refetch();
                    }}
                    retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined}
                    isFetching={isFetching}
                />
            )}

            <h1>Detalle de Rol #{role.roleId}</h1>
            <ul className="detail-list">
                <li><strong>ID:</strong> {role.roleId}</li>
                <li><strong>Nombre:</strong> {role.name}</li>
            </ul>

            {deleteMutation.isError && (
                <div className="status-error" role="alert">Error al eliminar: {deleteMutation.error.message}</div>
            )}

            <div className="detail-actions">
                <Link to="/roles" className="btn-back">← Volver</Link>
                {!isMock && !isFetching && (
                    <Link to={`/roles/edit/${role.roleId}`} className="btn-edit">Editar</Link>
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
