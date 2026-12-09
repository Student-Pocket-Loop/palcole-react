import { Link } from 'react-router-dom';
import ConversationForm from '../../components/conversations/ConversationForm';

/**
 * Permite crear una conversación entre el comprador y el propietario de un artículo.
 * El formulario delega el envío y sus estados en CrearEntidad.
 * @returns Página de creación y enlace de regreso al listado.
 */
export default function InsertConversationPage() {
    return (
        <section className="form-page">
            <h1>Crear Conversación</h1>
            <ConversationForm />
            <Link to="/conversations" className="form-back-link">← Volver al listado</Link>
        </section>
    );
}
