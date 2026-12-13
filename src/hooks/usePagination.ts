import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getEntitiesPage } from '../client/entityApi';

/**
 * Resultado del custom hook de paginación.
 *
 * @template T Tipo de entidad.
 */
export interface UsePaginationResult<T> {

    /** Registros de la página actual. */
    data: T[];

    /** Página actual, comenzando desde cero. */
    page: number;

    /** Número total de páginas. */
    totalPages: number;

    /** Número total de registros. */
    totalElements: number;

    /** Error producido durante la consulta. */
    error: Error | null;

    /** Indica que todavía no se ha recibido la página. */
    isPending: boolean;

    /** Indica que la consulta ha fallado. */
    isError: boolean;

    /** Indica que se está realizando una petición. */
    isFetching: boolean;

    /** Indica si los datos son simulados. */
    isMock: boolean;

    /** Indica si existe una página anterior. */
    hasPreviousPage: boolean;

    /** Indica si existe una página siguiente. */
    hasNextPage: boolean;

    /** Retrocede a la página anterior. */
    handlePreviousPageChange: () => void;

    /** Avanza a la página siguiente. */
    handleNextPageChange: () => void;

    /** Vuelve a consultar la página actual. */
    refetch: () => void;
}

/**
 * Gestiona la paginación de entidades reales y simuladas.
 *
 * @template T Tipo de entidad.
 * @param url Ruta relativa del endpoint.
 * @param mocks Registros simulados de respaldo.
 * @param size Número de registros por página.
 * @param initialPage Página inicial.
 * @returns Estado, registros y métodos de navegación.
 */
export default function usePagination<T>(
    url: string,
    mocks: T[],
    size: number = 6,
    initialPage: number = 0
): UsePaginationResult<T> {

    /** Página solicitada por el usuario; Spring numera las páginas desde cero. */
    const [requestedPage, setPage] = useState(initialPage);

    /** Prefijo de la clave de caché, compatible con la invalidación de los listados. */
    const entityName = url.split('?')[0]
        .split('/')
        .filter(Boolean)[0];

    /** Consulta paginada con respaldo mock y clave dependiente del endpoint, página y tamaño. */
    const query = useQuery({
        queryKey: [
            entityName,
            'list',
            url,
            requestedPage,
            size
        ],

        /** Recupera la página solicitada y consulta la última válida si el total se ha reducido. */
        queryFn: async () => {
            /** Página de entidades recibida con su origen real o simulado. */
            const result = await getEntitiesPage<T>(
                url,
                mocks,
                requestedPage,
                size
            );

            /** Último índice de página válido según el total recibido. */
            const lastPage = Math.max(
                0,
                result.data.totalPages - 1
            );

            // Corrige páginas inexistentes tras eliminar registros
            // o cambiar entre datos reales y simulados.
            if (requestedPage > lastPage) {
                return getEntitiesPage<T>(
                    url,
                    mocks,
                    lastPage,
                    size
                );
            }

            return result;
        },

        retry: false
    });

    /** Número de la página realmente recibida, que puede diferir de la solicitada. */
    const page = query.data?.data.number ?? requestedPage;
    /** Cantidad de páginas comunicada por el backend o calculada para los mocks. */
    const totalPages = query.data?.data.totalPages ?? 0;
    /** Número total de registros disponibles, no solo los visibles. */
    const totalElements = query.data?.data.totalElements ?? 0;

    /** Indica si los datos cargados permiten retroceder una página. */
    const hasPreviousPage = Boolean(query.data) && page > 0;
    /** Indica si queda alguna página posterior a la visible. */
    const hasNextPage = page < totalPages - 1;

    /**
     * Retrocede una página respetando el límite inferior.
     * @returns No devuelve ningún valor.
     */
    const handlePreviousPageChange = (): void => {
        if (hasPreviousPage && !query.isFetching && !query.isError) {
            setPage(Math.max(0, page - 1));
        }
    };

    /**
     * Avanza una página respetando el límite superior.
     * @returns No devuelve ningún valor.
     */
    const handleNextPageChange = (): void => {
        if (hasNextPage && !query.isFetching && !query.isError) {
            setPage(page + 1);
        }
    };

    /**
     * Vuelve a consultar los datos de la página.
     * @returns No devuelve ningún valor.
     */
    const refetch = (): void => {
        void query.refetch();
    };

    return {
        data: query.data?.data.content ?? [],
        page,
        totalPages,
        totalElements,
        error: query.error,
        isPending: query.isPending,
        isError: query.isError,
        isFetching: query.isFetching,
        isMock: query.data?.source === 'mock',
        hasPreviousPage,
        hasNextPage,
        handlePreviousPageChange,
        handleNextPageChange,
        refetch
    };
}
