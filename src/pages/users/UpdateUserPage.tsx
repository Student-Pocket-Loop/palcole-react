import { Link } from 'react-router-dom';

/**
 * Informa de que la edición aún no está disponible.
 * @returns Aviso y enlace al listado.
 */
export default function UpdateUserPage() {
    return (
        <section className="form-page">
            <h1>Editar usuario</h1>
            <p className="status-error">La actualización de usuarios está pendiente de revisión en el backend.</p>
            <Link to="/users" className="form-back-link">← Volver al listado</Link>
        </section>
    );
}
