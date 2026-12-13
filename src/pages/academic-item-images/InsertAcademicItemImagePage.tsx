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
    /** Parámetros de ruta que identifican el registro solicitado. */
    const { itemId } = useParams<{ itemId: string }>();
    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();
    /** Mantiene el origen simulado al consultar los datos y evita confundir identificadores reales y mock. */
    const mockOnly = searchParams.get('mock') === '1';
    /** Identificador numérico extraído de los parámetros o del formulario. */
    const id = Number(itemId);
    /** Indica si el identificador es un entero positivo válido. */
    const validId = Number.isSafeInteger(id) && id > 0;
    /** Datos, estado de carga y errores de la consulta gestionada por React Query. */
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['academic-item-images', id, mockOnly ? 'mock' : 'list'],
        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => getAcademicItemImages(id, mockOnly),
        enabled: validId,
        retry: false
    });
    /** Indica si el registro o consulta pertenece al modo simulado de solo lectura. */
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
