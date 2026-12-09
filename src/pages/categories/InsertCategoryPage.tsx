import { Link } from 'react-router-dom';
import CategoryForm from '../../components/categories/CategoryForm';

/**
 * Permite crear una categoría para organizar los recursos de Palcole.
 * El formulario delega el envío y sus estados en CrearEntidad.
 * @returns Página de creación y enlace de regreso al listado.
 */
export default function InsertCategoryPage() {
    return (
        <section className="form-page">
            <h1>Insertar Categoría</h1>
            <CategoryForm />
            <Link to="/categories" className="form-back-link">← Volver al listado</Link>
        </section>
    );
}
