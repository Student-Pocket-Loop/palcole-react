import { apiRequest } from './apiRequest';
import { mockFallback } from './mockFallback';
import type { DataResult } from './mockFallback';

/** Página de entidades devuelta por Spring Data. */
export interface PageResponse<T> {
    /** Registros de la página actual. */
    content: T[];
}

/**
 * Consulta la primera página de la API o los datos mock si falla la conexión.
 * @template T Tipo de entidad.
 * @param endpoint Ruta del listado.
 * @param mocks Datos locales de respaldo.
 * @returns Registros y origen de los datos.
 */
export function getEntities<T>(endpoint: string, mocks: T[]): Promise<DataResult<T[]>> {
    return mockFallback(async () => {
        const separator = endpoint.includes('?') ? '&' : '?';
        const page = await apiRequest<PageResponse<T>>(`${endpoint}${separator}page=0&size=20`);
        if (!Array.isArray(page.content)) {
            throw new Error('La API no ha devuelto una página válida');
        }
        return page.content;
    }, () => mocks);
}

/**
 * Consulta un registro o recupera su equivalente mock si falla la conexión.
 * Cuando se abre un registro desde un listado mock, conserva su procedencia
 * para no confundirlo con un registro real que tenga el mismo identificador.
 * @template T Tipo de entidad.
 * @param endpoint Ruta del detalle.
 * @param mocks Datos locales de respaldo.
 * @param predicate Criterio para localizar el registro.
 * @param mockOnly Indica si el enlace procede de un listado de datos simulados.
 * @returns Registro y origen de los datos.
 */
export async function getEntity<T>(
    endpoint: string,
    mocks: T[],
    predicate: (entity: T) => boolean,
    mockOnly = false
): Promise<DataResult<T>> {
    const findMock = (): T => {
        const entity = mocks.find(predicate);
        if (!entity) {
            throw new Error('Registro no encontrado en los datos mock');
        }
        return entity;
    };

    if (mockOnly) {
        return { data: findMock(), source: 'mock' };
    }

    return mockFallback(() => apiRequest<T>(endpoint), findMock);
}

/**
 * Crea o actualiza una entidad real sin simular escrituras.
 * @template T Tipo de respuesta de la API.
 * @param endpoint Ruta de la API.
 * @param method Método HTTP de escritura.
 * @param body Datos del formulario compatibles con el DTO.
 * @returns Entidad guardada por el backend.
 */
export function saveEntity<T>(endpoint: string, method: 'POST' | 'PUT', body: object): Promise<T> {
    return apiRequest<T>(endpoint, { method, body: JSON.stringify(body) });
}
