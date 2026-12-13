import { FormInput } from '../common/FormFields';
import type { AcademicItemImage } from '../../types/AcademicItemImage';
import { MAX_IMAGES_PER_ITEM, uploadAcademicItemImages, validateImageFiles } from '../../client/academicItemImageApi';
import CrearEntidad from '../common/CrearEntidad';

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
    /** Calcula cuántas imágenes adicionales admite el artículo sin superar el máximo. */
    const remaining = Math.max(0, MAX_IMAGES_PER_ITEM - existingCount);

    /**
     * Recoge y valida los archivos antes de enviarlos al servidor.
     * @param formData Datos del formulario.
     * @returns Archivos válidos que se subirán.
     */
    const readInput = (formData: FormData): File[] => {
        /** Archivos de imagen seleccionados para la subida. */
        const files = formData.getAll('images').filter((file): file is File => file instanceof File);
        validateImageFiles(files, remaining);
        return files;
    };

    return (
        <>
            {remaining === 0
                ? <p className="empty-state">El artículo ya tiene cinco imágenes.</p>
                : <p>Puedes añadir hasta {remaining} imágenes. JPEG, PNG o WebP; máximo 10 MB por archivo.</p>}
            <CrearEntidad<File[], AcademicItemImage[]>
                readInput={readInput}
                save={files => uploadAcademicItemImages(itemId, files)}
                queryKeys={[[ 'academic-item-images', itemId ], [ 'academic-items' ]]}
                submitLabel="Añadir imágenes"
                pendingLabel="Subiendo..."
                successMessage={result => `Imágenes añadidas correctamente: ${result.length}.`}
                disabled={isFetching || remaining === 0}
            >
                <label htmlFor="images">Seleccionar imágenes:</label>
                <FormInput type="file" id="images" name="images" accept="image/jpeg,image/png,image/webp"
                    multiple required disabled={remaining === 0 || isFetching}
                    rules={{ validate: value => {
                        try { validateImageFiles(Array.from(value as FileList), remaining); return true; }
                        catch (error) { return error instanceof Error ? error.message : 'Archivos no válidos.'; }
                    } }} />
            </CrearEntidad>
        </>
    );
}
