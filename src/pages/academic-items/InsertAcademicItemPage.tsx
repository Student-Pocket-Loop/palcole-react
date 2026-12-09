import { Link } from 'react-router-dom';
import AcademicItemForm from '../../components/academic-items/AcademicItemForm';

/**
 * Permite publicar un artículo académico mediante su formulario.
 * El formulario delega el envío y sus estados en CrearEntidad.
 * @returns Página de creación y enlace de regreso al listado.
 */
export default function InsertAcademicItemPage() {
    return (
        <section className="form-page">
            <h1>Insertar Recurso Académico</h1>
            <AcademicItemForm />
            <Link to="/academic-items" className="form-back-link">← Volver al listado</Link>
        </section>
    );
}
