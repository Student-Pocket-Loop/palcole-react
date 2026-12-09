import { Link } from 'react-router-dom';

/**
 * Informa de que la edición aún no está disponible.
 * @returns Aviso y enlace al listado.
 */
export default function UpdateFavoritePromotionPage() {
    return (
        <section className="form-page">
            <h1>Editar promoción favorita</h1>
            <p className="status-error">El backend no dispone de un endpoint de actualización para promociones favoritas.</p>
            <Link to="/favorite-promotions" className="form-back-link">← Volver al listado</Link>
        </section>
    );
}
