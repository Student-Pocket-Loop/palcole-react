/** Credenciales exigidas por LoginRequestDto. */
export interface LoginInput {
    /** Nombre de usuario registrado. */
    username: string;
    /** Contraseña de la cuenta. */
    password: string;
}

/** Datos exigidos por RegisterRequestDto. */
export interface RegisterInput extends LoginInput {
    /** Correo electrónico de la cuenta. */
    email: string;
}

/** Respuesta de login y renovación del token de Spring. */
export interface AuthResponse {
    /** Esquema de autorización. */
    token_type: string;
    /** Token JWT de acceso. */
    access_token: string;
    /** Duración del acceso en segundos. */
    expires_in: number;
    /** Token de renovación. */
    refresh_token: string;
    /** Alcance del token, si está definido. */
    scope: string | null;
}

/** Perfil público devuelto por /auth/me (distinto de UserDTO del CRUD). */
export interface AuthUser {
    /** Identificador del usuario. */
    userId: number;
    /** Nombre de usuario. */
    username: string;
    /** Correo electrónico. */
    email: string;
    /** Fecha de creación. */
    createDate: string;
    /** Fecha de expiración de la cuenta. */
    accountExpirationDate: string | null;
    /** Estado de bloqueo. */
    isLocked: boolean;
    /** Fecha de expiración de las credenciales. */
    credentialsExpirationDate: string | null;
    /** Estado de activación. */
    isEnabled: boolean;
    /** Nombre del rol, obtenido de la relación userRol.name. */
    userRolName: string;
}
