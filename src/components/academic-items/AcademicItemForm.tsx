import { FormInput, FormSelect, FormTextarea } from '../common/FormFields';
import type { AcademicItem } from '../../types/AcademicItem';
import type { AcademicItemInput } from '../../types/AcademicItemInput';
import { saveEntity } from '../../client/entityApi';
import CrearEntidad from '../common/CrearEntidad';

/**
 * Convierte los campos al DTO de creación de artículo académico.
 * @param formData Datos del formulario.
 * @returns Datos que acepta la API.
 */
function readInput(formData: FormData): AcademicItemInput {
    /** Título del registro, sin espacios iniciales ni finales. */
    const title = String(formData.get('title') ?? '').trim();
    /** Descripción del registro, sin espacios iniciales ni finales. */
    const description = String(formData.get('description') ?? '').trim();
    if (!title || !description) throw new Error('El título y la descripción son obligatorios.');
    return {
        studentId: Number(formData.get('studentId')),
        categoryId: Number(formData.get('categoryId')),
        title,
        description,
        price: formData.get('price') === '' ? null : Number(formData.get('price')),
        itemCondition: String(formData.get('itemCondition') ?? '') as AcademicItemInput['itemCondition'],
        listingType: String(formData.get('listingType') ?? '') as AcademicItemInput['listingType'],
        saleStatus: String(formData.get('saleStatus') ?? '') as AcademicItemInput['saleStatus']
    };
}

/**
 * Presenta los campos de artículo académico y delega la escritura en CrearEntidad.
 * @returns Formulario de creación.
 */
export default function AcademicItemForm() {
    return (
        <CrearEntidad<AcademicItemInput, AcademicItem>
            readInput={readInput}
            save={input => saveEntity<AcademicItem>('/academic-items/', 'POST', input)}
            queryKeys={[['academic-items']]}
        >
            <label htmlFor="studentId">Estudiante ID:</label>
            <FormInput type="number" id="studentId" name="studentId" min={1} required />

            <label htmlFor="categoryId">Categoría ID:</label>
            <FormInput type="number" id="categoryId" name="categoryId" min={1} required />

            <label htmlFor="title">Título:</label>
            <FormInput type="text" id="title" name="title" maxLength={150} required />

            <label htmlFor="description">Descripción:</label>
            <FormTextarea id="description" name="description" rows={3} required />

            <label htmlFor="price">Precio (€):</label>
            <FormInput type="number" id="price" name="price" step="0.01" min={0} />

            <label htmlFor="itemCondition">Condición:</label>
            <FormSelect id="itemCondition" name="itemCondition" required>
                <option value="NUEVO">Nuevo</option>
                <option value="COMO_NUEVO">Como nuevo</option>
                <option value="USADO">Usado</option>
                <option value="DETERIORADO">Deteriorado</option>
            </FormSelect>

            <label htmlFor="listingType">Tipo de anuncio:</label>
            <FormSelect id="listingType" name="listingType" required>
                <option value="VENTA">Venta</option>
                <option value="INTERCAMBIO">Intercambio</option>
                <option value="REGALO">Regalo</option>
            </FormSelect>

            <label htmlFor="saleStatus">Estado de venta:</label>
            <FormSelect id="saleStatus" name="saleStatus" required>
                <option value="DISPONIBLE">Disponible</option>
                <option value="RESERVADO">Reservado</option>
                <option value="ENTREGADO">Entregado</option>
            </FormSelect>
        </CrearEntidad>
    );
}
