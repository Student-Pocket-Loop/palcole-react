import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AcademicItem } from '../../types/AcademicItem';
import academicItemsMock from '../../data/academic-items.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import { MOCK_MODE } from '../../client/mockMode';
import GetEntityCard from '../../components/common/GetEntityCard';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta el detalle de artículo académico y permite gestionar el registro real.
 * @returns Tarjeta de detalle y acciones de administración.
 */
export default function AcademicItemDetailPage() {
    /** Parámetros de ruta que identifican el registro solicitado. */
    const { id } = useParams<{ id: string }>();
    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();
    /** Conserva el origen simulado al navegar, sin confundir identificadores locales y reales. */
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    /** Función de navegación de React Router para volver al detalle o al listado. */
    const navigate = useNavigate();
    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();
    /** Ruta del recurso consultado en la API de Spring Boot. */
    const endpoint = `/academic-items/${id}`;
    /** Ruta de regreso al listado correspondiente. */
    const listPath = '/academic-items';
    /** Valida los identificadores de la ruta antes de consultar el servidor. */
    const validIds = Number.isSafeInteger(Number(id)) && Number(id) > 0;

    /** Consulta del detalle con sus estados de carga, error y actualización. */
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: mockOnly ? ['academic-items', id, 'mock'] : ['academic-items', id],
        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => getEntity<AcademicItem>(endpoint, academicItemsMock as AcademicItem[],
            entity => entity.itemId === Number(id), mockOnly),
        enabled: validIds,
        retry: false
    });
    /** Registro de artículo académico recuperado por la consulta. */
    const item = result?.data;
    /** Identifica los registros de solo lectura recuperados de los JSON. */
    const isMock = mockOnly || result?.source === 'mock';

    /** Mutación DELETE que elimina el registro real e invalida las consultas relacionadas. */
    const deleteMutation = useMutation<void, Error>({
        /**
         * Solicita la eliminación del registro al backend.
         * @returns Promesa con el resultado de la operación o su error.
         */
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        retry: false,
        /**
         * Actualiza las consultas afectadas y, cuando corresponde, navega al registro guardado o al listado.
         * @returns No devuelve ningún valor.
         */
        onSuccess: () => {
            void queryClient.invalidateQueries();
            navigate(listPath);
        }
    });
    /** Bloquea las escrituras mientras se consulta o modifica el registro, o si es simulado. */
    const busy = isMock || isFetching || deleteMutation.isPending || deleteMutation.isSuccess;

    if (isLoading) return <p className="status-loading">Cargando detalle...</p>;
    if (!validIds || isError || !item) return (
        <section className="detail-page">
            <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
            <Link to={listPath} className="btn-back">← Volver</Link>
        </section>
    );

    return (
        <GetEntityCard
            title={`Detalle de Artículo académico #${item.itemId}`}
            notice={isMock && <MockNotice onRetry={() => {
                if (mockOnly) navigate(listPath);
                else void refetch();
            }} retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined} isFetching={isFetching} />}
            fields={[
                { label: 'ID', value: item.itemId },
                { label: 'Estudiante ID', value: item.studentId },
                { label: 'Categoría ID', value: item.categoryId },
                { label: 'Título', value: item.title },
                { label: 'Descripción', value: item.description },
                { label: 'Precio', value: item.price == null ? 'Sin precio' : `${item.price} €` },
                { label: 'Condición', value: item.itemCondition },
                { label: 'Tipo de anuncio', value: item.listingType },
                { label: 'Estado', value: item.saleStatus },
                { label: 'Fecha de publicación', value: item.publishedAt },
                { label: 'Imágenes', value: item.images?.length ? (
                    <div>
                        {item.images.map(image => (
                            <div key={image.imageId}>
                                <img src={image.imageUrl} alt={item.title} width={150} style={{ maxWidth: '100%', height: 'auto' }} />
                                <p>ID: {image.imageId} · Artículo: {image.itemId} · Posición: {image.position}</p>
                                <a href={image.imageUrl} target="_blank" rel="noreferrer">{image.imageUrl}</a>
                            </div>
                        ))}
                    </div>
                ) : 'Sin imágenes' },
            ]}
        >
            {deleteMutation.isError && <div className="status-error" role="alert">Error al eliminar: {deleteMutation.error.message}</div>}
            <div className="detail-actions">
                <Link to={listPath} className="btn-back">← Volver</Link>
                <Link to={`/academic-item-images?itemId=${item.itemId}${isMock ? '&mock=1' : ''}`} className="btn-edit">Gestionar imágenes</Link>
                {!busy && <Link to={`/academic-items/edit/${item.itemId}`} className="btn-edit">Editar</Link>}
                <button type="button" className="btn-delete" disabled={busy} onClick={() => {
                    if (!busy && confirm('¿Seguro que quieres eliminar este registro?')) deleteMutation.mutate();
                }}>
                    {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
                </button>
            </div>
        </GetEntityCard>
    );
}
