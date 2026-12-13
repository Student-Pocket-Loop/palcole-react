import { apiRequest } from './apiRequest';
import { mockFallback } from './mockFallback';
import type { DataResult } from './mockFallback';
import type { PageResponse } from '../types/PageResponse';
import { isRecord, validatePage } from './responseValidation';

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

    if (!Number.isSafeInteger(page) || page < 0 || !Number.isSafeInteger(size) || size < 1) {
        return Promise.reject(new Error('Los parámetros de paginación no son válidos.'));
    }

    return mockFallback(
        async () => {
            /** Separador que permite añadir la paginación conservando los parámetros existentes. */
            const separator = endpoint.includes('?') ? '&' : '?';

            /** Respuesta del servidor que se comprueba antes de procesar la escritura o consulta. */
            const result = await apiRequest<unknown>(
                `${endpoint}${separator}page=${page}&size=${size}`
            );

            return validatePage<T>(result);
        },
        () => {
            /** Número total de registros disponibles. */
            const totalElements = mocks.length;
            /** Número total de páginas disponibles. */
            const totalPages = Math.ceil(totalElements / size);
            /** Índice del primer registro de la página simulada. */
            const start = page * size;

            /** Registros simulados que pertenecen a la página solicitada. */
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

    /** Página de entidades recibida con su origen real o simulado. */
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
        /** Registro localizado o recibido del servidor. */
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
        async () => {
            /** Registro localizado o recibido del servidor. */
            const entity = await apiRequest<T>(endpoint);
            if (!isRecord(entity) || !predicate(entity)) {
                throw new Error('La API no ha devuelto el registro solicitado.');
            }
            return entity;
        },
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
export async function saveEntity<T>(
    endpoint: string,
    method: 'POST' | 'PUT',
    body: object
): Promise<T> {

    /** Respuesta del servidor que se comprueba antes de procesar la escritura o consulta. */
    const result = await apiRequest<T>(endpoint, {
        method,
        body: JSON.stringify(body)
    });

    // Los endpoints de creación y edición utilizados aquí devuelven la entidad.
    // No se procesa como éxito una respuesta vacía o con formato incorrecto.
    if (!isRecord(result) || Object.keys(result).length === 0) {
        throw new Error('El servidor no ha devuelto el registro guardado. Comprueba los datos antes de repetir la operación.');
    }

    return result;
}
