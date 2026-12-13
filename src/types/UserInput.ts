/** Datos necesarios para crear un usuario. */
export interface UserInput {

    /** Nombre del usuario. */
    username: string;

    /** Correo electrónico. */
    email: string;

    /** Contraseña del usuario. */
    password: string;

    /** Identificador del rol asignado. */
    rolesRoleId: number;

    /** Centro educativo opcional del usuario. */
    educationalCenter?: string;
}
