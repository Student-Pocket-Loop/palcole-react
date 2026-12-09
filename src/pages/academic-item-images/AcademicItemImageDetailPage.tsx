import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AcademicItemImage } from '../../types/AcademicItemImage';
import imagesMock from '../../data/academic-item-images.json';
import { getEntity } from '../../client/entityApi';
import { apiRequest } from '../../client/apiRequest';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta una imagen concreta por el artículo y la imagen, y permite eliminarla.
 * @returns Detalle de imagen y acciones permitidas.
 */
export default function AcademicItemImageDetailPage() {
    const { itemId, imageId } = useParams<{ itemId: string; imageId: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const validIds = Number.isSafeInteger(Number(itemId)) && Number(itemId) > 0 &&
        Number.isSafeInteger(Number(imageId)) && Number(imageId) > 0;
    const endpoint = `/academic-items/${itemId}/images/${imageId}`;
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['academic-item-images', Number(itemId), Number(imageId), mockOnly ? 'mock' : 'detail'],
        queryFn: () => getEntity<AcademicItemImage>(endpoint, imagesMock,
            entity => entity.itemId === Number(itemId) && entity.imageId === Number(imageId), mockOnly),
        enabled: validIds,
        retry: false
    });
    const image = result?.data;
    const isMock = result?.source === 'mock';
    const listPath = `/academic-item-images?itemId=${itemId}${isMock || mockOnly ? '&mock=1' : ''}`;
    const deleteMutation = useMutation<void, Error>({
        mutationFn: () => apiRequest<void>(endpoint, { method: 'DELETE' }),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['academic-item-images', Number(itemId)] }),
                queryClient.invalidateQueries({ queryKey: ['academic-items'] })
            ]);
            navigate(`/academic-item-images?itemId=${itemId}`);
        }
    });

    if (isLoading) return <p className="status-loading">Cargando imagen...</p>;
    if (!validIds || isError || !image) return (
        <section className="detail-page">
            <div className="status-error" role="alert">{error?.message ?? 'Imagen no encontrada'}</div>
            <Link to="/academic-item-images" className="btn-back">← Volver</Link>
        </section>
    );

    const busy = isMock || isFetching || deleteMutation.isPending;
    return (
        <section className="detail-page">
            {isMock && <MockNotice onRetry={() => {
                if (mockOnly) navigate('/academic-item-images');
                else void refetch();
            }} retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined} isFetching={isFetching} />}
            <h1>Detalle de imagen #{image.imageId}</h1>
            <img src={image.imageUrl} alt={`Imagen del artículo ${image.itemId}`} width={250} style={{ maxWidth: '100%', height: 'auto' }} />
            <ul className="detail-list">
                <li><strong>ID:</strong> {image.imageId}</li>
                <li><strong>Artículo:</strong> <Link to={`/academic-items/${image.itemId}${isMock ? '?mock=1' : ''}`}>#{image.itemId}</Link></li>
                <li><strong>URL:</strong> <a href={image.imageUrl} target="_blank" rel="noreferrer" style={{ overflowWrap: 'anywhere' }}>{image.imageUrl}</a></li>
                <li><strong>Posición:</strong> {image.position}</li>
            </ul>
            {deleteMutation.isError && <div className="status-error" role="alert">{deleteMutation.error.message}</div>}
            <div className="detail-actions">
                <Link to={listPath} className="btn-back">← Volver</Link>
                {!busy && <Link to={`/academic-item-images/edit/${image.itemId}/${image.imageId}`} className="btn-edit">Reemplazar imagen</Link>}
                <button type="button" className="btn-delete" disabled={busy}
                    onClick={() => {
                        if (!busy && confirm('¿Eliminar esta imagen del artículo?')) deleteMutation.mutate();
                    }}>
                    {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar imagen'}
                </button>
            </div>
        </section>
    );
}
