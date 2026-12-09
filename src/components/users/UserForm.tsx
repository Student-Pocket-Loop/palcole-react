import { useState } from 'react';
import type { FormEvent } from 'react';
import {
    useQuery,
    useMutation,
    useQueryClient
} from '@tanstack/react-query';

import type { User } from '../../types/User';
import type { UserInput } from '../../types/UserInput';
import type { UserUpdateInput } from '../../types/UserUpdateInput';

import { saveEntity } from '../../client/entityApi';
import { getAvailableRoles } from '../../client/roleApi';
import { MOCK_MODE } from '../../client/mockMode';

/** Propiedades del formulario de usuario. */
interface UserFormProps {

    /** Usuario existente cuando se está editando. */
    user?: User;
}

/**
 * Permite crear o editar un usuario real.
 *
 * @param props Usuario existente, si se está editando.
 * @returns Formulario y estado de la operación.
 */
export default function UserForm({
    user
}: UserFormProps) {

    const queryClient = useQueryClient();

    const [validationError, setValidationError] = useState('');

    const isEditing = user !== undefined;

    const rolesQuery = useQuery({

        queryKey: ['roles', 'options'],

        queryFn: getAvailableRoles,

        enabled: !MOCK_MODE,

        retry: false
    });

    const mutation = useMutation<
        User,
        Error,
        UserInput | UserUpdateInput
    >({

        mutationFn: input => {

            if (user) {
                return saveEntity<User>(
                    `/users/${user.userId}/admin`,
                    'PUT',
                    input
                );
            }

            return saveEntity<User>(
                '/users/',
                'POST',
                input
            );
        },

        onSuccess: () => {

            void queryClient.invalidateQueries({
                queryKey: ['users']
            });

            if (isEditing) {
                void queryClient.invalidateQueries({
                    queryKey: ['profile']
                });
            }
        }
    });

    const roles = rolesQuery.data ?? [];

    const defaultRoleId = user?.rolesRoleId ??
        roles.find(role => role.name === 'USER')?.roleId ??
        '';

    /**
     * Valida los datos y solicita la creación
     * o actualización del usuario.
     *
     * @param event Evento de envío del formulario.
     */
    const handleSubmit = (
        event: FormEvent<HTMLFormElement>
    ): void => {

        event.preventDefault();

        if (
            MOCK_MODE ||
            mutation.isPending ||
            rolesQuery.isFetching
        ) {
            return;
        }

        setValidationError('');

        const formData = new FormData(event.currentTarget);

        const username = String(
            formData.get('username') ?? ''
        ).trim();

        const email = String(
            formData.get('email') ?? ''
        ).trim();

        const password = String(
            formData.get('password') ?? ''
        );

        const rolesRoleId = Number(
            formData.get('rolesRoleId')
        );

        if (!username || !email) {

            setValidationError(
                'El usuario y el correo son obligatorios.'
            );

            return;
        }

        if (
            !Number.isInteger(rolesRoleId) ||
            !roles.some(role => role.roleId === rolesRoleId)
        ) {

            setValidationError(
                'Selecciona un rol válido.'
            );

            return;
        }

        if (!isEditing && !password.trim()) {

            setValidationError(
                'La contraseña es obligatoria.'
            );

            return;
        }

        if (password && !password.trim()) {

            setValidationError(
                'La contraseña no puede contener solo espacios.'
            );

            return;
        }

        if (isEditing) {

            const updatedUser: UserUpdateInput = {

                username,

                email,

                rolesRoleId,

                educationalCenter: String(
                    formData.get('educationalCenter') ?? ''
                ).trim() || null,

                isEnabled:
                    formData.get('isEnabled') === 'on',

                isLocked:
                    formData.get('isLocked') === 'on',

                ...(password ? { password } : {})
            };

            mutation.mutate(updatedUser);

        } else {

            const newUser: UserInput = {
                username,
                email,
                password,
                rolesRoleId
            };

            mutation.mutate(newUser);
        }
    };

    if (MOCK_MODE) {
        return (
            <div className="mock-notice" role="status">
                La creación y edición de usuarios está
                deshabilitada en modo mock.
            </div>
        );
    }

    if (rolesQuery.isPending) {
        return (
            <p className="status-loading">
                Cargando roles disponibles...
            </p>
        );
    }

    if (rolesQuery.isError) {
        return (
            <>
                <div className="status-error" role="alert">
                    Error al cargar los roles:
                    {' '}{rolesQuery.error.message}
                </div>

                <button
                    type="button"
                    className="btn-back"
                    onClick={() => void rolesQuery.refetch()}
                    disabled={rolesQuery.isFetching}
                >
                    Reintentar
                </button>
            </>
        );
    }

    if (roles.length === 0) {
        return (
            <p className="status-error" role="alert">
                No hay roles disponibles.
                Crea primero un rol.
            </p>
        );
    }

    if (mutation.isSuccess) {

        if (
            mutation.data.rolesRoleId !==
            mutation.variables?.rolesRoleId
        ) {
            return (
                <div className="status-error" role="alert">
                    El servidor ha guardado el usuario,
                    pero no ha devuelto el rol solicitado.
                    Comprueba los datos antes de repetir
                    la operación.
                </div>
            );
        }

        return (
            <div className="status-success" role="status">

                {isEditing
                    ? 'Usuario actualizado correctamente.'
                    : 'Usuario insertado correctamente.'}

            </div>
        );
    }

    return (
        <>

            {validationError && (
                <div className="status-error" role="alert">
                    {validationError}
                </div>
            )}

            {mutation.isError && (
                <div className="status-error" role="alert">
                    {mutation.error.message}
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="entity-form"
            >

                <label htmlFor="username">
                    Nombre de usuario:
                </label>

                <input
                    type="text"
                    id="username"
                    name="username"
                    defaultValue={user?.username}
                    maxLength={100}
                    autoComplete="username"
                    required
                />

                <label htmlFor="email">
                    Email:
                </label>

                <input
                    type="email"
                    id="email"
                    name="email"
                    defaultValue={user?.email}
                    maxLength={150}
                    autoComplete="email"
                    required
                />

                <label htmlFor="rolesRoleId">
                    Rol:
                </label>

                <select
                    id="rolesRoleId"
                    name="rolesRoleId"
                    defaultValue={defaultRoleId}
                    required
                >

                    <option value="" disabled>
                        Selecciona un rol
                    </option>

                    {roles.map(role => (
                        <option
                            key={role.roleId}
                            value={role.roleId}
                        >
                            {role.name}
                        </option>
                    ))}

                </select>

                {isEditing && (

                    <>

                        <label htmlFor="educationalCenter">
                            Centro educativo:
                        </label>

                        <input
                            type="text"
                            id="educationalCenter"
                            name="educationalCenter"
                            defaultValue={
                                user?.educationalCenter ?? ''
                            }
                        />

                        <label htmlFor="isEnabled">

                            <input
                                type="checkbox"
                                id="isEnabled"
                                name="isEnabled"
                                defaultChecked={user?.isEnabled}
                            />

                            {' '}Cuenta habilitada

                        </label>

                        <label htmlFor="isLocked">

                            <input
                                type="checkbox"
                                id="isLocked"
                                name="isLocked"
                                defaultChecked={user?.isLocked}
                            />

                            {' '}Cuenta bloqueada

                        </label>

                    </>
                )}

                <label htmlFor="password">

                    {isEditing
                        ? 'Nueva contraseña (opcional):'
                        : 'Contraseña:'}

                </label>

                <input
                    type="password"
                    id="password"
                    name="password"
                    maxLength={255}
                    autoComplete="new-password"
                    required={!isEditing}
                />

                {isEditing && (
                    <small>
                        Déjala vacía para conservar
                        la contraseña actual.
                    </small>
                )}

                <button
                    type="submit"
                    className="btn-submit"
                    disabled={
                        mutation.isPending ||
                        rolesQuery.isFetching
                    }
                >

                    {mutation.isPending
                        ? 'Guardando...'
                        : isEditing
                            ? 'Guardar cambios'
                            : 'Insertar usuario'}

                </button>

            </form>

        </>
    );
}
