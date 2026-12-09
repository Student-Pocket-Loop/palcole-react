import PalcoleClientProvider from './client/PalcoleClientProvider';
import AuthProvider from './context/AuthProvider';
import MockAuthProvider from './context/MockAuthProvider';
import { PalcoleRouterProvider } from './routes/PalcoleRouterProvider';
import { MOCK_MODE } from './client/mockMode';

/** Proveedor seleccionado según el modo de ejecución. */
const SessionProvider = MOCK_MODE
    ? MockAuthProvider
    : AuthProvider;

/**
 * Inicializa React Query, la autenticación y el router.
 *
 * @returns Aplicación Palcole.
 */
export default function App() {

    return (
        <PalcoleClientProvider>

            <SessionProvider>

                <PalcoleRouterProvider />

            </SessionProvider>

        </PalcoleClientProvider>
    );
}
