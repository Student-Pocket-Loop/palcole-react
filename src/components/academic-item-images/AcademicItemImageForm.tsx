import type { FormEvent } from 'react';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AcademicItemImage } from '../../types/AcademicItemImage';
import { MAX_IMAGES_PER_ITEM, uploadAcademicItemImages, validateImageFiles } from '../../client/academicItemImageApi';

/** Propiedades del formulario de subida. */
interface AcademicItemImageFormProps {
    /** Identificador del artículo real. */
    itemId: number;
    /** Número de imágenes que ya tiene el artículo. */
    existingCount: number;
    /** Indica si el artículo está siendo consultado de nuevo. */
    isFetching: boolean;
}

/**
 * Sube archivos JPEG, PNG o WebP mediante multipart/form-data.
 * @param props Artículo y número de imágenes existentes.
 * @returns Formulario y resultado de la subida.
 */
export default function AcademicItemImageForm({ itemId, existingCount, isFetching }: AcademicItemImageFormProps) {
    const queryClient = useQueryClient();
    const [validationError, setValidationError] = useState('');
    const remaining = Math.max(0, MAX_IMAGES_PER_ITEM - existingCount);
    const mutation = useMutation<AcademicItemImage[], Error, File[]>({
        mutationFn: files => uploadAcademicItemImages(itemId, files),
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['academic-item-images', itemId] }),
                queryClient.invalidateQueries({ queryKey: ['academic-items'] })
            ]);
        }
    });

    /**
     * Recoge y valida todos los archivos antes de la subida real.
     * @param event Evento de envío del formulario.
     */
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (mutation.isPending || isFetching || remaining === 0) return;
        setValidationError('');
        const formData = new FormData(event.currentTarget);
        const files = formData.getAll('images').filter((file): file is File => file instanceof File);
        try {
            validateImageFiles(files, remaining);
            mutation.mutate(files);
        } catch (error) {
            setValidationError(error instanceof Error ? error.message : 'Archivos no válidos');
        }
    };

    if (mutation.isSuccess) return <div className="status-success" role="status">Imágenes añadidas correctamente: {mutation.data.length}.</div>;
    if (remaining === 0) return <p className="empty-state">El artículo ya tiene cinco imágenes.</p>;

    return (
        <>
            <p>Puedes añadir hasta {remaining} imágenes. JPEG, PNG o WebP; máximo 10 MB por archivo.</p>
            {validationError && <div className="status-error" role="alert">{validationError}</div>}
            {mutation.isError && <div className="status-error" role="alert">{mutation.error.message}</div>}
            <form className="entity-form" onSubmit={handleSubmit}>
                <label htmlFor="images">Seleccionar imágenes:</label>
                <input type="file" id="images" name="images" accept="image/jpeg,image/png,image/webp" multiple required />
                <button type="submit" className="btn-submit" disabled={mutation.isPending || isFetching}>
                    {mutation.isPending ? 'Subiendo...' : 'Añadir imágenes'}
                </button>
            </form>
        </>
    );
}
