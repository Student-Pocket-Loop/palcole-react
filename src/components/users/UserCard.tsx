import type { User } from '../../types/User';
import GetEntity from '../common/GetEntity';

/** Propiedades de la tarjeta de usuario. */
interface UserCardProps {

    /** Usuario mostrado. */
    user: User;

    /** Indica si el usuario es simulado. */
    isMock?: boolean;
}

/**
 * Muestra un usuario mediante GetEntity.
 *
 * @param props Usuario y procedencia.
 * @returns Tarjeta de usuario.
 */
export function UserCard({
    user,
    isMock = false
}: UserCardProps) {

    return (
        <GetEntity
            title={user.username}
            badge={`#${user.userId}`}
            detailPath={`/users/${user.userId}`}
            editPath={`/users/edit/${user.userId}`}
            isMock={isMock}
        >

            <p>
                <strong>Email:</strong> {user.email}
            </p>

            <p>
                <strong>Centro:</strong>{' '}
                {user.educationalCenter ?? 'Sin centro'}
            </p>

            <p>
                <strong>Rol ID:</strong> {user.rolesRoleId}
            </p>

            <p>
                <strong>Estado:</strong>{' '}
                {user.isEnabled ? 'Activo' : 'Inactivo'}
                {' | '}
                {user.isLocked ? 'Bloqueado' : 'Desbloqueado'}
            </p>

        </GetEntity>
    );
}
