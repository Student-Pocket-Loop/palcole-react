import { apiRequest, ApiError } from './apiRequest';
import { expireSession, getAccessToken } from './authTokens';
import type { AuthResponse, AuthUser, LoginInput, RegisterInput } from '../types/Auth';

/**
 * Solicita los tokens al backend mediante las credenciales.
 * @param input Nombre de usuario y contraseña.
 * @returns Tokens generados por Spring.
 */
export function loginRequest(input: LoginInput): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(input) });
}

/**
 * Registra una cuenta con el rol USER que asigna Spring.
 * @param input Usuario, correo y contraseña.
 * @returns Perfil del usuario registrado.
 */
export function registerRequest(input: RegisterInput): Promise<AuthUser> {
    return apiRequest<AuthUser>('/auth/register', { method: 'POST', body: JSON.stringify(input) });
}

/**
 * Recupera el perfil autenticado; no usa datos mock.
 * @returns Usuario y rol comprobados por el servidor.
 */
export async function getMyProfile(): Promise<AuthUser> {
    /** Perfil devuelto por la API para comprobar la identidad de la sesión. */
    const profile = await apiRequest<AuthUser>('/auth/me');
    if (!profile || !Number.isInteger(profile.userId) || !profile.username || !profile.userRolName) {
        if (getAccessToken()) expireSession();
        throw new ApiError('No se ha podido validar la sesión. Inicia sesión de nuevo.', 401);
    }
    return profile;
}
