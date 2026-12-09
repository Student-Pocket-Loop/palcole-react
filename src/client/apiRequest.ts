
/** URL base del backend de Palcole. */
const API_URL = import.meta.env.VITE_PALCOLE_BACKEND;

/**
 * Representa un error producido por la API.
 */
export class ApiError extends Error {

    /** Código de estado HTTP. */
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
 * Realiza una petición HTTP al backend.
 *
 * @template T Tipo de respuesta esperado.
 * @param endpoint Ruta del recurso.
 * @param options Configuración de la petición.
 * @returns Datos devueltos por el backend.
 */
export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {

    if (!API_URL) {
        throw new Error('URL del backend no configurada');
    }

    const headers = new Headers(options.headers);

    headers.set('Accept', 'application/json');

    if (options.body && !(options.body instanceof FormData)) {
        headers.set('Content-Type', 'application/json');
    }

    const token = localStorage.getItem('access_token');

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    let response: Response;

    try {
        response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers
        });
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
        const errorData = await response.json().catch(() => null);

        const validationErrors = errorData?.errors
            ? Object.values(errorData.errors).join(', ')
            : '';

        throw new ApiError(
            validationErrors ||
            errorData?.detail ||
            errorData?.message ||
            `Error HTTP ${response.status}`,
            response.status
        );
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return await response.json() as T;
}
