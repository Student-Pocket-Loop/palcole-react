/** Representa una cuenta de usuario de Palcole. */
export interface User {

    /** Identificador único del usuario. */
    userId: number;

    /** Identificador del rol asignado. */
    rolesRoleId: number;

    /** Nombre del usuario. */
    username: string;

    /** Correo electrónico. */
    email: string;

    /** Centro educativo del usuario. */
    educationalCenter: string | null;

    /** Fecha de creación de la cuenta. */
    createDate: string;

    /** Fecha de expiración de la cuenta. */
    accountExpirationDate: string | null;

    /** Indica si la cuenta está bloqueada. */
    isLocked: boolean;

    /** Fecha de expiración de las credenciales. */
    credentialsExpirationDate: string | null;

    /** Indica si la cuenta está habilitada. */
    isEnabled: boolean;
}
