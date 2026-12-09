/**
 * Representa una página de registros devuelta por Spring Data.
 *
 * @template T Tipo de entidad contenida en la página.
 */
export interface PageResponse<T> {

    /** Registros de la página actual. */
    content: T[];

    /** Número de la página actual, comenzando desde cero. */
    number: number;

    /** Número máximo de registros por página. */
    size: number;

    /** Número total de registros disponibles. */
    totalElements: number;

    /** Número total de páginas disponibles. */
    totalPages: number;

    /** Número de registros de la página actual. */
    numberOfElements: number;

    /** Indica si es la primera página. */
    first: boolean;

    /** Indica si es la última página. */
    last: boolean;

    /** Indica si la página no contiene registros. */
    empty: boolean;
}
