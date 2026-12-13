/** Datos modificables de una cuenta por un administrador. */
export interface UserUpdateInput {

    /** Nombre del usuario. */
    username: string;

    /** Correo electrónico. */
    email: string;

    /** Identificador del rol asignado. */
    rolesRoleId: number;

    /** Centro educativo obligatorio del usuario. */
    educationalCenter: string;

    /** Indica si la cuenta está habilitada. */
    isEnabled: boolean;

    /** Indica si la cuenta está bloqueada. */
    isLocked: boolean;

    /** Nueva contraseña, si se desea modificar. */
    password?: string;
}
