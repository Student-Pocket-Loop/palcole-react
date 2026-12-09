import { apiRequest } from './apiRequest';
import { mockFallback } from './mockFallback';
import type { DataResult } from './mockFallback';
import type { PageResponse } from '../types/PageResponse';

/**
 * Consulta una página de entidades reales o simuladas.
 *
 * @template T Tipo de entidad.
 * @param endpoint Ruta del listado.
 * @param mocks Datos locales de respaldo.
 * @param page Número de página solicitado.
 * @param size Número de registros por página.
 * @returns Página de registros y origen de los datos.
 */
export function getEntitiesPage<T>(
    endpoint: string,
    mocks: T[],
    page: number,
    size: number
): Promise<DataResult<PageResponse<T>>> {

    return mockFallback(
        async () => {
            const separator = endpoint.includes('?') ? '&' : '?';

            const result = await apiRequest<PageResponse<T>>(
                `${endpoint}${separator}page=${page}&size=${size}`
            );

            if (
                !result ||
                !Array.isArray(result.content) ||
                !Number.isInteger(result.totalPages) ||
                result.totalPages < 0 ||
                !Number.isInteger(result.totalElements) ||
                result.totalElements < 0
            ) {
                throw new Error(
                    'La API no ha devuelto una página válida'
                );
            }

            return result;
        },
        () => {
            const totalElements = mocks.length;
            const totalPages = Math.ceil(totalElements / size);
            const start = page * size;

            const content = mocks.slice(start, start + size);

            return {
                content,
                number: page,
                size,
                totalElements,
                totalPages,
                numberOfElements: content.length,
                first: page === 0,
                last: page >= totalPages - 1,
                empty: content.length === 0
            };
        }
    );
}

/**
 * Consulta la primera página de entidades.
 *
 * @template T Tipo de entidad.
 * @param endpoint Ruta del listado.
 * @param mocks Datos locales de respaldo.
 * @returns Registros y origen de los datos.
 */
export async function getEntities<T>(
    endpoint: string,
    mocks: T[]
): Promise<DataResult<T[]>> {

    const result = await getEntitiesPage(
        endpoint,
        mocks,
        0,
        20
    );

    return {
        data: result.data.content,
        source: result.source
    };
}

/**
 * Consulta un registro o recupera su equivalente mock
 * si falla la conexión.
 *
 * @template T Tipo de entidad.
 * @param endpoint Ruta del detalle.
 * @param mocks Datos locales de respaldo.
 * @param predicate Criterio para localizar el registro.
 * @param mockOnly Indica si procede de un listado simulado.
 * @returns Registro y origen de los datos.
 */
export async function getEntity<T>(
    endpoint: string,
    mocks: T[],
    predicate: (entity: T) => boolean,
    mockOnly = false
): Promise<DataResult<T>> {

    /**
     * Localiza el registro dentro de los datos simulados.
     *
     * @returns Registro mock encontrado.
     */
    const findMock = (): T => {
        const entity = mocks.find(predicate);

        if (!entity) {
            throw new Error(
                'Registro no encontrado en los datos mock'
            );
        }

        return entity;
    };

    if (mockOnly) {
        return {
            data: findMock(),
            source: 'mock'
        };
    }

    return mockFallback(
        () => apiRequest<T>(endpoint),
        findMock
    );
}

/**
 * Crea o actualiza una entidad real sin simular escrituras.
 *
 * @template T Tipo de respuesta.
 * @param endpoint Ruta de la API.
 * @param method Método HTTP de escritura.
 * @param body Datos compatibles con el DTO.
 * @returns Entidad guardada por el backend.
 */
export function saveEntity<T>(
    endpoint: string,
    method: 'POST' | 'PUT',
    body: object
): Promise<T> {

    return apiRequest<T>(endpoint, {
        method,
        body: JSON.stringify(body)
    });
}
