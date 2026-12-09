import PalcoleClientProvider from './client/PalcoleClientProvider';
import AuthProvider from './context/AuthProvider';
import { PalcoleRouterProvider } from './routes/PalcoleRouterProvider';

/**
 * Inicializa React Query, la autenticación y el router en ese orden.
 * @returns Aplicación Palcole.
 */
export default function App() {
    return (
        <PalcoleClientProvider>
            <AuthProvider>
                <PalcoleRouterProvider />
            </AuthProvider>
        </PalcoleClientProvider>
    );
}
