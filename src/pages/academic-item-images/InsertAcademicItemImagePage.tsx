import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getAcademicItemImages } from '../../client/academicItemImageApi';
import AcademicItemImageForm from '../../components/academic-item-images/AcademicItemImageForm';
import MockNotice from '../../components/common/MockNotice';

/**
 * Comprueba que se consulta un artículo real antes de permitir la subida de imágenes.
 * @returns Página de creación de imágenes.
 */
export default function InsertAcademicItemImagePage() {
    const { itemId } = useParams<{ itemId: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = searchParams.get('mock') === '1';
    const id = Number(itemId);
    const validId = Number.isSafeInteger(id) && id > 0;
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['academic-item-images', id, mockOnly ? 'mock' : 'list'],
        queryFn: () => getAcademicItemImages(id, mockOnly),
        enabled: validId,
        retry: false
    });
    const isMock = result?.source === 'mock';
    return (
        <section className="form-page">
            <h1>Añadir imágenes al artículo #{itemId}</h1>
            {isLoading && <p className="status-loading">Consultando imágenes...</p>}
            {(!validId || isError) && <div className="status-error" role="alert">{error?.message ?? 'Artículo no válido'}</div>}
            {isMock && <>
                <MockNotice onRetry={() => void refetch()} isFetching={isFetching} retryLabel={mockOnly ? 'Consultar datos simulados' : undefined} />
                <p>No se pueden subir archivos a un registro simulado. Vuelve al listado y selecciona un artículo real.</p>
            </>}
            {validId && !isError && result?.source === 'api' && !mockOnly && (
                <AcademicItemImageForm itemId={id} existingCount={result.data.length} isFetching={isFetching} />
            )}
            <Link to={`/academic-item-images?itemId=${itemId}${isMock || mockOnly ? '&mock=1' : ''}`} className="form-back-link">← Volver a imágenes</Link>
        </section>
    );
}
