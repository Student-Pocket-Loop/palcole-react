import { FormInput } from '../common/FormFields';
import type { FavoritePromotion } from '../../types/FavoritePromotion';
import type { FavoritePromotionInput } from '../../types/FavoritePromotionInput';
import { saveEntity } from '../../client/entityApi';
import CrearEntidad from '../common/CrearEntidad';

/**
 * Convierte los campos al DTO de creación de promoción favorita.
 * @param formData Datos del formulario.
 * @returns Datos que acepta la API.
 */
function readInput(formData: FormData): FavoritePromotionInput {
    return {
        userId: Number(formData.get('userId')),
        promotionId: Number(formData.get('promotionId'))
    };
}

/**
 * Presenta los campos de promoción favorita y delega la escritura en CrearEntidad.
 * @returns Formulario de creación.
 */
export default function FavoritePromotionForm() {
    return (
        <CrearEntidad<FavoritePromotionInput, FavoritePromotion>
            readInput={readInput}
            save={input => saveEntity<FavoritePromotion>('/favorite-promotions/', 'POST', input)}
            queryKeys={[['favorite-promotions']]}
        >
            <label htmlFor="userId">Usuario ID:</label>
            <FormInput type="number" id="userId" name="userId" min={1} required />

            <label htmlFor="promotionId">Promoción ID:</label>
            <FormInput type="number" id="promotionId" name="promotionId" min={1} required />
        </CrearEntidad>
    );
}
