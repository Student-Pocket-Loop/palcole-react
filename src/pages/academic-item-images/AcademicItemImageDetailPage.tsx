import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AcademicItemImage } from '../../types/AcademicItemImage';
import imagesMock from '../../data/academic-item-images.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import { MOCK_MODE } from '../../client/mockMode';
import GetEntityCard from '../../components/common/GetEntityCard';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta una imagen concreta por sus dos identificadores.
 * @returns Tarjeta de imagen y acciones permitidas.
 */
export default function AcademicItemImageDetailPage() {
    /** Parámetros de ruta que identifican el registro solicitado. */
    const { itemId, imageId } = useParams<{ itemId: string; imageId: string }>();
    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();
    /** Conserva el origen simulado al navegar, sin confundir identificadores locales y reales. */
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    /** Función de navegación de React Router para volver al detalle o al listado. */
    const navigate = useNavigate();
    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();
    /** Valida los identificadores de la ruta antes de consultar el servidor. */
    const validIds = Number.isSafeInteger(Number(itemId)) && Number(itemId) > 0 &&
        Number.isSafeInteger(Number(imageId)) && Number(imageId) > 0;
    /** Ruta del recurso consultado en la API de Spring Boot. */
    const endpoint = `/academic-items/${itemId}/images/${imageId}`;
    /** Consulta del detalle con sus estados de carga, error y actualización. */
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['academic-item-images', Number(itemId), Number(imageId), mockOnly ? 'mock' : 'detail'],
        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => getEntity<AcademicItemImage>(endpoint, imagesMock,
            entity => entity.itemId === Number(itemId) && entity.imageId === Number(imageId), mockOnly),
        enabled: validIds,
        retry: false
    });
    /** Registro de imagen del artículo recuperado por la consulta. */
    const image = result?.data;
    /** Identifica los registros de solo lectura recuperados de los JSON. */
    const isMock = mockOnly || result?.source === 'mock';
    /** Ruta de regreso al listado correspondiente. */
    const listPath = `/academic-item-images?itemId=${itemId}${isMock ? '&mock=1' : ''}`;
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
            navigate(`/academic-item-images?itemId=${itemId}`);
        }
    });
    /** Bloquea las escrituras mientras se consulta o modifica el registro, o si es simulado. */
    const busy = isMock || isFetching || deleteMutation.isPending || deleteMutation.isSuccess;

    if (isLoading) return <p className="status-loading">Cargando imagen...</p>;
    if (!validIds || isError || !image) return (
        <section className="detail-page">
            <div className="status-error" role="alert">{error?.message ?? 'Imagen no encontrada'}</div>
            <Link to="/academic-item-images" className="btn-back">← Volver</Link>
        </section>
    );

    return (
        <GetEntityCard
            title={`Detalle de imagen #${image.imageId}`}
            notice={isMock && <MockNotice onRetry={() => {
                if (mockOnly) navigate('/academic-item-images');
                else void refetch();
            }} retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined} isFetching={isFetching} />}
            preview={<img src={image.imageUrl} alt={`Imagen del artículo ${image.itemId}`} width={250} style={{ maxWidth: '100%', height: 'auto' }} />}
            fields={[
                { label: 'ID', value: image.imageId },
                { label: 'Artículo', value: <Link to={`/academic-items/${image.itemId}${isMock ? '?mock=1' : ''}`}>#{image.itemId}</Link> },
                { label: 'URL', value: <a href={image.imageUrl} target="_blank" rel="noreferrer">{image.imageUrl}</a> },
                { label: 'Posición', value: image.position },
            ]}
        >
            {deleteMutation.isError && <div className="status-error" role="alert">{deleteMutation.error.message}</div>}
            <div className="detail-actions">
                <Link to={listPath} className="btn-back">← Volver</Link>
                {!busy && <Link to={`/academic-item-images/edit/${image.itemId}/${image.imageId}`} className="btn-edit">Reemplazar imagen</Link>}
                <button type="button" className="btn-delete" disabled={busy} onClick={() => {
                    if (!busy && confirm('¿Eliminar esta imagen del artículo?')) deleteMutation.mutate();
                }}>
                    {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar imagen'}
                </button>
            </div>
        </GetEntityCard>
    );
}
