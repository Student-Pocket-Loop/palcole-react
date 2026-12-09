/**
 * Representa una página de registros devuelta por Spring.
 *
 * @template T Tipo de entidad contenida en la página.
 */
export interface PageResponse<T> {

    /** Registros de la página actual. */
    content: T[];
}
