import { Link } from 'react-router-dom';
import RoleForm from '../../components/roles/RoleForm';

/**
 * Permite crear un rol mediante el formulario correspondiente.
 * El formulario delega el envío y sus estados en CrearEntidad.
 * @returns Página de creación y enlace de regreso al listado.
 */
export default function InsertRolePage() {
    return (
        <section className="form-page">
            <h1>Insertar Rol</h1>
            <RoleForm />
            <Link to="/roles" className="form-back-link">← Volver al listado</Link>
        </section>
    );
}
