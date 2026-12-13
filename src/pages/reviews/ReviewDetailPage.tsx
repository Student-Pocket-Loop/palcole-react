import {
    Link,
    useNavigate,
    useParams,
    useSearchParams
} from 'react-router-dom';

import {
    useQuery,
    useMutation,
    useQueryClient
} from '@tanstack/react-query';

import type { Review } from '../../types/Review';
import reviewsMock from '../../data/reviews.json';

import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import { MOCK_MODE } from '../../client/mockMode';

import GetEntityCard from '../../components/common/GetEntityCard';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta todos los atributos de una valoración,
 * incluido su artículo, y permite editarla o eliminarla lógicamente.
 *
 * @returns Tarjeta de detalle de la valoración.
 */
export default function ReviewDetailPage() {

    /** Parámetros de ruta que identifican el registro solicitado. */
    const { id } = useParams<{ id: string }>();

    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();

    /** Conserva el origen simulado al navegar. */
    const mockOnly = MOCK_MODE ||
        searchParams.get('mock') === '1';

    /** Función de navegación de React Router para volver al detalle o al listado. */
    const navigate = useNavigate();

    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();

    /** Ruta del recurso consultado en la API. */
    const endpoint = `/reviews/${id}`;

    /** Ruta de regreso al listado. */
    const listPath = '/reviews';

    /** Valida el identificador de la ruta. */
    const validIds =
        Number.isSafeInteger(Number(id)) &&
        Number(id) > 0;

    /** Consulta del detalle y sus estados. */
    const {
        data: result,
        isLoading,
        isError,
        error,
        refetch,
        isFetching
    } = useQuery({

        queryKey: mockOnly
            ? ['reviews', id, 'mock']
            : ['reviews', id],

        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => getEntity<Review>(
            endpoint,
            reviewsMock,
            entity => entity.reviewId === Number(id),
            mockOnly
        ),

        enabled: validIds,

        retry: false
    });

    /** Valoración recuperada. */
    const review = result?.data;

    /** Identifica los registros simulados. */
    const isMock =
        mockOnly || result?.source === 'mock';

    /** Conserva el origen al acceder a entidades relacionadas. */
    const mockSuffix = isMock ? '?mock=1' : '';

    /** Mutación que realiza el borrado lógico. */
    const deleteMutation = useMutation<void, Error>({

        /**
         * Solicita el borrado lógico de la valoración.
         * @returns Promesa con el resultado de la operación o su error.
         */
        mutationFn: () => apiRequest<void>(
            endpoint,
            { method: 'DELETE' }
        ),

        retry: false,

        /**
         * Actualiza las consultas afectadas y, cuando corresponde, navega al registro guardado o al listado.
         * @returns Promesa que finaliza tras actualizar la caché.
         */
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['reviews']
            });
        }
    });

    /** Bloquea escrituras durante consultas o en modo mock. */
    const busy =
        isMock ||
        isFetching ||
        deleteMutation.isPending ||
        deleteMutation.isSuccess;

    if (isLoading) {
        return (
            <p className="status-loading">
                Cargando valoración...
            </p>
        );
    }

    if (!validIds || isError || !review) {
        return (
            <section className="detail-page">

                <div className="status-error" role="alert">
                    {error?.message ?? 'Valoración no encontrada'}
                </div>

                <Link to={listPath} className="btn-back">
                    ← Volver
                </Link>

            </section>
        );
    }

    return (
        <GetEntityCard

            title={`Detalle de valoración #${review.reviewId}`}

            notice={isMock && (
                <MockNotice
                    onRetry={() => {
                        if (mockOnly) {
                            navigate(listPath);
                        } else {
                            void refetch();
                        }
                    }}
                    retryLabel={
                        mockOnly
                            ? 'Volver al listado y reintentar'
                            : undefined
                    }
                    isFetching={isFetching}
                />
            )}

            fields={[
                {
                    label: 'ID',
                    value: review.reviewId
                },
                {
                    label: 'Transacción',
                    value: (
                        <Link to={`/marketplace-transactions/${review.transactionId}${mockSuffix}`}>
                            #{review.transactionId}
                        </Link>
                    )
                },
                {
                    label: 'Artículo académico',
                    value:
                        Number.isSafeInteger(review.itemId) &&
                        review.itemId > 0
                            ? (
                                <Link to={`/academic-items/${review.itemId}${mockSuffix}`}>
                                    #{review.itemId}
                                </Link>
                            )
                            : 'No disponible'
                },
                {
                    label: 'Autor',
                    value: (
                        <Link to={`/users/${review.reviewerId}${mockSuffix}`}>
                            #{review.reviewerId}
                        </Link>
                    )
                },
                {
                    label: 'Usuario valorado',
                    value: (
                        <Link to={`/users/${review.revieweeId}${mockSuffix}`}>
                            #{review.revieweeId}
                        </Link>
                    )
                },
                {
                    label: 'Puntuación',
                    value: `${review.rating}/5`
                },
                {
                    label: 'Comentario',
                    value: review.comment
                },
                {
                    label: 'Fecha de creación',
                    value: review.createdAt
                },
                {
                    label: 'Fecha de eliminación',
                    value: review.deletedAt ?? 'No eliminada'
                },
                {
                    label: 'Estado',
                    value: review.deletedAt
                        ? 'Eliminada'
                        : 'Visible'
                }
            ]}

        >

            {deleteMutation.isError && (
                <div className="status-error" role="alert">
                    {deleteMutation.error.message}
                </div>
            )}

            {deleteMutation.isSuccess && (
                <div className="status-success" role="status">
                    Valoración eliminada lógicamente.
                    Se conserva el historial.
                </div>
            )}

            <div className="detail-actions">

                <Link to={listPath} className="btn-back">
                    ← Volver
                </Link>

                {!review.deletedAt && !busy && (
                    <Link to={`/reviews/edit/${review.reviewId}`} className="btn-edit">
                        Editar
                    </Link>
                )}

                {!review.deletedAt && (
                    <button
                        type="button"
                        className="btn-delete"
                        disabled={busy}
                        onClick={() => {
                            if (
                                !busy &&
                                confirm('¿Eliminar esta valoración? Se conservará su historial.')
                            ) {
                                deleteMutation.mutate();
                            }
                        }}
                    >
                        {deleteMutation.isPending
                            ? 'Eliminando...'
                            : 'Eliminar valoración'}
                    </button>
                )}

            </div>

        </GetEntityCard>
    );
}
