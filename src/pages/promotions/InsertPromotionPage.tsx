import { Link } from 'react-router-dom';
import PromotionForm from '../../components/promotions/PromotionForm';

/**
 * Permite crear una promoción con sus precios y fechas.
 * El formulario delega el envío y sus estados en CrearEntidad.
 * @returns Página de creación y enlace de regreso al listado.
 */
export default function InsertPromotionPage() {
    return (
        <section className="form-page">
            <h1>Insertar Promoción</h1>
            <PromotionForm />
            <Link to="/promotions" className="form-back-link">← Volver al listado</Link>
        </section>
    );
}
