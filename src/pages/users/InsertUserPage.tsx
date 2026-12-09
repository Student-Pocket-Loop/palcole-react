import { Link } from 'react-router-dom';
import UserForm from '../../components/users/UserForm';

/**
 * Permite crear una cuenta de usuario con el formulario administrativo.
 * El formulario delega el envío y sus estados en CrearEntidad.
 * @returns Página de creación y enlace de regreso al listado.
 */
export default function InsertUserPage() {
    return (
        <section className="form-page">
            <h1>Insertar Usuario</h1>
            <UserForm />
            <Link to="/users" className="form-back-link">← Volver al listado</Link>
        </section>
    );
}
