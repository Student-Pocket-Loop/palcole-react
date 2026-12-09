import type { AuthResponse } from '../types/Auth';
import { accessTokenExpired, expireSession, getAccessToken, getRefreshToken, saveTokens } from './authTokens';

/** URL base del backend de Palcole. */
const API_URL = import.meta.env.VITE_PALCOLE_BACKEND;

/** Representa un error producido por la API. */
export class ApiError extends Error {
    /** Código HTTP; 0 indica error de conexión. */
    readonly status: number;

    /**
     * Construye un error de la API.
     * @param message Mensaje del error.
     * @param status Código HTTP.
     */
    constructor(message: string, status: number) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

/**
 * Realiza una petición sin lógica de renovación, para evitar bucles.
 * @template T Tipo de respuesta.
 * @param endpoint Ruta del recurso.
 * @param options Opciones de fetch.
 * @param token Token que debe añadirse, si existe.
 * @returns Datos devueltos por el servidor.
 */
async function request<T>(endpoint: string, options: RequestInit, token: string | null): Promise<T> {
    if (!API_URL) throw new Error('URL del backend no configurada');
    const headers = new Headers(options.headers);
    headers.set('Accept', 'application/json');
    if (options.body && !(options.body instanceof FormData)) {
        headers.set('Content-Type', 'application/json');
    }
    if (token) headers.set('Authorization', `Bearer ${token}`);
    else headers.delete('Authorization');

    let response: Response;
    try {
        response = await fetch(`${API_URL.replace(/\/+$/, '')}${endpoint}`, { ...options, headers });
    } catch (error) {
        if (error instanceof TypeError) throw new ApiError('No se puede conectar con el backend', 0);
        throw error;
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const validationErrors = errorData?.errors ? Object.values(errorData.errors).join(', ') : '';
        throw new ApiError(validationErrors || errorData?.detail || errorData?.message || `Error HTTP ${response.status}`, response.status);
    }
    if (response.status === 204) return undefined as T;
    const content = await response.text();
    // /auth/me puede devolver un cuerpo vacío cuando no existe principal.
    return (content ? JSON.parse(content) : undefined) as T;
}

/** Renovación compartida entre las peticiones de una misma sesión. */
let refreshPromise: Promise<string> | null = null;
/** Token de renovación al que pertenece la promesa en curso. */
let refreshingToken: string | null = null;

/**
 * Renueva el acceso una sola vez aunque existan consultas concurrentes.
 * No elimina la sesión por un fallo temporal de red o del servidor.
 * @returns Nuevo token de acceso.
 */
function refreshAccessToken(): Promise<string> {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
        expireSession();
        return Promise.reject(new ApiError('La sesión ha caducado. Inicia sesión de nuevo.', 401));
    }
    if (refreshPromise && refreshingToken === refreshToken) return refreshPromise;

    refreshingToken = refreshToken;
    const pending = request<AuthResponse>('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken })
    }, null).then(data => {
        // Una respuesta tardía no puede recuperar una sesión cerrada.
        if (getRefreshToken() !== refreshToken) throw new ApiError('La sesión ha cambiado.', 401);
        saveTokens(data);
        return data.access_token;
    }).catch(error => {
        if (getRefreshToken() === refreshToken && error instanceof ApiError && [400, 401, 403].includes(error.status)) {
            expireSession();
        }
        throw error;
    }).finally(() => {
        if (refreshPromise === pending) {
            refreshPromise = null;
            refreshingToken = null;
        }
    });
    refreshPromise = pending;
    return pending;
}

/**
 * Envía peticiones a la API, añade el JWT y renueva el acceso si caduca.
 * El login, registro y refresco nunca se reintentan automáticamente.
 * @template T Tipo de respuesta.
 * @param endpoint Ruta del recurso, comenzando por /.
 * @param options Opciones de la petición.
 * @returns Datos reales del servidor.
 */
export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    if (['/auth/login', '/auth/register', '/auth/refresh'].includes(endpoint)) {
        return request<T>(endpoint, options, null);
    }

    let token = getAccessToken();
    const sessionRefresh = getRefreshToken();
    if (token && accessTokenExpired()) token = await refreshAccessToken();

    try {
        return await request<T>(endpoint, options, token);
    } catch (error) {
        // Un 403 puede significar falta de permisos; no debe ocultarse ni renovarse.
        if (!(error instanceof ApiError) || error.status !== 401 || !token) throw error;
        if (getRefreshToken() !== sessionRefresh) throw error;
        const currentToken = getAccessToken();
        // Si otra petición ya renovó el token, usamos el nuevo.
        const renewedToken = currentToken && currentToken !== token ? currentToken : await refreshAccessToken();
        try {
            return await request<T>(endpoint, options, renewedToken);
        } catch (retryError) {
            if (retryError instanceof ApiError && retryError.status === 401 && getAccessToken() === renewedToken) {
                expireSession();
            }
            throw retryError;
        }
    }
}
