import { FormInput } from '../common/FormFields';
import type { Conversation } from '../../types/Conversation';
import type { ConversationInput } from '../../types/ConversationInput';
import { saveEntity } from '../../client/entityApi';
import CrearEntidad from '../common/CrearEntidad';

/**
 * Convierte los campos al DTO de creación de conversación.
 * @param formData Datos del formulario.
 * @returns Datos que acepta la API.
 */
function readInput(formData: FormData): ConversationInput {
    return {
        itemId: Number(formData.get('itemId')),
        buyerId: Number(formData.get('buyerId'))
    };
}

/**
 * Presenta los campos de conversación y delega la escritura en CrearEntidad.
 * @returns Formulario de creación.
 */
export default function ConversationForm() {
    return (
        <CrearEntidad<ConversationInput, Conversation>
            readInput={readInput}
            save={input => saveEntity<Conversation>('/conversations/', 'POST', input)}
            queryKeys={[['conversations']]}
        >
            <label htmlFor="itemId">Artículo ID:</label>
            <FormInput type="number" id="itemId" name="itemId" min={1} required />

            <label htmlFor="buyerId">Comprador ID:</label>
            <FormInput type="number" id="buyerId" name="buyerId" min={1} required />
        </CrearEntidad>
    );
}
