import { FormInput } from '../../components/common/FormFields';
import ValidatedForm from '../../components/common/ValidatedForm';
import { MOCK_MODE } from '../../client/mockMode';
import { useState } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AcademicItemImage } from '../../types/AcademicItemImage';
import imagesMock from '../../data/academic-item-images.json';
import { getEntity } from '../../client/entityApi';
import { replaceAcademicItemImage, validateImageFiles } from '../../client/academicItemImageApi';
import MockNotice from '../../components/common/MockNotice';

/**
 * Reemplaza el archivo de una imagen real sin modificar sus identificadores ni su posición.
 * @returns Formulario de actualización de imagen.
 */
export default function UpdateAcademicItemImagePage() {
    const { itemId, imageId } = useParams<{ itemId: string; imageId: string }>();
    const [searchParams] = useSearchParams();
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [validationError, setValidationError] = useState('');
    const article = Number(itemId);
    const identifier = Number(imageId);
    const validIds = Number.isSafeInteger(article) && article > 0 && Number.isSafeInteger(identifier) && identifier > 0;
    /** Endpoint real utilizado para consultar y actualizar el registro. */
    const endpoint = `/academic-items/${itemId}/images/${imageId}`;
    /** Consulta del registro que proporciona los valores iniciales del formulario. */
    const { data: result, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['academic-item-images', article, identifier, mockOnly ? 'mock' : 'detail'],
        queryFn: () => getEntity<AcademicItemImage>(endpoint, imagesMock,
            entity => entity.itemId === article && entity.imageId === identifier, mockOnly),
        enabled: validIds,
        retry: false
    });
    const image = result?.data;
    /** Identifica si el registro recuperado pertenece al respaldo simulado. */
    const isMock = mockOnly || result?.source === 'mock';
    const detailPath = `/academic-item-images/${itemId}/${imageId}`;
    /** Mutación que envía únicamente los campos editables y actualiza la caché. */
    const mutation = useMutation<AcademicItemImage, Error, File>({
        mutationFn: file => {
            if (isMock || isFetching || !validIds || !image) throw new Error('No se puede editar esta imagen.');
            return replaceAcademicItemImage(article, identifier, file);
        },
        retry: false,
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['academic-item-images', article] }),
                queryClient.invalidateQueries({ queryKey: ['academic-items'] })
            ]);
            navigate(detailPath);
        }
    });

    /**
     * Valida el archivo y solicita el reemplazo mediante PUT real.
     * @param formData Datos validados por React Hook Form.
     * @returns No devuelve ningún valor.
     */
    const submitValid = (formData: FormData) => {
        if (!image || isMock || isFetching || mutation.isPending) return;
        setValidationError('');
        const file = formData.get('image');
        try {
            if (!(file instanceof File)) throw new Error('Selecciona una imagen.');
            validateImageFiles([file], 1);
            mutation.mutate(file);
        } catch (error) {
            setValidationError(error instanceof Error ? error.message : 'Archivo no válido');
        }
    };

    if (isLoading) return <p className="status-loading">Cargando imagen...</p>;
    if (!validIds || isError || !image) return (
        <section className="form-page">
            <div className="status-error" role="alert">{error?.message ?? 'Imagen no encontrada'}</div>
            <Link to="/academic-item-images" className="form-back-link">← Volver</Link>
        </section>
    );
    if (isMock) return (
        <section className="form-page">
            <MockNotice onRetry={() => {
                if (mockOnly) navigate('/academic-item-images');
                else void refetch();
            }} retryLabel={mockOnly ? 'Volver al listado y reintentar' : undefined} isFetching={isFetching} />
            <p>No se pueden reemplazar imágenes simuladas.</p>
            <Link to={`${detailPath}?mock=1`} className="form-back-link">← Volver al detalle</Link>
        </section>
    );

    return (
        <section className="form-page">
            <h1>Reemplazar imagen #{image.imageId}</h1>
            <img src={image.imageUrl} alt="Imagen actual" width={200} style={{ maxWidth: '100%', height: 'auto' }} />
            <p>Selecciona una nueva imagen JPEG, PNG o WebP de hasta 10 MB.</p>
            {validationError && <div className="status-error" role="alert">{validationError}</div>}
            {mutation.isError && <div className="status-error" role="alert">{mutation.error.message}</div>}
            <ValidatedForm onValid={submitValid} disabled={isFetching || mutation.isPending}>
                <label htmlFor="image">Nueva imagen:</label>
                <FormInput type="file" id="image" name="image" accept="image/jpeg,image/png,image/webp" required rules={{ validate: value => {
                    try { validateImageFiles(Array.from(value as FileList), 1); return true; }
                    catch (error) { return error instanceof Error ? error.message : 'Archivo no válido.'; }
                } }} />
                <button type="submit" className="btn-submit" disabled={isFetching || mutation.isPending}>
                    {mutation.isPending ? 'Guardando...' : 'Reemplazar imagen'}
                </button>
            </ValidatedForm>
            <Link to={detailPath} className="form-back-link">← Cancelar y volver</Link>
        </section>
    );
}
