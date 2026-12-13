import { FormInput } from '../common/FormFields';
import type { Category } from '../../types/Category';
import type { CategoryInput } from '../../types/CategoryInput';
import { saveEntity } from '../../client/entityApi';
import CrearEntidad from '../common/CrearEntidad';

/**
 * Convierte los campos al DTO de creación de categoría.
 * @param formData Datos del formulario.
 * @returns Datos que acepta la API.
 */
function readInput(formData: FormData): CategoryInput {
    /** Nombre del registro, sin espacios iniciales ni finales. */
    const name = String(formData.get('name') ?? '').trim();
    if (!name) throw new Error('El nombre de la categoría no puede estar vacío.');
    return { name };
}

/**
 * Presenta los campos de categoría y delega la escritura en CrearEntidad.
 * @returns Formulario de creación.
 */
export default function CategoryForm() {
    return (
        <CrearEntidad<CategoryInput, Category>
            readInput={readInput}
            save={input => saveEntity<Category>('/categories/', 'POST', input)}
            queryKeys={[['categories']]}
        >
            <label htmlFor="name">Nombre de la categoría:</label>
            <FormInput type="text" id="name" name="name" maxLength={100} required />
        </CrearEntidad>
    );
}
