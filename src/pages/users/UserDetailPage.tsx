import {
    Link,
    useNavigate,
    useParams,
    useSearchParams
} from 'react-router-dom';

import {
    useQuery,
    useMutation,
    useQueryClient
} from '@tanstack/react-query';

import type { User } from '../../types/User';

import usersMock from '../../data/users.json';

import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';

import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta todos los datos públicos de un usuario
 * y permite editar o eliminar registros reales.
 *
 * @returns Detalle del usuario seleccionado.
 */
export default function UserDetailPage() {

    const { id } = useParams<{ id: string }>();

    const [searchParams] = useSearchParams();

    const mockOnly = searchParams.get('mock') === '1';

    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const endpoint = `/users/${id}`;

    const {
        data: result,
        isLoading,
        isError,
        error,
        refetch,
        isFetching
    } = useQuery({

        queryKey: mockOnly
            ? ['users', id, 'mock']
            : ['users', id],

        queryFn: () => getEntity<User>(
            endpoint,
            usersMock as User[],
            entity => entity.userId === Number(id),
            mockOnly
        ),

        enabled: Boolean(id),

        retry: false
    });

    const user = result?.data;

    const isMock = result?.source === 'mock';

    const deleteMutation = useMutation<void, Error>({

        mutationFn: () => apiRequest<void>(
            endpoint,
            { method: 'DELETE' }
        ),

        onSuccess: () => {

            void queryClient.invalidateQueries({
                queryKey: ['users']
            });

            void queryClient.invalidateQueries({
                queryKey: ['profile']
            });

            navigate('/users');
        }
    });

    /**
     * Solicita confirmación antes de eliminar el usuario.
     */
    const handleDelete = (): void => {

        if (
            !isMock &&
            !isFetching &&
            !deleteMutation.isPending &&
            confirm('¿Seguro que quieres eliminar este usuario?')
        ) {
            deleteMutation.mutate();
        }
    };

    /**
     * Reintenta la conexión o vuelve al listado real.
     */
    const handleRetry = (): void => {

        if (mockOnly) {
            navigate('/users');
        } else {
            void refetch();
        }
    };

    if (isLoading) {
        return (
            <p className="status-loading">
                Cargando detalle...
            </p>
        );
    }

    if (isError || !user) {

        return (
            <section className="detail-page">

                <div className="status-error" role="alert">
                    {error?.message ?? 'Registro no encontrado'}
                </div>

                <Link to="/users" className="btn-back">
                    ← Volver
                </Link>

            </section>
        );
    }

    return (
        <section className="detail-page">

            {isMock && (
                <MockNotice
                    onRetry={handleRetry}
                    retryLabel={
                        mockOnly
                            ? 'Volver al listado y reintentar'
                            : undefined
                    }
                    isFetching={isFetching}
                />
            )}

            <h1>
                Detalle de Usuario #{user.userId}
            </h1>

            <ul className="detail-list">

                <li>
                    <strong>ID:</strong> {user.userId}
                </li>

                <li>
                    <strong>Nombre de usuario:</strong>{' '}
                    {user.username}
                </li>

                <li>
                    <strong>Rol ID:</strong> {user.rolesRoleId}
                </li>

                <li>
                    <strong>Email:</strong> {user.email}
                </li>

                <li>
                    <strong>Centro educativo:</strong>{' '}
                    {user.educationalCenter ?? 'Sin centro'}
                </li>

                <li>
                    <strong>Fecha de creación:</strong>{' '}
                    {user.createDate}
                </li>

                <li>
                    <strong>Expiración de la cuenta:</strong>{' '}
                    {user.accountExpirationDate ?? 'Sin fecha'}
                </li>

                <li>
                    <strong>Cuenta bloqueada:</strong>{' '}
                    {user.isLocked ? 'Sí' : 'No'}
                </li>

                <li>
                    <strong>Expiración de credenciales:</strong>{' '}
                    {user.credentialsExpirationDate ?? 'Sin fecha'}
                </li>

                <li>
                    <strong>Cuenta habilitada:</strong>{' '}
                    {user.isEnabled ? 'Sí' : 'No'}
                </li>

            </ul>

            {deleteMutation.isError && (

                <div className="status-error" role="alert">

                    Error al eliminar:
                    {' '}{deleteMutation.error.message}

                </div>
            )}

            <div className="detail-actions">

                <Link
                    to="/users"
                    className="btn-back"
                >
                    ← Volver
                </Link>

                {!isMock &&
                    !isFetching &&
                    !deleteMutation.isPending && (

                    <Link
                        to={`/users/edit/${user.userId}`}
                        className="btn-edit"
                    >
                        Editar
                    </Link>
                )}

                <button
                    type="button"
                    className="btn-delete"
                    disabled={
                        isMock ||
                        isFetching ||
                        deleteMutation.isPending
                    }
                    onClick={handleDelete}
                >
                    {deleteMutation.isPending
                        ? 'Eliminando...'
                        : 'Eliminar'}
                </button>

            </div>

        </section>
    );
}
