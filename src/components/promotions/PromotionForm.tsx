import { FormInput, FormTextarea } from '../common/FormFields';
import type { Promotion } from '../../types/Promotion';
import type { PromotionInput } from '../../types/PromotionInput';
import { saveEntity } from '../../client/entityApi';
import CrearEntidad from '../common/CrearEntidad';

/**
 * Convierte los campos al DTO de creación de promoción.
 * @param formData Datos del formulario.
 * @returns Datos que acepta la API.
 */
function readInput(formData: FormData): PromotionInput {
    /** Título del registro, sin espacios iniciales ni finales. */
    const title = String(formData.get('title') ?? '').trim();
    /** Fecha de inicio de la promoción. */
    const startDate = String(formData.get('startDate') ?? '');
    /** Fecha de finalización de la promoción. */
    const endDate = String(formData.get('endDate') ?? '');
    if (!title) throw new Error('El título es obligatorio.');
    if (endDate < startDate) throw new Error('La fecha final no puede ser anterior a la inicial.');
    return {
        categoryId: Number(formData.get('categoryId')),
        title,
        description: String(formData.get('description') ?? '').trim() || null,
        originalPrice: Number(formData.get('originalPrice')),
        discountPrice: Number(formData.get('discountPrice')),
        discountPercentage: Number(formData.get('discountPercentage')),
        promoCode: String(formData.get('promoCode') ?? '').trim() || null,
        startDate,
        endDate
    };
}

/**
 * Presenta los campos de promoción y delega la escritura en CrearEntidad.
 * @returns Formulario de creación.
 */
export default function PromotionForm() {
    return (
        <CrearEntidad<PromotionInput, Promotion>
            readInput={readInput}
            save={input => saveEntity<Promotion>('/promotions/', 'POST', input)}
            queryKeys={[['promotions']]}
        >
            <label htmlFor="categoryId">Categoría ID:</label>
            <FormInput type="number" id="categoryId" name="categoryId" min={1} required />

            <label htmlFor="title">Título:</label>
            <FormInput type="text" id="title" name="title" maxLength={150} required />

            <label htmlFor="description">Descripción:</label>
            <FormTextarea id="description" name="description" rows={3} />

            <label htmlFor="originalPrice">Precio original (€):</label>
            <FormInput type="number" id="originalPrice" name="originalPrice" step="0.01" min={0} required />

            <label htmlFor="discountPrice">Precio con descuento (€):</label>
            <FormInput type="number" id="discountPrice" name="discountPrice" step="0.01" min={0} required />

            <label htmlFor="discountPercentage">Descuento (%):</label>
            <FormInput type="number" id="discountPercentage" name="discountPercentage" min={0} max={100} required />

            <label htmlFor="promoCode">Código promocional:</label>
            <FormInput type="text" id="promoCode" name="promoCode" maxLength={50} />

            <label htmlFor="startDate">Fecha de inicio:</label>
            <FormInput type="date" id="startDate" name="startDate" required />

            <label htmlFor="endDate">Fecha de finalización:</label>
            <FormInput type="date" id="endDate" name="endDate" required rules={{ validate: (value, values) =>
                    !values.startDate || String(value) >= String(values.startDate) || 'La fecha de fin debe ser posterior o igual a la de inicio.' }} />
        </CrearEntidad>
    );
}
