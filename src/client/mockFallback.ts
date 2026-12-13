
import { ApiError } from './apiRequest';

/**
 * Resultado de una consulta de datos.
 *
 * @template T Tipo de datos recuperados.
 */
export interface DataResult<T> {

    /** Datos obtenidos. */
    data: T;

    /** Origen de los datos. */
    source: 'api' | 'mock';
}

/**
 * Intenta obtener datos del backend y utiliza
 * datos simulados si el servidor no está disponible.
 *
 * @template T Tipo de datos.
 * @param request Función que realiza la petición real.
 * @param fallback Función que recupera los datos mock.
 * @returns Datos obtenidos y su origen.
 */
export async function mockFallback<T>(
    request: () => Promise<T>,
    fallback: () => T
): Promise<DataResult<T>> {

    try {
        /** Datos obtenidos de la petición real antes de identificar su procedencia. */
        const data = await request();

        return {
            data,
            source: 'api'
        };

    } catch (error) {

        if (
            error instanceof ApiError &&
            (error.status === 0 || error.status >= 500)
        ) {
            console.warn(
                'Backend no disponible. Cargando datos mock.'
            );

            return {
                data: fallback(),
                source: 'mock'
            };
        }

        throw error;
    }
}
