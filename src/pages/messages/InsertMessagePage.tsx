import { Link } from 'react-router-dom';
import MessageForm from '../../components/messages/MessageForm';

/**
 * Permite crear un mensaje dentro de una conversación.
 * El formulario delega el envío y sus estados en CrearEntidad.
 * @returns Página de creación y enlace de regreso al listado.
 */
export default function InsertMessagePage() {
    return (
        <section className="form-page">
            <h1>Enviar Mensaje</h1>
            <MessageForm />
            <Link to="/messages" className="form-back-link">← Volver al listado</Link>
        </section>
    );
}
