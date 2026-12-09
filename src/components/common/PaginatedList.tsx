import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type {
    UsePaginationResult
} from '../../hooks/usePagination';
import MockNotice from './MockNotice';
import PaginationControls from './PaginationControls';

/**
 * Propiedades de un listado paginado.
 *
 * @template T Tipo de entidad.
 */
interface PaginatedListProps<T> {

    /** Título del listado. */
    title: string;

    /** Texto del botón de creación. */
    createLabel: string;

    /** Ruta del formulario de creación. */
    createPath: string;

    /** Estado devuelto por el hook usePagination. */
    pagination: UsePaginationResult<T>;

    /** Tarjetas de las entidades de la página. */
    children: ReactNode;
}

/**
 * Presenta la estructura común de un listado paginado.
 *
 * @template T Tipo de entidad.
 * @param props Configuración y tarjetas del listado.
 * @returns Listado con estados y controles de paginación.
 */
export default function PaginatedList<T>({
    title,
    createLabel,
    createPath,
    pagination,
    children
}: PaginatedListProps<T>) {

    if (pagination.isPending) {
        return (
            <p className="status-loading">
                Cargando registros...
            </p>
        );
    }

    if (pagination.isError) {
        return (
            <section className="list-page">
                <div className="status-error" role="alert">
                    Error: {pagination.error?.message}
                </div>

                <button
                    type="button"
                    className="btn-back"
                    onClick={pagination.refetch}
                    disabled={pagination.isFetching}
                >
                    Reintentar
                </button>
            </section>
        );
    }

    return (
        <section className="list-page">

            {pagination.isMock && (
                <MockNotice
                    onRetry={pagination.refetch}
                    isFetching={pagination.isFetching}
                />
            )}

            <div className="list-header">
                <h1>{title}</h1>

                <Link
                    to={createPath}
                    className="btn-create"
                >
                    {createLabel}
                </Link>
            </div>

            {pagination.data.length === 0 ? (
                <p className="empty-state">
                    No hay registros disponibles.
                </p>
            ) : (
                <div className="cards-grid">
                    {children}
                </div>
            )}

            <PaginationControls pagination={pagination} />

        </section>
    );
}
