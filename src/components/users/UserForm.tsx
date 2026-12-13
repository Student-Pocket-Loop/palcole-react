import { useQuery } from '@tanstack/react-query';

import type { User } from '../../types/User';
import type { UserInput } from '../../types/UserInput';
import type { UserUpdateInput } from '../../types/UserUpdateInput';

import { saveEntity } from '../../client/entityApi';
import { getAvailableRoles } from '../../client/roleApi';
import { MOCK_MODE } from '../../client/mockMode';

import CrearEntidad from '../common/CrearEntidad';

/** Propiedades del formulario de usuario. */
interface UserFormProps {

    /** Usuario existente cuando se está editando. */
    user?: User;
}

/**
 * Crea o edita un usuario real mediante el formulario común.
 *
 * Utiliza los DTO de administración del backend y permite
 * seleccionar el rol y el centro educativo del usuario.
 *
 * @param props Usuario existente, si se está editando.
 * @returns Formulario y estado de la operación.
 */
export default function UserForm({ user }: UserFormProps) {

    /** Distingue la creación de la edición. */
    const isEditing = user !== undefined;

    /** Consulta exclusivamente los roles reales. */
    const rolesQuery = useQuery({

        queryKey: ['roles', 'options'],

        queryFn: getAvailableRoles,

        enabled: !MOCK_MODE,

        retry: false
    });

    /** Roles devueltos por la API. */
    const roles = rolesQuery.data ?? [];

    /** Rol actual o rol USER por defecto. */
    const defaultRoleId = user?.rolesRoleId ??
        roles.find(role => role.name === 'USER')?.roleId ?? '';

    /**
     * Valida los campos y prepara el DTO correspondiente.
     *
     * @param formData Datos del formulario.
     * @returns Datos compatibles con la API.
     * @throws Error si los valores no son válidos.
     */
    const readInput = (
        formData: FormData
    ): UserInput | UserUpdateInput => {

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

        const educationalCenter = String(
            formData.get('educationalCenter') ?? ''
        ).trim();

        if (!username || !email) {
            throw new Error(
                'El usuario y el correo son obligatorios.'
            );
        }

        if (
            !Number.isSafeInteger(rolesRoleId) ||
            rolesRoleId <= 0 ||
            !roles.some(role => role.roleId === rolesRoleId)
        ) {
            throw new Error(
                'Selecciona un rol válido.'
            );
        }

        if (!isEditing && !password.trim()) {
            throw new Error(
                'La contraseña es obligatoria.'
            );
        }

        if (password && !password.trim()) {
            throw new Error(
                'La contraseña no puede contener solo espacios.'
            );
        }

        if (educationalCenter.length > 150) {
            throw new Error(
                'El centro educativo no puede superar los 150 caracteres.'
            );
        }

        if (isEditing) {

            if (!educationalCenter) {
                throw new Error(
                    'El centro educativo es obligatorio al editar un usuario.'
                );
            }

            return {
                username,
                email,
                rolesRoleId,
                educationalCenter,
                isEnabled: formData.get('isEnabled') === 'on',
                isLocked: formData.get('isLocked') === 'on',
                ...(password ? { password } : {})
            };
        }

        return {
            username,
            email,
            password,
            rolesRoleId,
            ...(educationalCenter
                ? { educationalCenter }
                : {})
        };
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
                No hay roles disponibles. Crea primero un rol.
            </p>
        );
    }

    return (
        <CrearEntidad<UserInput | UserUpdateInput, User>

            readInput={readInput}

            save={input => user
                ? saveEntity<User>(
                    `/users/${user.userId}/admin`,
                    'PUT',
                    input
                )
                : saveEntity<User>(
                    '/users/',
                    'POST',
                    input
                )
            }

            queryKeys={isEditing
                ? [['users'], ['profile']]
                : [['users']]
            }

            submitLabel={isEditing
                ? 'Guardar cambios'
                : 'Insertar usuario'
            }

            pendingLabel="Guardando..."

            disabled={rolesQuery.isFetching}

            resultWarning={(result, input) =>
                result?.rolesRoleId !== input.rolesRoleId
                    ? 'El servidor no ha devuelto el rol solicitado. Comprueba los datos antes de repetir la operación.'
                    : null
            }

            successMessage={() => isEditing
                ? 'Usuario actualizado correctamente.'
                : 'Usuario insertado correctamente.'
            }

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

            <label htmlFor="educationalCenter">
                Centro educativo{isEditing ? ':' : ' (opcional):'}
            </label>

            <input
                type="text"
                id="educationalCenter"
                name="educationalCenter"
                defaultValue={user?.educationalCenter ?? ''}
                maxLength={150}
                required={isEditing}
            />

            {!isEditing && (
                <small>
                    Si lo dejas vacío, se utilizará el
                    centro educativo predeterminado del servidor.
                </small>
            )}

            {isEditing && (
                <>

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
                    Déjala vacía para conservar la contraseña actual.
                </small>
            )}

        </CrearEntidad>
    );
}
