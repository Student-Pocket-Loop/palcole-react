import type { PageResponse } from '../types/PageResponse';

/**
 * Comprueba que una respuesta contiene un objeto JSON, no un array ni null.
 * @param value Valor recibido del servidor.
 * @returns true si es un objeto con propiedades consultables.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Comprueba un entero no negativo que se puede representar con precisión.
 * @param value Valor recibido del servidor.
 * @returns true si es un entero seguro mayor o igual que cero.
 */
function isNonNegativeInteger(value: unknown): value is number {
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

/**
 * Valida la estructura común de Page de Spring Data antes de utilizarla.
 * No sustituye a la validación de los atributos específicos de cada entidad.
 * @template T Tipo de registro esperado.
 * @param value Respuesta sin validar de la API.
 * @returns Página con estructura válida.
 * @throws Error si la estructura o los contadores no son válidos.
 */
export function validatePage<T>(value: unknown): PageResponse<T> {
    if (!isRecord(value)) {
        throw new Error('La API no ha devuelto una página válida.');
    }

    /** Campos de la página recibida que se validan antes de devolverla. */
    const { content, number, size, totalElements, totalPages, numberOfElements, first, last, empty } = value;

    if (
        !Array.isArray(content) ||
        !content.every(isRecord) ||
        !isNonNegativeInteger(number) ||
        !isNonNegativeInteger(size) || size === 0 ||
        !isNonNegativeInteger(totalElements) ||
        !isNonNegativeInteger(totalPages) ||
        !isNonNegativeInteger(numberOfElements) ||
        numberOfElements !== content.length ||
        content.length > size ||
        content.length > totalElements ||
        typeof first !== 'boolean' ||
        typeof last !== 'boolean' ||
        typeof empty !== 'boolean' ||
        empty !== (content.length === 0)
    ) {
        throw new Error('La API no ha devuelto una página válida.');
    }

    return {
        content: content as T[], number, size, totalElements, totalPages,
        numberOfElements, first, last, empty
    };
}

/**
 * Obtiene un mensaje de error legible sin asumir que el cuerpo HTTP es válido.
 * Conserva los errores de campos, detail y message enviados por el backend.
 * @param value Cuerpo JSON del error, si existe.
 * @param status Código HTTP de la respuesta.
 * @returns Mensaje que se puede mostrar al usuario.
 */
export function getHttpErrorMessage(value: unknown, status: number): string {
    if (isRecord(value)) {
        /** Errores de validación devueltos en el cuerpo de la respuesta. */
        const errors = value.errors;
        /** Mensajes extraídos de la respuesta o lista de mensajes recuperada de la conversación. */
        const messages = (Array.isArray(errors) ? errors : isRecord(errors) ? Object.values(errors) : [])
            .flatMap(error => Array.isArray(error) ? error : [error])
            .filter((error): error is string => typeof error === 'string' && error.trim().length > 0);

        if (messages.length > 0) return messages.join(', ');
        if (typeof value.detail === 'string' && value.detail.trim()) return value.detail;
        if (typeof value.message === 'string' && value.message.trim()) return value.message;
    }

    switch (status) {
        case 400: return 'Los datos enviados no son válidos (HTTP 400).';
        case 401: return 'No se ha podido autenticar la petición (HTTP 401).';
        case 403: return 'No tienes permisos para realizar esta operación (HTTP 403).';
        case 404: return 'No se ha encontrado el registro solicitado (HTTP 404).';
        case 409: return 'La operación entra en conflicto con los datos actuales (HTTP 409).';
        case 429: return 'Demasiadas peticiones. Espera antes de volver a intentarlo (HTTP 429).';
        default: return `Error HTTP ${status}.`;
    }
}
