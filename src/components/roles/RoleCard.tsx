import type { Role } from '../../types/Role';
import GetEntity from '../common/GetEntity';

/** Propiedades de la tarjeta de rol. */
interface RoleCardProps {

    /** Rol mostrado. */
    role: Role;

    /** Indica si el rol es simulado. */
    isMock?: boolean;
}

/**
 * Muestra un rol mediante GetEntity.
 *
 * @param props Rol y procedencia.
 * @returns Tarjeta de rol.
 */
export function RoleCard({
    role,
    isMock = false
}: RoleCardProps) {

    return (
        <GetEntity
            title={role.name}
            badge={`#${role.roleId}`}
            detailPath={`/roles/${role.roleId}`}
            editPath={`/roles/edit/${role.roleId}`}
            isMock={isMock}
        />
    );
}
