import { FormInput } from '../common/FormFields';
import type { FavoriteItem } from '../../types/FavoriteItem';
import type { FavoriteItemInput } from '../../types/FavoriteItemInput';
import { saveEntity } from '../../client/entityApi';
import CrearEntidad from '../common/CrearEntidad';

/**
 * Convierte los campos al DTO de creación de artículo favorito.
 * @param formData Datos del formulario.
 * @returns Datos que acepta la API.
 */
function readInput(formData: FormData): FavoriteItemInput {
    return {
        userId: Number(formData.get('userId')),
        itemId: Number(formData.get('itemId'))
    };
}

/**
 * Presenta los campos de artículo favorito y delega la escritura en CrearEntidad.
 * @returns Formulario de creación.
 */
export default function FavoriteItemForm() {
    return (
        <CrearEntidad<FavoriteItemInput, FavoriteItem>
            readInput={readInput}
            save={input => saveEntity<FavoriteItem>('/favorite-items/', 'POST', input)}
            queryKeys={[['favorite-items']]}
        >
            <label htmlFor="userId">Usuario ID:</label>
            <FormInput type="number" id="userId" name="userId" min={1} required />

            <label htmlFor="itemId">Artículo ID:</label>
            <FormInput type="number" id="itemId" name="itemId" min={1} required />
        </CrearEntidad>
    );
}
