import { FormInput } from '../common/FormFields';
import type { Role } from '../../types/Role';
import type { RoleInput } from '../../types/RoleInput';
import { saveEntity } from '../../client/entityApi';
import CrearEntidad from '../common/CrearEntidad';

/**
 * Convierte los campos al DTO de creación de rol.
 * @param formData Datos del formulario.
 * @returns Datos que acepta la API.
 */
function readInput(formData: FormData): RoleInput {
    /** Nombre del registro, sin espacios iniciales ni finales. */
    const name = String(formData.get('name') ?? '').trim();
    if (!name) throw new Error('El nombre del rol no puede estar vacío.');
    return { name };
}

/**
 * Presenta los campos de rol y delega la escritura en CrearEntidad.
 * @returns Formulario de creación.
 */
export default function RoleForm() {
    return (
        <CrearEntidad<RoleInput, Role>
            readInput={readInput}
            save={input => saveEntity<Role>('/roles/', 'POST', input)}
            queryKeys={[['roles']]}
        >
            <label htmlFor="name">Nombre del rol:</label>
            <FormInput type="text" id="name" name="name" maxLength={100} required />
        </CrearEntidad>
    );
}
