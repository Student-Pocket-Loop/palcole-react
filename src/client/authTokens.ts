import type { AuthResponse } from '../types/Auth';

/** Clave del token de acceso en localStorage. */
const ACCESS_TOKEN_KEY = 'access_token';
/** Clave del token de renovación en localStorage. */
const REFRESH_TOKEN_KEY = 'refresh_token';
/** Clave de la fecha de caducidad del token (milisegundos). */
const EXPIRES_AT_KEY = 'access_token_expires_at';
/** Evento utilizado para informar al Context de una sesión inválida. */
export const SESSION_EXPIRED_EVENT = 'palcole:session-expired';

/**
 * Lee el token de acceso desde localStorage.
 * @returns Token de acceso guardado o null.
 */
export function getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
}

/**
 * Lee el token de renovación desde localStorage.
 * @returns Token de renovación guardado o null.
 */
export function getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
}

/**
 * Comprueba si es necesario renovar el acceso antes de enviar una petición.
 * @returns true si ha caducado o está a punto de caducar.
 */
export function accessTokenExpired(): boolean {
    /** Fecha de expiración del token de acceso almacenada en milisegundos. */
    const expiresAt = localStorage.getItem(EXPIRES_AT_KEY);
    return expiresAt !== null && Number(expiresAt) <= Date.now() + 5000;
}

/**
 * Guarda los tokens devueltos por la API, nunca las credenciales del formulario.
 * @param data Respuesta del backend.
 * @returns No devuelve ningún valor.
 * @throws Error si los tokens o la duración no son válidos.
 */
export function saveTokens(data: AuthResponse): void {
    if (
        !data ||
        typeof data.access_token !== 'string' || !data.access_token.trim() ||
        typeof data.refresh_token !== 'string' || !data.refresh_token.trim() ||
        !Number.isFinite(data.expires_in) || data.expires_in <= 0 ||
        !Number.isSafeInteger(Date.now() + data.expires_in * 1000)
    ) {
        throw new Error('El backend no ha devuelto tokens válidos.');
    }
    localStorage.setItem(ACCESS_TOKEN_KEY, data.access_token);
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refresh_token);
    localStorage.setItem(EXPIRES_AT_KEY, String(Date.now() + data.expires_in * 1000));
}

/**
 * Elimina los tokens y su fecha de expiración.
 * @returns No devuelve ningún valor.
 */
export function clearTokens(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(EXPIRES_AT_KEY);
}

/**
 * Elimina una sesión inválida y avisa al Context mediante un evento.
 * @returns No devuelve ningún valor.
 */
export function expireSession(): void {
    clearTokens();
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}
