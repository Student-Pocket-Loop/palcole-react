import { Outlet } from 'react-router-dom';
import Header from '../components/common/Header';

/**
 * Muestra la cabecera, el contenido de la ruta y el pie de página.
 * @returns Estructura principal de Palcole.
 */
export default function MainLayout() {
    return (
        <div className="layout-wrapper">
            <Header />
            <main className="main-container"><Outlet /></main>
            <footer className="footer">
                © {new Date().getFullYear()} Palcole CRUD. Todos los derechos reservados.
            </footer>
        </div>
    );
}
