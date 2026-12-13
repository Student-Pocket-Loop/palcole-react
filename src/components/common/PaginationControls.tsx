import type {
    UsePaginationResult
} from '../../hooks/usePagination';

/** Propiedades de los controles de paginación. */
interface PaginationControlsProps {

    /** Estado y acciones proporcionados por usePagination. */
    pagination: UsePaginationResult<unknown>;
}

/**
 * Muestra los controles para navegar entre páginas.
 *
 * @param props Estado de la paginación.
 * @returns Controles de navegación y resumen de registros.
 */
export default function PaginationControls({
    pagination
}: PaginationControlsProps) {

    /** Página actual, totales y acciones de navegación expuestas por usePagination. */
    const {
        page,
        totalPages,
        totalElements,
        hasPreviousPage,
        hasNextPage,
        isFetching,
        isPending,
        isError,
        handlePreviousPageChange,
        handleNextPageChange
    } = pagination;

    if (isPending || isError) {
        return null;
    }

    return (
        <nav
            className="pagination"
            aria-label="Paginación de registros"
        >
            <button
                type="button"
                className="pagination-button"
                onClick={handlePreviousPageChange}
                disabled={!hasPreviousPage || isFetching}
            >
                ← Anterior
            </button>

            <div className="pagination-info" aria-live="polite">
                <strong>
                    Página {totalPages === 0 ? 0 : page + 1}
                    {' '}de {totalPages}
                </strong>

                <span>
                    {totalElements}{' '}
                    {totalElements === 1 ? 'registro' : 'registros'}
                </span>
            </div>

            <button
                type="button"
                className="pagination-button"
                onClick={handleNextPageChange}
                disabled={!hasNextPage || isFetching}
            >
                Siguiente →
            </button>
        </nav>
    );
}
