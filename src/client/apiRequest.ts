import type { AuthResponse } from '../types/Auth';

import {
    accessTokenExpired,
    expireSession,
    getAccessToken,
    getRefreshToken,
    saveTokens
} from './authTokens';

import { MOCK_MODE } from './mockMode';
import { getHttpErrorMessage } from './responseValidation';

/** URL base del backend de Palcole. */
const API_URL = import.meta.env.VITE_PALCOLE_BACKEND;

/** Representa un error producido por la API. */
export class ApiError extends Error {

    /** Código HTTP; 0 indica error de conexión. */
    readonly status: number;

    /**
     * Construye un error de la API.
     *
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
 * Realiza una petición sin lógica de renovación.
 *
 * @template T Tipo de respuesta.
 * @param endpoint Ruta del recurso.
 * @param options Opciones de fetch.
 * @param token Token de acceso.
 * @returns Datos devueltos por el servidor.
 */
async function request<T>(
    endpoint: string,
    options: RequestInit,
    token: string | null
): Promise<T> {

    if (!API_URL) {
        throw new Error('URL del backend no configurada');
    }

    /** Cabeceras HTTP de la petición, incluida la autorización cuando corresponde. */
    const headers = new Headers(options.headers);

    headers.set('Accept', 'application/json');

    if (
        options.body &&
        !(options.body instanceof FormData)
    ) {
        headers.set('Content-Type', 'application/json');
    }

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    } else {
        headers.delete('Authorization');
    }

    /** Respuesta HTTP recibida del servidor. */
    let response: Response;

    try {

        response = await fetch(
            `${API_URL.replace(/\/+$/, '')}${endpoint}`,
            {
                ...options,
                headers
            }
        );

    } catch (error) {

        if (error instanceof TypeError) {
            throw new ApiError(
                'No se puede conectar con el backend',
                0
            );
        }

        throw error;
    }

    if (!response.ok) {

        // Algunos errores del servidor no incluyen un cuerpo JSON.
        /** Cuerpo del error HTTP, o null si el servidor no devuelve JSON válido. */
        const errorData: unknown = await response.json().catch(() => null);

        throw new ApiError(
            getHttpErrorMessage(errorData, response.status),
            response.status
        );
    }

    if (response.status === 204) {
        return undefined as T;
    }

    /** Cuerpo textual de la respuesta HTTP antes de interpretar el JSON. */
    const content = await response.text();

    // Se conserva la respuesta vacía para los endpoints que no devuelven datos.
    if (!content.trim()) return undefined as T;

    try {
        return JSON.parse(content) as T;
    } catch {
        // Un HTTP 2xx con JSON incorrecto no equivale a una caída del servidor.
        // No se activa el respaldo mock ni se reintenta una escritura.
        /** Método HTTP normalizado para distinguir consultas de escrituras. */
        const method = (options.method ?? 'GET').toUpperCase();
        throw new Error(method === 'GET'
            ? 'El backend ha devuelto una respuesta JSON no válida.'
            : 'Respuesta incorrecta del servidor. Comprueba los datos antes de repetir la operación.');
    }
}

/** Renovación compartida entre peticiones concurrentes. */
let refreshPromise: Promise<string> | null = null;

/** Token de renovación asociado a la petición en curso. */
let refreshingToken: string | null = null;

/**
 * Renueva el token de acceso una sola vez aunque existan
 * varias peticiones concurrentes.
 *
 * @returns Nuevo token de acceso.
 */
function refreshAccessToken(): Promise<string> {

    /** Token de renovación de la sesión actual. */
    const refreshToken = getRefreshToken();

    if (!refreshToken) {

        expireSession();

        return Promise.reject(
            new ApiError(
                'La sesión ha caducado. Inicia sesión de nuevo.',
                401
            )
        );
    }

    if (
        refreshPromise &&
        refreshingToken === refreshToken
    ) {
        return refreshPromise;
    }

    refreshingToken = refreshToken;

    /** Promesa compartida que realiza la renovación del token de acceso. */
    const pending = request<AuthResponse>(
        '/auth/refresh',
        {
            method: 'POST',
            body: JSON.stringify({ refreshToken })
        },
        null

    ).then(data => {

        if (getRefreshToken() !== refreshToken) {
            throw new ApiError(
                'La sesión ha cambiado.',
                401
            );
        }

        saveTokens(data);

        return data.access_token;

    }).catch(error => {

        if (
            getRefreshToken() === refreshToken &&
            error instanceof ApiError &&
            [400, 401, 403].includes(error.status)
        ) {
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
 * Envía peticiones al backend y gestiona la autenticación.
 *
 * En modo mock bloquea las peticiones reales y permite
 * recuperar los datos simulados mediante mockFallback.
 *
 * @template T Tipo de respuesta.
 * @param endpoint Ruta del recurso.
 * @param options Opciones de la petición.
 * @returns Datos reales del servidor.
 */
export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {

    // Modo de pruebas sin conexión al backend.
    if (MOCK_MODE) {

        /** Método HTTP normalizado para distinguir consultas de escrituras. */
        const method = (
            options.method ?? 'GET'
        ).toUpperCase();

        if (method === 'GET') {
            throw new ApiError(
                'Modo mock activado.',
                0
            );
        }

        throw new ApiError(
            'No se pueden realizar escrituras en modo mock.',
            403
        );
    }

    if (
        [
            '/auth/login',
            '/auth/register',
            '/auth/refresh'
        ].includes(endpoint)
    ) {
        return request<T>(
            endpoint,
            options,
            null
        );
    }

    /** Token de acceso que se utilizará en la petición autenticada. */
    let token = getAccessToken();

    /** Token de renovación original para detectar cambios de sesión durante una petición. */
    const sessionRefresh = getRefreshToken();

    if (token && accessTokenExpired()) {
        token = await refreshAccessToken();
    }

    try {

        return await request<T>(
            endpoint,
            options,
            token
        );

    } catch (error) {

        if (
            !(error instanceof ApiError) ||
            error.status !== 401 ||
            !token
        ) {
            throw error;
        }

        if (getRefreshToken() !== sessionRefresh) {
            throw error;
        }

        /** Token de acceso disponible tras el posible cambio de sesión. */
        const currentToken = getAccessToken();

        /** Token que se utilizará para reintentar una petición no autenticada. */
        const renewedToken =
            currentToken && currentToken !== token
                ? currentToken
                : await refreshAccessToken();

        try {

            return await request<T>(
                endpoint,
                options,
                renewedToken
            );

        } catch (retryError) {

            if (
                retryError instanceof ApiError &&
                retryError.status === 401 &&
                getAccessToken() === renewedToken
            ) {
                expireSession();
            }

            throw retryError;
        }
    }
}
