import { Outlet } from 'react-router-dom';

import Header from '../components/common/Header';
import { MOCK_MODE } from '../client/mockMode';

/**
 * Muestra la cabecera, el contenido de la ruta
 * y el pie de página.
 *
 * Informa cuando la aplicación utiliza datos simulados.
 *
 * @returns Estructura principal de Palcole.
 */
export default function MainLayout() {

    return (
        <div className="layout-wrapper">

            <Header />

            <main className="main-container">

                {MOCK_MODE && (
                    <div
                        className="mock-notice"
                        role="status"
                    >
                        <strong>
                            MODO MOCK — DESARROLLO
                        </strong>

                        <span>
                            Autenticación simulada.
                            Backend desconectado.
                            Solo lectura.
                        </span>
                    </div>
                )}

                <Outlet />

            </main>

            <footer className="footer">
                © {new Date().getFullYear()} Palcole CRUD.
                Todos los derechos reservados.
            </footer>

        </div>
    );
}
