import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import type { User } from '../../types/User';

import UserForm from '../../components/users/UserForm';
import { apiRequest } from '../../client/apiRequest';
import { MOCK_MODE } from '../../client/mockMode';

/**
 * Recupera un usuario real y permite modificar sus datos.
 *
 * @returns Página de edición del usuario.
 */
export default function UpdateUserPage() {

    /** Parámetros de ruta que identifican el registro solicitado. */
    const { id } = useParams<{ id: string }>();

    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();

    /** Indica si el registro o consulta pertenece al modo simulado de solo lectura. */
    const isMock = MOCK_MODE ||
        searchParams.get('mock') === '1';

    /** Consulta del usuario real que proporciona los valores iniciales del formulario de edición. */
    const userQuery = useQuery({

        queryKey: ['users', id, 'edit'],

        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => apiRequest<User>(`/users/${id}`),

        enabled: Boolean(id) && !isMock,

        retry: false
    });

    if (isMock) {
        return (
            <section className="form-page">

                <h1>Editar usuario</h1>

                <div className="mock-notice">
                    No se pueden editar usuarios simulados.
                </div>

                <Link
                    to="/users"
                    className="form-back-link"
                >
                    ← Volver al listado
                </Link>

            </section>
        );
    }

    if (userQuery.isPending) {
        return (
            <p className="status-loading">
                Cargando usuario...
            </p>
        );
    }

    if (userQuery.isError || !userQuery.data) {
        return (
            <section className="form-page">

                <div className="status-error" role="alert">
                    {userQuery.error?.message ??
                        'Usuario no encontrado.'}
                </div>

                <Link
                    to="/users"
                    className="form-back-link"
                >
                    ← Volver al listado
                </Link>

            </section>
        );
    }

    return (
        <section className="form-page">

            <h1>
                Editar usuario #{userQuery.data.userId}
            </h1>

            <UserForm
                key={userQuery.data.userId}
                user={userQuery.data}
            />

            <Link
                to={`/users/${id}`}
                className="form-back-link"
            >
                ← Volver al detalle
            </Link>

        </section>
    );
}
