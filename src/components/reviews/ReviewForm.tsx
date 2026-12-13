import { FormInput, FormSelect, FormTextarea } from '../common/FormFields';
import { useSearchParams } from 'react-router-dom';
import type { Review } from '../../types/Review';
import type { ReviewInput } from '../../types/ReviewInput';
import { saveEntity } from '../../client/entityApi';
import CrearEntidad from '../common/CrearEntidad';

/**
 * Valida la puntuación y el comentario de una valoración.
 * @param formData Datos del formulario.
 * @returns DTO de creación de valoración.
 */
function readInput(formData: FormData): ReviewInput {
    /** Comentario de la valoración sin espacios exteriores. */
    const comment = String(formData.get('comment') ?? '').trim();
    /** Puntuación numérica seleccionada para la valoración. */
    const rating = Number(formData.get('rating'));
    if (!comment) throw new Error('El comentario no puede estar vacío.');
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new Error('La puntuación debe estar entre 1 y 5.');
    }
    return {
        transactionId: Number(formData.get('transactionId')),
        rating,
        comment
    };
}

/**
 * Crea una valoración como participante de una transacción completada.
 * @returns Formulario de valoración.
 */
export default function ReviewForm() {
    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();
    /** Identificador opcional recibido desde el detalle de una transacción completada. */
    const transactionId = Number(searchParams.get('transactionId'));
    return (
        <>
            <p>Solo el comprador o el vendedor autenticado puede valorar al otro participante de una transacción completada, una vez por persona.</p>
            <CrearEntidad<ReviewInput, Review>
                readInput={readInput}
                save={input => saveEntity<Review>('/reviews/', 'POST', input)}
                queryKeys={[[ 'reviews' ]]}
                submitLabel="Crear valoración"
                successMessage={result => `Valoración creada correctamente. ID: ${result.reviewId}`}
            >
                <label htmlFor="transactionId">ID de la transacción completada:</label>
                <FormInput type="number" id="transactionId" name="transactionId" min="1" step="1"
                    defaultValue={Number.isSafeInteger(transactionId) && transactionId > 0 ? transactionId : undefined} required />
                <label htmlFor="rating">Puntuación:</label>
                <FormSelect id="rating" name="rating" defaultValue="5" required>
                    <option value="1">1 estrella</option>
                    <option value="2">2 estrellas</option>
                    <option value="3">3 estrellas</option>
                    <option value="4">4 estrellas</option>
                    <option value="5">5 estrellas</option>
                </FormSelect>
                <label htmlFor="comment">Comentario:</label>
                <FormTextarea id="comment" name="comment" rows={5} maxLength={2000} required />
            </CrearEntidad>
        </>
    );
}
