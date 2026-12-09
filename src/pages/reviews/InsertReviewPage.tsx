import { Link } from 'react-router-dom';
import ReviewForm from '../../components/reviews/ReviewForm';

/**
 * Presenta el formulario de creación de valoración.
 * @returns Página de creación.
 */
export default function InsertReviewPage() {
    return (
        <section className="form-page">
            <h1>Crear valoración</h1>
            <ReviewForm />
            <Link to="/reviews" className="form-back-link">← Volver al listado</Link>
        </section>
    );
}
